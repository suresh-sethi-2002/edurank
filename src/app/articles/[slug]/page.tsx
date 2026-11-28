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
          publisher: {
            "@type": "Organization",
            name: "EduRank Odisha",
            url: absoluteUrl("/"),
            logo: {
              "@type": "ImageObject",
              url: absoluteUrl("/logo2.png")
            }
          },
          datePublished: article.publishedAt?.toISOString(),
          dateModified: (article.updatedAt || article.publishedAt)?.toISOString(),
          keywords: article.metaKeywords,
          image: article.coverImage ? (article.coverImage.startsWith("http") ? article.coverImage : absoluteUrl(article.coverImage)) : undefined,
          mainEntityOfPage: absoluteUrl(`/articles/${article.slug}`)
        }}
      />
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
              name: "Articles",
              item: absoluteUrl("/articles")
            },
            {
              "@type": "ListItem",
              position: 3,
              name: article.title,
              item: absoluteUrl(`/articles/${article.slug}`)
            }
          ]
        }}
      />
      <main className="section">
        <article className="container article-detail">
          <span className="badge badge-blue">{article.category}</span>
          <h1>{article.title}</h1>
          <p className="muted article-byline">
            By {article.authorName} - {formatDate(article.publishedAt)}
          </p>
          <p className="article-excerpt">{article.excerpt}</p>
          {article.coverImage ? (
            <img
              alt={article.title}
              src={article.coverImage}
              className="article-cover"
            />
          ) : null}
          <div className="card article-content" dangerouslySetInnerHTML={{ __html: article.content }} />
        </article>
      </main>
      <Footer />
    </>
  );
}
