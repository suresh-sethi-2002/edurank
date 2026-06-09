import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/format";
import { applyApiRateLimit } from "@/lib/rate-limit";

export async function GET(req: Request) {
  const rateLimit = await applyApiRateLimit(req, { key: "admin-api" });
  if (rateLimit) return rateLimit;
  const unauthorized = await requireAdmin(req);
  if (unauthorized) return unauthorized;

  const items = await prisma.tag.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const rateLimit = await applyApiRateLimit(req, { key: "admin-api" });
  if (rateLimit) return rateLimit;
  const unauthorized = await requireAdmin(req);
  if (unauthorized) return unauthorized;

  const json = await req.json();
  const name = json.name;
  if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });
  const slug = json.slug || slugify(name);

  try {
    const item = await prisma.tag.create({
      data: { name, slug }
    });
    return NextResponse.json(item);
  } catch (error) {
    return NextResponse.json({ error: "Could not create tag. Name or slug might exist." }, { status: 400 });
  }
}
