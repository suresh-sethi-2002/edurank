import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SiteContentLink } from "@/components/SiteContentLink";
import { builtInPages, siteContentDefaults, type BuiltInPage } from "@/lib/site-content";
import { readSiteContent } from "@/lib/site-content-store";

export async function informationPageMetadata(page: BuiltInPage) {
  const { content } = await readSiteContent(page);
  const title = content.title === siteContentDefaults[page].title ? builtInPages[page].metaTitle : `${content.title} | EduRank Odisha`;
  return { title };
}

function Body({ value }: { value: string }) {
  return value.split(/\r?\n\s*\r?\n/).filter((text) => text.trim()).map((text, index) => <p key={index}>{text}</p>);
}

export async function InformationPage({ page, children }: { page: BuiltInPage; children?: ReactNode }) {
  const { content } = await readSiteContent(page);
  return (
    <>
      <Header />
      <main className="container information-page">
        <h1>{content.title}</h1>
        {content.sections.filter(({ heading, body }) => heading || body).map(({ heading, body }, index) => (
          <section key={index} className="information-section">
            {heading && <h2>{heading}</h2>}
            <Body value={body} />
          </section>
        ))}
        {"advertisingTerms" in content && <section id="advertising" className="information-section">
          <h2>Advertising terms</h2>
          <Body value={content.advertisingTerms} />
        </section>}
        {content.links.length > 0 && <ul className="information-links">
          {content.links.map(({ label, href }, index) => <li key={index}><SiteContentLink href={href}>{label}</SiteContentLink></li>)}
        </ul>}
        {children}
      </main>
      <Footer />
    </>
  );
}
