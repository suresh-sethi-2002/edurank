"use client";

import { useRef, useState, useEffect } from "react";
import { slugify } from "@/lib/format";
import { getSaveErrorMessage } from "@/lib/form-errors";
import { useRouter } from "next/navigation";

type Category = { id: string, name: string };
type Tag = { id: string, name: string };

type ArticleForm = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  authorName: string;
  status: string;
  coverIcon: string;
  coverImage: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  language: string;
  isActive: boolean;
  tags?: string; // string for simplicity or comma separated
};

import RichTextEditor from "./RichTextEditor";

export function ArticleEditor({ initialArticle, categories = [], tags = [] }: { initialArticle?: any, categories?: Category[], tags?: Tag[] }) {
  const router = useRouter();
  const [form, setForm] = useState<ArticleForm>(initialArticle || {
    title: "",
    slug: "",
    excerpt: "",
    content: "<p>Write your article content here...</p>",
    category: "",
    authorName: "Study Odisha Editorial",
    status: "DRAFT",
    coverIcon: "BookOpen",
    coverImage: "",
    metaTitle: "",
    metaDescription: "",
    metaKeywords: "",
    language: "English",
    isActive: true,
    tags: ""
  });
  const [message, setMessage] = useState("");
  const [bannerUploading, setBannerUploading] = useState(false);
  const [bannerError, setBannerError] = useState("");
  const bannerInputRef = useRef<HTMLInputElement>(null);

  function updateForm(next: Partial<ArticleForm>) {
    setForm((current) => ({ ...current, ...next }));
  }

  async function uploadImage(file: File) {
    setBannerUploading(true);
    setBannerError("");
    try {
      const data = new FormData();
      data.append("file", file);
      const response = await fetch("/api/uploads", { method: "POST", body: data });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        const errText = typeof result?.error === "string"
          ? result.error
          : "Image upload failed. Use JPG, PNG, WEBP, or GIF under 15MB.";
        setBannerError(errText);
        setMessage(errText);
        return null;
      }
      return result.url as string;
    } catch {
      const errText = "Network error while uploading image.";
      setBannerError(errText);
      setMessage(errText);
      return null;
    } finally {
      setBannerUploading(false);
    }
  }

  async function setBanner(file?: File) {
    if (!file) return;
    const url = await uploadImage(file);
    if (url) {
      updateForm({ coverImage: url });
      if (bannerInputRef.current) bannerInputRef.current.value = "";
    }
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = form.content;
    const payload = {
      ...form,
      content,
      slug: form.slug || slugify(form.title),
      excerpt: form.excerpt || content.replace(/<[^>]+>/g, " ").trim().slice(0, 160)
    };

    const isEdit = !!form.id;
    const url = isEdit ? `/api/posts/${form.id}` : "/api/posts";

    const response = await fetch(url, {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      setMessage(await getSaveErrorMessage(response, "Please check title, content, category, author, and SEO fields."));
      return;
    }

    setMessage("Article saved successfully.");
    router.push("/admin/articles");
    router.refresh();
  }

  return (
    <div>
      <div className="section-heading">
        <div>
          <span className="tag">Content CMS</span>
          <h1>{form.id ? "Edit Article" : "Create Article"}</h1>
          <p>Write, format, upload images, publish, and manage article SEO.</p>
        </div>
      </div>

      <form className="editor-shell" onSubmit={save}>
        <div className="editor-row">
          <label>Title *</label>
          <input
            className="form-input"
            value={form.title}
            onChange={(event) => updateForm({ title: event.target.value, slug: form.slug || slugify(event.target.value) })}
            required
          />
        </div>
        <div className="editor-row">
          <label>Permalink (Slug)</label>
          <input className="form-input" value={form.slug} onChange={(event) => updateForm({ slug: slugify(event.target.value) })} />
        </div>
        <div className="editor-row">
          <label>Excerpt *</label>
          <textarea className="form-textarea" rows={2} value={form.excerpt} onChange={(event) => updateForm({ excerpt: event.target.value })} required />
        </div>
        <div className="editor-row editor-row-top">
          <label>Content *</label>
          <div style={{ flex: 1, minWidth: 0 }}>
            <RichTextEditor value={form.content} onChange={(content) => updateForm({ content })} />
          </div>
        </div>

        <div className="editor-row">
          <label>Feature Image</label>
          <div style={{ display: "grid", gap: 10 }}>
            {form.coverImage ? (
              <img alt="Current banner" className="banner-preview" src={form.coverImage} />
            ) : (
              <span className="muted">No photo found</span>
            )}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <input accept="image/*" hidden ref={bannerInputRef} type="file" onChange={(event) => setBanner(event.target.files?.[0])} />
              <button
                className="btn btn-outline"
                type="button"
                disabled={bannerUploading}
                onClick={() => bannerInputRef.current?.click()}
              >
                {bannerUploading ? "Uploading..." : "Choose File"}
              </button>
              {form.coverImage ? (
                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={() => updateForm({ coverImage: "" })}
                >
                  Remove
                </button>
              ) : null}
            </div>
            <input
              className="form-input"
              placeholder="Or paste image URL from File Management (/files/... or https://...)"
              value={form.coverImage}
              onChange={(event) => {
                setBannerError("");
                updateForm({ coverImage: event.target.value });
              }}
            />
            {bannerError ? (
              <span style={{ color: "#b91c1c", fontSize: 13, fontWeight: 600 }}>{bannerError}</span>
            ) : null}
          </div>
        </div>

        <div className="editor-row">
          <label>Category</label>
          <select className="form-select" value={form.category} onChange={(event) => updateForm({ category: event.target.value })} required>
            <option value="">Select Category...</option>
            {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            {categories.length === 0 && <option value="Guide">Guide (Default)</option>}
          </select>
        </div>
        
        <div className="editor-row">
          <label>Tags (Comma separated)</label>
          <input className="form-input" value={form.tags || ""} onChange={(event) => updateForm({ tags: event.target.value })} />
        </div>

        <div className="editor-row">
          <label>Meta Title</label>
          <input className="form-input" value={form.metaTitle} onChange={(event) => updateForm({ metaTitle: event.target.value })} />
        </div>
        <div className="editor-row">
          <label>Meta Description</label>
          <textarea className="form-textarea" rows={2} value={form.metaDescription} onChange={(event) => updateForm({ metaDescription: event.target.value })} />
        </div>
        <div className="editor-row">
          <label>Meta Keyword</label>
          <textarea className="form-textarea" rows={2} value={form.metaKeywords} onChange={(event) => updateForm({ metaKeywords: event.target.value })} />
        </div>
        
        <div className="editor-row">
          <label>Author</label>
          <input className="form-input" value={form.authorName} onChange={(event) => updateForm({ authorName: event.target.value })} required />
        </div>
        <div className="editor-row">
          <label>Language</label>
          <select className="form-select" value={form.language} onChange={(event) => updateForm({ language: event.target.value })}>
            <option>English</option>
            <option>Hindi</option>
            <option>Odia</option>
          </select>
        </div>
        <div className="editor-row">
          <label>Active Page</label>
          <select className="form-select" value={form.isActive ? "Yes" : "No"} onChange={(event) => updateForm({ isActive: event.target.value === "Yes" })}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </div>
        <div className="editor-row">
          <label>Publish Status</label>
          <select className="form-select" value={form.status} onChange={(event) => updateForm({ status: event.target.value })}>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
        <div className="editor-row">
          <span />
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary" type="submit">{form.id ? "Update" : "Publish"}</button>
            <button className="btn btn-outline" type="button" onClick={() => router.push("/admin/articles")}>Cancel</button>
          </div>
        </div>
        {message ? <p className="editor-message">{message}</p> : null}
      </form>
    </div>
  );
}
