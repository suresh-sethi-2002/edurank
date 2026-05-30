"use client";

import { useState, useEffect } from "react";

export default function ToolCategoryManager() {
  const [categories, setCategories] = useState<{id: string, name: string, slug: string, icon: string | null, color: string | null, description: string | null}[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [icon, setIcon] = useState("");
  const [color, setColor] = useState("#3b82f6");
  const [description, setDescription] = useState("");

  useEffect(() => {
    fetch("/api/toolCategories").then(res => res.json()).then(setCategories);
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/toolCategories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug, icon, color, description })
    });
    if (res.ok) {
      const data = await res.json();
      setCategories([data, ...categories]);
      setName(""); setSlug(""); setIcon(""); setDescription("");
    } else {
      alert("Failed to add category.");
    }
  }

  async function remove(id: string) {
    if (!confirm("Are you sure?")) return;
    const res = await fetch(`/api/toolCategories/${id}`, { method: "DELETE" });
    if (res.ok) {
      setCategories(categories.filter(c => c.id !== id));
    }
  }

  return (
    <div>
      <div className="section-heading">
        <div>
          <span className="tag">Tools CMS</span>
          <h1>Tool Categories</h1>
          <p>Create and organize categories (e.g. PDF Tools, AI Tools) for your platform.</p>
        </div>
      </div>
      
      <form onSubmit={add} className="admin-panel" style={{ padding: 16, marginBottom: 24 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="editor-row">
            <label>Category Name</label>
            <input className="form-input" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="editor-row">
            <label>Slug (optional)</label>
            <input className="form-input" value={slug} onChange={e => setSlug(e.target.value)} />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
          <div className="editor-row">
            <label>Icon (Emoji/SVG)</label>
            <input className="form-input" value={icon} onChange={e => setIcon(e.target.value)} />
          </div>
          <div className="editor-row">
            <label>Theme Color</label>
            <input type="color" value={color} onChange={e => setColor(e.target.value)} />
          </div>
        </div>
        <div className="editor-row" style={{ marginTop: 16 }}>
          <label>Description</label>
          <input className="form-input" value={description} onChange={e => setDescription(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary" style={{ marginTop: 16 }}>Add Tool Category</button>
      </form>

      <div className="admin-panel">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Icon / Name</th>
              <th>Slug</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(c => (
              <tr key={c.id}>
                <td style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 6, background: c.color || '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.icon || '📂'}</div>
                    <span style={{ fontWeight: 600 }}>{c.name}</span>
                </td>
                <td>{c.slug}</td>
                <td>{c.description || "-"}</td>
                <td>
                  <button className="btn" style={{ background: "#fee2e2", color: "var(--danger)", padding: '4px 10px' }} onClick={() => remove(c.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
