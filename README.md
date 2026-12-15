# BANDORA

A music encyclopedia: bands, line-ups, albums and songs. Built with Next.js (App Router, Cache Components), Tailwind, Neon Postgres and Neon Auth.

- **Public site:** `/`, `/bands`, `/albums`, `/genres`, `/search`, `/about`. No visitor accounts.
- **Admin:** `/admin` (separate shell). Manage bands (with members) and albums (with tracks). Sign in at `/admin/login`.

## Setup

```bash
npm install
cp .env.example .env.local   # or run `neon init` to pull the Neon variables
npm run db:migrate           # creates genres, bands, albums (db/schema.sql)
npm run dev
```

Without `DATABASE_URL` the site serves the fictional demo data from `src/data/seed.ts` and admin edits are not saved.

### Environment

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Pooled Neon connection string (app queries) |
| `DATABASE_URL_UNPOOLED` | Direct connection (migrations) |
| `NEON_AUTH_BASE_URL` | Neon Auth URL for the branch |
| `NEON_AUTH_COOKIE_SECRET` | 32+ char secret for session cookies (`openssl rand -base64 32`) |
| `ADMIN_EMAILS` | Comma-separated emails allowed into `/admin` |

### First admin

1. Set `ADMIN_EMAILS` to your email and restart the dev server.
2. Open `/admin/login`, choose "Create the admin account", and register with that email.
3. On the dashboard, "Import demo data" copies the demo catalogue into Neon (optional).

Anyone can register an account, but only emails in `ADMIN_EMAILS` can use the admin area. Every admin page and action checks this on the server.

## Deploy (Vercel)

Connect the repo, set the variables above for Production, and add the deployed origin to Neon Auth:

```bash
neon neon-auth domain add https://your-domain.vercel.app
```

Pushes to `main` deploy to production. Preview deployments have no env and serve the demo data.

## Layout

- `src/app/(site)/` public pages with header and footer
- `src/app/admin/` admin shell, pages and server actions
- `src/services/catalog.ts` reads (cached, tag `catalog`), `src/app/admin/actions.ts` writes
- `db/schema.sql` schema, `scripts/migrate.mjs` migration runner
