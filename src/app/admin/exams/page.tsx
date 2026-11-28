import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { formatExamDate } from "@/lib/exams";
import { deleteExam, saveExam } from "./actions";
import { ExamForm } from "./ExamForm";

export default async function AdminExamsPage({ searchParams }: {
  searchParams: Promise<{ edit?: string; saved?: string; deleted?: string }>;
}) {
  await requireAdmin();
  const { edit, saved, deleted } = await searchParams;
  const [exams, articles] = await Promise.all([
    prisma.exam.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }, { id: "asc" }] }),
    prisma.article.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true, status: true, isActive: true } })
  ]);
  const exam = exams.find(({ id }) => id === edit);

  return (
    <>
      <div className="section-heading"><div><h1>Manage exams</h1><p>Add exam cards and link them to your articles.</p></div></div>
      {saved === "1" && <p role="status">Exam saved.</p>}
      {deleted === "1" && <p role="status">Exam deleted.</p>}
      {deleted === "0" && <p role="status">The exam was already removed.</p>}
      {edit && !exam && <p role="status">This exam is unavailable.</p>}
      <ExamForm key={exam?.id ?? "add"} action={saveExam.bind(null, exam?.id ?? null)} editing={Boolean(exam)} articles={articles}
        initial={{
          name: exam?.name ?? "", mode: exam?.mode ?? "", level: exam?.level ?? "", logoUrl: exam?.logoUrl ?? "",
          participatingColleges: exam?.participatingColleges?.toString() ?? "", examDate: exam?.examDate?.toISOString().slice(0, 10) ?? "",
          sortOrder: String(exam?.sortOrder ?? 0), applicationArticleId: exam?.applicationArticleId ?? "",
          infoArticleId: exam?.infoArticleId ?? "", isPublished: exam?.isPublished ?? false
        }} />
      {exams.length > 0 && <div className="admin-panel">
        <table className="admin-table" aria-label="Exams">
          <thead><tr><th scope="col">Exam</th><th scope="col">Date</th><th scope="col">Status</th><th scope="col">Order</th><th scope="col">Actions</th></tr></thead>
          <tbody>{exams.map((item) => (
            <tr key={item.id}>
              <th scope="row">{item.name}</th><td>{formatExamDate(item.examDate)}</td><td>{item.isPublished ? "Published" : "Draft"}</td><td>{item.sortOrder}</td>
              <td><div className="exam-admin-actions">
                <Link className="btn btn-outline" href={`/admin/exams?edit=${encodeURIComponent(item.id)}#exam-form`}>Edit</Link>
                <details className="exam-delete">
                  <summary className="btn exam-delete-button" aria-label={`Delete ${item.name}`}>Delete</summary>
                  <form action={deleteExam.bind(null, item.id)} aria-label={`Confirm deletion of ${item.name}`}>
                    <p>Permanently delete this exam?</p>
                    <button type="submit" className="btn exam-delete-button">Confirm delete</button>
                  </form>
                </details>
              </div></td>
            </tr>
          ))}</tbody>
        </table>
      </div>}
    </>
  );
}
