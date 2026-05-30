import Link from "next/link";

const links = [
  { href: "/rankings", label: "Rankings" },
  { href: "/tools", label: "Tools" },
  { href: "/articles", label: "Articles" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" }
];

export function Header() {
  return (
    <header className="nav">
      <div className="nav-inner">
        <Link href="/" className="logo" aria-label="EduRank Odisha home">
          <img className="brand-logo brand-logo-header" src="/logo2.png" alt="EduRank Odisha" />
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          {links.map((link) => (
            <Link className="nav-link" href={link.href} key={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
