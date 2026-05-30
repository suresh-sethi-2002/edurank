import { ArticleEditor } from "@/components/ArticleEditor";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function NewArticlePage() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  const tags = await prisma.tag.findMany({ orderBy: { name: "asc" } });
  
  return <ArticleEditor categories={categories} tags={tags} />;
}
