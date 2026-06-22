import { Prisma } from "@prisma/client";
import { prisma } from "./db";

export function isFieldTooLongError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2000";
}

export async function enableLongFormContentColumns() {
  await prisma.$executeRawUnsafe(`
    IF COL_LENGTH('dbo.Article', 'content') IS NOT NULL
    BEGIN
      ALTER TABLE [dbo].[Article] ALTER COLUMN [content] NVARCHAR(MAX) NOT NULL;
    END;
  `);

  await prisma.$executeRawUnsafe(`
    IF COL_LENGTH('dbo.AcademicTool', 'content') IS NOT NULL
    BEGIN
      ALTER TABLE [dbo].[AcademicTool] ALTER COLUMN [content] NVARCHAR(MAX) NOT NULL;
    END;
  `);
}

export async function withLongFormContentRetry<T>(operation: () => Promise<T>) {
  try {
    return await operation();
  } catch (error) {
    if (!isFieldTooLongError(error)) {
      throw error;
    }

    await enableLongFormContentColumns();
    return operation();
  }
}
