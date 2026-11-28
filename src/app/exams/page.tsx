import Link from "next/link";
import { z } from "zod";
import { ExamCard } from "@/components/ExamCard";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { prisma } from "@/lib/db";
import { examCardArticles } from "@/lib/exams";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  path: "/exams",
  title: "Entrance Exams and Exam Dates",
  description: "Browse published exams by date and find application instructions and exam information."
});

const dateFilter = z.string().date().refine((value) => !value.startsWith("0000-"));

export default async function ExamsPage({ searchParams }: {
  searchParams: Promise<{ from?: string | string[]; to?: string | string[]; sort?: string | string[] }>;
}) {
  const params = await searchParams;
  const from = typeof params.from === "string" ? params.from : "";
  const to = typeof params.to === "string" ? params.to : "";
  const sort = params.sort === "latest" ? "latest" : "earliest";
  const start = dateFilter.safeParse(from);
  const end = dateFilter.safeParse(to);
  const invalidDate = (Boolean(from) && !start.success) || (Boolean(to) && !end.success);
  const invalidRange = start.success && end.success && start.data > end.data;
  const dateRange = {
    ...(start.success ? { gte: new Date(`${start.data}T00:00:00Z`) } : {}),
    ...(end.success ? { lte: new Date(`${end.data}T00:00:00Z`) } : {})
  };
  const exams = invalidDate || invalidRange ? [] : await prisma.exam.findMany({
    where: { isPublished: true, ...(from || to ? { examDate: dateRange } : {}) },
    orderBy: [{ examDate: { sort: sort === "latest" ? "desc" : "asc", nulls: "last" } }, { name: "asc" }, { id: "asc" }],
    include: examCardArticles
  });

  return (
    <>
      <Header />
      <main>
        <section className="directory-heading">
          <div className="container"><h1>All Exams</h1><p>Browse exam dates, application instructions, and exam information.</p></div>
        </section>
        <section className="section" aria-labelledby="exam-results-heading">
          <div className="container">
            <form action="/exams" className="exam-directory-filters" aria-label="Filter exams by date">
              <label className="form-field"><span>From date</span><input type="date" className="form-input" name="from" defaultValue={start.success ? start.data : ""} /></label>
              <label className="form-field"><span>To date</span><input type="date" className="form-input" name="to" defaultValue={end.success ? end.data : ""} /></label>
              <label className="form-field"><span>Sort by exam date</span><select className="form-select" name="sort" defaultValue={sort}>
                <option value="earliest">Earliest first</option><option value="latest">Latest first</option>
              </select></label>
              <button className="btn btn-primary" type="submit">Apply filters</button>
              {(from || to || sort === "latest") && <Link className="btn btn-outline" href="/exams">Clear filters</Link>}
            </form>
            <h2 id="exam-results-heading" className="exam-directory-count">{exams.length} {exams.length === 1 ? "exam" : "exams"}</h2>
            {(invalidDate || invalidRange) && <p role="alert">{invalidDate ? "Enter valid exam dates." : "The from date must be on or before the to date."}</p>}
            {!invalidDate && !invalidRange && exams.length === 0 && <p className="muted">{from || to ? "No exams match this date range." : "Published exams will appear here."}</p>}
            {exams.length > 0 && <div className="top-exams-grid">{exams.map((exam) => <ExamCard key={exam.id} exam={exam} />)}</div>}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
