"use client";

import { useState } from "react";
import { slugify } from "@/lib/format";
import { getSaveErrorMessage } from "@/lib/form-errors";
import { useRouter } from "next/navigation";
import RichTextEditor from "./RichTextEditor";

type ToolCategory = { id: string, name: string };

type ToolForm = {
  id?: string;
  key: string;
  name: string;
  slug: string;
  description: string;
  content: string;
  category: string;
  icon: string;
  thumbnail: string;
  tags: string;
  accentColor: string;
  isActive: boolean;
  isFeatured: boolean;
  status: string;
  metaTitle: string;
  metaDescription: string;
  sortOrder: number;
};

export function ToolEditor({ initialTool, categories = [] }: { initialTool?: any, categories?: ToolCategory[] }) {
  const router = useRouter();
  const [form, setForm] = useState<ToolForm>(initialTool || {
    key: "",
    name: "",
    slug: "",
    description: "",
    content: "",
    category: "",
    icon: "🚀",
    thumbnail: "",
    tags: "",
    accentColor: "#3b82f6",
    isActive: true,
    isFeatured: false,
    status: "PUBLISHED",
    metaTitle: "",
    metaDescription: "",
    sortOrder: 0
  });
  const [message, setMessage] = useState("");

  function updateForm(next: Partial<ToolForm>) {
    setForm((current) => ({ ...current, ...next }));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      ...form,
      slug: form.slug || slugify(form.name),
      key: form.key || slugify(form.name).replace(/-/g, '')
    };

    const isEdit = !!form.id;
    const url = isEdit ? `/api/tools/${form.id}` : "/api/tools";

    const response = await fetch(url, {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      setMessage(await getSaveErrorMessage(response, "Please check your inputs. Key and Slug must be unique."));
      return;
    }

    setMessage("Tool saved successfully.");
    router.push("/admin/tools");
    router.refresh();
  }

  return (
    <div>
      <div className="section-heading">
        <div>
          <span className="tag">Tools CMS</span>
          <h1>{form.id ? "Edit Tool" : "Add New Tool"}</h1>
          <p>Create dynamic tools, assign categories, and manage SEO.</p>
        </div>
      </div>

      <form className="editor-shell" onSubmit={save}>
        <div className="editor-row">
          <label>Tool Name *</label>
          <input className="form-input" value={form.name} onChange={(e) => updateForm({ name: e.target.value, slug: form.slug || slugify(e.target.value), key: form.key || slugify(e.target.value).replace(/-/g, '') })} required />
        </div>
        <div className="editor-row">
          <label>Unique Key *</label>
          <input className="form-input" value={form.key} onChange={(e) => updateForm({ key: e.target.value })} required />
        </div>
        <div className="editor-row">
          <label>URL Slug</label>
          <input className="form-input" value={form.slug} onChange={(e) => updateForm({ slug: slugify(e.target.value) })} />
        </div>
        
        <div className="editor-row">
          <label>Category *</label>
          <select className="form-select" value={form.category} onChange={(e) => updateForm({ category: e.target.value })} required>
            <option value="">Select Category...</option>
            {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            {categories.length === 0 && <option value="Uncategorized">Uncategorized</option>}
          </select>
        </div>

        <div className="editor-row">
          <label>Short Description *</label>
          <textarea className="form-textarea" rows={2} value={form.description} onChange={(e) => updateForm({ description: e.target.value })} required />
        </div>

        <div className="editor-row editor-row-top">
          <label>Content (Optional)</label>
          <div style={{ flex: 1, minWidth: 0 }}>
             <RichTextEditor value={form.content} onChange={(content) => updateForm({ content })} />
          </div>
        </div>

        <div className="editor-row">
          <label>Icon (Emoji/SVG)</label>
          <input className="form-input" value={form.icon} onChange={(e) => updateForm({ icon: e.target.value })} required />
        </div>
        
        <div className="editor-row">
          <label>Thumbnail URL</label>
          <input className="form-input" value={form.thumbnail || ""} onChange={(e) => updateForm({ thumbnail: e.target.value })} />
        </div>

        <div className="editor-row">
          <label>Accent Color</label>
          <input type="color" value={form.accentColor} onChange={(e) => updateForm({ accentColor: e.target.value })} />
        </div>
        
        <div className="editor-row">
          <label>Tags</label>
          <input className="form-input" placeholder="e.g. pdf, conversion, fast" value={form.tags || ""} onChange={(e) => updateForm({ tags: e.target.value })} />
        </div>

        <div className="editor-row">
          <label>SEO Meta Title</label>
          <input className="form-input" value={form.metaTitle || ""} onChange={(e) => updateForm({ metaTitle: e.target.value })} />
        </div>
        <div className="editor-row">
          <label>SEO Meta Desc</label>
          <textarea className="form-textarea" rows={2} value={form.metaDescription || ""} onChange={(e) => updateForm({ metaDescription: e.target.value })} />
        </div>

        <div className="editor-row">
          <label>Status</label>
          <select className="form-select" value={form.status} onChange={(e) => updateForm({ status: e.target.value })}>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>

        <div className="editor-row">
          <label>Options</label>
          <div style={{ display: 'flex', gap: 16 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.isActive} onChange={(e) => updateForm({ isActive: e.target.checked })} /> Active
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.isFeatured} onChange={(e) => updateForm({ isFeatured: e.target.checked })} /> Featured
            </label>
          </div>
        </div>

        <div className="editor-row">
          <label>Sort Order</label>
          <input type="number" className="form-input" value={form.sortOrder} onChange={(e) => updateForm({ sortOrder: parseInt(e.target.value) || 0 })} />
        </div>

        <div className="editor-row">
          <span />
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary" type="submit">{form.id ? "Update Tool" : "Publish Tool"}</button>
            <button className="btn btn-outline" type="button" onClick={() => router.push("/admin/tools")}>Cancel</button>
          </div>
        </div>
        {message ? <p className="editor-message">{message}</p> : null}
      </form>
    </div>
  );
}
