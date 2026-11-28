import { NextRequest, NextResponse } from "next/server";
import { applyApiRateLimit } from "@/lib/rate-limit";
import { adminSessionCookieName, verifyAdminSession } from "@/lib/session";

function applySecurityHeaders(response: NextResponse, noIndex = false) {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  if (noIndex) response.headers.set("X-Robots-Tag", "noindex");
  return response;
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
    pathname === "/api/search" ||
    pathname === "/api/counselling" ||
    pathname === "/api/comparison-selection" ||
    isAuthApi;
  const protectsApi = pathname.startsWith("/api") && !isPublicApi;

  if (pathname.startsWith("/api")) {
    const rateLimitResponse = await applyApiRateLimit(request, {
      key: isAuthApi ? "auth" : isPublicApi ? "public" : "admin-api",
      limit: isAuthApi ? 20 : 120
    });
    if (rateLimitResponse) return applySecurityHeaders(rateLimitResponse, true);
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
    return applySecurityHeaders(NextResponse.json({ error: "Unauthorized" }, { status: 401 }), true);
  }

  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") || (request.nextUrl.protocol.replace(":", "") || "https");
  const origin = host ? `${proto}://${host}` : request.nextUrl.origin;

  const loginUrl = new URL("/login-admin", origin);
  loginUrl.searchParams.set("next", pathname);
  return applySecurityHeaders(NextResponse.redirect(loginUrl), true);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|uploads).*)"]
};
