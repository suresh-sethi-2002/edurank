"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function AdminRankingsPage() {
  const [colleges, setColleges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);

  useEffect(() => {
    fetchColleges();
  }, []);

  async function fetchColleges() {
    setLoading(true);
    const res = await fetch("/api/colleges");
    if (res.ok) {
      const data = await res.json();
      setColleges(data);
    }
    setLoading(false);
  }

  async function recalculateRankings() {
    if (!confirm("Are you sure you want to recalculate scores and re-assign ranks?")) return;
    setRecalculating(true);
    try {
      const res = await fetch("/api/rankings/recalculate", { method: "POST" });
      if (res.ok) {
        alert("Rankings recalculated successfully!");
        fetchColleges();
      } else {
        alert("Failed to recalculate rankings.");
      }
    } catch (e) {
      alert("Error occurred.");
    }
    setRecalculating(false);
  }

  return (
    <div>
      <div className="section-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <span className="tag">Admin</span>
          <h1>Manage Rankings</h1>
          <p>View rankings, adjust scores, and trigger automatic ranking calculation.</p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <button 
            className="btn btn-primary" 
            onClick={recalculateRankings}
            disabled={recalculating}
          >
            {recalculating ? "Processing..." : "Recalculate Scores & Ranks"}
          </button>
        </div>
      </div>

      <div className="admin-panel" style={{ marginTop: 24 }}>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>College</th>
                <th>Overall</th>
                <th>Placement</th>
                <th>Facility</th>
                <th>Final Score</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {colleges.map((college) => (
                <tr key={college.id}>
                  <td>
                    <span className="badge" style={{ background: "var(--accent)", color: "white", fontSize: 14 }}>
                      #{college.rank || "-"}
                    </span>
                  </td>
                  <td>
                    <strong>{college.name}</strong>
                    <br />
                    <small className="muted">{college.city}</small>
                  </td>
                  <td>{college.overallRating} / 5</td>
                  <td>{college.placementRating} / 5</td>
                  <td>{college.facilityRating} / 5</td>
                  <td>
                    <strong style={{ color: "var(--accent)" }}>
                      {college.rankingScore?.toFixed(2)}
                    </strong>
                  </td>
                  <td>
                    <span className={`badge ${college.showInRanking ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
                      {college.showInRanking ? "Published" : "Hidden"}
                    </span>
                  </td>
                  <td>
                    <Link href={`/admin/colleges/${college.id}`} className="btn btn-outline" style={{ padding: "4px 8px", fontSize: 12 }}>
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
