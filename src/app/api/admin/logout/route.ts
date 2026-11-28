import { NextResponse } from "next/server";
import { applyApiRateLimit } from "@/lib/rate-limit";
import { adminSessionCookieName } from "@/lib/session";
import { getRedirectUrl } from "@/lib/request-url";

export async function POST(request: Request) {
  const rateLimit = await applyApiRateLimit(request, { key: "auth", limit: 20 });
  if (rateLimit) return rateLimit;

  const response = NextResponse.redirect(getRedirectUrl("/login-admin", request), 303);
  response.cookies.set(adminSessionCookieName(), "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/"
  });
  return response;
}
