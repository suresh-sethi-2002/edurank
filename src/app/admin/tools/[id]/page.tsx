import { ToolEditor } from "@/components/ToolEditor";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EditToolPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tool = await prisma.academicTool.findUnique({ where: { id } });
  if (!tool) return notFound();

  const categories = await prisma.toolCategory.findMany({ orderBy: { name: "asc" } });
  
  return <ToolEditor initialTool={JSON.parse(JSON.stringify(tool))} categories={categories} />;
}
