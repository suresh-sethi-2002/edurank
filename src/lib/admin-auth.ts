import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { adminSessionCookieName, verifyAdminSession } from "@/lib/session";
import { hashPassword } from "@/lib/password";

export async function getCurrentAdmin() {
  const cookieStore = await cookies();
  const session = await verifyAdminSession(cookieStore.get(adminSessionCookieName())?.value);
  if (!session) return null;

  return prisma.adminUser.findFirst({
    where: { email: session.email, isActive: true },
    select: { id: true, email: true, name: true }
  });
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
