import { mkdir, readdir, readFile, stat, access } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const FILE_STORAGE_DIR = path.resolve(process.cwd(), "storage", "files");
export const PUBLIC_UPLOADS_DIR = path.resolve(process.cwd(), "public", "uploads");
export const MAX_UPLOAD_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

export type FileCategory = "image" | "pdf" | "document" | "media" | "archive" | "other";

export type StoredFileRecord = {
  name: string;
  url: string;
  size: number;
  extension: string;
  mimeType: string;
  category: FileCategory;
  updatedAt: string;
};

const SAFE_INLINE_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".bmp": "image/bmp",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg"
};

const DOWNLOAD_MIME_TYPES: Record<string, string> = {
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".odt": "application/vnd.oasis.opendocument.text",
  ".ods": "application/vnd.oasis.opendocument.spreadsheet",
  ".zip": "application/zip",
  ".rar": "application/vnd.rar",
  ".7z": "application/x-7z-compressed",
  ".tar": "application/x-tar",
  ".gz": "application/gzip",
  ".svg": "image/svg+xml"
};

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".ico", ".bmp", ".svg"]);
const DOCUMENT_EXTENSIONS = new Set([".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".odt", ".ods", ".txt", ".csv", ".rtf", ".md"]);
const MEDIA_EXTENSIONS = new Set([".mp4", ".webm", ".mov", ".avi", ".mkv", ".mp3", ".wav", ".ogg", ".m4a"]);
const ARCHIVE_EXTENSIONS = new Set([".zip", ".rar", ".7z", ".tar", ".gz"]);

export function getFileCategory(extension: string): FileCategory {
  const ext = extension.toLowerCase();
  if (IMAGE_EXTENSIONS.has(ext)) return "image";
  if (ext === ".pdf") return "pdf";
  if (DOCUMENT_EXTENSIONS.has(ext)) return "document";
  if (MEDIA_EXTENSIONS.has(ext)) return "media";
  if (ARCHIVE_EXTENSIONS.has(ext)) return "archive";
  return "other";
}

export function getServePolicy(extension: string): {
  contentType: string;
  disposition: "inline" | "attachment";
  csp?: string;
} {
  const ext = extension.toLowerCase();

  if (ext in SAFE_INLINE_TYPES) {
    return {
      contentType: SAFE_INLINE_TYPES[ext],
      disposition: "inline"
    };
  }

  if (ext === ".svg") {
    return {
      contentType: "image/svg+xml",
      disposition: "inline",
      csp: "default-src 'none'; style-src 'unsafe-inline'; sandbox"
    };
  }

  if (ext in DOWNLOAD_MIME_TYPES) {
    return {
      contentType: DOWNLOAD_MIME_TYPES[ext],
      disposition: "attachment"
    };
  }

  return {
    contentType: "application/octet-stream",
    disposition: "attachment"
  };
}

export function isValidStoredFilename(filename: string): boolean {
  if (!filename || filename.length > 200) return false;
  if (filename.startsWith(".")) return false;
  if (filename.includes("/") || filename.includes("\\") || filename.includes("\0") || filename.includes("..")) {
    return false;
  }
  return /^[a-zA-Z0-9._-]+$/.test(filename);
}

export function resolveSafeStoragePath(filename: string): string | null {
  if (!isValidStoredFilename(filename)) return null;
  const resolved = path.resolve(FILE_STORAGE_DIR, filename);
  if (!resolved.startsWith(FILE_STORAGE_DIR + path.sep)) return null;
  return resolved;
}

export function sanitizeUploadFilename(rawName: string, customBaseName?: string): string {
  const baseNameFromOriginal = path.basename(rawName || "file");
  const rawExt = path.extname(baseNameFromOriginal).toLowerCase().replace(/[^a-z0-9.]/g, "");
  const safeExt = rawExt.length > 1 && rawExt.length <= 16 ? rawExt : "";

  const candidateBase = (customBaseName || "").trim() || path.basename(baseNameFromOriginal, path.extname(baseNameFromOriginal));
  let safeBase = candidateBase
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-_.]+|[-_.]+$/g, "")
    .slice(0, 100);

  if (!safeBase) {
    safeBase = `file-${Date.now()}`;
  }

  return `${safeBase}${safeExt}`;
}

export async function ensureFileStorageDir() {
  await mkdir(FILE_STORAGE_DIR, { recursive: true });
}

export async function getUniqueStorageFilename(preferredName: string): Promise<string> {
  await ensureFileStorageDir();
  const ext = path.extname(preferredName);
  const base = path.basename(preferredName, ext);

  let candidate = preferredName;
  let counter = 1;

  while (true) {
    const fullPath = resolveSafeStoragePath(candidate);
    if (!fullPath) {
      return `file-${Date.now()}${ext}`;
    }
    try {
      await access(fullPath);
      candidate = `${base}-${Date.now().toString(36)}-${counter}${ext}`;
      counter += 1;
    } catch {
      return candidate;
    }
  }
}

export function formatFileRecord(name: string, size: number, mtime: Date): StoredFileRecord {
  const extension = path.extname(name).toLowerCase();
  const policy = getServePolicy(extension);
  return {
    name,
    url: `/files/${encodeURIComponent(name)}`,
    size,
    extension,
    mimeType: policy.contentType,
    category: getFileCategory(extension),
    updatedAt: mtime.toISOString()
  };
}

export async function listStoredFiles(): Promise<StoredFileRecord[]> {
  await ensureFileStorageDir();
  const entries = await readdir(FILE_STORAGE_DIR, { withFileTypes: true });
  const records: StoredFileRecord[] = [];

  for (const entry of entries) {
    if (!entry.isFile() || !isValidStoredFilename(entry.name)) continue;
    const fullPath = resolveSafeStoragePath(entry.name);
    if (!fullPath) continue;
    const fileStat = await stat(fullPath);
    records.push(formatFileRecord(entry.name, fileStat.size, fileStat.mtime));
  }

  records.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  return records;
}

export function resolveSafeFileInDir(baseDir: string, filename: string): string | null {
  if (!isValidStoredFilename(filename)) return null;
  const resolved = path.resolve(baseDir, filename);
  if (!resolved.startsWith(baseDir + path.sep)) return null;
  return resolved;
}

export async function serveFileFromDirectories(rawFilename: string, directories: string[]) {
  let decodedName = rawFilename;
  try {
    decodedName = decodeURIComponent(rawFilename);
  } catch {
    return new NextResponse("Invalid filename", { status: 400 });
  }

  for (const dir of directories) {
    const targetPath = resolveSafeFileInDir(dir, decodedName);
    if (!targetPath) continue;

    try {
      const info = await stat(targetPath);
      if (!info.isFile()) continue;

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
      continue;
    }
  }

  return new NextResponse("Not found", { status: 404 });
}
