import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin-auth";

export const metadata = {
  title: "Admin Login",
  robots: {
    index: false,
    follow: false
  }
};

export default async function AdminLoginPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string; next?: string; passwordReset?: string }>;
}) {
  const params = await searchParams;
  const admin = await getCurrentAdmin();
  if (admin) redirect(params.next || "/admin");

  return (
    <main className="auth-page">
      <form className="auth-card" action="/api/admin/login" method="post">
        <div>
          <span className="tag">Secure Admin</span>
          <h1>Sign in</h1>
          <p className="muted">Only active administrator accounts can access the dashboard.</p>
        </div>
        {params.error && <p className="auth-error">Invalid email or password.</p>}
        {params.passwordReset === "1" && <p role="status">Password reset. Sign in with your new password.</p>}
        <input type="hidden" name="next" value={params.next || "/admin"} />
        <label className="form-field">
          <span>Email</span>
          <input className="form-input" name="email" type="email" autoComplete="username" required />
        </label>
        <label className="form-field">
          <span>Password</span>
          <input className="form-input" name="password" type="password" autoComplete="current-password" required />
        </label>
        <button className="btn btn-primary" type="submit">Login</button>
      </form>
    </main>
  );
}
