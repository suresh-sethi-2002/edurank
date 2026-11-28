import "@/lib/env";

const encoder = new TextEncoder();

const SESSION_COOKIE = "study_odisha_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;

function base64UrlEncode(input: string | ArrayBuffer) {
  const bytes = typeof input === "string" ? encoder.encode(input) : new Uint8Array(input);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlDecode(input: string) {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(input.length / 4) * 4, "=");
  return atob(padded);
}

async function sign(value: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return base64UrlEncode(signature);
}

function sessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("ADMIN_SESSION_SECRET is required in production.");
  }
  return secret || "development-session-secret";
}

export function adminSessionCookieName() {
  return SESSION_COOKIE;
}

export function adminSessionMaxAge() {
  return SESSION_TTL_SECONDS;
}

export function adminSessionPasswordVersion(passwordHash: string) {
  return sign(`password:${passwordHash}`, sessionSecret());
}

export async function createAdminSession(email: string, passwordHash: string) {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const passwordVersion = await adminSessionPasswordVersion(passwordHash);
  const payload = base64UrlEncode(JSON.stringify({ email, expiresAt, passwordVersion }));
  const signature = await sign(payload, sessionSecret());
  return `${payload}.${signature}`;
}

export async function verifyAdminSession(cookieValue?: string | null) {
  if (!cookieValue) return null;

  const [payload, signature] = cookieValue.split(".");
  if (!payload || !signature) return null;

  const expected = await sign(payload, sessionSecret());
  if (signature !== expected) return null;

  try {
    const session = JSON.parse(base64UrlDecode(payload)) as {
      email?: string;
      expiresAt?: number;
      passwordVersion?: string;
    };
    if (!session.email || !session.expiresAt || !session.passwordVersion) return null;
    if (session.expiresAt < Math.floor(Date.now() / 1000)) return null;
    return { email: session.email, passwordVersion: session.passwordVersion };
  } catch {
    return null;
  }
}
