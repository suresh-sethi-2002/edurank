import Link from "next/link";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminCollegesPage() {
  const colleges = await prisma.college.findMany({ orderBy: { rank: "asc" } });

  return (
    <div>
      <div className="section-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <span className="tag">Admin</span>
          <h1>Colleges Management</h1>
          <p>Manage college listings and rankings.</p>
        </div>
        <Link href="/admin/colleges/new" className="btn btn-primary">
          Add New College
        </Link>
      </div>

      <div className="admin-panel" style={{ marginTop: 24 }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>College</th>
              <th>Score</th>
              <th>Location</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {colleges.map((college) => (
              <tr key={college.id}>
                <td>
                  <span className="badge" style={{ background: "var(--accent)", color: "white" }}>
                    #{college.rank || "-"}
                  </span>
                </td>
                <td>
                  <strong>{college.name}</strong>
                  <br />
                  <small className="muted">{college.type}</small>
                </td>
                <td>{college.rankingScore}</td>
                <td>{college.city}, {college.state}</td>
                <td>
                  <div style={{ display: "flex", gap: 8 }}>
                    <Link href={`/admin/colleges/${college.id}`} className="btn btn-outline">
                      Edit
                    </Link>
                    <button className="btn" style={{ background: "#fee2e2", color: "var(--danger)" }}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {colleges.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: "2rem" }}>
                  No colleges found. Add one to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
