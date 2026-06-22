import { prisma } from "../src/lib/db";

async function main() {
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

  console.log("Long-form content columns are enabled.");
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  });
