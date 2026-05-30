import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { prisma } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
import Link from "next/link";

export const metadata = buildMetadata({
  path: "/tools",
  title: "Smart Academic Tools",
  description: "Use free CGPA, SGPA, percentage, age, and resume tools for students in Odisha."
});

export const dynamic = "force-dynamic";

export default async function ToolsPage() {
  const tools = await prisma.academicTool.findMany({
    where: { isActive: true, status: "PUBLISHED" },
    orderBy: { sortOrder: "asc" }
  });

  return (
    <>
      <Header />
      <main>
        <section className="page-head">
          <div className="container">
            <h1>Smart Academic Tools</h1>
            <p className="muted">Managed tools for calculations, career documents, and student utilities.</p>
          </div>
        </section>
        <section className="section">
          <div className="container">
            <div className="grid-3">
              {tools.map((tool) => (
                <Link className="tool-card" href={`/tools/${tool.slug}`} key={tool.id}>
                  <span className="tool-icon" style={{ background: `${tool.accentColor}18`, color: tool.accentColor }}>
                    {tool.name.charAt(0)}
                  </span>
                  <span className="badge badge-blue" style={{ marginTop: 16 }}>{tool.category}</span>
                  <h3>{tool.name}</h3>
                  <p className="muted">{tool.description}</p>
                  <span className="btn btn-primary" style={{ marginTop: 18 }}>Open Tool</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
