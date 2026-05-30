"use client";

import { useState, useEffect } from "react";

export default function CategoryManager() {
  const [categories, setCategories] = useState<{id: string, name: string, slug: string, description: string | null}[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    fetch("/api/categories").then(res => res.json()).then(setCategories);
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug, description })
    });
    if (res.ok) {
      const data = await res.json();
      setCategories([data, ...categories]);
      setName(""); setSlug(""); setDescription("");
    } else {
      alert("Failed to add category.");
    }
  }

  async function remove(id: string) {
    if (!confirm("Are you sure?")) return;
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      setCategories(categories.filter(c => c.id !== id));
    }
  }

  return (
    <div>
      <div className="section-heading">
        <div>
          <span className="tag">Content CMS</span>
          <h1>Manage Categories</h1>
          <p>Create and organize categories for your articles.</p>
        </div>
      </div>
      
      <form onSubmit={add} className="admin-panel" style={{ padding: 16, marginBottom: 24 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="editor-row">
            <label>Name</label>
            <input className="form-input" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="editor-row">
            <label>Slug (optional)</label>
            <input className="form-input" value={slug} onChange={e => setSlug(e.target.value)} />
          </div>
        </div>
        <div className="editor-row" style={{ marginTop: 16 }}>
          <label>Description</label>
          <input className="form-input" value={description} onChange={e => setDescription(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary" style={{ marginTop: 16 }}>Add Category</button>
      </form>

      <div className="admin-panel">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Slug</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(c => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.slug}</td>
                <td>{c.description || "-"}</td>
                <td>
                  <button className="btn" style={{ background: "#fee2e2", color: "var(--danger)" }} onClick={() => remove(c.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
