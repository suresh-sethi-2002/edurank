import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { CollegeLogo } from "@/components/CollegeLogo";
import { comparisonHref } from "@/lib/college-compare";
import { averageStudentRating } from "@/lib/format";

export const comparisonPairSelect = {
  slug: true,
  name: true,
  shortName: true,
  city: true,
  logoUrl: true,
  logoEmoji: true,
  courses: { orderBy: { name: "asc" }, select: { name: true } },
  reviews: { where: { isApproved: true }, select: { overallRating: true } }
} satisfies Prisma.CollegeSelect;

type PairCollege = Prisma.CollegeGetPayload<{ select: typeof comparisonPairSelect }>;
export type CollegePair = readonly [PairCollege, PairCollege];

function CollegePreview({ college, program, compact }: { college: PairCollege; program?: string; compact: boolean }) {
  const rating = averageStudentRating(college.reviews);
  const name = compact ? college.shortName.trim() || college.name : college.name;
  const detail = program || college.city;

  return (
    <div className="comparison-pair-college">
      <CollegeLogo college={college} />
      <Link href={`/colleges/${college.slug}`} className="comparison-pair-name" title={compact ? college.name : undefined}>{name}</Link>
      <p className="comparison-pair-detail" title={compact ? detail : undefined}>{detail}</p>
      {rating !== undefined && (
        <p className="comparison-pair-rating" aria-label={`${rating.toFixed(1)} out of 5 from ${college.reviews.length} reviews`}>
          <span aria-hidden="true">★</span> {rating.toFixed(1)} <span className="muted">({college.reviews.length})</span>
        </p>
      )}
    </div>
  );
}

export function ComparisonPairs({ pairs, showCompareMore = false }: { pairs: CollegePair[]; showCompareMore?: boolean }) {
  if (!pairs.length && !showCompareMore) return null;

  return (
    <section className="comparison-pairs" aria-labelledby="comparison-pairs-heading">
      <div className="comparison-pairs-heading">
        <h2 id="comparison-pairs-heading">Suggested comparisons</h2>
      </div>
      {!pairs.length && <p className="muted">Suggested pairs will appear when more college profiles are published.</p>}
      <div className="comparison-pair-grid">
        {pairs.map(([first, other]) => {
          const programs = new Map(other.courses.map(({ name }) => [name.trim().toLowerCase(), name]));
          const shared = first.courses.find(({ name }) => name.trim() && programs.has(name.trim().toLowerCase()));
          const otherProgram = shared ? programs.get(shared.name.trim().toLowerCase()) : undefined;
          const staticHref = `/compare/${first.slug}-vs-${other.slug}`;
          const href = shared?.name ? comparisonHref([{ slug: first.slug, program: shared?.name }, { slug: other.slug, program: otherProgram }]) : staticHref;

          return (
            <article className="comparison-pair" key={`${first.slug}:${other.slug}`}>
              <div className="comparison-pair-matchup">
                <CollegePreview college={first} program={shared?.name} compact={showCompareMore} />
                <span className="comparison-versus" aria-hidden="true">VS</span>
                <CollegePreview college={other} program={otherProgram} compact={showCompareMore} />
              </div>
              <Link href={href} className="btn btn-primary" aria-label={`Compare ${first.name} and ${other.name}`}>
                Compare
              </Link>
            </article>
          );
        })}
      </div>
      {showCompareMore && <div className="home-comparison-more">
        <Link className="btn btn-outline" href="/compare#comparison-picker-heading">Compare more</Link>
      </div>}
    </section>
  );
}
