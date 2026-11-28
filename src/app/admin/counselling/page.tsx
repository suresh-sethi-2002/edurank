import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";

const pageSize = 30;
const submittedFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export default async function CounsellingInbox({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  await requireAdmin();
  const { page: pageValue } = await searchParams;
  const count = await prisma.counsellingRequest.count();
  const lastPage = Math.max(1, Math.ceil(count / pageSize));
  const requestedPage = typeof pageValue === "string" ? Number(pageValue) : 1;
  const page = Number.isSafeInteger(requestedPage) ? Math.min(lastPage, Math.max(requestedPage, 1)) : 1;
  const requests = await prisma.counsellingRequest.findMany({
    orderBy: [{ submittedAt: "desc" }, { id: "desc" }], skip: (page - 1) * pageSize, take: pageSize
  });

  return (
    <>
      <h1>Counselling requests</h1>
      <p className="muted">{count} {count === 1 ? "request" : "requests"} · All times in IST</p>
      {requests.length > 0 && (
        <div className="admin-panel">
          <table className="admin-table counselling-inbox">
            <thead><tr>{["Submitted", "Student", "Course or stream", "Preferred callback", "Question"].map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
            <tbody>
              {requests.map(({ id, submittedAt, name, mobile, course, callback, city, message }) => (
                <tr key={id}>
                  <td>{submittedFormat.format(submittedAt)}</td>
                  <td><strong>{name}</strong><br /><a href={`tel:+91${mobile}`}>+91 {mobile}</a>{city && <><br />{city}</>}</td>
                  <td>{course}</td>
                  <td>{callback}</td>
                  <td>{message || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {lastPage > 1 && <nav className="site-search-links" aria-label="Counselling inbox pages">
        {page > 1 && <Link href={`/admin/counselling?page=${page - 1}`}>Previous page</Link>}
        <span>Page {page} of {lastPage}</span>
        {page < lastPage && <Link href={`/admin/counselling?page=${page + 1}`}>Next page</Link>}
      </nav>}
    </>
  );
}
