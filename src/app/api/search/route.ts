import { NextResponse } from "next/server";
import { findSearchResults } from "@/lib/search";
import { normalizeSearchQuery, searchKinds } from "@/lib/search-shared";

export async function GET(request: Request) {
  const query = normalizeSearchQuery(new URL(request.url).searchParams.get("q") ?? "");
  const groups = await Promise.all(searchKinds.map((kind) => findSearchResults(kind, query, 4)));

  return NextResponse.json({ results: groups.flat() });
}
