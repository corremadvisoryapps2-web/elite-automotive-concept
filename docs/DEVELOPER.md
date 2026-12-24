# Developer notes

Next.js 16 (App Router), React 19, TypeScript, Tailwind 4, Supabase (Postgres 17, Auth, Storage). `AGENTS.md` applies: read `node_modules/next/dist/docs` before relying on older Next.js habits.

## Run it locally

Needs Node 22+ and Docker.

```bash
npm install
```
```bash
npm run db:start
```
```bash
cp .env.example .env.local
```

Fill `.env.local` with the URL and keys printed by `npx supabase status`, set `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, then:

```bash
npm run dev
```

Create an admin as in SETUP.md step 3, using Supabase Studio at http://localhost:54323. Emails arrive at http://localhost:54324.

## Layout

| Path | Content |
| --- | --- |
| `src/app/(site)` | Public pages |
| `src/app/admin` | Admin panel, `(auth)` and `(panel)` groups |
| `src/lib/actions` | Every write, as server actions. Each starts with `authorise(permission)` |
| `src/lib/data.ts` | Public reads, always as the anonymous role |
| `src/app/globals.css` | Colour, font and component tokens |
| `supabase/migrations` | Schema, security, functions, content, products |
| `supabase/setup.sql` | The same migrations in one file, built by `npm run db:bundle` |

## Security model

- Roles `anon` and `authenticated` start with no grants; each table and column is granted on purpose. RLS is on for every table.
- Permissions are checked three times: page (`requireAdmin`), action (`authorise`) and database policy (`app.has_perm`).
- `price` is not readable by visitors. They read the generated column `display_price`, which is empty unless `show_price` is on.
- Reviewer emails live in `review_private`. Review photos stay in a private bucket until approval.
- Browsers never write to storage directly. They get a one-time upload link to the private `incoming` bucket; the server re-encodes photos and checks video headers before anything becomes public.
- The secret key is used only in `server-only` modules, after a permission check.
- Sign-in, password reset, reviews and tracking are rate limited in the database. Visitor counts use a hash that changes daily; IP addresses are not stored.
- A database rule blocks publishing a policy that contains `[OWNER TO CONFIRM`.

## Content updates

Public pages are cached and refreshed by `refreshSite()` after each admin save. Data edited directly in SQL shows within an hour or after a redeploy.

If the database is changed after go-live, add a migration, run its SQL on the live project, then `npm run db:types` and `npm run db:bundle`. Never rerun `setup.sql` on a live project.

## Checks

```bash
npm run lint
```
```bash
npm run typecheck
```
```bash
npm test
```

Browser tests need Playwright (`npm i -D playwright`, then `npx playwright install chromium`) and a production server:

```bash
npm run build && COUNT_BOTS=1 npm start
```
```bash
npm run test:e2e
```

Set `TEST_VIDEO=/path/to/clip.webm` to include the video test. Tests refuse to run against anything but a local database.
