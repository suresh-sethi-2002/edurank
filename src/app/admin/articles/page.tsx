import { ArticleList } from "@/components/ArticleList";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  const posts = await prisma.article.findMany({ orderBy: { updatedAt: "desc" } });
  return <ArticleList initialArticles={JSON.parse(JSON.stringify(posts))} />;
}
