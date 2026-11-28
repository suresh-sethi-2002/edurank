import { ArticleCard } from "@/components/ArticleCard";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { prisma } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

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
            {articles.map((article) => <ArticleCard article={article} key={article.id} />)}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
