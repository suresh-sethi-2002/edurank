import type { Prisma } from "@prisma/client";
import { comparisonPairSelect, type CollegePair } from "@/app/compare/ComparisonPairs";
import { byCollegeRank, courseOffered, odishaColleges } from "@/lib/college-directory";
import { prisma } from "@/lib/db";

const homeCollegeSelect = {
  ...comparisonPairSelect, state: true, rank: true, rankingScore: true, annualFees: true, publicInformation: true
} satisfies Prisma.CollegeSelect;

export async function topOdishaColleges(course?: string) {
  const where = { ...odishaColleges, showInRanking: true, ...(course ? courseOffered(course) : {}) };
  const ranked = await prisma.college.findMany({
    where: { ...where, rank: { gt: 0 } }, orderBy: byCollegeRank, take: 10, select: homeCollegeSelect
  });
  if (ranked.length === 10) return ranked;

  const unranked = await prisma.college.findMany({
    where: { ...where, rank: { lte: 0 } }, take: 10 - ranked.length, select: homeCollegeSelect,
    orderBy: [{ rankingScore: "desc" }, { name: "asc" }, { slug: "asc" }]
  });
  return [...ranked, ...unranked];
}

export async function suggestedOdishaComparisons(colleges: Awaited<ReturnType<typeof topOdishaColleges>>): Promise<CollegePair[]> {
  const limit = 4;
  const popular = await prisma.comparisonPair.findMany({
    where: { selections: { gte: 2 }, firstCollege: odishaColleges, secondCollege: odishaColleges },
    orderBy: [{ selections: "desc" }, { updatedAt: "desc" }, { firstCollegeId: "asc" }, { secondCollegeId: "asc" }],
    take: limit,
    select: { firstCollege: { select: comparisonPairSelect }, secondCollege: { select: comparisonPairSelect } }
  });

  const pairs: CollegePair[] = popular.map(({ firstCollege, secondCollege }) => [firstCollege, secondCollege]);
  const key = (first: string, second: string) => [first, second].sort().join(":");
  const included = new Set(pairs.map(([first, second]) => key(first.slug, second.slug)));
  for (let index = 0; index + 1 < colleges.length && pairs.length < limit; index += 2) {
    const first = colleges[index];
    const second = colleges[index + 1];
    if (!included.has(key(first.slug, second.slug))) pairs.push([first, second]);
  }
  return pairs;
}
