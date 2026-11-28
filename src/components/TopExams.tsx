import Link from "next/link";
import { prisma } from "@/lib/db";
import { examCardArticles } from "@/lib/exams";
import { ExamCard } from "./ExamCard";
import { ExamCarousel } from "./ExamCarousel";

export async function TopExams() {
  const exams = await prisma.exam.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { examDate: { sort: "asc", nulls: "last" } }, { name: "asc" }, { id: "asc" }],
    include: examCardArticles
  });

  return (
    <section id="top-exams" className="container home-section" aria-labelledby="top-exams-heading">
      <div className="home-section-heading"><h2 id="top-exams-heading">Top Exams</h2></div>
      {exams.length ? (
        <ExamCarousel>{exams.map((exam) => <ExamCard key={exam.id} exam={exam} />)}</ExamCarousel>
      ) : <p className="muted">Published exams will appear here.</p>}
      <div className="top-exams-more"><Link className="btn btn-outline" href="/exams">View all exams</Link></div>
    </section>
  );
}
