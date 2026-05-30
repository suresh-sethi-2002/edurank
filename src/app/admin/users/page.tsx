import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { requireAdmin } from "@/lib/admin-auth";

async function createAdminUser(formData: FormData) {
  "use server";

  await requireAdmin();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const name = String(formData.get("name") || "").trim();
  const password = String(formData.get("password") || "");

  if (!email || password.length < 10) {
    throw new Error("Email is required and password must be at least 10 characters.");
  }

  await prisma.adminUser.create({
    data: {
      email,
      name: name || null,
      passwordHash: hashPassword(password)
    }
  });

  revalidatePath("/admin/users");
}

async function toggleAdminUser(formData: FormData) {
  "use server";

  const currentAdmin = await requireAdmin();
  const id = String(formData.get("id") || "");
  const isActive = String(formData.get("isActive")) === "true";

  if (!id || id === currentAdmin.id) return;

  await prisma.adminUser.update({
    where: { id },
    data: { isActive }
  });

  revalidatePath("/admin/users");
}

export default async function AdminUsersPage() {
  const currentAdmin = await requireAdmin();
  const users = await prisma.adminUser.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <div className="section-heading">
        <div>
          <span className="tag">Security</span>
          <h1>Admin Users</h1>
          <p>Every user here has the same administrator access. Use strong, unique passwords.</p>
        </div>
      </div>

      <form action={createAdminUser} className="admin-panel form-grid" style={{ padding: 20, marginBottom: 24 }}>
        <label className="form-field">
          <span>Name</span>
          <input className="form-input" name="name" placeholder="Admin name" />
        </label>
        <label className="form-field">
          <span>Email</span>
          <input className="form-input" name="email" type="email" required />
        </label>
        <label className="form-field">
          <span>Password</span>
          <input className="form-input" name="password" type="password" minLength={10} required />
        </label>
        <div style={{ alignSelf: "end" }}>
          <button className="btn btn-primary" type="submit">Add Admin</button>
        </div>
      </form>

      <div className="admin-panel">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Status</th>
              <th>Created</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name || "-"}</td>
                <td>{user.email}</td>
                <td>{user.isActive ? "Active" : "Disabled"}</td>
                <td>{user.createdAt.toLocaleDateString("en-IN")}</td>
                <td>
                  {user.id === currentAdmin.id ? (
                    <span className="muted">Current user</span>
                  ) : (
                    <form action={toggleAdminUser}>
                      <input type="hidden" name="id" value={user.id} />
                      <input type="hidden" name="isActive" value={String(!user.isActive)} />
                      <button className="btn btn-outline" type="submit" style={{ padding: "6px 10px" }}>
                        {user.isActive ? "Disable" : "Enable"}
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
