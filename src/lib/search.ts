import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { SearchKind, SearchResult } from "@/lib/search-shared";

function contains(term: string) {
  return { contains: term.replace(/[\\%_]/g, "\\$&"), mode: "insensitive" as const };
}

export async function findSearchResults(kind: SearchKind, query: string, take: number, skip = 0): Promise<SearchResult[]> {
  if (query.length < 2) return [];

  const terms = query.split(" ").map(contains);

  if (kind === "colleges") {
    const where: Prisma.CollegeWhereInput = {
      isPublished: true,
      OR: [
        { AND: terms.map((term) => ({ OR: [{ name: term }, { shortName: term }, { city: term }, { state: term }, { type: term }] })) },
        { courses: { some: { AND: terms.map((term) => ({ name: term })) } } }
      ]
    };
    const records = await prisma.college.findMany({
      where, take, skip,
      orderBy: [{ rankingScore: "desc" }, { name: "asc" }, { id: "asc" }],
      select: { name: true, slug: true, shortName: true, city: true, state: true }
    });
    return records.map(({ name, slug, shortName, city, state }) => ({
      kind, title: name, detail: [shortName === name ? "" : shortName, city, state].filter(Boolean).join(" · "), href: `/colleges/${slug}`
    }));
  }

  if (kind === "tools") {
    const records = await prisma.academicTool.findMany({
      where: {
        status: "PUBLISHED", isActive: true,
        AND: terms.map((term) => ({ OR: [{ name: term }, { description: term }, { category: term }, { tags: term }] }))
      },
      take, skip,
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }, { id: "asc" }],
      select: { name: true, slug: true, category: true }
    });
    return records.map(({ name, slug, category }) => ({ kind, title: name, detail: category, href: `/tools/${slug}` }));
  }

  const records = await prisma.article.findMany({
    where: {
      status: "PUBLISHED", isActive: true,
      AND: terms.map((term) => ({ OR: [{ title: term }, { excerpt: term }, { category: term }, { tags: term }] }))
    },
    take, skip,
    orderBy: [{ publishedAt: { sort: "desc", nulls: "last" } }, { title: "asc" }, { id: "asc" }],
    select: { title: true, slug: true, category: true }
  });
  return records.map(({ title, slug, category }) => ({ kind, title, detail: category, href: `/articles/${slug}` }));
}
