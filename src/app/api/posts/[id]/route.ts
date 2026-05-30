import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { articleSchema, withSlug } from "@/lib/validators";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await request.json();
  const parsed = articleSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const data = withSlug(parsed.data);
  const article = await prisma.article.update({
    where: { id },
    data: {
      ...data,
      publishedAt: data.status === "PUBLISHED" ? new Date() : null
    }
  });
  return NextResponse.json(article);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.article.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
