import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { CollegeLogo } from "@/components/CollegeLogo";
import { prisma } from "@/lib/db";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { ComparisonTable, comparisonCollegeSelect, type ComparisonCollege, type ComparisonItem } from "../ComparisonTable";

export const dynamic = "force-dynamic";

async function resolveComparisonPair(pairSlug: string): Promise<[ComparisonCollege, ComparisonCollege] | null> {
  const parts = pairSlug.toLowerCase().split("-vs-");
  if (parts.length !== 2) return null;

  const [id1, id2] = parts.map((p) => p.trim());
  if (!id1 || !id2 || id1 === id2) return null;

  const allColleges = await prisma.college.findMany({
    where: { isPublished: true },
    select: comparisonCollegeSelect
  });

  const matchCollege = (identifier: string): ComparisonCollege | undefined => {
    // 1. Exact slug match
    const bySlug = allColleges.find((c) => c.slug.toLowerCase() === identifier);
    if (bySlug) return bySlug;

    // 2. ShortName match (e.g. "kiit", "soa", "cgu", "cet", "gita")
    const cleanId = identifier.replace(/[^\w]/g, "");
    const byShort = allColleges.find((c) => {
      const cleanShort = (c.shortName || "").toLowerCase().replace(/[^\w]/g, "");
      return cleanShort && (cleanShort === cleanId || cleanId.startsWith(cleanShort) || cleanShort.startsWith(cleanId));
    });
    if (byShort) return byShort;

    // 3. Name word match
    return allColleges.find((c) => {
      const cleanName = c.name.toLowerCase().replace(/[^\w]/g, "");
      return cleanName.includes(cleanId);
    });
  };

  const college1 = matchCollege(id1);
  const college2 = matchCollege(id2);

  if (!college1 || !college2 || college1.slug === college2.slug) return null;
  return [college1, college2];
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ pair: string }>;
}): Promise<Metadata> {
  const { pair } = await params;
  const colleges = await resolveComparisonPair(pair);
  if (!colleges) {
    return buildMetadata({ title: "Comparison Not Found" });
  }

  const [c1, c2] = colleges;
  const name1 = c1.shortName?.trim() || c1.name;
  const name2 = c2.shortName?.trim() || c2.name;

  return buildMetadata({
    path: `/compare/${c1.slug}-vs-${c2.slug}`,
    title: `${name1} vs ${name2} - Comparison, Fees, Placement & Cutoffs`,
    description: `Compare ${name1} vs ${name2} in Odisha. In-depth side-by-side comparison of annual fees, course offerings, placement packages, NAAC grades, and student ratings.`
  });
}

export default async function StaticComparisonPage({
  params
}: {
  params: Promise<{ pair: string }>;
}) {
  const { pair } = await params;
  const colleges = await resolveComparisonPair(pair);
  if (!colleges) notFound();

  const [c1, c2] = colleges;
  const name1 = c1.shortName?.trim() || c1.name;
  const name2 = c2.shortName?.trim() || c2.name;

  const items: ComparisonItem[] = [
    { choice: { slug: c1.slug }, college: c1 },
    { choice: { slug: c2.slug }, college: c2 }
  ];

  const canonicalPath = `/compare/${c1.slug}-vs-${c2.slug}`;

  // Fetch other published colleges for alternative comparisons
  const otherColleges = await prisma.college.findMany({
    where: { isPublished: true, slug: { notIn: [c1.slug, c2.slug] } },
    take: 4,
    select: { name: true, shortName: true, slug: true }
  });

  return (
    <>
      <Header />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: absoluteUrl("/")
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Compare Colleges",
              item: absoluteUrl("/compare")
            },
            {
              "@type": "ListItem",
              position: 3,
              name: `${name1} vs ${name2}`,
              item: absoluteUrl(canonicalPath)
            }
          ]
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: `${c1.name} vs ${c2.name}`,
          description: `Compare ${c1.name} vs ${c2.name} in Odisha across courses, fees, placements, and ratings.`,
          url: absoluteUrl(canonicalPath)
        }}
      />

      <main className="comparison-page">
        <section className="directory-heading">
          <div className="container">
            <nav aria-label="Breadcrumb" className="college-profile-breadcrumb" style={{ marginBottom: 12 }}>
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link href="/compare">Compare</Link>
              <span aria-hidden="true">/</span>
              <span>{name1} vs {name2}</span>
            </nav>
            <h1>{c1.name} vs {c2.name}</h1>
            <p>
              Comprehensive head-to-head comparison of course curriculums, fee structures, highest and average placement packages, campus facilities, and accreditation in Odisha.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container">
            {/* Quick Overview Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20, marginBottom: 32 }}>
              <div className="card" style={{ padding: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
                  <CollegeLogo college={c1} />
                  <div>
                    <h3 style={{ margin: 0, fontSize: 18 }}><Link href={`/colleges/${c1.slug}`}>{c1.name}</Link></h3>
                    <span className="muted" style={{ fontSize: 14 }}>{c1.city}, {c1.state}</span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
                  <span className="badge badge-blue">{c1.type}</span>
                  {c1.naacGrade && <span className="badge badge-green">NAAC {c1.naacGrade}</span>}
                  {c1.showInRanking && c1.rank > 0 && <span className="badge badge-orange">Study Odisha #{c1.rank}</span>}
                </div>
                <div style={{ marginTop: 14 }}>
                  <Link href={`/colleges/${c1.slug}`} className="btn btn-outline" style={{ width: "100%", justifyContent: "center" }}>
                    View Full Profile
                  </Link>
                </div>
              </div>

              <div className="card" style={{ padding: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
                  <CollegeLogo college={c2} />
                  <div>
                    <h3 style={{ margin: 0, fontSize: 18 }}><Link href={`/colleges/${c2.slug}`}>{c2.name}</Link></h3>
                    <span className="muted" style={{ fontSize: 14 }}>{c2.city}, {c2.state}</span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
                  <span className="badge badge-blue">{c2.type}</span>
                  {c2.naacGrade && <span className="badge badge-green">NAAC {c2.naacGrade}</span>}
                  {c2.showInRanking && c2.rank > 0 && <span className="badge badge-orange">Study Odisha #{c2.rank}</span>}
                </div>
                <div style={{ marginTop: 14 }}>
                  <Link href={`/colleges/${c2.slug}`} className="btn btn-outline" style={{ width: "100%", justifyContent: "center" }}>
                    View Full Profile
                  </Link>
                </div>
              </div>
            </div>

            {/* Comparison Table */}
            <ComparisonTable items={items} />

            {/* Actions & More Comparisons */}
            <div style={{ marginTop: 40, padding: 24, background: "var(--card-bg, #ffffff)", borderRadius: 12, border: "1px solid var(--border, #e2e8f0)" }}>
              <h3 style={{ marginTop: 0, marginBottom: 12 }}>More Comparisons You Might Like</h3>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                {otherColleges.map((other) => {
                  const otherName = other.shortName?.trim() || other.name;
                  return (
                    <Link
                      key={other.slug}
                      href={`/compare/${c1.slug}-vs-${other.slug}`}
                      className="nav-link"
                      style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid var(--border, #e2e8f0)" }}
                    >
                      {name1} vs {otherName}
                    </Link>
                  );
                })}
                <Link
                  href="/compare"
                  className="btn btn-primary"
                  style={{ marginLeft: "auto" }}
                >
                  Custom Compare Tool →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
