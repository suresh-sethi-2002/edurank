import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { articleSchema, withSlug } from "@/lib/validators";

export async function GET() {
  const posts = await prisma.article.findMany({ orderBy: [{ updatedAt: "desc" }] });
  return NextResponse.json(posts);
}

export async function POST(request: Request) {
  const payload = await request.json();
  const parsed = articleSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const data = withSlug(parsed.data);
  const article = await prisma.article.create({
    data: {
      ...data,
      publishedAt: data.status === "PUBLISHED" ? new Date() : null
    }
  });
  return NextResponse.json(article, { status: 201 });
}
