"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { maxSearchLength, normalizeSearchQuery, searchHref, searchLabels, type SearchResult } from "@/lib/search-shared";

const quickLinks = [
  { label: "College rankings", href: "/rankings" },
  { label: "Compare colleges", href: "/compare" },
  { label: "Academic tools", href: "/tools" },
  { label: "Articles and guides", href: "/articles" }
];

export function SiteSearch({ variant, prompt = "Find colleges, tools and articles" }: { variant: "header" | "hero"; prompt?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [response, setResponse] = useState<{ query: string; results: SearchResult[]; failed?: boolean }>();
  const [active, setActive] = useState(-1);
  const query = normalizeSearchQuery(value);
  const current = response?.query === query ? response : undefined;
  const results = current?.results ?? [];
  const selected = results[active];

  useEffect(() => {
    if (!open || query.length < 2) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const request = await fetch(`/api/search?${new URLSearchParams({ q: query })}`, { signal: controller.signal });
        if (!request.ok) throw new Error("Search request failed");
        const data = await request.json() as { results: SearchResult[] };
        if (!controller.signal.aborted) setResponse({ query, results: data.results });
      } catch {
        if (!controller.signal.aborted) setResponse({ query, results: [], failed: true });
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  useEffect(() => {
    if (selected) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, id, selected]);

  function showSearch() {
    dialog.current?.showModal();
    setOpen(true);
    input.current?.focus();
  }

  function resetSearch() {
    setOpen(false);
    setValue("");
    setResponse(undefined);
    setActive(-1);
    trigger.current?.focus();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (query.length < 2) return;
    dialog.current?.close();
    router.push(selected?.href ?? searchHref(query));
  }

  function handleSearchKeys(event: KeyboardEvent<HTMLInputElement>) {
    if (!results.length || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
    event.preventDefault();
    const next = event.key === "ArrowDown" ? active + 1 : active < 0 ? results.length - 1 : active - 1;
    setActive((next + results.length) % results.length);
  }

  const status = !query ? "" : query.length < 2 ? "Enter at least 2 characters." : !current ? "Searching…"
    : current.failed ? "Suggestions are unavailable. Try opening the search results." : !results.length
      ? `No matches for “${query}”. Try a college name, city, tool or topic.` : "";

  return (
    <>
      <button ref={trigger} type="button" aria-haspopup="dialog" onClick={showSearch}
        className={variant === "hero" ? "site-search-trigger site-search-trigger-hero" : "site-search-trigger site-search-trigger-header"}>
        <span className="site-search-icon" aria-hidden="true" />
        {variant === "hero" && <span className="site-search-placeholder">{prompt}</span>}
        <span className={variant === "hero" ? "btn btn-primary" : undefined}>Search</span>
      </button>
      <dialog ref={dialog} className="site-search-dialog" aria-labelledby={`${id}-title`} onClose={resetSearch}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div className="site-search-panel">
          <div className="site-search-heading">
            <h2 id={`${id}-title`}>Search Study Odisha</h2>
            <button type="button" className="site-search-close" aria-label="Close search" onClick={() => dialog.current?.close()}>×</button>
          </div>
          <form className="site-search-form" onSubmit={submit} role="search">
            <label className="site-search-field">
              <span className="site-search-icon" aria-hidden="true" />
              <input ref={input} role="combobox" aria-label="Find colleges, tools and articles" aria-autocomplete="list"
                aria-expanded={results.length > 0} aria-controls={results.length ? `${id}-results` : undefined}
                aria-activedescendant={selected ? `${id}-${active}` : undefined} autoComplete="off"
                maxLength={maxSearchLength} placeholder="Try a college name, city or topic" value={value}
                onKeyDown={handleSearchKeys} onChange={(event) => { setValue(event.target.value); setActive(-1); }} />
            </label>
            <button className="btn btn-primary" type="submit" disabled={query.length < 2}>Search</button>
          </form>
          <div className="site-search-content">
            {!query && <section aria-label="Quick links">
              <h3 className="site-search-section-title">Quick links</h3>
              <div className="site-search-links">
                {quickLinks.map(({ label, href }) => <Link key={href} href={href} onClick={() => dialog.current?.close()}>{label}</Link>)}
              </div>
            </section>}
            <p className="site-search-status" role="status">{status}</p>
            {results.length > 0 && (
              <div id={`${id}-results`} role="listbox" aria-label="Search suggestions" className="site-search-matches">
                {results.map((result, index) => (
                  <Link role="option" tabIndex={-1} key={result.href} id={`${id}-${index}`} href={result.href}
                    aria-selected={index === active} className="site-search-row" onMouseDown={(event) => event.preventDefault()}
                    onClick={() => dialog.current?.close()}>
                    <span><strong>{result.title}</strong><small>{result.detail}</small></span>
                    <span className="site-search-type">{searchLabels[result.kind].singular}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
