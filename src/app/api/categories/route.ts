import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/format";

export async function GET() {
  const items = await prisma.category.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const json = await req.json();
  const name = json.name;
  if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });
  const slug = json.slug || slugify(name);
  const description = json.description || null;

  try {
    const item = await prisma.category.create({
      data: { name, slug, description }
    });
    return NextResponse.json(item);
  } catch (error) {
    return NextResponse.json({ error: "Could not create category. Name or slug might exist." }, { status: 400 });
  }
}
