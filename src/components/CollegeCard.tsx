import Link from "next/link";
import type { College, Course } from "@prisma/client";
import { comparisonHref } from "@/lib/college-compare";

export function CollegeCard({ college, courses }: { college: College; courses?: Course[] }) {
  return (
    <div className="card college-card" style={{ display: "flex", flexDirection: "column", overflow: "hidden", transition: "transform 0.2s", ":hover": { transform: "translateY(-4px)" } } as any}>
      <div style={{ position: "relative", height: "160px", background: college.bannerUrl ? `url(${college.bannerUrl}) center/cover` : "#f3f4f6" }}>
        {college.showInRanking && college.rank > 0 && <div style={{ position: "absolute", top: 12, left: 12, background: "var(--primary)", color: "var(--action-text)", padding: "4px 8px", borderRadius: 4, fontWeight: "bold", fontSize: 14 }}>
          #{college.rank} ERO Rank
        </div>}
        {college.isFeatured && (
          <div style={{ position: "absolute", top: 12, right: 12, background: "var(--success)", color: "var(--action-text)", padding: "4px 8px", borderRadius: 4, fontWeight: "bold", fontSize: 12 }}>
            Featured
          </div>
        )}
      </div>
      
      <div style={{ padding: "20px", display: "flex", flexDirection: "column", flexGrow: 1 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 12 }}>
          {college.logoUrl || college.logoEmoji ? (
            <div style={{ width: 48, height: 48, borderRadius: "50%", background: "#e5e7eb", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0, overflow: "hidden" }}>
              {college.logoUrl ? <img src={college.logoUrl} alt={college.shortName} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : college.logoEmoji}
            </div>
          ) : null}
          <div>
            <h3 style={{ fontSize: 18, marginBottom: 4, lineHeight: 1.2 }}>
              <Link href={`/colleges/${college.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
                {college.name}
              </Link>
            </h3>
            <p className="muted" style={{ fontSize: 13 }}>
              📍 {college.city}, {college.state}
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
          <span className="badge">{college.type}</span>
          {college.autonomous && <span className="badge badge-orange">Autonomous</span>}
          {college.naacGrade && <span className="badge badge-green">NAAC {college.naacGrade}</span>}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16, fontSize: 13 }}>
          <div>
            <div style={{ color: "var(--muted)", marginBottom: 2 }}>Overall Rating</div>
            <div style={{ fontWeight: 600 }}>⭐ {college.overallRating.toFixed(1)}/5</div>
          </div>
          <div>
            <div style={{ color: "var(--muted)", marginBottom: 2 }}>Placement</div>
            <div style={{ fontWeight: 600 }}>⭐ {college.placementRating.toFixed(1)}/5</div>
          </div>
          <div>
            <div style={{ color: "var(--muted)", marginBottom: 2 }}>Facilities</div>
            <div style={{ fontWeight: 600 }}>⭐ {college.facilityRating.toFixed(1)}/5</div>
          </div>
          <div>
            <div style={{ color: "var(--muted)", marginBottom: 2 }}>Score</div>
            <div style={{ fontWeight: 600, color: "var(--accent-ink)" }}>{college.rankingScore.toFixed(1)} / 100</div>
          </div>
        </div>

        {courses && courses.length > 0 && (
          <div style={{ marginBottom: 16, fontSize: 13 }}>
            <strong style={{ display: "block", marginBottom: 4 }}>Top Courses:</strong>
            <p className="muted">{courses.slice(0, 3).map(c => c.name).join(", ")} {courses.length > 3 ? "..." : ""}</p>
          </div>
        )}

        <div style={{ marginTop: "auto", paddingTop: 16, borderTop: "1px solid #f3f4f6", display: "flex", flexWrap: "wrap", gap: 12 }}>
          <Link href={`/colleges/${college.slug}`} className="btn btn-primary" style={{ flex: 1, textAlign: "center", padding: "8px 12px" }}>
            View Details
          </Link>
          <Link className="btn btn-outline" href={comparisonHref([{ slug: college.slug }])} aria-label={`Compare ${college.name}`}>
            Compare
          </Link>
          {college.admissionLink && (
            <a href={college.admissionLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ flex: 1, textAlign: "center", padding: "8px 12px" }}>
              Apply Now
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
