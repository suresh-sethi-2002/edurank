import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getServePolicy, resolveSafeStoragePath } from "@/lib/file-storage";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  let decodedName = filename;
  try {
    decodedName = decodeURIComponent(filename);
  } catch {
    return new NextResponse("Invalid filename", { status: 400 });
  }

  const targetPath = resolveSafeStoragePath(decodedName);
  if (!targetPath) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const info = await stat(targetPath);
    if (!info.isFile()) {
      return new NextResponse("Not found", { status: 404 });
    }

    const buffer = await readFile(targetPath);
    const ext = path.extname(decodedName).toLowerCase();
    const policy = getServePolicy(ext);

    const headers = new Headers();
    headers.set("Content-Type", policy.contentType);
    headers.set("Content-Length", String(buffer.byteLength));
    headers.set(
      "Content-Disposition",
      `${policy.disposition}; filename="${decodedName.replace(/"/g, "")}"`
    );
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
    if (policy.csp) {
      headers.set("Content-Security-Policy", policy.csp);
    }

    return new NextResponse(buffer, { status: 200, headers });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
