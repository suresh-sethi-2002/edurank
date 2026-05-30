import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { prisma } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/format";

export const metadata = buildMetadata({
  path: "/articles",
  title: "Articles and Guides",
  description: "Read Odisha college ranking articles, academic tool guides, study guides, and career advice."
});

export const dynamic = "force-dynamic";

export default async function ArticlesPage() {
  const articles = await prisma.article.findMany({
    where: { status: "PUBLISHED", isActive: true },
    orderBy: { publishedAt: "desc" }
  });

  return (
    <>
      <Header />
      <main>
        <section className="page-head">
          <div className="container">
            <h1>Articles & Guides</h1>
            <p className="muted">SEO-ready blog content managed from the admin panel.</p>
          </div>
        </section>
        <section className="section">
          <div className="container grid-3">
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
        </section>
      </main>
      <Footer />
    </>
  );
}
