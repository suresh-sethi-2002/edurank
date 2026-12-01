import Link from "next/link";

const items = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/colleges", label: "Manage Rankings" },
  { href: "/admin/tools", label: "Manage Tools" },
  { href: "/admin/posts", label: "Articles & Guides" },
  { href: "/admin/settings", label: "Site Settings" }
];

export function AdminNav() {
  return (
    <aside className="admin-sidebar">
      <div style={{ borderBottom: "1px solid rgb(255 255 255 / 10%)", marginBottom: 16, padding: "0 12px 16px" }}>
        <strong style={{ color: "white", display: "block" }}>Admin Panel</strong>
        <span style={{ color: "#9ca3af", fontSize: 12 }}>Study Odisha</span>
      </div>
      <Link href="/admin">Dashboard</Link>
      <Link href="/admin/counselling">Counselling Requests</Link>
      <Link href="/admin/exams">Manage Exams</Link>
      
      <div style={{ marginTop: 24, marginBottom: 8, fontSize: 12, fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 1 }}>College Portal</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingLeft: 12, borderLeft: "2px solid #eee" }}>
        <Link href="/admin/colleges" style={{ fontSize: 14 }}>All Colleges</Link>
        <Link href="/admin/colleges/new" style={{ fontSize: 14 }}>Add New College</Link>
        <Link href="/admin/rankings" style={{ fontSize: 14 }}>Manage Rankings</Link>
      </div><div style={{ marginTop: 16, marginBottom: 8, paddingLeft: 12, fontSize: 12, textTransform: "uppercase", color: "#9ca3af", fontWeight: "bold" }}>
        Tools Section
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4, marginLeft: 12 }}>
        <Link href="/admin/tools" style={{ fontSize: 14 }}>All Tools</Link>
        <Link href="/admin/tools/new" style={{ fontSize: 14 }}>Add New Tool</Link>
        <Link href="/admin/tools/categories" style={{ fontSize: 14 }}>Categories</Link>
        <Link href="/admin/tools/tags" style={{ fontSize: 14 }}>Tags</Link>
      </div>
      <div style={{ marginTop: 16, marginBottom: 8, paddingLeft: 12, fontSize: 12, textTransform: "uppercase", color: "#9ca3af", fontWeight: "bold" }}>
        Articles Section
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4, marginLeft: 12 }}>
        <Link href="/admin/articles" style={{ fontSize: 14 }}>All Articles</Link>
        <Link href="/admin/articles/new" style={{ fontSize: 14 }}>Add New Article</Link>
        <Link href="/admin/categories" style={{ fontSize: 14 }}>Categories</Link>
        <Link href="/admin/tags" style={{ fontSize: 14 }}>Tags</Link>
      </div>

      <div style={{ marginTop: 16 }}>
        <Link href="/admin/files">File Management</Link>
        <Link href="/admin/site-content">Site Content</Link>
        <Link href="/admin/settings">Site Settings</Link>
        <Link href="/admin/users">Admin Users</Link>
      </div>
      <Link href="/" style={{ marginTop: 20 }}>View Site</Link>
      <form action="/api/admin/logout" method="post" style={{ marginTop: 12 }}>
        <button className="btn btn-outline" style={{ width: "100%" }} type="submit">Logout</button>
      </form>
    </aside>
  );
}
