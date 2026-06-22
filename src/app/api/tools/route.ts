import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { prisma } from "@/lib/db";
import { applyApiRateLimit } from "@/lib/rate-limit";
import { toolSchema, withSlug } from "@/lib/validators";
import { databaseWriteErrorResponse } from "@/lib/api-errors";
import { withLongFormContentRetry } from "@/lib/long-form-content";

export async function GET(request: Request) {
  const rateLimit = await applyApiRateLimit(request, { key: "admin-api" });
  if (rateLimit) return rateLimit;
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  const tools = await prisma.academicTool.findMany({ orderBy: [{ sortOrder: "asc" }] });
  return NextResponse.json(tools);
}

export async function POST(request: Request) {
  const rateLimit = await applyApiRateLimit(request, { key: "admin-api" });
  if (rateLimit) return rateLimit;
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  const payload = await request.json();
  const parsed = toolSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const data = withSlug(parsed.data);
  try {
    const tool = await withLongFormContentRetry(() =>
      prisma.academicTool.create({
        data: {
          ...data,
          publishedAt: data.status === "PUBLISHED" ? new Date() : null
        }
      })
    );
    return NextResponse.json(tool, { status: 201 });
  } catch (error) {
    return databaseWriteErrorResponse(error);
  }
}
