"use client";

import Link from "next/link";
import { useState, useMemo } from "react";

type ArticleRecord = {
  id: string;
  title: string;
  slug: string;
  status: string;
  isActive: boolean;
  updatedAt: string;
};

export function ArticleList({ initialArticles }: { initialArticles: ArticleRecord[] }) {
  const [articles, setArticles] = useState(initialArticles);
  const [filter, setFilter] = useState("");

  const sortedArticles = useMemo(
    () => [...articles]
      .filter(a => a.title.toLowerCase().includes(filter.toLowerCase()))
      .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))),
    [articles, filter]
  );

  async function remove(id: string) {
    if (!window.confirm("Are you sure you want to delete this article?")) return;
    const response = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (response.ok) {
      setArticles(articles.filter((article) => article.id !== id));
    }
  }

  return (
    <div>
      <div className="section-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span className="tag">Content CMS</span>
          <h1>All Articles</h1>
          <p>Manage your existing articles, filter, edit or delete them.</p>
        </div>
        <Link className="btn btn-primary" href="/admin/articles/new">Add New Article</Link>
      </div>

      <div className="admin-panel" style={{ marginTop: 24, padding: 16 }}>
        <input 
          className="form-input" 
          placeholder="Filter by title..." 
          value={filter} 
          onChange={e => setFilter(e.target.value)}
          style={{ marginBottom: 16, maxWidth: 300 }}
        />
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Slug</th>
              <th>Status</th>
              <th>Active</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedArticles.map((article) => (
              <tr key={article.id}>
                <td>{article.title}</td>
                <td>{article.slug}</td>
                <td><span className="badge">{article.status}</span></td>
                <td>{article.isActive ? "Yes" : "No"}</td>
                <td>
                  <div style={{ display: "flex", gap: 8 }}>
                    <Link className="btn btn-outline" href={`/admin/articles/${article.id}`}>Edit</Link>
                    <button className="btn" style={{ background: "#fee2e2", color: "var(--danger)" }} type="button" onClick={() => remove(article.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {sortedArticles.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: 24 }} className="muted">No articles found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
