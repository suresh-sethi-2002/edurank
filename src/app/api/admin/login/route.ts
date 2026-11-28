import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ensureBootstrapAdmin } from "@/lib/admin-auth";
import { verifyPassword } from "@/lib/password";
import { applyApiRateLimit } from "@/lib/rate-limit";
import { adminSessionCookieName, adminSessionMaxAge, createAdminSession } from "@/lib/session";

export const runtime = "nodejs";

function safeRedirectPath(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "/admin";
  return next.startsWith("/admin") ? next : "/admin";
}

export async function POST(request: Request) {
  const rateLimit = await applyApiRateLimit(request, { key: "auth", limit: 10 });
  if (rateLimit) return rateLimit;

  await ensureBootstrapAdmin();

  const formData = await request.formData();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const next = safeRedirectPath(formData.get("next"));

  const admin = await prisma.adminUser.findFirst({
    where: { email, isActive: true }
  });

  if (!admin || !verifyPassword(password, admin.passwordHash)) {
    return NextResponse.redirect(new URL(`/login-admin?error=1&next=${encodeURIComponent(next)}`, request.url), 303);
  }

  const response = NextResponse.redirect(new URL(next, request.url), 303);
  response.cookies.set(adminSessionCookieName(), await createAdminSession(admin.email, admin.passwordHash), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: adminSessionMaxAge(),
    path: "/"
  });

  return response;
}
