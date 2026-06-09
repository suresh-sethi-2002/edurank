import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { adminSessionCookieName, verifyAdminSession } from "@/lib/session";

function parseCookie(header: string | null, name: string) {
  if (!header) return undefined;

  const prefix = `${name}=`;
  const cookie = header
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));

  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : undefined;
}

export async function requireAdmin(request: Request) {
  const session = await verifyAdminSession(parseCookie(request.headers.get("cookie"), adminSessionCookieName()));

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = await prisma.adminUser.findFirst({
    where: { email: session.email, isActive: true },
    select: { id: true }
  });

  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}
