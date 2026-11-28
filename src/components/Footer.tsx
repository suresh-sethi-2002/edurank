import { SiteContentLink } from "@/components/SiteContentLink";
import { readSiteContent } from "@/lib/site-content-store";

export async function Footer() {
  const { content } = await readSiteContent("footer");
  const { brand, groups, description, copyright, bottomText, creditText, creditHref } = content;

  return (
    <footer className="footer" id="about">
      <div className="container footer-grid">
        <div>
          <SiteContentLink href={brand.href} className="footer-brand" label={brand.name}>
            {brand.logoUrl ? <img className="brand-logo brand-logo-footer" src={brand.logoUrl} alt={brand.name} /> : brand.name}
          </SiteContentLink>
          {description && <p>{description}</p>}
        </div>
        {groups.map(({ heading, links }, index) => (
          <section key={index}>
            <h4>{heading}</h4>
            {links.map(({ label, href }, linkIndex) => <SiteContentLink key={linkIndex} href={href}>{label}</SiteContentLink>)}
          </section>
        ))}
      </div>
      {(copyright || bottomText || creditText) && <div className="container footer-bottom">
        {copyright && <span>{copyright}</span>}
        {(bottomText || creditText) && <span>
          {bottomText}{bottomText && creditText && " | "}
          {creditText && <>By {creditHref ? <SiteContentLink href={creditHref}>{creditText}</SiteContentLink> : creditText}</>}
        </span>}
      </div>}
    </footer>
  );
}
