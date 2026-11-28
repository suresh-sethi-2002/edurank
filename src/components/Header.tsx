import { SiteSearch } from "@/components/SiteSearch";
import { SiteContentLink } from "@/components/SiteContentLink";
import { HeaderMenu } from "@/components/HeaderMenu";
import { readSiteContent } from "@/lib/site-content-store";

export async function Header() {
  const { content: { brand, links } } = await readSiteContent("header");
  const renderLinks = () => links.map((link, index) => (
    <SiteContentLink className="nav-link" href={link.href} key={index}>{link.label}</SiteContentLink>
  ));

  return (
    <header className="nav">
      <div className="nav-inner">
        <SiteContentLink href={brand.href} className="logo" label="Study Odisha">
          <span className="brand-text">
            Study <span className="brand-accent">Odisha</span>
          </span>
        </SiteContentLink>
        <nav className="nav-links" aria-label="Main navigation">
          {links.length > 0 && <>
            <div className="nav-desktop-links">{renderLinks()}</div>
            <HeaderMenu>{renderLinks()}</HeaderMenu>
          </>}
          <SiteSearch variant="header" />
        </nav>
      </div>
    </header>
  );
}
