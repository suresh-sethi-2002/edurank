import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { builtInPages, isSiteSection, type SiteSection } from "@/lib/site-content";
import { readSiteContent } from "@/lib/site-content-store";
import { saveSiteContent } from "./actions";
import { FooterEditor, HeaderEditor, PageEditor } from "./SiteContentEditor";

const labels: Record<SiteSection, string> = {
  header: "Header", footer: "Footer", about: builtInPages.about.label, contact: builtInPages.contact.label,
  terms: builtInPages.terms.label, privacy: builtInPages.privacy.label, advertise: builtInPages.advertise.label
};

async function SiteEditor({ section }: { section: SiteSection }) {
  if (section === "header") {
    const { content, storedValue } = await readSiteContent(section);
    return <HeaderEditor initial={content} action={saveSiteContent.bind(null, section, storedValue)} />;
  }
  if (section === "footer") {
    const { content, storedValue } = await readSiteContent(section);
    return <FooterEditor initial={content} action={saveSiteContent.bind(null, section, storedValue)} />;
  }

  const { content, storedValue } = await readSiteContent(section);
  return <PageEditor initial={content} action={saveSiteContent.bind(null, section, storedValue)} />;
}

export default async function SiteContentAdminPage({ searchParams }: {
  searchParams: Promise<{ section?: string | string[]; saved?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const section = isSiteSection(params.section) ? params.section : "header";
  const preview = section === "header" ? "/" : section === "footer" ? "/#about" : builtInPages[section].path;

  return (
    <>
      <div className="section-heading site-editor-heading">
        <div><h1>Site content</h1><p>Manage the site menus, footer and built-in pages. Saved changes go live immediately.</p></div>
        <Link className="btn btn-outline" href={preview} target="_blank" rel="noopener">View published page</Link>
      </div>
      <nav className="site-search-links site-editor-tabs" aria-label="Site content sections">
        {(Object.keys(labels) as SiteSection[]).map((key) => (
          <Link href={`/admin/site-content?section=${key}`} key={key} aria-current={section === key ? "page" : undefined}>{labels[key]}</Link>
        ))}
      </nav>
      {params.saved === "1" && <p className="site-editor-saved" role="status">Changes published.</p>}
      <SiteEditor key={`${section}:${params.saved ?? ""}`} section={section} />
    </>
  );
}
