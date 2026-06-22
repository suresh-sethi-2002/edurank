IF COL_LENGTH('dbo.Article', 'content') IS NOT NULL
BEGIN
  ALTER TABLE [dbo].[Article] ALTER COLUMN [content] NVARCHAR(MAX) NOT NULL;
END;

IF COL_LENGTH('dbo.AcademicTool', 'content') IS NOT NULL
BEGIN
  ALTER TABLE [dbo].[AcademicTool] ALTER COLUMN [content] NVARCHAR(MAX) NOT NULL;
END;
