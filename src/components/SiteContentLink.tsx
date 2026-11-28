import Link from "next/link";
import type { ReactNode } from "react";

export function SiteContentLink({ href, className, children, label }: {
  href: string; className?: string; children: ReactNode; label?: string;
}) {
  const props = { href, className, "aria-label": label, children };
  return href.startsWith("/") ? <Link {...props} /> : <a {...props} />;
}
