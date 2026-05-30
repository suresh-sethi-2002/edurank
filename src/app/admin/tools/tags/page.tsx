"use client";

import { useState, useEffect } from "react";

export default function TagManager() {
  const [tags, setTags] = useState<{id: string, name: string, slug: string}[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  useEffect(() => {
    fetch("/api/tags").then(res => res.json()).then(setTags);
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug })
    });
    if (res.ok) {
      const data = await res.json();
      setTags([data, ...tags]);
      setName(""); setSlug("");
    } else {
      alert("Failed to add tag.");
    }
  }

  async function remove(id: string) {
    if (!confirm("Are you sure?")) return;
    const res = await fetch(`/api/tags/${id}`, { method: "DELETE" });
    if (res.ok) {
      setTags(tags.filter(c => c.id !== id));
    }
  }

  return (
    <div>
      <div className="section-heading">
        <div>
          <span className="tag">Tools CMS</span>
          <h1>Manage Tags</h1>
          <p>Create and organize universal tags for your tools.</p>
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
        <button type="submit" className="btn btn-primary" style={{ marginTop: 16 }}>Add Tag</button>
      </form>

      <div className="admin-panel">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Slug</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tags.map(c => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.slug}</td>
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
