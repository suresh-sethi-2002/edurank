import Link from "next/link";
import type { Article } from "@prisma/client";
import { formatDate } from "@/lib/format";

export function ArticleCard({ article }: {
  article: Pick<Article, "slug" | "coverImage" | "category" | "title" | "excerpt" | "publishedAt">;
}) {
  return (
    <Link className="article-card" href={`/articles/${article.slug}`}>
      <div className="article-art">
        {article.coverImage ? (
          <img alt="" src={article.coverImage} loading="lazy" style={{ height: "100%", objectFit: "cover", width: "100%" }} />
        ) : (
          <span className="article-icon" aria-hidden="true">{article.category.slice(0, 1)}</span>
        )}
      </div>
      <div className="article-card-body">
        <span className="badge badge-blue">{article.category}</span>
        <h3>{article.title}</h3>
        <p className="muted">{article.excerpt}</p>
        {article.publishedAt && (
          <time className="article-card-date muted" dateTime={article.publishedAt.toISOString()}>{formatDate(article.publishedAt)}</time>
        )}
      </div>
    </Link>
  );
}
