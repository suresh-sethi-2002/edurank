import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export const odishaColleges = {
  isPublished: true,
  state: { equals: "Odisha", mode: "insensitive" }
} satisfies Prisma.CollegeWhereInput;

export const byCollegeRank = [
  { rank: "asc" }, { rankingScore: "desc" }, { name: "asc" }, { slug: "asc" }
] satisfies Prisma.CollegeOrderByWithRelationInput[];

const degreeNames = new Set(["b.tech", "b.e.", "m.tech", "b.sc", "m.sc", "b.com", "m.com", "mba", "bba", "bca", "mca"]);

export function courseOffered(name: string): Prisma.CollegeWhereInput {
  const exact = { equals: name, mode: "insensitive" as const };
  if (!degreeNames.has(name.toLowerCase())) return { courses: { some: { name: exact } } };
  return { courses: { some: { OR: [{ name: exact }, { name: { startsWith: `${name} `, mode: "insensitive" } }] } } };
}

export async function listCollegeCourses(college: Prisma.CollegeWhereInput) {
  const courses = await prisma.course.groupBy({ by: ["name"], where: { college }, orderBy: { name: "asc" } });
  const catalog = new Map<string, string>();
  for (const { name } of courses) {
    if (name.trim()) catalog.set(name.toLowerCase(), name);
  }
  return [...catalog.values()].sort((first, second) => first.localeCompare(second, "en-IN"));
}

export function courseRankingsHref(course: string) {
  return `/rankings?${new URLSearchParams({ course, state: "Odisha", sort: "rank" })}`;
}
