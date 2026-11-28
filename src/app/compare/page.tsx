import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { comparisonHref, comparisonKey, MAX_COMPARISON_OPTIONS, parseComparisonChoice, type ComparisonChoice } from "@/lib/college-compare";
import { prisma } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
import { ComparisonPicker } from "./ComparisonPicker";
import { ComparisonTable, comparisonCollegeSelect, type ComparisonItem } from "./ComparisonTable";
import { CopyComparisonLink } from "./CopyComparisonLink";
import { ComparisonPairs, comparisonPairSelect } from "./ComparisonPairs";
import { RecordComparison } from "./RecordComparison";

export const metadata = buildMetadata({
  path: "/compare",
  title: "Compare Colleges and Programs in Odisha",
  description: "Compare fees, eligibility, admission routes, historical cutoffs, placements and campus facilities for up to three Odisha colleges or programs."
});

export const dynamic = "force-dynamic";

export default async function ComparePage({ searchParams }: {
  searchParams: Promise<{ option?: string | string[] }>;
}) {
  const { option } = await searchParams;
  const requested = typeof option === "string" ? [option] : option ?? [];
  const colleges = await prisma.college.findMany({
    where: { isPublished: true },
    orderBy: [{ name: "asc" }, { slug: "asc" }],
    select: {
      slug: true,
      name: true,
      city: true,
      courses: { orderBy: { name: "asc" }, select: { name: true } }
    }
  });
  const catalog = colleges.map(({ courses, ...college }) => ({
    ...college,
    programs: [...new Set(courses.map((course) => course.name).filter((name) => name.trim()))]
  }));
  const bySlug = new Map(catalog.map((college) => [college.slug, college]));
  const choices = new Map<string, ComparisonChoice>();
  for (const value of requested.slice(0, MAX_COMPARISON_OPTIONS)) {
    const choice = parseComparisonChoice(value);
    if (!choice) continue;
    const college = bySlug.get(choice.slug);
    if (!college || (choice.program && !college.programs.includes(choice.program))) continue;
    choices.set(comparisonKey(choice), choice);
  }

  const selected = [...choices.values()];
  const selectedColleges = selected.length >= 2
    ? await prisma.college.findMany({
      where: { isPublished: true, slug: { in: [...new Set(selected.map(({ slug }) => slug))] } },
      select: comparisonCollegeSelect
    })
    : [];
  const loaded = new Map(selectedColleges.map((college) => [college.slug, college]));
  const items: ComparisonItem[] = selected.flatMap((choice) => {
    const college = loaded.get(choice.slug);
    if (!college) return [];
    const course = choice.program ? college.courses.find(({ name }) => name === choice.program) : undefined;
    if (choice.program && !course) return [];
    return [{ choice, college, course }];
  });
  const initialChoices = selected.length < 2 ? selected : items.map(({ choice }) => choice);
  const href = comparisonHref(initialChoices);
  const suggestedColleges = initialChoices.length === 0 ? await prisma.college.findMany({
    where: { isPublished: true },
    orderBy: [{ showInRanking: "desc" }, { rankingScore: "desc" }, { name: "asc" }, { slug: "asc" }],
    select: comparisonPairSelect,
    take: 5
  }) : [];

  return (
    <>
      <Header />
      <main className="comparison-page">
        <div className="container">
          <header className="comparison-heading">
            <h1>Compare colleges and programs</h1>
            <p>Choose up to three options to compare fees, admissions, placements, and campus facilities side by side.</p>
          </header>

          {requested.length !== initialChoices.length && (
            <p className="comparison-notice" role="status">
              Some choices in this link were unavailable, repeated, or beyond the three-option limit. You can update the selection below.
            </p>
          )}

          <ComparisonPairs pairs={suggestedColleges.slice(1).map((college) => [suggestedColleges[0], college])} />
          <ComparisonPicker key={href} catalog={catalog} initialChoices={initialChoices} />

          {items.length >= 2 ? (
            <section className="comparison-results" data-options={items.length} aria-labelledby="comparison-results-heading">
              <RecordComparison slugs={items.map(({ college }) => college.slug)} />
              <div className="comparison-results-heading">
                <div>
                  <h2 id="comparison-results-heading">Side-by-side comparison</h2>
                  <p>Fee periods and placement scopes are shown where reported.</p>
                </div>
                <CopyComparisonLink key={href} href={href} />
              </div>
              <p className="comparison-scroll-note">Swipe or scroll to see more options.</p>
              <ComparisonTable items={items} />
            </section>
          ) : (
            <section className="comparison-empty" aria-labelledby="comparison-empty-heading">
              <h2 id="comparison-empty-heading">Build your comparison</h2>
              <p>{catalog.length
                ? "Choose at least two options to see results."
                : "College profiles will be available to compare once they are published."}</p>
              <Link href="/rankings">Browse college rankings</Link>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
