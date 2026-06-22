import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { prisma } from "@/lib/db";
import { applyApiRateLimit } from "@/lib/rate-limit";
import { toolSchema, withSlug } from "@/lib/validators";
import { databaseWriteErrorResponse } from "@/lib/api-errors";
import { withLongFormContentRetry } from "@/lib/long-form-content";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const rateLimit = await applyApiRateLimit(request, { key: "admin-api" });
  if (rateLimit) return rateLimit;
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const payload = await request.json();
  const parsed = toolSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const data = withSlug(parsed.data);
  try {
    const tool = await withLongFormContentRetry(() =>
      prisma.academicTool.update({
        where: { id },
        data: {
          ...data,
          publishedAt: data.status === "PUBLISHED" ? new Date() : null
        }
      })
    );
    return NextResponse.json(tool);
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
  await prisma.academicTool.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
