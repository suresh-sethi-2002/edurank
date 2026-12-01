import { writeFile, stat } from "node:fs/promises";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { applyApiRateLimit } from "@/lib/rate-limit";
import {
  MAX_UPLOAD_SIZE_BYTES,
  formatFileRecord,
  getUniqueStorageFilename,
  listStoredFiles,
  resolveSafeStoragePath,
  sanitizeUploadFilename,
  type StoredFileRecord
} from "@/lib/file-storage";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const rateLimit = await applyApiRateLimit(request, { key: "admin-api" });
  if (rateLimit) return rateLimit;
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  const files = await listStoredFiles();
  return NextResponse.json({ files });
}

export async function POST(request: Request) {
  const rateLimit = await applyApiRateLimit(request, { key: "admin-api" });
  if (rateLimit) return rateLimit;
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  const formData = await request.formData();
  const entries = formData.getAll("file");
  const files = entries.filter((entry): entry is File => entry instanceof File && entry.size > 0);
  const customName = typeof formData.get("customName") === "string" ? String(formData.get("customName")) : undefined;

  if (files.length === 0) {
    return NextResponse.json({ error: "Select at least one non-empty file to upload." }, { status: 400 });
  }

  for (const file of files) {
    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      return NextResponse.json(
        { error: `"${file.name}" exceeds the 50 MB per-file limit.` },
        { status: 400 }
      );
    }
  }

  const uploaded: StoredFileRecord[] = [];
  for (let index = 0; index < files.length; index += 1) {
    const file = files[index];
    const preferred = sanitizeUploadFilename(file.name, files.length === 1 ? customName : undefined);
    const storedName = await getUniqueStorageFilename(preferred);
    const targetPath = resolveSafeStoragePath(storedName);
    if (!targetPath) {
      return NextResponse.json({ error: `Invalid target filename for "${file.name}".` }, { status: 400 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(targetPath, bytes);
    const fileStat = await stat(targetPath);
    uploaded.push(formatFileRecord(storedName, fileStat.size, fileStat.mtime));
  }

  return NextResponse.json({ uploaded }, { status: 201 });
}
