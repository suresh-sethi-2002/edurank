import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { CollegeCard } from "@/components/CollegeCard";
import { JsonLd } from "@/components/JsonLd";
import { byCollegeRank } from "@/lib/college-directory";
import { prisma } from "@/lib/db";
import { resolveRankingFilter, staticFilterSlugs } from "@/lib/ranking-filters";
import { absoluteUrl, buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params
}: {
  params: Promise<{ filter: string }>;
}): Promise<Metadata> {
  const { filter } = await params;
  const filterInfo = await resolveRankingFilter(filter);
  if (!filterInfo) {
    return buildMetadata({ title: "Rankings Not Found" });
  }

  return buildMetadata({
    path: `/rankings/${filterInfo.slug}`,
    title: filterInfo.metaTitle,
    description: filterInfo.metaDescription
  });
}

export default async function RankingFilterPage({
  params
}: {
  params: Promise<{ filter: string }>;
}) {
  const { filter } = await params;
  const filterInfo = await resolveRankingFilter(filter);
  if (!filterInfo) notFound();

  const colleges = await prisma.college.findMany({
    where: filterInfo.where,
    orderBy: byCollegeRank,
    include: { courses: true }
  });

  const popularFilters = [
    { label: "B.Tech Engineering", href: "/rankings/btech" },
    { label: "Medical / MBBS", href: "/rankings/mbbs" },
    { label: "MBA Colleges", href: "/rankings/mba" },
    { label: "Bhubaneswar", href: "/rankings/bhubaneswar" },
    { label: "Cuttack", href: "/rankings/cuttack" },
    { label: "Government Colleges", href: "/rankings/government" },
    { label: "Private Colleges", href: "/rankings/private" }
  ].filter((f) => f.href !== `/rankings/${filterInfo.slug}`);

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
              name: "Rankings",
              item: absoluteUrl("/rankings")
            },
            {
              "@type": "ListItem",
              position: 3,
              name: filterInfo.title,
              item: absoluteUrl(`/rankings/${filterInfo.slug}`)
            }
          ]
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: filterInfo.title,
          description: filterInfo.description,
          itemListElement: colleges.map((college, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: absoluteUrl(`/colleges/${college.slug}`),
            name: college.name
          }))
        }}
      />
      <main>
        <section className="directory-heading">
          <div className="container">
            <nav aria-label="Breadcrumb" className="college-profile-breadcrumb" style={{ marginBottom: 12 }}>
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link href="/rankings">Rankings</Link>
              <span aria-hidden="true">/</span>
              <span>{filterInfo.name}</span>
            </nav>
            <h1>{filterInfo.h1}</h1>
            <p>{filterInfo.description}</p>
          </div>
        </section>

        <section className="section">
          <div className="container directory-layout">
            <aside className="directory-filters card">
              <h2>Filter categories</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
                <Link
                  href="/rankings"
                  className="btn btn-outline"
                  style={{ textAlign: "left", justifyContent: "flex-start" }}
                >
                  ← All College Rankings
                </Link>
                {popularFilters.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="nav-link"
                    style={{ padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border, #e2e8f0)" }}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </aside>

            <div className="directory-results">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <p className="muted" style={{ margin: 0 }}>
                  Showing {colleges.length} {colleges.length === 1 ? "college" : "colleges"} in {filterInfo.name}
                </p>
                <Link href="/rankings" className="muted" style={{ fontSize: 14, textDecoration: "underline" }}>
                  View full catalogue
                </Link>
              </div>

              {colleges.map((college) => (
                <CollegeCard key={college.id} college={college} courses={college.courses} />
              ))}

              {colleges.length === 0 && (
                <div className="card directory-empty">
                  <h2>No colleges currently published under this category</h2>
                  <p>Check back soon as more college profiles and academic departments are added to Study Odisha.</p>
                  <Link href="/rankings" className="btn btn-primary" style={{ marginTop: 16 }}>
                    Browse All Colleges
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
