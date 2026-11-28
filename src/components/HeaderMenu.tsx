"use client";

import type { ReactNode } from "react";

export function HeaderMenu({ children }: { children: ReactNode }) {
  return <details className="nav-mobile-menu" onClick={(event) => {
    if ((event.target as Element).closest("a")) event.currentTarget.open = false;
  }} onKeyDown={(event) => {
    if (event.key !== "Escape" || !event.currentTarget.open) return;
    event.currentTarget.open = false;
    event.currentTarget.querySelector("summary")?.focus();
  }}>
    <summary className="nav-link">Menu</summary>
    <div className="nav-mobile-links">{children}</div>
  </details>;
}
