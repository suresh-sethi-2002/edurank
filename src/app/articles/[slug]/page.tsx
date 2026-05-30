import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { prisma } from "@/lib/db";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await prisma.article.findUnique({ where: { slug } });
  if (!article) return buildMetadata({ title: "Article Not Found" });
  return buildMetadata({
    path: `/articles/${article.slug}`,
    title: article.metaTitle ?? article.title,
    description: article.metaDescription ?? article.excerpt
  });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await prisma.article.findUnique({ where: { slug } });
  if (!article || article.status !== "PUBLISHED" || !article.isActive) notFound();

  return (
    <>
      <Header />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title,
          description: article.excerpt,
          author: { "@type": "Person", name: article.authorName },
          datePublished: article.publishedAt?.toISOString(),
          keywords: article.metaKeywords,
          image: article.coverImage ? absoluteUrl(article.coverImage) : undefined,
          mainEntityOfPage: absoluteUrl(`/articles/${article.slug}`)
        }}
      />
      <main className="section">
        <article className="container" style={{ maxWidth: 820 }}>
          <span className="badge badge-blue">{article.category}</span>
          <h1 style={{ fontSize: 42, marginTop: 14 }}>{article.title}</h1>
          <p className="muted" style={{ marginTop: 10 }}>
            By {article.authorName} - {formatDate(article.publishedAt)}
          </p>
          <p style={{ fontSize: 18, marginTop: 24 }}>{article.excerpt}</p>
          {article.coverImage ? (
            <img
              alt={article.title}
              src={article.coverImage}
              style={{ borderRadius: 12, marginTop: 24, maxHeight: 360, objectFit: "cover", width: "100%" }}
            />
          ) : null}
          <div className="card" style={{ marginTop: 28, padding: 28 }}>
            <div className="article-content" dangerouslySetInnerHTML={{ __html: article.content }} />
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
