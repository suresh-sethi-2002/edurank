import Link from "next/link";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link href="/" className="footer-brand">
            <img className="brand-logo brand-logo-footer" src="/logo-horizontal.png" alt="EduRank Odisha" />
          </Link>
          <p>Smart tools, trusted rankings, and career guidance for Odisha students.</p>
        </div>
        <div>
          <h4>Rankings</h4>
          <Link href="/rankings">Top Colleges</Link>
          <Link href="/rankings?type=GOVERNMENT">Government Colleges</Link>
          <Link href="/rankings?type=PRIVATE">Private Colleges</Link>
        </div>
        <div>
          <h4>Tools</h4>
          <Link href="/tools">CGPA Calculator</Link>
          <Link href="/tools">SGPA Calculator</Link>
          <Link href="/tools">Resume Builder</Link>
        </div>
        <div>
          <h4>Company</h4>
          <Link href="/#about">About</Link>
          <Link href="/#contact">Contact</Link>
          <Link href="/articles">Articles</Link>
          <Link href="/sitemap">Sitemap</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>Copyright 2026 EduRank Odisha. All rights reserved.</span>
        <span>Built for students across Odisha. | By <a href="https://www.linkedin.com/in/suresh-sethi-a71b411b1/">Suresh Sethi</a></span>
      </div>
    </footer>
  );
}
