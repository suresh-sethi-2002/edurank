import { NextResponse } from "next/server";
import { getAdminForSession } from "@/lib/admin-auth";
import { adminSessionCookieName } from "@/lib/session";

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
  const admin = await getAdminForSession(parseCookie(request.headers.get("cookie"), adminSessionCookieName()));

  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}
