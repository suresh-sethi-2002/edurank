import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { siteUrl } from "@/lib/seo";
import { staticFilterSlugs } from "@/lib/ranking-filters";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [colleges, articles, tools] = await Promise.all([
    prisma.college.findMany({
      where: { isPublished: true },
      select: { slug: true, updatedAt: true }
    }),
    prisma.article.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true }
    }),
    prisma.academicTool.findMany({
      where: { status: "PUBLISHED", isActive: true },
      select: { slug: true, updatedAt: true }
    })
  ]);

  const staticPaths = [
    { path: "", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/rankings", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/compare", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/tools", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/articles", priority: 0.8, changeFrequency: "daily" as const },
    { path: "/exams", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/about", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/contact", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/privacy", priority: 0.3, changeFrequency: "monthly" as const },
    { path: "/terms", priority: 0.3, changeFrequency: "monthly" as const },
    { path: "/advertise", priority: 0.4, changeFrequency: "monthly" as const },
    { path: "/sitemap", priority: 0.5, changeFrequency: "weekly" as const }
  ];

  const staticRoutes = staticPaths.map((item) => ({
    url: `${siteUrl}${item.path}`,
    lastModified: new Date(),
    changeFrequency: item.changeFrequency,
    priority: item.priority
  }));

  const rankingFilterRoutes = Object.keys(staticFilterSlugs).map((slug) => ({
    url: `${siteUrl}/rankings/${slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8
  }));

  // Top comparison pairs generated from published colleges
  const comparisonRoutes: MetadataRoute.Sitemap = [];
  const topColleges = colleges.slice(0, 8);
  for (let i = 0; i < topColleges.length; i++) {
    for (let j = i + 1; j < topColleges.length; j++) {
      comparisonRoutes.push({
        url: `${siteUrl}/compare/${topColleges[i].slug}-vs-${topColleges[j].slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.7
      });
    }
  }

  return [
    ...staticRoutes,
    ...rankingFilterRoutes,
    ...comparisonRoutes,
    ...colleges.map((college) => ({
      url: `${siteUrl}/colleges/${college.slug}`,
      lastModified: college.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8
    })),
    ...articles.map((article) => ({
      url: `${siteUrl}/articles/${article.slug}`,
      lastModified: article.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7
    })),
    ...tools.map((tool) => ({
      url: `${siteUrl}/tools/${tool.slug}`,
      lastModified: tool.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7
    }))
  ];
}
