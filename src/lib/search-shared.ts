export const searchKinds = ["colleges", "tools", "articles"] as const;
export type SearchKind = (typeof searchKinds)[number];

export const searchLabels: Record<SearchKind, { plural: string; singular: string }> = {
  colleges: { plural: "Colleges", singular: "College" },
  tools: { plural: "Tools", singular: "Tool" },
  articles: { plural: "Articles", singular: "Article" }
};

export type SearchResult = {
  kind: SearchKind;
  title: string;
  detail: string;
  href: string;
};

export const maxSearchLength = 100;

export function normalizeSearchQuery(value: string) {
  return value.slice(0, maxSearchLength).trim().replace(/\s+/g, " ");
}

export function searchHref(query: string, kind?: SearchKind, page = 1) {
  const params = new URLSearchParams({ q: query });
  if (kind) params.set("type", kind);
  if (page > 1) params.set("page", String(page));
  return `/search?${params}`;
}
