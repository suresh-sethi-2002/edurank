import { ToolList } from "@/components/ToolList";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminToolsPage() {
  const tools = await prisma.academicTool.findMany({ orderBy: { createdAt: "desc" } });
  return <ToolList initialTools={JSON.parse(JSON.stringify(tools))} />;
}
