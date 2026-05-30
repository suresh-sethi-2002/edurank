import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { toolSchema, withSlug } from "@/lib/validators";

export async function GET() {
  const tools = await prisma.academicTool.findMany({ orderBy: [{ sortOrder: "asc" }] });
  return NextResponse.json(tools);
}

export async function POST(request: Request) {
  const payload = await request.json();
  const parsed = toolSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const data = withSlug(parsed.data);
  const tool = await prisma.academicTool.create({
    data: {
      ...data,
      publishedAt: data.status === "PUBLISHED" ? new Date() : null
    }
  });
  return NextResponse.json(tool, { status: 201 });
}
