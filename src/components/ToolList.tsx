"use client";

import Link from "next/link";
import { useState, useMemo } from "react";

type ToolRecord = {
  id: string;
  name: string;
  slug: string;
  category: string;
  status: string;
  isActive: boolean;
  isFeatured: boolean;
  icon: string;
  accentColor: string;
  views: number;
  createdAt: string;
};

export function ToolList({ initialTools }: { initialTools: ToolRecord[] }) {
  const [tools, setTools] = useState(initialTools);
  const [filter, setFilter] = useState("");

  const sortedTools = useMemo(
    () => [...tools]
      .filter(a => a.name.toLowerCase().includes(filter.toLowerCase()) || a.category.toLowerCase().includes(filter.toLowerCase()))
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
    [tools, filter]
  );

  async function remove(id: string) {
    if (!window.confirm("Are you sure you want to delete this tool?")) return;
    const response = await fetch(`/api/tools/${id}`, { method: "DELETE" });
    if (response.ok) {
      setTools(tools.filter((tool) => tool.id !== id));
    }
  }

  async function toggleStatus(id: string, current: boolean, field: 'isActive' | 'isFeatured') {
    const response = await fetch(`/api/tools/${id}`, { 
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !current }) 
    });
    // This assumes the API can handle partial updates if validation passes,
    // but our toolSchema requires all fields for PUT. 
    // Actually, Next.js server actions might be better, or we just reload.
    // Given the generic API, we might just reload the page or do a full update.
    if (response.ok) {
        window.location.reload();
    }
  }

  return (
    <div>
      <div className="section-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span className="tag">Tools CMS</span>
          <h1>All Tools</h1>
          <p>Manage your dynamic tools, filter, edit or delete them.</p>
        </div>
        <Link className="btn btn-primary" href="/admin/tools/new">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          <span style={{ marginLeft: 8 }}>Add New Tool</span>
        </Link>
      </div>

      <div className="admin-panel" style={{ marginTop: 24, padding: 16 }}>
        <input 
          className="form-input" 
          placeholder="Filter by name or category..." 
          value={filter} 
          onChange={e => setFilter(e.target.value)}
          style={{ marginBottom: 16, maxWidth: 300 }}
        />
        <table className="admin-table">
          <thead>
            <tr>
              <th>Tool</th>
              <th>Category</th>
              <th>Status</th>
              <th>Added On</th>
              <th>Views</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedTools.map((tool) => (
              <tr key={tool.id}>
                <td style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: tool.accentColor || '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{tool.icon || '🚀'}</div>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--heading)' }}>{tool.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>/{tool.slug}</div>
                  </div>
                  {tool.isFeatured && <span style={{ fontSize: 10, background: '#fef08a', color: '#854d0e', padding: '2px 6px', borderRadius: 4, fontWeight: 'bold' }}>Featured</span>}
                </td>
                <td>{tool.category}</td>
                <td>
                  <span className={tool.isActive ? "badge badge-green" : "badge"}>
                    {tool.isActive ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td>{new Date(tool.createdAt).toLocaleDateString()}</td>
                <td>{tool.views > 1000 ? (tool.views / 1000).toFixed(1) + 'K' : tool.views}</td>
                <td>
                  <div style={{ display: "flex", gap: 8 }}>
                    <Link className="btn btn-outline" style={{ padding: '6px 12px' }} href={`/admin/tools/${tool.id}`}>Edit</Link>
                    <button className="btn" style={{ background: "#fee2e2", color: "var(--danger)", padding: '6px 12px' }} type="button" onClick={() => remove(tool.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {sortedTools.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: 24 }} className="muted">No tools found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
