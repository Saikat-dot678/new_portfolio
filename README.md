# Saikat Khan — academic portfolio and CMS

A Next.js 16 portfolio with two coordinated public identities: a light editorial “monograph” and a dark “computational research space” — a typography-led dark experience with a zone-reactive background field, an interactive quantum-state hero, and a keyboard-accessible research map (see [docs/DARK_MODE_DESIGN.md](docs/DARK_MODE_DESIGN.md)). Published content is loaded from MongoDB through server-only repositories; a protected admin panel manages content, publication state, ordering, SEO, navigation, asset references, exports, and imports.

## Quick start

Requirements: Node.js 22+ and MongoDB 7+.

```bash
npm install
cp .env.example .env.local
npm run db:seed
npm run dev
```

On Windows PowerShell, copy the environment template with `Copy-Item .env.example .env.local`.

Set these values only in `.env.local`:

```env
MONGODB_URI=mongodb://USER:PASSWORD@127.0.0.1:27017/portfolio?authSource=portfolio
AUTH_SECRET=generate-a-unique-random-value-of-at-least-32-characters
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=use-a-strong-unique-password
```

Generate an authentication secret with `openssl rand -hex 32`. Environment files are ignored by Git (only `.env.example` is committed). Never prefix server secrets with `NEXT_PUBLIC_`. `ADMIN_EMAIL`/`ADMIN_PASSWORD` are the website login (hashed by the seed); the MongoDB user in `MONGODB_URI` is separate infrastructure auth.

Open the public site at `http://localhost:3000` and the control room at `http://localhost:3000/admin`. The header lock button opens the same protected route.

## Database and administrator setup

`npm run db:seed` is idempotent:

- it creates indexes;
- inserts the bundled portfolio into empty content collections;
- creates missing singleton settings;
- hashes the initial administrator password with bcrypt cost 12;
- creates the initial administrator only when that email does not exist;
- never overwrites existing content or an existing administrator.

The MongoDB account in `MONGODB_URI` is infrastructure authentication, not the website login.

## Commands

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
npm run db:seed
npm run db:export
npm run db:export -- --group=projects
npm run db:export -- --include-assets
npm run db:import -- exports/portfolio-export-....zip
npm run db:import -- exports/portfolio-export-....zip --apply
npm run db:import -- export.zip --apply --replace --confirm-replace
npm run db:backup
```

Import defaults to preview-only. `--apply` commits a merge. Replacement requires both explicit flags and creates a backup in `.backups/` first.

## Content and assets

MongoDB stores text, structured metadata, status, display order, relationships, and asset paths. Images, documents, video, models, and archives remain under `public/` or an external object-storage provider. The prepared local folders are:

```text
public/uploads/
public/images/
public/projects/
public/documents/
public/models/
```

The admin asset section manages references; it does not place file binaries in MongoDB. Local filesystem storage is not durable on many serverless platforms—use S3, Cloudinary, Supabase Storage, or equivalent in production.

## Production

```bash
npm run lint
npm run typecheck
npm run build
npm start
```

Use HTTPS, a unique production `AUTH_SECRET`, a least-privilege MongoDB user, restricted Atlas network access, and a persistent asset provider.

## Deploying to Vercel

The local `mongodb://…127.0.0.1…` URL only works in development — a deployed Vercel app cannot reach it. Production uses MongoDB Atlas (or another hosted MongoDB).

1. **Create a hosted database.** In MongoDB Atlas, create a cluster and a database named `portfolio`. Add a dedicated application user with read/write access to only that database and a strong password. Under Network Access, allow Vercel (either `0.0.0.0/0` with a strong password, or Atlas's Vercel integration).
2. **Add `MONGODB_URI` in Vercel** (Project → Settings → Environment Variables), e.g. `mongodb+srv://appUser:PASSWORD@cluster.mongodb.net/portfolio?retryWrites=true&w=majority`. Set it for Production (and Preview if used).
3. **Add `AUTH_SECRET`** — generate with `openssl rand -hex 32`. Use a different value from local.
4. **Add admin bootstrap variables** — `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` (≥ 12 chars).
5. **Deploy** (push to the connected branch or `vercel --prod`).
6. **Seed the admin account safely.** Run `npm run db:seed` once **against the production `MONGODB_URI`** (from your machine with the production URI in a local env, or a one-off job). Seeding is idempotent and only creates the admin if that email doesn't already exist. Afterwards, **remove `ADMIN_PASSWORD`** from the Vercel environment — it's only read by the seed.
7. **Test login** at `/admin/login`.
8. **Test editing** — create or edit an entry and confirm the public page updates.
9. **Test import/export** from the admin panel (both require an authenticated session; exports never include secrets).

All four variables (`MONGODB_URI`, `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`) are server-only — none are prefixed `NEXT_PUBLIC_`, so none reach the browser. Security headers, HTTPS-only cookies, and HSTS are enabled automatically in production. See [Security](docs/SECURITY.md) for the full model.

## Documentation

- [Security](docs/SECURITY.md)
- [Admin panel](docs/ADMIN_PANEL.md)
- [Database architecture](docs/DATABASE_ARCHITECTURE.md)
- [Content management](docs/CONTENT_MANAGEMENT.md)
- [Backup and Atlas migration](docs/DATABASE_MIGRATION.md)
- [Responsive design](docs/RESPONSIVE_DESIGN.md)
- [Navigation & section indexing](docs/NAVIGATION_INDEXING.md)
- [Dark-mode design](docs/DARK_MODE_DESIGN.md)
- [Dark-mode research references](docs/DARK_MODE_RESEARCH.md)
- [Site audit](docs/SITE_AUDIT.md)
