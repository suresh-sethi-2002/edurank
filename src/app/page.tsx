import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { CollegeCard } from "@/components/CollegeCard";
import { NewsletterForm } from "@/components/NewsletterForm";
import { JsonLd } from "@/components/JsonLd";
import { prisma } from "@/lib/db";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/format";

export const metadata = buildMetadata({
  path: "/",
  title: "Best Colleges, Rankings, Academic Tools and Career Guides",
  description:
    "EduRank Odisha helps students compare Odisha colleges, use academic calculators, and read practical admission and career guides."
});

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [colleges, tools, articles, subscriberCount] = await Promise.all([
    prisma.college.findMany({ where: { isPublished: true }, orderBy: [{ rank: "asc" }], take: 5 }),
    prisma.academicTool.findMany({ where: { isActive: true, status: "PUBLISHED" }, orderBy: { sortOrder: "asc" }, take: 6 }),
    prisma.article.findMany({
      where: { status: "PUBLISHED", isActive: true },
      orderBy: { publishedAt: "desc" },
      take: 6
    }),
    prisma.newsletterSubscriber.count()
  ]);

  return (
    <>
      <Header />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Top Colleges in Odisha",
          itemListElement: colleges.map((college, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: absoluteUrl(`/colleges/${college.slug}`),
            name: college.name
          }))
        }}
      />
      <main>
        <section className="hero">
          <div className="container hero-content">
            <span className="hero-tag">Odisha's education portal</span>
            <h1>
              Smart Tools, Trusted Rankings
              <br />
              <span className="accent-text">and Career Guidance</span>
            </h1>
            <p>
              Find the best colleges, calculate CGPA, and get career insights in one structured portal for Odisha students.
            </p>
            <form className="hero-search" action="/rankings">
              <input name="q" placeholder="Search colleges, tools, articles..." aria-label="Search EduRank Odisha" />
              <button className="btn btn-primary" type="submit">Search</button>
            </form>
            <div className="hero-stats">
              <div className="hero-stat"><span className="num">200+</span><span className="lbl">Colleges Planned</span></div>
              <div className="hero-stat"><span className="num">50K+</span><span className="lbl">Students Helped</span></div>
              <div className="hero-stat"><span className="num">{tools.length}</span><span className="lbl">Smart Tools</span></div>
              <div className="hero-stat"><span className="num">{articles.length}+</span><span className="lbl">Guides Live</span></div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="tag">Rankings 2026</span>
                <h2>Top Colleges in Odisha</h2>
                <p>Ranking management based on score, fees, placement, accreditation, and college profile data.</p>
              </div>
              <Link className="btn btn-outline" href="/rankings">View All</Link>
            </div>
            <div className="grid-3" style={{ gap: 24, marginTop: 24 }}>
              {colleges.map((college) => (
                <CollegeCard key={college.id} college={college as any} />
              ))}
            </div>
          </div>
        </section>

        <section className="section" style={{ background: "white", borderBlock: "1px solid var(--border)" }}>
          <div className="container">
            <div className="section-heading" style={{ justifyContent: "center", textAlign: "center" }}>
              <div>
                <span className="tag">Student Tools</span>
                <h2>Smart Academic Tools</h2>
                <p>Free tools administrators can manage from the dashboard.</p>
              </div>
            </div>
            <div className="grid-3">
              {tools.map((tool) => (
                <Link href={`/tools/${tool.slug}`} className="tool-card" key={tool.id}>
                  <span className="tool-icon" style={{ background: `${tool.accentColor}18`, color: tool.accentColor }}>
                    {tool.name.charAt(0)}
                  </span>
                  <h3>{tool.name}</h3>
                  <p className="muted">{tool.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="tag">Latest</span>
                <h2>Articles & Guides</h2>
              </div>
              <Link className="btn btn-outline" href="/articles">All Articles</Link>
            </div>
            <div className="grid-3">
              {articles.map((article) => (
                <Link className="article-card" href={`/articles/${article.slug}`} key={article.id}>
                  <div className="article-art">
                    {article.coverImage ? (
                      <img alt="" src={article.coverImage} style={{ height: "100%", objectFit: "cover", width: "100%" }} />
                    ) : (
                      <span className="article-icon">{article.category.slice(0, 1)}</span>
                    )}
                  </div>
                  <div className="article-card-body">
                    <span className="badge badge-blue">{article.category}</span>
                    <h3>{article.title}</h3>
                    <p className="muted">{article.excerpt}</p>
                    <p className="muted" style={{ fontSize: 13, marginTop: 12 }}>{formatDate(article.publishedAt)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="section" style={{ background: "linear-gradient(135deg,#0f172a,#1e3a8a)", color: "white" }}>
          <div className="container">
            <div className="section-heading" style={{ justifyContent: "center", textAlign: "center" }}>
              <div>
                <h2 style={{ color: "white" }}>Why Choose EduRank Odisha?</h2>
                <p style={{ color: "rgb(255 255 255 / 72%)" }}>Built for accurate ranking workflows, student tools, and editorial publishing.</p>
              </div>
            </div>
            <div className="grid-4">
              {["Score-based rankings", "Managed college profiles", "SEO-ready articles", "Admin publishing workflow"].map((item) => (
                <div className="card" style={{ padding: 22, textAlign: "center" }} key={item}>
                  <h3 style={{ fontSize: 16 }}>{item}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="section" style={{ background: "white" }}>
          <div className="container" style={{ maxWidth: 680, textAlign: "center" }}>
            <h2>Stay Updated</h2>
            <p className="muted" style={{ margin: "10px 0 24px" }}>
              Join {subscriberCount}+ subscribers for college rankings, career tips, and exam updates.
            </p>
            <NewsletterForm />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
