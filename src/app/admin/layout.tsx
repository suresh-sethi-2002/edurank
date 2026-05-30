import { AdminNav } from "@/components/AdminNav";
import { Header } from "@/components/Header";
import { requireAdmin } from "@/lib/admin-auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <>
      <Header />
      <div className="admin-layout">
        <AdminNav />
        <main className="admin-main">{children}</main>
      </div>
    </>
  );
}
