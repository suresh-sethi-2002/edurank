import Link from "next/link";
import type { College } from "@prisma/client";
import { collegeTypeLabel, formatCurrency } from "@/lib/format";

export function CollegeRankTable({ colleges }: { colleges: College[] }) {
  return (
    <div className="rank-table">
      <div className="rank-row rank-head">
        <div>Rank</div>
        <div>College</div>
        <div>Fees/Year</div>
        <div>Placement</div>
        <div>Action</div>
      </div>
      {colleges.map((college) => (
        <div className="rank-row" key={college.id}>
          <div>
            <span className={`rank-num ${college.rank <= 3 ? "top" : ""}`}>{college.rank}</span>
          </div>
          <div>
            <h3 style={{ fontSize: 15 }}>{college.logoEmoji} {college.name}</h3>
            <p className="muted" style={{ fontSize: 13 }}>
              {collegeTypeLabel(college.type)} - {college.city}
            </p>
          </div>
          <strong>{formatCurrency(college.annualFees)}</strong>
          <div>
            <div style={{ alignItems: "center", display: "flex", gap: 8 }}>
              <span className="bar-wrap" style={{ flex: 1 }}>
                <span className="bar" style={{ display: "block", width: `${college.placementRate}%` }} />
              </span>
              <strong style={{ color: "var(--success)", fontSize: 13 }}>{college.placementRate}%</strong>
            </div>
          </div>
          <Link className="btn btn-outline" href={`/colleges/${college.slug}`}>
            View
          </Link>
        </div>
      ))}
    </div>
  );
}
