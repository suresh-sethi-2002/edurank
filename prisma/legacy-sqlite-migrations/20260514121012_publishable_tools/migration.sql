-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_AcademicTool" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "content" TEXT NOT NULL DEFAULT '',
    "category" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "accentColor" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'PUBLISHED',
    "views" INTEGER NOT NULL DEFAULT 0,
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "publishedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_AcademicTool" ("accentColor", "category", "createdAt", "description", "icon", "id", "isActive", "key", "name", "slug", "sortOrder", "status", "updatedAt") SELECT "accentColor", "category", "createdAt", "description", "icon", "id", "isActive", "key", "name", "slug", "sortOrder", "status", "updatedAt" FROM "AcademicTool";
DROP TABLE "AcademicTool";
ALTER TABLE "new_AcademicTool" RENAME TO "AcademicTool";
CREATE UNIQUE INDEX "AcademicTool_key_key" ON "AcademicTool"("key");
CREATE UNIQUE INDEX "AcademicTool_slug_key" ON "AcademicTool"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
