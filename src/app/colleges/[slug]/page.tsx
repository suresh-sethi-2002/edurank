import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { prisma } from "@/lib/db";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { CollegeDetailTabs } from "@/components/CollegeDetailTabs";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const college = await prisma.college.findFirst({ where: { slug, isPublished: true } });
  if (!college) return buildMetadata({ title: "College Not Found" });
  return buildMetadata({
    path: `/colleges/${college.slug}`,
    title: `${college.name} Ranking, Fees, Courses and Placement`,
    description: `${college.name} profile with Odisha rank ${college.rank}, placement rate ${college.placementRate}%, fees, courses, and FAQs.`
  });
}

export default async function CollegePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const college = await prisma.college.findFirst({
    where: { slug, isPublished: true },
    include: { 
      courses: true, 
      faqs: true,
      facilities: true,
      gallery: true,
      reviews: true,
      placements: true,
    }
  });

  if (!college) notFound();

  return (
    <>
      <Header />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollegeOrUniversity",
          name: college.name,
          url: absoluteUrl(`/colleges/${college.slug}`),
          address: {
            "@type": "PostalAddress",
            addressLocality: college.city,
            addressRegion: "Odisha",
            addressCountry: "IN"
          },
          sameAs: college.website ? [college.website] : []
        }}
      />
      
      {/* College Banner */}
      {college.bannerUrl && (
        <div style={{ height: "300px", width: "100%", background: `url(${college.bannerUrl}) center/cover no-repeat` }} />
      )}
      {!college.bannerUrl && (
         <div style={{ height: "160px", width: "100%", background: "linear-gradient(90deg, #1e3a8a, #3b82f6)" }} />
      )}

      <main className="section" style={{ background: "#f8fafc", minHeight: "100vh", paddingTop: 0 }}>
        <div className="container" style={{ position: "relative", top: college.bannerUrl ? "-60px" : "-40px" }}>
          
          <div className="card" style={{ padding: "32px", display: "flex", gap: "32px", alignItems: "flex-start", flexWrap: "wrap" }}>
            {/* Logo */}
            <div style={{ width: 120, height: 120, borderRadius: 12, background: "white", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0, marginTop: -60, border: "4px solid white" }}>
              {college.logoUrl ? (
                <img src={college.logoUrl} alt={college.shortName} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              ) : (
                <span style={{ fontSize: 48 }}>{college.logoEmoji}</span>
              )}
            </div>
            
            {/* Header Info */}
            <div style={{ flexGrow: 1 }}>
              <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginBottom: 12 }}>
                <h1 style={{ fontSize: 28, margin: 0 }}>{college.name}</h1>
                {college.approvedBy && (
                  <span style={{ color: "#16a34a", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                    Verified
                  </span>
                )}
              </div>
              
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 18, marginBottom: 16 }}>
                <span style={{ color: "#f59e0b", fontWeight: "bold" }}>#{college.rank}</span>
                <span className="muted">in Odisha for EduRank</span>
              </div>
              
              <div style={{ display: "flex", gap: 24, flexWrap: "wrap", color: "#475569", fontSize: 14, marginBottom: 24 }}>
                <span>📍 {college.city}, {college.state}</span>
                {college.establishedYear && <span>📅 Estd. {college.establishedYear}</span>}
                {college.approvedBy && <span>📜 {college.approvedBy} Approved</span>}
              </div>
              
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <span className="badge" style={{ background: "#e0f2fe", color: "#0369a1" }}>{college.type}</span>
                {college.autonomous && <span className="badge" style={{ background: "#fef3c7", color: "#b45309" }}>Autonomous</span>}
                {college.naacGrade && <span className="badge" style={{ background: "#dcfce7", color: "#15803d" }}>NAAC {college.naacGrade}</span>}
              </div>
            </div>
            
            {/* Actions */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 200 }}>
              {college.admissionLink && (
                <a href={college.admissionLink} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ textAlign: "center", padding: "12px 24px", fontSize: 16 }}>
                  Apply Now
                </a>
              )}
              {college.brochureUrl && (
                <a href={college.brochureUrl} target="_blank" rel="noreferrer" className="btn btn-outline" style={{ textAlign: "center", display: "flex", gap: 8, justifyContent: "center" }}>
                  Download Brochure
                </a>
              )}
            </div>
          </div>
          
          <CollegeDetailTabs college={college as any} />
          
        </div>
      </main>
      <Footer />
    </>
  );
}
