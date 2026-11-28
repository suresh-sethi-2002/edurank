# EduRank Operations Runbook

## Rollback Plan

1. Keep every production deploy tagged with the release name and database migration timestamp.
2. Before deploying, back up the database and uploaded files.
3. If a release fails, redeploy the previous build artifact or previous Git tag.
4. Restore the database backup only if the new release wrote incompatible data.
5. After rollback, check `/api/health`, admin login, homepage, one college page, one article page, and one tool page.

## Error Tracking

- Client runtime crashes are captured by `src/app/global-error.tsx`.
- Reports are posted to `/api/errors` and logged server-side as `[client-error]`.
- In production, connect hosting logs to an alert destination such as Better Stack, Sentry log drains, Datadog, or your cloud provider alerts.

## Uptime Monitoring

- Health endpoint: `/api/health`.
- Local check:

```bash
npm run uptime:check -- http://localhost:3000/api/health
```

- Production monitor should call `https://your-domain.com/api/health` every 1-5 minutes and alert on non-200 responses.

## Load Test

Run against a local or staging deployment:

```bash
npm run load:test -- http://localhost:3000/ 500 25
```

Arguments are `url`, `totalRequests`, and `concurrency`.

## Security Checklist

- Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` in production environment variables.
- Keep `.env`, database files and backups, logs, and uploaded user files out of Git.
- Keep admin users limited to people who can make any site change.
- Rotate admin passwords after staff changes.
- Keep `/admin`, `/api`, and `/login-admin` out of search indexes.
