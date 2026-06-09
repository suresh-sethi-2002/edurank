import { NextResponse } from "next/server";

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

type RateLimitOptions = {
  key: string;
  limit?: number;
  windowMs?: number;
};

const defaultLimit = 120;
const defaultWindowMs = 60_000;
const buckets = new Map<string, RateLimitEntry>();

function clientIp(request: Request) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function rateLimitedResponse(resetAt: number) {
  const response = NextResponse.json({ error: "Too many requests" }, { status: 429 });
  response.headers.set("Retry-After", String(Math.max(1, Math.ceil((resetAt - Date.now()) / 1000))));
  response.headers.set("X-RateLimit-Reset", new Date(resetAt).toISOString());
  return response;
}

function checkMemoryRateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, resetAt: now + windowMs };
  }

  if (current.count >= limit) {
    return { allowed: false, resetAt: current.resetAt };
  }

  current.count += 1;
  return { allowed: true, resetAt: current.resetAt };
}

async function checkRedisRateLimit(key: string, limit: number, windowMs: number) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const redisKey = `ratelimit:${key}`;
  const ttlSeconds = Math.ceil(windowMs / 1000);
  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json"
  };

  const incrementResponse = await fetch(`${url}/incr/${encodeURIComponent(redisKey)}`, {
    method: "POST",
    headers,
    cache: "no-store"
  });

  if (!incrementResponse.ok) return null;

  const increment = (await incrementResponse.json()) as { result?: number };
  const count = Number(increment.result || 0);
  if (count === 1) {
    await fetch(`${url}/expire/${encodeURIComponent(redisKey)}/${ttlSeconds}`, {
      method: "POST",
      headers,
      cache: "no-store"
    });
  }

  return {
    allowed: count <= limit,
    resetAt: Date.now() + windowMs
  };
}

export async function applyApiRateLimit(request: Request, options: RateLimitOptions) {
  const limit = options.limit ?? defaultLimit;
  const windowMs = options.windowMs ?? defaultWindowMs;
  const url = new URL(request.url);
  const windowId = Math.floor(Date.now() / windowMs);
  const key = `${options.key}:${clientIp(request)}:${url.pathname}:${windowId}`;

  const result =
    process.env.NODE_ENV === "production"
      ? (await checkRedisRateLimit(key, limit, windowMs)) ?? checkMemoryRateLimit(key, limit, windowMs)
      : checkMemoryRateLimit(key, limit, windowMs);

  return result.allowed ? null : rateLimitedResponse(result.resetAt);
}
