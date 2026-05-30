"use client";

import { useMemo, useState } from "react";

type Field = {
  name: string;
  label: string;
  type?: "text" | "number" | "textarea" | "select" | "checkbox";
  options?: readonly string[];
};

type RecordItem = {
  id: string;
  [key: string]: unknown;
};

export function AdminCrud({
  title,
  endpoint,
  fields,
  initialItems
}: {
  title: string;
  endpoint: string;
  fields: Field[];
  initialItems: RecordItem[];
}) {
  const blank = useMemo(
    () =>
      fields.reduce<Record<string, string | boolean>>((acc, field) => {
        acc[field.name] = field.type === "checkbox" ? false : "";
        return acc;
      }, {}),
    [fields]
  );
  const [items, setItems] = useState(initialItems);
  const [form, setForm] = useState<Record<string, string | boolean>>(blank);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  function edit(item: RecordItem) {
    const next = { ...blank };
    for (const field of fields) {
      const value = item[field.name];
      next[field.name] = field.type === "checkbox" ? Boolean(value) : value == null ? "" : String(value);
    }
    setEditingId(item.id);
    setForm(next);
    setMessage("");
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch(editingId ? `${endpoint}/${editingId}` : endpoint, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    if (!response.ok) {
      setMessage("Please check the form fields. Required data is missing or invalid.");
      return;
    }
    const saved = await response.json();
    setItems(editingId ? items.map((item) => (item.id === editingId ? saved : item)) : [saved, ...items]);
    setForm(blank);
    setEditingId(null);
    setMessage("Saved successfully.");
  }

  async function remove(id: string) {
    const response = await fetch(`${endpoint}/${id}`, { method: "DELETE" });
    if (response.ok) {
      setItems(items.filter((item) => item.id !== id));
      setMessage("Deleted successfully.");
    }
  }

  return (
    <div>
      <div className="section-heading">
        <div>
          <span className="tag">Admin</span>
          <h1>{title}</h1>
          <p>Create, edit, publish, and remove records used by the public website.</p>
        </div>
      </div>
      <form className="form-card" onSubmit={save}>
        <div className="form-grid">
          {fields.map((field) => (
            <label className="form-field" key={field.name}>
              <span>{field.label}</span>
              {field.type === "textarea" ? (
                <textarea
                  className="form-textarea"
                  rows={4}
                  value={String(form[field.name] ?? "")}
                  onChange={(event) => setForm({ ...form, [field.name]: event.target.value })}
                />
              ) : field.type === "select" ? (
                <select
                  className="form-select"
                  value={String(form[field.name] ?? "")}
                  onChange={(event) => setForm({ ...form, [field.name]: event.target.value })}
                >
                  <option value="">Select</option>
                  {field.options?.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              ) : field.type === "checkbox" ? (
                <input
                  checked={Boolean(form[field.name])}
                  onChange={(event) => setForm({ ...form, [field.name]: event.target.checked })}
                  type="checkbox"
                />
              ) : (
                <input
                  className="form-input"
                  type={field.type ?? "text"}
                  value={String(form[field.name] ?? "")}
                  onChange={(event) => setForm({ ...form, [field.name]: event.target.value })}
                />
              )}
            </label>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
          <button className="btn btn-primary" type="submit">{editingId ? "Update" : "Create"}</button>
          {editingId ? (
            <button className="btn btn-outline" type="button" onClick={() => { setEditingId(null); setForm(blank); }}>
              Cancel
            </button>
          ) : null}
        </div>
        {message ? <p className="muted" style={{ marginTop: 12 }}>{message}</p> : null}
      </form>
      <div className="admin-panel" style={{ marginTop: 24 }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Status</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{String(item.name ?? item.title ?? item.key)}</td>
                <td><span className="badge">{String(item.status ?? item.type ?? "active")}</span></td>
                <td>{String(item.updatedAt ?? item.createdAt ?? "").slice(0, 10)}</td>
                <td>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-outline" type="button" onClick={() => edit(item)}>Edit</button>
                    <button className="btn" style={{ background: "#fee2e2", color: "var(--danger)" }} type="button" onClick={() => remove(item.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
