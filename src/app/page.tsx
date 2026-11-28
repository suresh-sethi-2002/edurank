import Link from "next/link";
import { ComparisonPairs } from "@/app/compare/ComparisonPairs";
import { ArticleCard } from "@/components/ArticleCard";
import { CollegeLogo } from "@/components/CollegeLogo";
import { CounsellingForm } from "@/components/CounsellingForm";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SiteSearch } from "@/components/SiteSearch";
import { TopExams } from "@/components/TopExams";
import { JsonLd } from "@/components/JsonLd";
import { courseRankingsHref, listCollegeCourses, odishaColleges } from "@/lib/college-directory";
import { collegeInformationSchema } from "@/lib/college-information";
import { formatCurrency } from "@/lib/format";
import { suggestedOdishaComparisons, topOdishaColleges } from "@/lib/home-colleges";
import { prisma } from "@/lib/db";
import { absoluteUrl, buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  path: "/",
  title: "Find Colleges, Courses and Counselling in Odisha",
  description: "Find Odisha colleges by course, see Study Odisha rankings and fees, compare colleges, and request a counselling callback."
});

export const dynamic = "force-dynamic";

function homeRankingHref(course?: string) {
  return course ? `/?${new URLSearchParams({ course })}#top-colleges` : "/#top-colleges";
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ course?: string | string[] }> }) {
  const params = await searchParams;
  const requestedCourse = typeof params.course === "string" ? params.course : undefined;
  const [courseNames, collegeCount, overall, articles] = await Promise.all([
    listCollegeCourses(odishaColleges), prisma.college.count({ where: odishaColleges }), topOdishaColleges(),
    prisma.article.findMany({
      where: { status: "PUBLISHED", isActive: true },
      orderBy: [{ publishedAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }, { id: "asc" }],
      select: { id: true, slug: true, coverImage: true, category: true, title: true, excerpt: true, publishedAt: true },
      take: 6
    })
  ]);
  const course = courseNames.find((name) => name === requestedCourse);
  const [colleges, comparisons] = await Promise.all([
    course ? topOdishaColleges(course) : overall,
    suggestedOdishaComparisons(overall)
  ]);
  const courseFilters = courseNames.slice(0, 6);
  if (course && !courseFilters.includes(course)) courseFilters.push(course);

  return (
    <>
      <Header />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ItemList", name: course ? `Odisha colleges offering ${course}` : "Top colleges in Odisha",
        itemListElement: colleges.map((college, index) => ({
          "@type": "ListItem", position: index + 1, url: absoluteUrl(`/colleges/${college.slug}`), name: college.name
        }))
      }} />
      <main className="home-page">
        <section className="home-hero" aria-labelledby="discover-colleges">
          <div className="container home-hero-inner">
            <h1 id="discover-colleges">Find your college <span>in Odisha</span></h1>
            <p>Explore courses, compare colleges, and get help planning your next step.</p>
            <SiteSearch variant="hero" prompt="Search for a college, city or course" />
            <div className="home-hero-links">
              <Link href="/rankings"><strong>{collegeCount.toLocaleString("en-IN")}</strong> {collegeCount === 1 ? "college profile" : "college profiles"}</Link>
              <Link href="/articles">Admissions and entrance exams</Link>
            </div>
          </div>
        </section>

        <div className="container home-counselling" id="contact">
          <div><h2>Talk to a counsellor</h2><p>Get help choosing a course or shortlisting colleges.</p></div>
          <CounsellingForm />
        </div>

        <section className="container home-section" id="courses" aria-labelledby="explore-courses">
          <div className="home-section-heading">
            <div><h2 id="explore-courses">Explore courses</h2><p>Choose a course to see the Odisha colleges that offer it.</p></div>
          </div>
          {courseNames.length ? <ul className="home-course-grid">
            {courseNames.map((name) => <li key={name}><Link href={courseRankingsHref(name)}>{name}</Link></li>)}
          </ul> : <p className="muted">Course listings will appear here when they’re published.</p>}
        </section>

        <section className="home-rankings" id="top-colleges" aria-labelledby="top-colleges-heading">
          <div className="container home-section">
            <div className="home-section-heading">
              <div><h2 id="top-colleges-heading">Top 10 colleges in Odisha</h2><p>{course ? `Showing colleges offering ${course}.` : "Browse by Study Odisha rank or choose a course."}</p></div>
              <Link className="btn btn-outline" href={course ? courseRankingsHref(course) : "/rankings?state=Odisha&sort=rank"}>View all colleges</Link>
            </div>
            <nav className="home-course-filters" aria-label="Filter the top 10 colleges by course">
              <Link href={homeRankingHref()} aria-current={!course ? "true" : undefined}>All courses</Link>
              {courseFilters.map((name) => <Link key={name} href={homeRankingHref(name)} aria-current={name === course ? "true" : undefined}>{name}</Link>)}
              {courseNames.length > courseFilters.length && <details className="home-more-courses">
                <summary>More courses</summary>
                <div>{courseNames.filter((name) => !courseFilters.includes(name)).map((name) => <Link key={name} href={homeRankingHref(name)}>{name}</Link>)}</div>
              </details>}
            </nav>
            {colleges.length ? <div className="home-rank-table" role="region" aria-label="Top colleges ranking table" tabIndex={0}>
              <table>
                <thead><tr><th scope="col">Rank</th><th scope="col">College</th><th scope="col">Ranking highlights</th><th scope="col">Annual fees</th></tr></thead>
                <tbody>
                  {colleges.map((college) => {
                    const info = collegeInformationSchema.safeParse(college.publicInformation);
                    const rankings = [...(info.success ? info.data.rankings ?? [] : [])]
                      .sort((first, second) => Number(/^nirf$/i.test(String(second.agency))) - Number(/^nirf$/i.test(String(first.agency))) || Number(second.year) - Number(first.year))
                      .slice(0, 2);
                    return (
                      <tr key={college.slug}>
                        <td>{college.rank > 0 ? <span className="home-rank">#{college.rank}</span> : <span className="muted">Pending</span>}</td>
                        <th scope="row"><div className="home-rank-college">
                          <CollegeLogo college={college} />
                          <div><Link href={`/colleges/${college.slug}`}>{college.name}</Link><p>{college.city}, {college.state}</p></div>
                        </div></th>
                        <td>{rankings.length ? <ul>{rankings.map(({ agency, category, year, rank }, index) => (
                          <li key={`${agency}-${category}-${year}-${index}`}><strong>{agency} {rank}</strong><small>{category} · {year}</small></li>
                        ))}</ul> : <span className="muted">—</span>}</td>
                        <td>{college.annualFees > 0 ? formatCurrency(college.annualFees) : <span className="muted">Not listed</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div> : <p className="muted">No colleges are listed in these rankings for this course yet.</p>}
          </div>
        </section>

        <div className="container home-section home-comparisons">
          <ComparisonPairs pairs={comparisons} showCompareMore />
        </div>

        <section className="home-news" aria-labelledby="latest-news-heading">
          <div className="container home-section">
            <div className="home-section-heading">
              <h2 id="latest-news-heading">Latest News &amp; Stories</h2>
              <Link className="btn btn-outline" href="/articles">All articles</Link>
            </div>
            {articles.length ? (
              <div className="grid-3">
                {articles.map((article) => <ArticleCard article={article} key={article.id} />)}
              </div>
            ) : <p className="muted">Published articles will appear here.</p>}
          </div>
        </section>

        <TopExams />
      </main>
      <Footer />
    </>
  );
}
