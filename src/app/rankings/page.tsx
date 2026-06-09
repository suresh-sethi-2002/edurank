import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { CollegeCard } from "@/components/CollegeCard";
import { prisma } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  path: "/rankings",
  title: "Top Colleges in Odisha Rankings",
  description: "Compare Odisha colleges by rank, ranking score, fees, placement rate, city, type, and accreditation."
});

export const dynamic = "force-dynamic";

export default async function RankingsPage({
  searchParams
}: {
  searchParams: Promise<{ type?: string; q?: string; state?: string; course?: string }>;
}) {
  const params = await searchParams;
  const type = params.type || undefined;
  const state = params.state || undefined;
  const course = params.course || undefined;
  const q = params.q?.trim();
  
  const colleges = await prisma.college.findMany({
    where: {
      isPublished: true,
      showInRanking: true,
      ...(type ? { type } : {}),
      ...(state ? { state } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { shortName: { contains: q } },
              { city: { contains: q } }
            ]
          }
        : {})
    },
    orderBy: [{ rank: "asc" }],
    include: {
      courses: true,
    }
  });

  return (
    <>
      <Header />
      <main>
        <section className="page-head" style={{ background: "linear-gradient(135deg, #1e3a8a, #0f172a)", color: "white", padding: "60px 0" }}>
          <div className="container">
            <h1 style={{ color: "white", fontSize: 42, marginBottom: 16 }}>College Rankings in Odisha</h1>
            <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 18, maxWidth: 600 }}>Compare and explore top-ranked colleges based on our comprehensive EduRank Odisha score evaluating placements, facilities, and academic excellence.</p>
          </div>
        </section>
        
        <section className="section" style={{ background: "#f8fafc", minHeight: "80vh" }}>
          <div className="container" style={{ display: "flex", gap: 32, alignItems: "flex-start" }}>
            
            {/* LEFT SIDEBAR FILTERS */}
            <aside style={{ width: 280, flexShrink: 0, background: "white", padding: 24, borderRadius: 12, boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)" }}>
              <h3 style={{ marginBottom: 20, fontSize: 18, borderBottom: "2px solid #f1f5f9", paddingBottom: 12 }}>Filters</h3>
              <form action="/rankings" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                
                <div>
                  <label style={{ display: "block", marginBottom: 8, fontWeight: 600, fontSize: 14 }}>Search</label>
                  <input className="form-input" name="q" defaultValue={q} placeholder="College name or city..." />
                </div>
                
                <div>
                  <label style={{ display: "block", marginBottom: 8, fontWeight: 600, fontSize: 14 }}>Institute Type</label>
                  <select className="form-select" name="type" defaultValue={type || ""}>
                    <option value="">All Types</option>
                    <option value="Government">Government</option>
                    <option value="Private">Private</option>
                    <option value="Autonomous">Autonomous</option>
                    <option value="Deemed University">Deemed University</option>
                  </select>
                </div>
                
                <div>
                  <label style={{ display: "block", marginBottom: 8, fontWeight: 600, fontSize: 14 }}>State</label>
                  <select className="form-select" name="state" defaultValue={state || ""}>
                    <option value="">All States</option>
                    <option value="Odisha">Odisha</option>
                  </select>
                </div>

                <button className="btn btn-primary" type="submit" style={{ marginTop: 12, width: "100%" }}>
                  Apply Filters
                </button>
                {(q || type || state) && (
                  <Link href="/rankings" className="btn btn-outline" style={{ textAlign: "center" }}>
                    Clear Filters
                  </Link>
                )}
              </form>
            </aside>
            
            {/* MAIN CONTENT */}
            <div style={{ flexGrow: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <p className="muted">Showing {colleges.length} colleges</p>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span className="muted" style={{ fontSize: 14 }}>Sort by:</span>
                  <select className="form-select" style={{ width: "auto" }}>
                    <option value="score">EduRank Score (High to Low)</option>
                    <option value="rank">Rank (1 to 100)</option>
                    <option value="rating">Overall Rating</option>
                  </select>
                </div>
              </div>
              
              <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                {colleges.length > 0 ? (
                  colleges.map((college) => (
                    <CollegeCard key={college.id} college={college as any} courses={college.courses} />
                  ))
                ) : (
                  <div style={{ padding: 48, textAlign: "center", background: "white", borderRadius: 12 }}>
                    <h3>No colleges found</h3>
                    <p className="muted" style={{ marginTop: 8 }}>Try adjusting your filters to see more results.</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
