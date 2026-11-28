import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { findSearchResults } from "@/lib/search";
import { maxSearchLength, normalizeSearchQuery, searchHref, searchKinds, searchLabels } from "@/lib/search-shared";

export const metadata = { title: "Search | Study Odisha", robots: { index: false, follow: true } };
export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: {
  searchParams: Promise<{ q?: string | string[]; type?: string | string[]; page?: string | string[] }>;
}) {
  const params = await searchParams;
  const query = normalizeSearchQuery(typeof params.q === "string" ? params.q : "");
  const kind = searchKinds.find((value) => value === params.type);
  const requestedPage = typeof params.page === "string" ? Number(params.page) : 1;
  const page = kind && Number.isSafeInteger(requestedPage) ? Math.min(1000, Math.max(1, requestedPage)) : 1;
  const limit = kind ? 20 : 6;
  const groups = await Promise.all((kind ? [kind] : searchKinds).map(async (category) => {
    const matches = await findSearchResults(category, query, limit + 1, (page - 1) * limit);
    return { category, results: matches.slice(0, limit), hasMore: matches.length > limit };
  }));
  const hasMatches = groups.some(({ results }) => results.length);

  return (
    <>
      <Header />
      <main className="container site-search-page">
        <h1>Search Study Odisha</h1>
        <form action="/search" role="search" className="site-search-form">
          {kind && <input type="hidden" name="type" value={kind} />}
          <label className="site-search-field">
            <span className="site-search-icon" aria-hidden="true" />
            <input name="q" defaultValue={query} aria-label="Find colleges, tools and articles" minLength={2}
              maxLength={maxSearchLength} required placeholder="Search colleges, tools and articles" />
          </label>
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
        <nav aria-label="Search result categories" className="site-search-links site-search-filters">
          <Link href={searchHref(query)} aria-current={kind ? undefined : "page"}>All</Link>
          {searchKinds.map((category) => (
            <Link href={searchHref(query, category)} key={category} aria-current={category === kind ? "page" : undefined}>
              {searchLabels[category].plural}
            </Link>
          ))}
        </nav>
        {query.length < 2 ? <p className="muted">Enter at least 2 characters to search.</p> : (
          <>
            <h2 className="site-search-results-title">Results for “{query}”</h2>
            {!hasMatches && <p className="muted">{page > 1 ? "No results on this page." : "No matches. Try a different name, city or topic."}</p>}
            {groups.filter(({ results }) => results.length > 0).map(({ category, results, hasMore }) => (
              <section key={category} aria-labelledby={`search-${category}`} className="site-search-group">
                <div className="site-search-group-heading">
                  <h3 id={`search-${category}`}>{searchLabels[category].plural}</h3>
                  {!kind && hasMore && <Link href={searchHref(query, category)}>See all {searchLabels[category].plural.toLowerCase()}</Link>}
                </div>
                {results.map((result) => (
                  <Link key={result.href} href={result.href} className="site-search-row">
                    <span><strong>{result.title}</strong><small>{result.detail}</small></span>
                    <span className="site-search-type">{searchLabels[category].singular}</span>
                  </Link>
                ))}
              </section>
            ))}
            {kind && (page > 1 || (groups[0].hasMore && page < 1000)) && (
              <nav aria-label="Search result pages" className="site-search-links site-search-pagination">
                {page > 1 && <Link href={searchHref(query, kind, page - 1)}>Previous page</Link>}
                <span>Page {page}</span>
                {groups[0].hasMore && page < 1000 && <Link href={searchHref(query, kind, page + 1)}>Next page</Link>}
              </nav>
            )}
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
