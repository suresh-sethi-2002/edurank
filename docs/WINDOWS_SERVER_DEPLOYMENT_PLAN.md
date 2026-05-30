# EduRank Odisha Windows Server Deployment Plan

This plan prepares the Next.js app for deployment on a Windows Server. Commands assume the app path is `B:\edurank`.

## 1. What Is Ready

- Production build passes with `npm.cmd run build`.
- Admin panel is protected by session login at `/login-admin`.
- First admin is bootstrapped from environment variables.
- Additional admin users can be managed at `/admin/users`.
- Management APIs are protected.
- Public APIs are rate limited.
- Security headers are set in `middleware.ts` and `next.config.mjs`.
- XML sitemap is available at `/sitemap.xml`.
- Human sitemap is available at `/sitemap`.
- Health check is available at `/api/health`.
- Error capture posts to `/api/errors`.
- Square logo: `public/icon.png`.
- Horizontal logo: `public/logo-horizontal.png`.

## 2. Server Prerequisites

Install these on Windows Server:

- Node.js LTS 20 or newer.
- Git, if deploying by clone/pull.
- IIS with URL Rewrite and Application Request Routing, if IIS will reverse proxy to Next.js.
- NSSM or Windows Task Scheduler, if you want the app to run as a Windows service.
- A real TLS certificate for HTTPS.

Recommended production database:

- PostgreSQL for real traffic.
- SQLite is acceptable only for small/simple deployments with careful backups.

## 3. Environment Variables

Create `B:\edurank\.env` on the server. Never commit it.

```env
DATABASE_URL="file:./dev.db"
NEXT_PUBLIC_SITE_URL="https://your-domain.com"
ADMIN_EMAIL="admin@your-domain.com"
ADMIN_PASSWORD="use-a-long-random-password"
ADMIN_SESSION_SECRET="use-a-different-long-random-secret"
```

For PostgreSQL:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DBNAME?schema=public"
```

Security rules:

- `ADMIN_PASSWORD` should be at least 16 characters.
- `ADMIN_SESSION_SECRET` should be at least 32 random characters.
- Rotate both after first deployment if they were shared in chat, email, or screenshots.

## 4. First Deployment

Open PowerShell as Administrator:

```powershell
cd B:\edurank
npm.cmd ci
npm.cmd run prisma:generate
npm.cmd run build
```

For a fresh production database:

```powershell
npx.cmd prisma migrate deploy
npm.cmd run db:seed
```

If the server already has a non-empty database without Prisma migration history, do not reset it. Back it up first, then baseline migrations or use `prisma db push` only as a controlled one-time sync.

## 5. Run The App

Test manually:

```powershell
npm.cmd run start -- -p 3000
```

Open:

- `http://localhost:3000/api/health`
- `http://localhost:3000`
- `http://localhost:3000/login-admin`

## 6. Run As A Windows Service With NSSM

Install NSSM, then:

```powershell
nssm install EduRankOdisha
```

Use these values in the NSSM UI:

- Application path: `C:\Program Files\nodejs\npm.cmd`
- Startup directory: `B:\edurank`
- Arguments: `run start -- -p 3000`

Set log files:

- stdout: `B:\edurank\logs\app.out.log`
- stderr: `B:\edurank\logs\app.err.log`

Then start:

```powershell
nssm start EduRankOdisha
```

## 7. IIS Reverse Proxy

Recommended setup:

1. Install IIS URL Rewrite.
2. Install Application Request Routing.
3. Enable proxy in IIS Manager > Application Request Routing Cache > Server Proxy Settings.
4. Create a site for your domain.
5. Bind HTTPS certificate.
6. Add a reverse proxy rule from `https://your-domain.com/*` to `http://localhost:3000/{R:1}`.

Make sure Windows Firewall allows inbound 80/443, but does not expose port 3000 publicly.

## 8. Admin Login

Go to:

```text
https://your-domain.com/login-admin
```

Login with `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

Then go to:

```text
https://your-domain.com/admin/users
```

Add your real admin account. Keep only trusted users active. Every user has full admin power.

## 9. Health, Uptime, And Load Test

Local uptime check:

```powershell
npm.cmd run uptime:check -- https://your-domain.com/api/health
```

Local load test:

```powershell
npm.cmd run load:test -- https://your-domain.com/ 500 25
```

Production monitoring:

- Use UptimeRobot, Better Stack, Pingdom, or another monitor.
- Check `https://your-domain.com/api/health` every 1 to 5 minutes.
- Alert on non-200 responses.

## 10. Backups

For SQLite deployments, back up the DB and uploads:

```powershell
cd B:\edurank
powershell.exe -ExecutionPolicy Bypass -File scripts\backup-windows.ps1
```

Back up before every deployment.

For PostgreSQL, use `pg_dump` plus upload-folder backup.

## 11. Rollback

Before deployment:

1. Back up database and uploads.
2. Keep the previous app folder or Git tag.
3. Record current `.env`.

Rollback:

1. Stop the Windows service.
2. Restore previous app files or checkout previous Git tag.
3. Restore database only if the failed release changed data incompatibly.
4. Run `npm.cmd ci`.
5. Run `npm.cmd run build`.
6. Start the service.
7. Check `/api/health`, homepage, one college page, one tool page, and admin login.

## 12. Security Checklist

- `.env` is not committed.
- `NEXT_PUBLIC_SITE_URL` uses HTTPS production domain.
- Admin login is not linked from public navigation.
- `/admin`, `/api`, and `/login-admin` are blocked from indexing.
- Windows Firewall exposes only 80/443 publicly.
- Port 3000 is localhost-only.
- HTTPS is forced in IIS.
- `npm.cmd audit --audit-level=moderate` returns zero vulnerabilities.
- `npm.cmd run build` passes.
- Upload size limit remains enabled.
- Backups are scheduled.
- Uptime monitor is active.

## 13. Updating The App

```powershell
cd B:\edurank
powershell.exe -ExecutionPolicy Bypass -File scripts\backup-windows.ps1
git pull
npm.cmd ci
npm.cmd run prisma:generate
npx.cmd prisma migrate deploy
npm.cmd run build
nssm restart EduRankOdisha
npm.cmd run uptime:check -- https://your-domain.com/api/health
```

If you do not use Git, copy the release folder into place, then run the same install, migration, build, restart, and health-check steps.

## 14. Notes And Limits

- The built-in rate limiter is in-memory. On multiple Node processes, use IIS, Cloudflare, Nginx, or a Redis-backed limiter for shared limits.
- `/api/errors` logs to server output. For dashboards, connect Sentry, Better Stack, Datadog, or another log service.
- SQLite can lock under heavy writes. PostgreSQL is the safer production database.
