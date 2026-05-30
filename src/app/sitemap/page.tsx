import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { prisma } from "@/lib/db";
import { absoluteUrl, buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  path: "/sitemap",
  title: "Sitemap",
  description: "Automatically updated sitemap for EduRank Odisha pages, colleges, tools, and articles."
});

export default async function SitemapPage() {
  const [colleges, articles, tools] = await Promise.all([
    prisma.college.findMany({ where: { isPublished: true }, orderBy: { name: "asc" }, select: { name: true, slug: true } }),
    prisma.article.findMany({ where: { status: "PUBLISHED", isActive: true }, orderBy: { title: "asc" }, select: { title: true, slug: true } }),
    prisma.academicTool.findMany({ where: { status: "PUBLISHED", isActive: true }, orderBy: { name: "asc" }, select: { name: true, slug: true } })
  ]);

  const staticLinks = [
    { href: "/", label: "Home" },
    { href: "/rankings", label: "Rankings" },
    { href: "/tools", label: "Tools" },
    { href: "/articles", label: "Articles" }
  ];

  const listSchema = [
    ...staticLinks.map((item) => ({ name: item.label, url: absoluteUrl(item.href) })),
    ...colleges.map((item) => ({ name: item.name, url: absoluteUrl(`/colleges/${item.slug}`) })),
    ...tools.map((item) => ({ name: item.name, url: absoluteUrl(`/tools/${item.slug}`) })),
    ...articles.map((item) => ({ name: item.title, url: absoluteUrl(`/articles/${item.slug}`) }))
  ];

  return (
    <>
      <Header />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "EduRank Odisha HTML Sitemap",
          itemListElement: listSchema.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            url: item.url
          }))
        }}
      />
      <main>
        <section className="page-head">
          <div className="container">
            <span className="tag">Updated Automatically</span>
            <h1 style={{ marginTop: 12 }}>Sitemap</h1>
            <p className="muted">Browse all public pages generated from the current database.</p>
          </div>
        </section>
        <section className="section">
          <div className="container sitemap-grid">
            <SitemapGroup title="Main Pages" items={staticLinks} />
            <SitemapGroup title="Colleges" items={colleges.map((item) => ({ href: `/colleges/${item.slug}`, label: item.name }))} />
            <SitemapGroup title="Tools" items={tools.map((item) => ({ href: `/tools/${item.slug}`, label: item.name }))} />
            <SitemapGroup title="Articles" items={articles.map((item) => ({ href: `/articles/${item.slug}`, label: item.title }))} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function SitemapGroup({ title, items }: { title: string; items: { href: string; label: string }[] }) {
  return (
    <section className="card" style={{ padding: 22 }}>
      <h2 style={{ fontSize: 20 }}>{title}</h2>
      <ul className="sitemap-list">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href}>{item.label}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
