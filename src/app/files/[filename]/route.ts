import { FILE_STORAGE_DIR, PUBLIC_UPLOADS_DIR, serveFileFromDirectories } from "@/lib/file-storage";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  return serveFileFromDirectories(filename, [FILE_STORAGE_DIR, PUBLIC_UPLOADS_DIR]);
}
