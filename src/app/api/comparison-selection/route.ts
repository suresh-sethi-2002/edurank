import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { applyApiRateLimit } from "@/lib/rate-limit";

const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,199}$/);
const selectionSchema = z.array(z.tuple([slug, slug])).min(1).max(3);

export async function POST(request: Request) {
  const limited = await applyApiRateLimit(request, { key: "comparison-selection", limit: 20 });
  if (limited) return limited;

  const parsed = selectionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || parsed.data.some(([first, second]) => first === second)) {
    return NextResponse.json({ error: "Invalid comparison" }, { status: 400 });
  }

  const slugs = [...new Set(parsed.data.flat())];
  const colleges = await prisma.college.findMany({
    where: { isPublished: true, slug: { in: slugs } }, select: { id: true, slug: true }
  });
  if (colleges.length !== slugs.length) return NextResponse.json({ error: "College unavailable" }, { status: 404 });

  const ids = new Map(colleges.map((college) => [college.slug, college.id]));
  const pairs = [...new Set(parsed.data.map(([first, second]) => [ids.get(first), ids.get(second)].sort().join(":")))].sort();
  const values = pairs.map((pair) => {
    const [first, second] = pair.split(":");
    return Prisma.sql`(${first}, ${second}, 1, CURRENT_TIMESTAMP)`;
  });
  await prisma.$executeRaw`
    INSERT INTO "ComparisonPair" ("firstCollegeId", "secondCollegeId", "selections", "updatedAt")
    VALUES ${Prisma.join(values)}
    ON CONFLICT ("firstCollegeId", "secondCollegeId") DO UPDATE
    SET "selections" = "ComparisonPair"."selections" + 1, "updatedAt" = CURRENT_TIMESTAMP
  `;
  return new Response(null, { status: 204 });
}
