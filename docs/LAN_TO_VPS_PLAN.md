# EduRank LAN Trial and VPS Launch Plan

Use the Windows PC for approximately one month as the single live site for content entry. Aim for 100 colleges, 20 articles and 20 exams. Use one private Git repository for the application and keep each developer’s local database separate from the live database. At launch, move the live PostgreSQL database and uploaded files to Hostinger, then make the VPS the single site for content entry.

## Environments

| Environment | Code | Content and media |
| --- | --- | --- |
| Developer device 1 | Its own Git clone and feature branches | Local PostgreSQL database and local test uploads |
| Developer device 2 | Its own Git clone and feature branches | A separate local PostgreSQL database and local test uploads |
| Windows LAN trial | A separate release directory running an approved Git commit | The live trial database and persistent uploads |
| Hostinger VPS after launch | A versioned release of an approved Git commit | The restored database and uploads, then all live edits |

Git carries source files, the dependency lockfile, Prisma schema and migrations, and committed design assets. PostgreSQL carries articles, exams and their article links, colleges and courses, accounts, and submitted requests. Runtime images are written to `public/uploads`. A usable export includes both the PostgreSQL archive and uploaded files.

On the Windows host, reserve loopback port `3000` for the trial service and use a different port such as `3001` for local development. Use a separate database name and environment file in the developer clone.

## Before editors start

1. Establish the Git baseline on the Windows device. The current `main` checkout has uncommitted changes and new application files and migrations. Review both tracked and untracked files against `origin/main`. Verify the existing remote belongs to your team and is private, or choose a private repository for the baseline. Commit the reviewed application on a branch, merge it, and tag the commit used for the trial. Check ignore rules for `.env`, `.env.local`, `.env.production`, other real environment files, database backups, and uploaded images. Keep `.env.example` available.
2. Run PostgreSQL and the production build automatically on the Windows host using managed processes configured to start after a reboot. Use a separate deployed checkout, keep the PC awake while the team needs it, and confirm a reboot brings the database up before the app. Reserve a LAN IP on the router or DHCP server and give editors a stable HTTPS address. Keep PostgreSQL and Next.js on loopback. Allow access to the HTTPS proxy only from the trusted LAN. Internal HTTPS with Caddy requires distributing its public CA certificate to trusted editor devices. [Caddy local HTTPS](https://caddyserver.com/docs/automatic-https#local-https)
3. Set `NEXT_PUBLIC_SITE_URL` to the trial HTTPS address before the build and provide a strong `ADMIN_SESSION_SECRET` in the live environment. EduRank sets Secure admin cookies in production, so check sign-in from both devices through the TLS endpoint. Give each trusted editor an individual account. Current admin accounts have full administrative access. If you need editors who can only add content, implement that role before granting them access.
4. Put uploaded media in a persistent folder outside the release directory. Point the release’s `public/uploads` at that folder with a Windows directory junction or a Linux symlink. Have the proxy serve `/uploads/` directly from the same folder. The current Next.js production server indexes its public directory at startup. Serving this folder through the proxy lets editors see new uploads immediately and keeps earlier images available when switching releases. Verify a new upload from another device without restarting the app.
5. Test the flow on two devices with disposable records. Add a college with a logo and course, publish a test article and exam with both article links, and confirm the public links. Remove those test entries before editorial work starts.

Run the following in the checked-out LAN release with its live environment set. The trial PostgreSQL database should already contain the current content and applied migrations.

```powershell
npm.cmd ci
npm.cmd run prisma:deploy
npm.cmd run build
npm.cmd run start -- --hostname 127.0.0.1 --port 3000
```

## Month of content entry

- Assign each college or article to one editor at a time. Use a shared tracker with the record owner, source, verification status, publication status and missing images. Aim for roughly 25 colleges, five articles and five exams weekly. Publish the relevant articles before linking them from exam cards.
- Schedule daily backups with the Windows backup script and keep a second encrypted copy away from the PC. Verify the backup job reports success and that the dump and uploads can be read. The script uses `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` and PostgreSQL password-file authentication. Run it from a checkout whose `public/uploads` points to the trial media. Inventory the separate environment settings in restricted storage. [Windows backup script](../scripts/backup-windows.ps1)
- Restore a backup from the first week into a disposable PostgreSQL database. Pick five representative pages and verify their records and media. Repeat the rehearsal on the VPS before the launch. Review URLs in articles, college records, logos and rendered pages for trial IP addresses or `localhost`. Prefer relative `/uploads/...` paths for uploaded images.
- Continue development on feature branches. Release important fixes to the LAN instance from reviewed commits after a backup. Give editors an agreed maintenance window for database changes.

## Two-device Git workflow

Use one feature branch per task and one pull request per branch. Start from the latest remote `main`. Assign a single owner for changes to shared files such as `prisma/schema.prisma`, `package-lock.json` and global styles when two tasks touch the same area. Merge small changes regularly so each device has less work to reconcile. If the repository plan supports required reviews and checks on private repositories, enable them for `main`. Otherwise, follow the same approval process manually. [GitHub branch protection](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)

```bash
git switch main
git pull --ff-only origin main
git switch -c codex/exam-date-filter
# Edit and test, then stage the specific files you reviewed.
git add src/app/exams/page.tsx
git commit -m "Improve exam date filters"
git push -u origin codex/exam-date-filter
```

Open a pull request into `main`. Run `npm ci`, `npm run prisma:generate`, TypeScript type checking, and a production build before merging. If the PR includes a database change, apply its migrations to a disposable PostgreSQL database and test the workflows it affects. Review the merged commit before deploying it. Use the same patched Node.js 24 LTS version on both devices, CI, and the servers after verifying the build. [Node.js release schedule](https://nodejs.org/en/about/previous-releases)

If you switch devices mid-task, commit and push your branch, then fetch it on the second device. Run `git switch --track origin/codex/exam-date-filter` the first time, or switch to the existing branch and use `git pull --ff-only`. Coordinate the handoff before both people edit the same branch.

If `main` changes during your work, run the following from your feature branch after committing your own changes. When a conflict appears, review both edits, resolve the affected files, stage them, and complete the merge. Re-run the checks before pushing. Git can report conflicts when edits overlap, even with a pull-request workflow.

```bash
git fetch origin
git merge origin/main
# If Git stops for conflicts, resolve the affected files and stage them.
# Run git commit only if Git stopped and is waiting for the merge commit.
git push
```

Commit new Prisma migrations with their feature. Review migration order when both developers change the schema. Generate migrations on development databases. Use `prisma migrate deploy` on live systems and preserve migration files that have already been applied.

## Prepare the Hostinger VPS in week four

Choose **Ubuntu 24.04 LTS, Plain OS**. Use Caddy for HTTPS and `/uploads/`, an unprivileged Next.js service managed by `systemd`, and PostgreSQL 17 from the official PostgreSQL apt repository. The Windows installation is PostgreSQL 17.11. Explicitly install the same major release and its current patches on the VPS. Hostinger’s KVM 2 allocation is a reasonable starting point for the content volume and modest traffic described. Measure CPU, memory, disk and response times during the rehearsal. Hostinger reinstalls erase VPS data, so settle the OS before restoring the live archive. [Hostinger VPS plans](https://support.hostinger.com/en/articles/6976044-parameters-and-limits-of-hosting-plans-in-hostinger) · [Hostinger OS templates](https://www.hostinger.com/support/1583571-what-are-the-available-operating-systems-for-vps-at-hostinger/) · [PostgreSQL packages for Ubuntu](https://www.postgresql.org/download/linux/ubuntu/)

Set up a dedicated deploy user with SSH key access and a PostgreSQL role scoped to the EduRank database. Keep database port `5432` and app port `3000` on loopback. Expose HTTP/HTTPS through Caddy and restrict SSH to your administrative access path. Set up the real domain and HTTPS. Rehearse on a private test endpoint or IP-restricted temporary hostname using a separate rehearsal database and upload folder. Make the final production environment file private and set `NEXT_PUBLIC_SITE_URL` to the real HTTPS domain before building. Use a fresh session secret on the VPS so everyone signs in again after the move.

Use this Caddy layout after substituting the real domain and persistent upload directory. Grant the app service write access to that folder and Caddy read access. [Caddy reverse proxy](https://caddyserver.com/docs/quick-starts/reverse-proxy)

```caddyfile
edurank.example.com {
    handle_path /uploads/* {
        root * /srv/edurank/shared/uploads
        file_server
    }
    handle {
        reverse_proxy 127.0.0.1:3000
    }
}
```

## Launch-day transfer

1. Freeze edits and submissions on the LAN site at an agreed time. Stop the app or put it behind a maintenance response while leaving PostgreSQL running. Confirm the last edits are saved. Record the deployed release tag and sign-off counts for colleges, courses, articles and exams, with published and draft totals. Include counselling requests, accounts, and other records that the full database carries.
2. Run the Windows backup script for the final `edurank.dump` plus uploads. Record their checksums and copy them to the VPS over SSH/SFTP. Verify the archive and file checksums there. Keep the Windows site frozen as the rollback source.
3. Use the rehearsed release and restore the dump into a **fresh empty PostgreSQL database** owned by the VPS EduRank role. A full restore carries the content and `_prisma_migrations`. Run the deployment migrations after the restore, followed by the build. Copy media to the persistent folder and verify ownership and access. [PostgreSQL 17 dump](https://www.postgresql.org/docs/17/app-pgdump.html) · [PostgreSQL 17 restore](https://www.postgresql.org/docs/17/app-pgrestore.html)

   ```bash
   pg_restore --host=127.0.0.1 --username=edurank --dbname=edurank \
     --no-owner --no-privileges --single-transaction --exit-on-error edurank.dump
   npm ci
   npm run prisma:deploy
   npm run build
   ```

   These commands assume the destination database and role exist and the environment is set for the VPS. Keep the real data from the restore. Seed commands are for disposable or empty development databases.

4. Verify the counts against the Windows database, check `/api/health`, then test admin sign-in, search, filtering, rankings, a college profile, an article, the All Exams directory, both exam article links, counselling, and new media uploads. Check the public domain, TLS and sitemap. Review the privacy and terms pages before collecting live public submissions. Switch traffic and tell editors to use the VPS only after the checks pass.
5. Keep the source backup and the Windows instance available for a short rollback window with edits disabled. Before new writes on the VPS, the team can resume the Windows site if launch fails. After the VPS takes new writes, preserve and reconcile those changes before moving traffic or writers back. Set up nightly encrypted off-VPS backups of PostgreSQL and uploads and periodically test restores.

## Deploy updates after launch

Both devices keep using feature branches and pull requests. One person owns each deployment. After a merge, prepare a fresh release directory from the approved Git commit, connect it to the shared uploads and production environment, and build it. Back up the live database and uploads before running production migrations. Switch the service to the approved release, check `/api/health` and the affected pages, and retain the previous release for code rollback. Roll back code only when it is compatible with the current schema. Recover from an incompatible migration with a forward fix or a reviewed restore that accounts for live writes. [EduRank operations runbook](OPERATIONS.md)
