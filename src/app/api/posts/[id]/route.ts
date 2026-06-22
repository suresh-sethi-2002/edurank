import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { prisma } from "@/lib/db";
import { applyApiRateLimit } from "@/lib/rate-limit";
import { articleSchema, withSlug } from "@/lib/validators";
import { databaseWriteErrorResponse } from "@/lib/api-errors";
import { withLongFormContentRetry } from "@/lib/long-form-content";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const rateLimit = await applyApiRateLimit(request, { key: "admin-api" });
  if (rateLimit) return rateLimit;
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const payload = await request.json();
  const parsed = articleSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const data = withSlug(parsed.data);
  try {
    const article = await withLongFormContentRetry(() =>
      prisma.article.update({
        where: { id },
        data: {
          ...data,
          publishedAt: data.status === "PUBLISHED" ? new Date() : null
        }
      })
    );
    return NextResponse.json(article);
  } catch (error) {
    return databaseWriteErrorResponse(error);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const rateLimit = await applyApiRateLimit(request, { key: "admin-api" });
  if (rateLimit) return rateLimit;
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  const { id } = await params;
  await prisma.article.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
