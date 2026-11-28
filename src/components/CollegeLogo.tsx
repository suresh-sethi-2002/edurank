"use client";

import { useState } from "react";

export function CollegeLogo({ college }: {
  college: { name: string; shortName: string; logoUrl: string | null; logoEmoji: string };
}) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const url = college.logoUrl?.trim();
  const name = college.shortName.trim() || college.name;
  const initials = name.split(/\s+/).slice(0, 3).map((word) => word[0]).join("").toUpperCase();

  return (
    <span className="college-logo-tile" aria-hidden="true">
      {url && url !== failedUrl
        ? <img src={url} alt="" onError={() => setFailedUrl(url)} />
        : <span>{college.logoEmoji.trim() && college.logoEmoji !== "E" ? college.logoEmoji : initials}</span>}
    </span>
  );
}
