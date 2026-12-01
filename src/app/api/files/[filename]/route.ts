import { unlink, stat } from "node:fs/promises";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { applyApiRateLimit } from "@/lib/rate-limit";
import { resolveSafeStoragePath } from "@/lib/file-storage";

export const runtime = "nodejs";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const rateLimit = await applyApiRateLimit(request, { key: "admin-api" });
  if (rateLimit) return rateLimit;
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  const { filename } = await context.params;
  let decodedName = filename;
  try {
    decodedName = decodeURIComponent(filename);
  } catch {
    return NextResponse.json({ error: "Invalid filename." }, { status: 400 });
  }

  const targetPath = resolveSafeStoragePath(decodedName);
  if (!targetPath) {
    return NextResponse.json({ error: "Invalid filename." }, { status: 400 });
  }

  try {
    const info = await stat(targetPath);
    if (!info.isFile()) {
      return NextResponse.json({ error: "File not found." }, { status: 404 });
    }
    await unlink(targetPath);
    return NextResponse.json({ deleted: decodedName });
  } catch {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }
}
