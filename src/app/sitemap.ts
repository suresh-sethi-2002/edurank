import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { siteUrl } from "@/lib/seo";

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

  const staticRoutes = ["", "/rankings", "/tools", "/articles", "/sitemap"].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8
  }));

  return [
    ...staticRoutes,
    ...colleges.map((college) => ({
      url: `${siteUrl}/colleges/${college.slug}`,
      lastModified: college.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7
    })),
    ...articles.map((article) => ({
      url: `${siteUrl}/articles/${article.slug}`,
      lastModified: article.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6
    })),
    ...tools.map((tool) => ({
      url: `${siteUrl}/tools/${tool.slug}`,
      lastModified: tool.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7
    }))
  ];
}
