import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { CollegeCard } from "@/components/CollegeCard";
import { byCollegeRank, courseOffered, listCollegeCourses } from "@/lib/college-directory";
import { prisma } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  path: "/rankings",
  title: "Top Colleges in Odisha Rankings",
  description: "Find Odisha colleges by course, rank, location, institute type, fees, and accreditation."
});

export const dynamic = "force-dynamic";

type RankingParams = Record<string, string | string[] | undefined>;

export default async function RankingsPage({ searchParams }: { searchParams: Promise<RankingParams> }) {
  const params = await searchParams;
  const value = (key: string) => typeof params[key] === "string" ? params[key].slice(0, 500) : "";
  const type = value("type");
  const state = value("state");
  const course = value("course");
  const q = value("q").trim();
  const sort = value("sort");
  const search = { contains: q.replace(/[\\%_]/g, "\\$&"), mode: "insensitive" as const };

  const [colleges, courses] = await Promise.all([
    prisma.college.findMany({
      where: {
        isPublished: true,
        ...(course ? courseOffered(course) : { showInRanking: true }),
        ...(type ? { type: { equals: type, mode: "insensitive" } } : {}),
        ...(state ? { state: { equals: state, mode: "insensitive" } } : {}),
        ...(q ? { OR: [{ name: search }, { shortName: search }, { city: search }] } : {})
      },
      orderBy: byCollegeRank,
      include: { courses: true }
    }),
    listCollegeCourses({ isPublished: true })
  ]);

  const canShowRank = (college: (typeof colleges)[number]) => college.showInRanking && college.rank > 0;
  colleges.sort((first, second) => {
    if (sort === "rating") return second.overallRating - first.overallRating;
    if (sort === "score") return second.rankingScore - first.rankingScore;
    return Number(canShowRank(second)) - Number(canShowRank(first)) ||
      (!canShowRank(first) && !canShowRank(second) ? second.rankingScore - first.rankingScore : 0);
  });
  const title = course ? `Colleges offering ${course}` : "College rankings in Odisha";

  return (
    <>
      <Header />
      <main>
        <section className="directory-heading">
          <div className="container">
            <h1>{title}</h1>
            <p>{course ? "See colleges with this course or its branches in the Study Odisha catalogue." : "Explore and compare published college profiles and Study Odisha rankings."}</p>
          </div>
        </section>
        <section className="section">
          <div className="container directory-layout">
            <aside className="directory-filters card">
              <h2>Filter colleges</h2>
              <form action="/rankings">
                <label>Search<input className="form-input" name="q" defaultValue={q} placeholder="College name or city" /></label>
                <label>Course<select className="form-select" name="course" defaultValue={course}>
                  <option value="">All courses</option>
                  {course && !courses.includes(course) && <option>{course}</option>}
                  {courses.map((name) => <option key={name}>{name}</option>)}
                </select></label>
                <label>Institute type<select className="form-select" name="type" defaultValue={type.toLowerCase()}>
                  <option value="">All types</option>
                  {["Government", "Private", "Autonomous", "Deemed University"].map((option) => <option value={option.toLowerCase()} key={option}>{option}</option>)}
                </select></label>
                <label>State<select className="form-select" name="state" defaultValue={state}>
                  <option value="">All states</option><option>Odisha</option>
                </select></label>
                <label>Sort by<select className="form-select" name="sort" defaultValue={sort || "rank"}>
                  <option value="rank">Study Odisha rank</option>
                  <option value="score">Study Odisha score</option>
                  <option value="rating">Overall rating</option>
                </select></label>
                <button className="btn btn-primary" type="submit">Apply filters</button>
                {(q || type || state || course || sort) && <Link className="btn btn-outline" href="/rankings">Clear filters</Link>}
              </form>
            </aside>
            <div className="directory-results">
              <p className="muted">{colleges.length} {colleges.length === 1 ? "college" : "colleges"}</p>
              {colleges.map((college) => <CollegeCard key={college.id} college={college} courses={college.courses} />)}
              {colleges.length === 0 && <div className="card directory-empty"><h2>No colleges found</h2><p>Try another course or adjust the filters.</p></div>}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
