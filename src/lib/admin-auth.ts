import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { adminSessionCookieName, adminSessionPasswordVersion, verifyAdminSession } from "@/lib/session";
import { hashPassword } from "@/lib/password";

export async function getAdminForSession(cookieValue?: string) {
  const session = await verifyAdminSession(cookieValue);
  if (!session) return null;

  const admin = await prisma.adminUser.findFirst({
    where: { email: session.email, isActive: true },
    select: { id: true, email: true, name: true, passwordHash: true }
  });
  if (!admin || session.passwordVersion !== await adminSessionPasswordVersion(admin.passwordHash)) {
    return null;
  }

  return { id: admin.id, email: admin.email, name: admin.name };
}

export async function getCurrentAdmin() {
  const cookieStore = await cookies();
  return getAdminForSession(cookieStore.get(adminSessionCookieName())?.value);
}

export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/login-admin");
  return admin;
}

export async function ensureBootstrapAdmin() {
  const count = await prisma.adminUser.count();
  if (count > 0) return;

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;

  await prisma.adminUser.create({
    data: {
      email: email.toLowerCase(),
      name: "Primary Admin",
      passwordHash: hashPassword(password)
    }
  });
}
