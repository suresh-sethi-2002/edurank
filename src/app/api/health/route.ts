import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { applyApiRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const rateLimit = await applyApiRateLimit(request, { key: "public", limit: 60 });
  if (rateLimit) return rateLimit;

  const startedAt = Date.now();

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      ok: true,
      database: "ok",
      latencyMs: Date.now() - startedAt,
      checkedAt: new Date().toISOString()
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        database: "error",
        latencyMs: Date.now() - startedAt,
        checkedAt: new Date().toISOString()
      },
      { status: 503 }
    );
  }
}
