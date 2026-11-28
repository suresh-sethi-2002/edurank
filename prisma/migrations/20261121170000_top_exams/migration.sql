CREATE TABLE "Exam" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "examDate" DATE,
    "level" TEXT NOT NULL,
    "logoUrl" TEXT,
    "participatingColleges" INTEGER,
    "applicationArticleId" TEXT,
    "infoArticleId" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Exam_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Exam_isPublished_sortOrder_examDate_idx" ON "Exam"("isPublished", "sortOrder", "examDate");
CREATE INDEX "Exam_applicationArticleId_idx" ON "Exam"("applicationArticleId");
CREATE INDEX "Exam_infoArticleId_idx" ON "Exam"("infoArticleId");

ALTER TABLE "Exam" ADD CONSTRAINT "Exam_applicationArticleId_fkey"
    FOREIGN KEY ("applicationArticleId") REFERENCES "Article"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Exam" ADD CONSTRAINT "Exam_infoArticleId_fkey"
    FOREIGN KEY ("infoArticleId") REFERENCES "Article"("id") ON DELETE SET NULL ON UPDATE CASCADE;
