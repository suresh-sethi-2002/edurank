import { ToolEditor } from "@/components/ToolEditor";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function NewToolPage() {
  const categories = await prisma.toolCategory.findMany({ orderBy: { name: "asc" } });
  return <ToolEditor categories={categories} />;
}
