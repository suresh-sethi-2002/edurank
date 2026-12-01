import { headers } from "next/headers";
import { requireAdmin } from "@/lib/admin-auth";
import { listStoredFiles } from "@/lib/file-storage";
import { FileManagerClient } from "@/components/admin/FileManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminFilesPage() {
  await requireAdmin();
  const [files, headerList] = await Promise.all([listStoredFiles(), headers()]);

  const host = headerList.get("x-forwarded-host") || headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") || (process.env.NODE_ENV === "production" ? "https" : "http");
  const fallbackOrigin = host
    ? `${proto}://${host}`
    : (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  return (
    <div>
      <div className="section-heading">
        <div>
          <span className="tag">Media &amp; Assets</span>
          <h1>File Management</h1>
          <p>
            Upload pictures, PDFs, documents, or any other files, then copy their link to use anywhere on Study Odisha.
          </p>
        </div>
      </div>
      <FileManagerClient initialFiles={files} fallbackOrigin={fallbackOrigin} />
    </div>
  );
}
