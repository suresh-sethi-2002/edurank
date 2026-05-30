import { NextRequest, NextResponse } from "next/server";
import { adminSessionCookieName, verifyAdminSession } from "@/lib/session";

const apiWindowMs = 60_000;
const apiLimit = 120;
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

function applySecurityHeaders(response: NextResponse, noIndex = false) {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  if (noIndex) response.headers.set("X-Robots-Tag", "noindex");
  return response;
}

function checkApiRateLimit(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const key = `${ip}:${request.nextUrl.pathname}`;
  const now = Date.now();
  const current = rateLimitBuckets.get(key);

  if (!current || current.resetAt <= now) {
    rateLimitBuckets.set(key, { count: 1, resetAt: now + apiWindowMs });
    return true;
  }

  if (current.count >= apiLimit) return false;
  current.count += 1;
  return true;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const protectsAdmin = pathname.startsWith("/admin");
  const isLoginPage = pathname === "/login-admin";
  const isAuthApi = pathname.startsWith("/api/admin/login") || pathname.startsWith("/api/admin/logout");
  const isPublicApi =
    pathname.startsWith("/api/newsletter") ||
    pathname.startsWith("/api/health") ||
    pathname.startsWith("/api/errors") ||
    isAuthApi;
  const protectsApi = pathname.startsWith("/api") && !isPublicApi;

  if (pathname.startsWith("/api") && !checkApiRateLimit(request)) {
    return applySecurityHeaders(NextResponse.json({ error: "Too many requests" }, { status: 429 }), true);
  }

  if (!protectsAdmin && !protectsApi) {
    return applySecurityHeaders(NextResponse.next());
  }

  if (isLoginPage || isAuthApi) {
    return applySecurityHeaders(NextResponse.next(), true);
  }

  const session = await verifyAdminSession(request.cookies.get(adminSessionCookieName())?.value);
  if (session) {
    return applySecurityHeaders(NextResponse.next(), protectsAdmin || protectsApi);
  }

  if (pathname.startsWith("/api")) {
    return applySecurityHeaders(NextResponse.json({ error: "Authentication required" }, { status: 401 }), true);
  }

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login-admin";
  loginUrl.searchParams.set("next", pathname);
  return applySecurityHeaders(NextResponse.redirect(loginUrl), true);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|uploads).*)"]
};
