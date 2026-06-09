# Security Check Report

Date: 2026-06-07

Scope: endpoint/API exposure, peer/admin data access, SQL injection and ORM misuse, OS command injection, secrets/sensitive data handling, and rate limiting.

## Summary

The application builds successfully, and the codebase generally uses Prisma ORM instead of unsafe raw SQL. No web-reachable OS command execution surface was found.

The main security issue is that `middleware.ts` is not being registered in the compiled Next.js build. The built `.next/server/middleware-manifest.json` contains no middleware entries, and live unauthenticated probes reached protected API route handlers instead of returning `401`. This means the intended API authentication and API rate limiting are not active.

## Test Evidence

- Ran `npm.cmd run build`: passed successfully.
- Checked built middleware registration: `.next/server/middleware-manifest.json` had an empty `middleware` object and empty `sortedMiddleware` list.
- Started a local Next dev server with a Node harness and sent unauthenticated requests:
  - `GET /api/colleges` returned `500` from Prisma/database initialization instead of middleware `401`.
  - `GET /api/posts` returned `500` from Prisma/database initialization instead of middleware `401`.
  - `GET /api/tools` returned `500` from Prisma/database initialization instead of middleware `401`.
  - `GET /admin` redirected to `/login-admin`, but this can also be enforced by the admin layout server-side guard.
  - `GET /login-admin` returned `200`.
- Reviewed source for raw SQL and command execution patterns using `rg`.

## Findings

### High: API authentication middleware is not active

Intended protection exists in `middleware.ts`: non-public `/api/*` routes should require a verified admin session and return `401` when missing.

Evidence:
- `middleware.ts` defines protected APIs at lines 42-47 and returns `401` at lines 66-67.
- The production build did not register this middleware.
- Live unauthenticated requests reached route handlers.

Impact:
- Administrative APIs such as `/api/colleges`, `/api/posts`, `/api/tools`, `/api/categories`, `/api/tags`, `/api/toolCategories`, `/api/uploads`, and `/api/rankings/recalculate` may be callable without admin authentication.
- If the database is reachable, unauthenticated users may read or mutate administrative content.

Recommended fix:
- Move or rename the middleware according to the active Next.js version expectations, then rebuild and confirm `.next/server/middleware-manifest.json` lists it.
- Add route-level `requireAdmin` or API-session checks inside every administrative API handler as defense in depth.
- Add an automated test that unauthenticated requests to protected APIs return `401`.

### High: API rate limiting is not active

The only API rate limiter is implemented in `middleware.ts` at lines 4-6 and 18-34, and applied at lines 49-50. Because middleware is not registered, this rate limit is not currently enforced.

Impact:
- Public endpoints such as `/api/newsletter`, `/api/errors`, `/api/health`, and admin APIs are not protected by the intended request cap.

Recommended fix:
- Fix middleware registration.
- Consider moving rate limiting into route handlers or a shared wrapper for critical endpoints.
- For production, replace the in-memory `Map` limiter with a shared store such as Redis if the app runs across multiple processes or instances.

### Medium: Public college detail pages can expose unpublished college data

`src/app/colleges/[slug]/page.tsx` fetches a college by slug without checking `isPublished` or `showInRanking` at lines 25-37. The sitemap also includes all colleges without a publication filter at `src/app/sitemap.ts` line 9.

Impact:
- A draft or hidden college can be viewed directly if the slug is known or discovered through the sitemap.

Recommended fix:
- Add `where: { slug, isPublished: true }` or the desired public visibility condition.
- Filter sitemap college entries to only public records.
- Also update `generateMetadata` to avoid metadata exposure for hidden records.

### Medium: Session secret falls back to admin password

`src/lib/session.ts` uses `ADMIN_SESSION_SECRET || ADMIN_PASSWORD` at lines 32-37. Production only errors when both are missing, so production can run without a dedicated session signing secret.

Impact:
- Password rotation and session signing are coupled.
- A weak/bootstrap admin password weakens session signing.

Recommended fix:
- Require `ADMIN_SESSION_SECRET` in production regardless of `ADMIN_PASSWORD`.
- Use a long random value distinct from any login credential.

### Low: Upload validation trusts MIME type only

`src/app/api/uploads/route.ts` allows uploads based on `file.type` at lines 7 and 17-18, then stores the file with a generated name at lines 25-31.

Positive notes:
- File names are generated server-side, so path traversal via the original filename is unlikely.
- File size is capped at 5 MB.

Risk:
- MIME type can be client-controlled. A non-image payload may be stored under an image extension if the client supplies an allowed MIME type.

Recommended fix:
- Validate file magic bytes or decode the image server-side before writing.
- Keep uploads served as static files with safe content-type handling.

## SQL Injection and ORM Misuse

No unsafe raw SQL usage was found. The only raw query is the static health check `prisma.$queryRaw\`SELECT 1\`` in `src/app/api/health/route.ts` line 10.

Most handlers use Prisma model APIs, which parameterize database operations. Some simpler create handlers accept unvalidated JSON fields for categories/tags/tool categories, but this is not SQL injection by itself because the values are passed through Prisma.

Recommended hardening:
- Add Zod validation to category, tag, and tool category API handlers for consistency.
- Validate nested `courses`, `placements`, `gallery`, and `facilities` payloads in college create/update handlers.

## OS Command Injection

No web route imports `child_process` or uses `exec`, `spawn`, `execFile`, `eval`, or dynamic `Function` based on the source search. Deployment and utility scripts exist under `scripts/`, but they are not web-exposed route handlers.

Status: no OS command injection surface found in application routes.

## Secrets and Sensitive Data

The `.env` file is ignored by git via `.gitignore`, which is correct. It contains deployment secrets and should remain uncommitted.

Recommendations:
- Add `ADMIN_SESSION_SECRET` to the real environment, not just `.env.example`.
- Rotate any bootstrap/default admin password before production use.
- Avoid logging client-submitted stack traces from `/api/errors` in production unless logs are access-controlled and scrubbed.

## Rate Limit Status

Status: intended but not effectively enabled.

Reason: the limiter is only in unregistered middleware. Once middleware registration is fixed, re-test:

- Confirm repeated requests above 120 per minute per IP/path return `429`.
- Confirm protected API routes return `401` before hitting route handlers.
- Confirm behavior behind the production proxy, especially `x-forwarded-for` handling.