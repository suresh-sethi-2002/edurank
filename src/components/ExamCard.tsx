import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { formatExamDate, type examCardArticles } from "@/lib/exams";

export function ExamCard({ exam }: { exam: Prisma.ExamGetPayload<{ include: typeof examCardArticles }> }) {
  const links = [["Application Process", exam.applicationArticle], ["Exam Info", exam.infoArticle]] as const;

  return (
    <article className="top-exam-card">
      <header className="top-exam-title">
        <span className="top-exam-logo" aria-hidden="true">{exam.logoUrl ? <img alt="" src={exam.logoUrl} loading="lazy" /> : exam.name.slice(0, 2).toUpperCase()}</span>
        <div><span className="top-exam-mode">{`${exam.mode} exam`}</span><h3>{exam.name}</h3></div>
      </header>
      <dl>
        {exam.participatingColleges !== null && <div><dt>Participating colleges</dt><dd>{exam.participatingColleges.toLocaleString("en-IN")}</dd></div>}
        <div><dt>Exam date</dt><dd>{exam.examDate ? <time dateTime={exam.examDate.toISOString().slice(0, 10)}>{formatExamDate(exam.examDate)}</time> : formatExamDate(null)}</dd></div>
        <div><dt>Exam level</dt><dd>{exam.level}</dd></div>
      </dl>
      <div className="top-exam-links">{links.map(([label, article]) => (
        article?.isActive && article.status === "PUBLISHED" && <Link key={label} href={`/articles/${article.slug}`} aria-label={`${label} for ${exam.name}`}>{label}</Link>
      ))}</div>
    </article>
  );
}
