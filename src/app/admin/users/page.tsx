import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { requireAdmin } from "@/lib/admin-auth";
import { adminSessionCookieName } from "@/lib/session";
import { ResetPasswordForm, type PasswordResetState } from "./reset-password-form";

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

async function resetAdminPassword(
  id: string,
  _previousState: PasswordResetState,
  formData: FormData
): Promise<PasswordResetState> {
  "use server";

  const currentAdmin = await requireAdmin();
  const password = formData.get("password");
  const confirmation = formData.get("confirmation");

  if (typeof password !== "string" || password.length < 10 || password.length > 1024) {
    return { error: "Use between 10 and 1,024 characters." };
  }
  if (password !== confirmation) {
    return { error: "The passwords do not match." };
  }

  const { count } = await prisma.adminUser.updateMany({
    where: { id },
    data: { passwordHash: hashPassword(password) }
  });
  if (count === 0) return { error: "This account no longer exists." };

  if (id === currentAdmin.id) {
    const cookieStore = await cookies();
    cookieStore.delete(adminSessionCookieName());
    redirect("/login-admin?passwordReset=1");
  }
  return { success: "Password reset. The user must sign in again." };
}

export default async function AdminUsersPage() {
  const currentAdmin = await requireAdmin();
  const users = await prisma.adminUser.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, isActive: true, createdAt: true }
  });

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
                  <div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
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
                    <ResetPasswordForm action={resetAdminPassword.bind(null, user.id)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
