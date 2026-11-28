CREATE TABLE "ComparisonPair" (
    "firstCollegeId" TEXT NOT NULL,
    "secondCollegeId" TEXT NOT NULL,
    "selections" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ComparisonPair_pkey" PRIMARY KEY ("firstCollegeId", "secondCollegeId"),
    CONSTRAINT "ComparisonPair_distinct_colleges" CHECK ("firstCollegeId" <> "secondCollegeId")
);

CREATE TABLE "CounsellingRequest" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "course" TEXT NOT NULL,
    "callback" TEXT NOT NULL,
    "city" TEXT,
    "message" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CounsellingRequest_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ComparisonPair_selections_updatedAt_idx" ON "ComparisonPair"("selections", "updatedAt");
CREATE INDEX "ComparisonPair_secondCollegeId_idx" ON "ComparisonPair"("secondCollegeId");
CREATE INDEX "CounsellingRequest_submittedAt_id_idx" ON "CounsellingRequest"("submittedAt", "id");

ALTER TABLE "ComparisonPair" ADD CONSTRAINT "ComparisonPair_firstCollegeId_fkey"
    FOREIGN KEY ("firstCollegeId") REFERENCES "College"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ComparisonPair" ADD CONSTRAINT "ComparisonPair_secondCollegeId_fkey"
    FOREIGN KEY ("secondCollegeId") REFERENCES "College"("id") ON DELETE CASCADE ON UPDATE CASCADE;
