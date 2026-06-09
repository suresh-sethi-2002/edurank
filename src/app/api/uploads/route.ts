import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { requireAdmin } from "@/lib/api-auth";
import { applyApiRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

type DetectedImage = {
  extension: ".jpg" | ".png" | ".webp" | ".gif";
  contentType: string;
};

function detectImage(bytes: Buffer): DetectedImage | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { extension: ".jpg", contentType: "image/jpeg" };
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { extension: ".png", contentType: "image/png" };
  }

  if (
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { extension: ".webp", contentType: "image/webp" };
  }

  if (
    bytes.length >= 6 &&
    (bytes.subarray(0, 6).toString("ascii") === "GIF87a" ||
      bytes.subarray(0, 6).toString("ascii") === "GIF89a")
  ) {
    return { extension: ".gif", contentType: "image/gif" };
  }

  return null;
}

export async function POST(request: Request) {
  const rateLimit = await applyApiRateLimit(request, { key: "admin-api" });
  if (rateLimit) return rateLimit;
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: "Image must be 5MB or smaller" }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const detected = detectImage(bytes);
  if (!detected) {
    return NextResponse.json({ error: "Only valid JPG, PNG, WEBP, and GIF images are allowed" }, { status: 400 });
  }

  let decoded: Buffer;
  try {
    await sharp(bytes, { failOn: "error" }).metadata();
    decoded = await sharp(bytes, { failOn: "error" }).toBuffer();
  } catch {
    return NextResponse.json({ error: "Uploaded image could not be decoded" }, { status: 400 });
  }

  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2)}${detected.extension}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });

  await writeFile(path.join(uploadDir, safeName), decoded);

  return NextResponse.json({ url: `/uploads/${safeName}` }, { status: 201 });
}
