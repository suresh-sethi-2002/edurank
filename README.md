# EduRank Odisha

Full-stack education portal for college rankings, academic tools, articles, and admin publishing.

## Stack

- Next.js App Router with TypeScript
- Prisma ORM with PostgreSQL
- Server-rendered public pages for SEO
- JSON-LD schema for Organization, WebSite, College, Article, and ranking lists
- Admin panel for rankings, colleges, tools, articles, subscribers, and settings
- Session-based admin login, admin-user management, protected management APIs, security headers, and rate limiting

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create an empty PostgreSQL database and give the EduRank role permission to create tables in its schema. Copy the environment template and set `DATABASE_URL` with the database credentials.

```bash
cp .env.example .env
```

3. Apply the schema. For a fresh database, optionally load sample data.

```bash
npm run prisma:deploy
npm run prisma:generate
npm run db:seed
```

4. Start development:

```bash
npm run dev
```

Open `http://localhost:3000`.

To move existing EduRank data from SQL Server, follow the [migration runbook](docs/SQLSERVER_TO_POSTGRESQL.md).

For the month-long Windows LAN trial, two-device Git workflow, and Hostinger launch, use the [LAN-to-VPS plan](docs/LAN_TO_VPS_PLAN.md).

## Admin

Admin area: `http://localhost:3000/admin`

First admin is bootstrapped from `.env` on first login:

- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `ADMIN_SESSION_SECRET`

Change them before deployment. Additional admin users can be added from `/admin/users`.

## Main Modules

- Top colleges in Odisha: ranking score, rank, fees, placement, type, city, and individual profile page.
- Smart academic tools: CGPA, SGPA, percentage, age, and resume tool management with separate publishable tool pages.
- Articles and guides: blog-style publishing with status, excerpt, content, metadata, and article schema.

## Website design

Use the supplied [design reference](docs/DESIGN.md) and the shared [CSS tokens](src/app/design-tokens.css) when editing the public site. EduRank uses dark text on bright orange buttons for contrast and keeps the four-card exam carousel as a dedicated layout.

## Production Notes

- JASHABATA LENKS 
- Add image upload storage for college logos and article covers.
- Connect analytics, Search Console, and transactional email after domain setup.
- Operations, rollback, uptime, and load-test notes live in `docs/OPERATIONS.md`.
- Windows Server deployment steps live in `docs/WINDOWS_SERVER_DEPLOYMENT_PLAN.md`.
- base code to ru the server: npm.cmd run dev -- --hostname 127.0.0.1 --port 3000
- http://127.0.0.1:3000
