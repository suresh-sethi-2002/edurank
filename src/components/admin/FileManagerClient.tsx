"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FileCategory, StoredFileRecord } from "@/lib/file-storage";

type FilterValue = "all" | FileCategory;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function getExtensionBadge(file: StoredFileRecord): string {
  const clean = file.extension.replace(/^\./, "").toUpperCase();
  return clean || "FILE";
}

function getCategoryLabel(category: FileCategory): string {
  switch (category) {
    case "image":
      return "Image";
    case "pdf":
      return "PDF";
    case "document":
      return "Document";
    case "media":
      return "Media";
    case "archive":
      return "Archive";
    default:
      return "Other";
  }
}

export function FileManagerClient({
  initialFiles,
  fallbackOrigin
}: {
  initialFiles: StoredFileRecord[];
  fallbackOrigin: string;
}) {
  const [files, setFiles] = useState<StoredFileRecord[]>(initialFiles);
  const [origin, setOrigin] = useState<string>(fallbackOrigin);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [customName, setCustomName] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<FilterValue>("all");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [deletingName, setDeletingName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin) {
      setOrigin(window.location.origin);
    }
  }, []);

  function fullUrlFor(file: StoredFileRecord): string {
    return `${origin}${file.url}`;
  }

  async function refreshFiles() {
    const response = await fetch("/api/files", { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json();
    if (Array.isArray(data.files)) {
      setFiles(data.files);
    }
  }

  async function handleUpload(filesToUpload: File[]) {
    if (filesToUpload.length === 0) return;

    setUploading(true);
    setStatusMessage(null);

    try {
      const formData = new FormData();
      for (const item of filesToUpload) {
        formData.append("file", item);
      }
      if (filesToUpload.length === 1 && customName.trim()) {
        formData.append("customName", customName.trim());
      }

      const response = await fetch("/api/files", {
        method: "POST",
        body: formData
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatusMessage({
          type: "error",
          text: result.error || "Upload failed. Please try again."
        });
        return;
      }

      const uploadedList: StoredFileRecord[] = Array.isArray(result.uploaded) ? result.uploaded : [];
      setSelectedFiles([]);
      setCustomName("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      await refreshFiles();

      setStatusMessage({
        type: "success",
        text:
          uploadedList.length === 1
            ? `Uploaded "${uploadedList[0].name}". Ready to copy and paste its link.`
            : `Uploaded ${uploadedList.length} files successfully.`
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network error while uploading. Please try again."
      });
    } finally {
      setUploading(false);
    }
  }

  async function copyText(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 2000);
  }

  async function handleDelete(filename: string) {
    setDeletingName(filename);
    setStatusMessage(null);

    try {
      const response = await fetch(`/api/files/${encodeURIComponent(filename)}`, {
        method: "DELETE"
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatusMessage({
          type: "error",
          text: result.error || `Could not delete "${filename}".`
        });
        return;
      }

      setFiles((current) => current.filter((item) => item.name !== filename));
      setConfirmDelete(null);
      setStatusMessage({
        type: "success",
        text: `Removed "${filename}".`
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: `Network error while deleting "${filename}".`
      });
    } finally {
      setDeletingName(null);
    }
  }

  const counts = useMemo(() => {
    const map: Record<FilterValue, number> = {
      all: files.length,
      image: 0,
      pdf: 0,
      document: 0,
      media: 0,
      archive: 0,
      other: 0
    };
    for (const file of files) {
      map[file.category] += 1;
    }
    return map;
  }, [files]);

  const filteredFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return files.filter((file) => {
      if (categoryFilter !== "all" && file.category !== categoryFilter) return false;
      if (q && !file.name.toLowerCase().includes(q) && !file.extension.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [files, search, categoryFilter]);

  const totalSize = useMemo(() => files.reduce((sum, file) => sum + file.size, 0), [files]);

  const filterTabs: { value: FilterValue; label: string }[] = [
    { value: "all", label: `All (${counts.all})` },
    { value: "image", label: `Pictures (${counts.image})` },
    { value: "pdf", label: `PDFs (${counts.pdf})` },
    { value: "document", label: `Documents (${counts.document})` },
    { value: "media", label: `Media (${counts.media})` },
    { value: "archive", label: `Archives (${counts.archive})` },
    { value: "other", label: `Other (${counts.other})` }
  ];

  return (
    <div style={{ display: "grid", gap: 24 }}>
      {/* Upload Card */}
      <div className="form-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 18 }}>Upload Files</h2>
            <p className="muted" style={{ fontSize: 13 }}>
              Upload pictures, PDFs, documents, archives, or any other file type (up to 50 MB per file).
            </p>
          </div>
          <span className="badge badge-blue">
            {files.length} {files.length === 1 ? "file" : "files"} stored ({formatBytes(totalSize)})
          </span>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const dropped = Array.from(e.dataTransfer.files || []);
            if (dropped.length > 0) {
              setSelectedFiles(dropped);
            }
          }}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          style={{
            border: `2px dashed ${isDragging ? "var(--primary, #2563eb)" : "#cbd5e1"}`,
            borderRadius: 12,
            padding: "28px 20px",
            textAlign: "center",
            cursor: "pointer",
            background: isDragging ? "#eff6ff" : "#f8fafc",
            transition: "all 0.15s ease"
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            style={{ display: "none" }}
            onChange={(e) => {
              const chosen = Array.from(e.target.files || []);
              setSelectedFiles(chosen);
              setStatusMessage(null);
            }}
          />
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>
            Click to select files or drag &amp; drop them here
          </div>
          <div className="muted" style={{ fontSize: 13 }}>
            Supports PNG, JPG, WEBP, SVG, PDF, DOC/DOCX, XLS/XLSX, ZIP, MP4, and any other format
          </div>
        </div>

        {selectedFiles.length > 0 && (
          <div style={{ marginTop: 16, padding: 16, border: "1px solid var(--border)", borderRadius: 10, background: "#ffffff" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 12 }}>
              <strong style={{ fontSize: 14 }}>
                Selected ({selectedFiles.length}):{" "}
                {selectedFiles.map((f) => `${f.name} (${formatBytes(f.size)})`).join(", ")}
              </strong>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: "4px 10px", fontSize: 12 }}
                onClick={() => {
                  setSelectedFiles([]);
                  setCustomName("");
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
              >
                Clear
              </button>
            </div>

            {selectedFiles.length === 1 && (
              <label className="form-field" style={{ marginBottom: 12 }}>
                <span>Optional File Name (without extension)</span>
                <input
                  className="form-input"
                  type="text"
                  placeholder="e.g. kiit-admission-brochure-2026"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                />
              </label>
            )}

            <button
              type="button"
              className="btn btn-primary"
              disabled={uploading}
              onClick={() => handleUpload(selectedFiles)}
            >
              {uploading ? "Uploading..." : `Upload ${selectedFiles.length === 1 ? "File" : `${selectedFiles.length} Files`}`}
            </button>
          </div>
        )}

        {statusMessage && (
          <p
            role="status"
            style={{
              marginTop: 14,
              padding: "10px 14px",
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 600,
              background: statusMessage.type === "success" ? "#dcfce7" : "#fee2e2",
              color: statusMessage.type === "success" ? "#166534" : "#991b1b"
            }}
          >
            {statusMessage.text}
          </p>
        )}
      </div>

      {/* File Library */}
      <div className="admin-panel" style={{ padding: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {filterTabs.map((tab) => {
              const active = categoryFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setCategoryFilter(tab.value)}
                  className={active ? "btn btn-primary" : "btn btn-outline"}
                  style={{ padding: "6px 12px", fontSize: 13 }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <input
            type="search"
            className="form-input"
            placeholder="Search by file name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: 260 }}
          />
        </div>

        <div style={{ overflowX: "auto" }}>
          <table className="admin-table" aria-label="Uploaded files">
            <thead>
              <tr>
                <th scope="col">Preview</th>
                <th scope="col">File Name</th>
                <th scope="col">Type / Size</th>
                <th scope="col">Copyable Link</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredFiles.map((file) => {
                const fullUrl = fullUrlFor(file);
                const fullKey = `full:${file.name}`;
                const pathKey = `path:${file.name}`;

                return (
                  <tr key={file.name}>
                    <td style={{ width: 76 }}>
                      {file.category === "image" ? (
                        <img
                          src={file.url}
                          alt={file.name}
                          style={{
                            width: 56,
                            height: 56,
                            objectFit: "cover",
                            borderRadius: 8,
                            border: "1px solid var(--border)",
                            display: "block"
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 56,
                            height: 56,
                            borderRadius: 8,
                            border: "1px solid var(--border)",
                            background: file.category === "pdf" ? "#fef2f2" : "#f1f5f9",
                            color: file.category === "pdf" ? "#b91c1c" : "#334155",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 11,
                            fontWeight: 800,
                            letterSpacing: 0.5
                          }}
                        >
                          {getExtensionBadge(file)}
                        </div>
                      )}
                    </td>

                    <td>
                      <div style={{ fontWeight: 700, wordBreak: "break-word" }}>{file.name}</div>
                      <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                        Updated {formatTimestamp(file.updatedAt)}
                      </div>
                    </td>

                    <td style={{ whiteSpace: "nowrap" }}>
                      <span className="badge badge-blue" style={{ marginRight: 6 }}>
                        {getCategoryLabel(file.category)}
                      </span>
                      <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                        {formatBytes(file.size)}
                      </div>
                    </td>

                    <td style={{ minWidth: 280 }}>
                      <input
                        className="form-input"
                        type="text"
                        readOnly
                        value={fullUrl}
                        onFocus={(e) => e.currentTarget.select()}
                        aria-label={`Link for ${file.name}`}
                        style={{ fontSize: 12, padding: "6px 10px", marginBottom: 6 }}
                      />
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ padding: "5px 10px", fontSize: 12 }}
                          onClick={() => copyText(fullUrl, fullKey)}
                        >
                          {copiedKey === fullKey ? "Copied Link!" : "Copy Link"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: "5px 10px", fontSize: 12 }}
                          onClick={() => copyText(file.url, pathKey)}
                        >
                          {copiedKey === pathKey ? "Copied Path!" : "Copy Path"}
                        </button>
                        <a
                          href={file.url}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline"
                          style={{ padding: "5px 10px", fontSize: 12 }}
                        >
                          Open
                        </a>
                      </div>
                    </td>

                    <td style={{ whiteSpace: "nowrap" }}>
                      {confirmDelete === file.name ? (
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          <button
                            type="button"
                            className="btn"
                            disabled={deletingName === file.name}
                            onClick={() => handleDelete(file.name)}
                            style={{
                              padding: "6px 10px",
                              fontSize: 12,
                              background: "#dc2626",
                              color: "white",
                              border: "none"
                            }}
                          >
                            {deletingName === file.name ? "Removing..." : "Confirm"}
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: "6px 10px", fontSize: 12 }}
                            onClick={() => setConfirmDelete(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: "6px 12px", fontSize: 12, color: "#dc2626", borderColor: "#fecaca" }}
                          onClick={() => setConfirmDelete(file.name)}
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filteredFiles.length === 0 && (
                <tr>
                  <td colSpan={5} className="muted" style={{ textAlign: "center", padding: 32 }}>
                    {files.length === 0
                      ? "No files uploaded yet. Use the upload box above to add images, PDFs, or any other file."
                      : "No files match your search or category filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
