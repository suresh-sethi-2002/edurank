import { loadEnvFile } from "node:process";
import { isDeepStrictEqual } from "node:util";
import { Prisma, PrismaClient as PostgresClient } from "@prisma/client";
import { PrismaClient as SqlServerClient } from "../node_modules/.prisma/edurank-sqlserver/index.js";

// College must be copied before its dependent tables.
const models = [
  "college",
  "collegeRanking",
  "course",
  "placementDetail",
  "collegeFacility",
  "collegeGallery",
  "collegeReview",
  "collegeFaq",
  "academicTool",
  "article",
  "category",
  "tag",
  "toolCategory",
  "newsletterSubscriber",
  "siteSetting",
  "adminUser"
];
const batchSize = 200;
const timeout = 30 * 60 * 1000;

async function copyTable(source, target) {
  const expectedCount = await source.count();
  let copied = 0;
  let lastId;

  for (;;) {
    const rows = await source.findMany({
      where: lastId === undefined ? undefined : { id: { gt: lastId } },
      orderBy: { id: "asc" },
      take: batchSize
    });
    if (rows.length === 0) break;

    await target.createMany({ data: rows });
    const savedRows = await target.findMany({
      where: { id: { in: rows.map(({ id }) => id) } },
      select: Object.fromEntries(Object.keys(rows[0]).map((column) => [column, true]))
    });
    const savedById = new Map(savedRows.map((row) => [row.id, row]));
    if (rows.some((row) => !isDeepStrictEqual(row, savedById.get(row.id)))) {
      throw new Error("The copied values differ from the source.");
    }

    copied += rows.length;
    lastId = rows.at(-1).id;
  }

  if (copied !== expectedCount || await target.count() !== expectedCount) {
    throw new Error("The row counts differ from the source.");
  }
  return copied;
}

async function main() {
  try {
    loadEnvFile();
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  if (!process.env.SQLSERVER_DATABASE_URL?.startsWith("sqlserver://") ||
      !/^postgres(?:ql)?:\/\//.test(process.env.DATABASE_URL ?? "")) {
    console.error("Set SQLSERVER_DATABASE_URL for the source and DATABASE_URL for PostgreSQL.");
    process.exitCode = 1;
    return;
  }

  const source = new SqlServerClient();
  const target = new PostgresClient();
  let stage = "connect to SQL Server";

  try {
    await source.$connect();
    stage = "connect to PostgreSQL";
    await target.$connect();
    stage = "lock the PostgreSQL destination tables";

    const counts = await target.$transaction(async (destination) => {
      // The delegates above use Prisma's lower-camel-case form of the table names.
      const tables = models.map((model) => Prisma.raw(`"${model[0].toUpperCase()}${model.slice(1)}"`));
      await destination.$executeRaw`LOCK TABLE ${Prisma.join(tables)} IN SHARE ROW EXCLUSIVE MODE`;
      for (const model of models) {
        stage = `check PostgreSQL table for ${model}`;
        if (await destination[model].count() !== 0) {
          throw new Error("The destination table already contains data. Use an empty destination.");
        }
      }

      return source.$transaction(async (origin) => {
        const copiedCounts = {};
        for (const model of models) {
          stage = `copy and verify ${model}`;
          copiedCounts[model] = await copyTable(origin[model], destination[model]);
        }
        stage = "commit the verified transfer";
        return copiedCounts;
      }, { isolationLevel: "Serializable", timeout });
    }, { isolationLevel: "ReadCommitted", timeout });

    for (const [model, count] of Object.entries(counts)) {
      console.log(`${model}: ${count} rows verified`);
    }
    const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
    console.log(`Migration committed. ${total} rows verified across ${models.length} tables.`);
  } catch (error) {
    // Prisma messages can include connection details or record contents.
    const detail = error.constructor === Error
      ? error.message
      : error.code ?? error.errorCode ?? error.constructor.name;
    console.error(`Failed to ${stage}. ${detail}`);
    process.exitCode = 1;
  } finally {
    await Promise.all([source.$disconnect(), target.$disconnect()]);
  }
}

await main();
