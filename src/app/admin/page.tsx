import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [
    toolCount, 
    postCount, 
    collegeCount, 
    subscriberCount, 
    totalViews, 
    recentTools, 
    recentArticles, 
    recentColleges
  ] = await Promise.all([
    prisma.academicTool.count(),
    prisma.article.count(),
    prisma.college.count(),
    prisma.newsletterSubscriber.count(),
    prisma.academicTool.aggregate({ _sum: { views: true } }),
    prisma.academicTool.findMany({ orderBy: { createdAt: "desc" }, take: 4 }),
    prisma.article.findMany({ orderBy: { createdAt: "desc" }, take: 4 }),
    prisma.college.findMany({ orderBy: { createdAt: "desc" }, take: 4 })
  ]);

  const viewsCount = totalViews._sum.views || 0;

  return (
    <div>
      <div className="section-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span className="tag">Admin Overview</span>
          <h1>Common Dashboard</h1>
          <p>Monitor your entire system: Rankings, Articles, Tools, and Users.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        {[
          { label: "Total Colleges", value: collegeCount, icon: "M22 10v6M2 10l10-5 10 5-10 5z", color: "#f97316", bg: "#fff7ed" },
          { label: "Total Tools", value: toolCount, icon: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z", color: "#6366f1", bg: "#e0e7ff" },
          { label: "Articles", value: postCount, icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6", color: "#3b82f6", bg: "#dbeafe" },
          { label: "Subscribers", value: subscriberCount, icon: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", color: "#10b981", bg: "#d1fae5" },
          { label: "Tool Views", value: (viewsCount > 1000 ? (viewsCount / 1000).toFixed(1) + 'K' : viewsCount), icon: "M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z", color: "#ec4899", bg: "#fce7f3" }
        ].map((item, idx) => (
          <div className="card" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16 }} key={idx}>
            <div style={{ background: item.bg, color: item.color, width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={item.icon} /></svg>
            </div>
            <div>
              <div className="muted" style={{ fontSize: 13, fontWeight: 600 }}>{item.label}</div>
              <h2 style={{ fontSize: 24, marginTop: 4 }}>{item.value}</h2>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
        <div className="admin-panel" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 18 }}>Recent Colleges</h2>
            <Link href="/admin/colleges" className="btn btn-outline" style={{ padding: '4px 8px', fontSize: 12 }}>View All</Link>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>College Name</th>
                <th>Rank / Score</th>
              </tr>
            </thead>
            <tbody>
              {recentColleges.map((college) => (
                <tr key={college.id}>
                  <td style={{ fontWeight: 600 }}>{college.name}</td>
                  <td>#{college.rank} ({college.rankingScore})</td>
                </tr>
              ))}
              {recentColleges.length === 0 && <tr><td colSpan={2} className="muted">No colleges yet.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="admin-panel" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 18 }}>Recent Articles</h2>
            <Link href="/admin/articles" className="btn btn-outline" style={{ padding: '4px 8px', fontSize: 12 }}>View All</Link>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentArticles.map((article) => (
                <tr key={article.id}>
                  <td style={{ fontWeight: 600 }}>{article.title}</td>
                  <td><span className="badge badge-blue">{article.status}</span></td>
                </tr>
              ))}
              {recentArticles.length === 0 && <tr><td colSpan={2} className="muted">No articles yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginBottom: 24 }}>
        <div className="admin-panel" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 18 }}>Recent Tools</h2>
            <Link href="/admin/tools" className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 12 }}>View All Tools</Link>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Tool Name</th>
                <th>Category</th>
                <th>Views</th>
              </tr>
            </thead>
            <tbody>
              {recentTools.map((tool) => (
                <tr key={tool.id}>
                  <td style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: tool.accentColor || '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{tool.icon || '🚀'}</div>
                    <span style={{ fontWeight: 600 }}>{tool.name}</span>
                  </td>
                  <td>{tool.category}</td>
                  <td>{tool.views > 1000 ? (tool.views / 1000).toFixed(1) + 'K' : tool.views}</td>
                </tr>
              ))}
              {recentTools.length === 0 && (
                <tr><td colSpan={3} style={{ textAlign: 'center', padding: 24 }} className="muted">No tools added yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="admin-panel" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 18, marginBottom: 20 }}>Quick Actions</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
            {[
              { label: "Add New College", desc: "Create new college profile", icon: "M22 10v6M2 10l10-5 10 5-10 5z", color: "#f97316", bg: "#fff7ed", href: "/admin/colleges/new" },
              { label: "Add New Tool", desc: "Create a new tool", icon: "M12 5v14M5 12h14", color: "#ef4444", bg: "#fee2e2", href: "/admin/tools/new" },
              { label: "Add Article", desc: "Write new article", icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", color: "#8b5cf6", bg: "#ede9fe", href: "/admin/articles/new" },
              { label: "Site Settings", desc: "Configure website", icon: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", color: "#475569", bg: "#f1f5f9", href: "/admin/settings" }
            ].map((action, idx) => (
              <Link href={action.href} key={idx} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, border: '1px solid var(--border)', background: '#fafafa', transition: 'all 0.2s' }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: action.bg, color: action.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={action.icon}/></svg>
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--heading)' }}>{action.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>{action.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
