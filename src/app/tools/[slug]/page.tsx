import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { ToolRunner } from "@/components/ToolRunner";
import { prisma } from "@/lib/db";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = await prisma.academicTool.findUnique({ where: { slug } });
  if (!tool) return buildMetadata({ title: "Tool Not Found" });
  return buildMetadata({
    path: `/tools/${tool.slug}`,
    title: tool.metaTitle ?? tool.name,
    description: tool.metaDescription ?? tool.description
  });
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = await prisma.academicTool.findUnique({ where: { slug } });

  if (!tool || !tool.isActive || tool.status !== "PUBLISHED") {
    notFound();
  }

  await prisma.academicTool.update({
    where: { id: tool.id },
    data: { views: { increment: 1 } }
  });

  return (
    <>
      <Header />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: tool.name,
          applicationCategory: "EducationalApplication",
          operatingSystem: "Web",
          description: tool.description,
          url: absoluteUrl(`/tools/${tool.slug}`),
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "INR"
          }
        }}
      />
      <main>
        <section className="page-head">
          <div className="container">
            <Link className="filter" href="/tools">All Tools</Link>
            <h1 style={{ marginTop: 18 }}>{tool.name}</h1>
            <p className="muted">{tool.description}</p>
            <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
              {tool.category} - Published {formatDate(tool.publishedAt)}
            </p>
          </div>
        </section>
        <section className="section">
          <div className="container split">
            <article>
              <div className="card" style={{ padding: 24, marginBottom: 24 }}>
                <h2 style={{ fontSize: 24 }}>Use {tool.name}</h2>
                <div style={{ marginTop: 18 }}>
                  <ToolRunner toolKey={tool.key} />
                </div>
              </div>
              <div className="card" style={{ padding: 28 }}>
                <h2>About this tool</h2>
                {(tool.content || tool.description).split("\n").map((paragraph) => (
                  <p key={paragraph} style={{ marginTop: 14 }}>{paragraph}</p>
                ))}
              </div>
            </article>
            <aside className="card" style={{ padding: 22 }}>
              <span className="tag">{tool.category}</span>
              <h2 style={{ fontSize: 20, marginTop: 12 }}>Tool Details</h2>
              <div className="info-list" style={{ marginTop: 18 }}>
                <div className="info-item"><span className="muted">Status</span><strong>{tool.status}</strong></div>
                <div className="info-item"><span className="muted">Views</span><strong>{(tool.views + 1).toLocaleString("en-IN")}</strong></div>
                <div className="info-item"><span className="muted">Key</span><strong>{tool.key}</strong></div>
              </div>
              <Link className="btn btn-primary" href="/tools" style={{ marginTop: 20, width: "100%" }}>
                View More Tools
              </Link>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
