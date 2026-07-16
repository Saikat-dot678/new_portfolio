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
INITIAL_ADMIN_EMAIL=admin@example.com
INITIAL_ADMIN_PASSWORD=use-a-strong-unique-password
```

Generate an authentication secret with `openssl rand -hex 32`. Environment files are ignored by Git. Never prefix server secrets with `NEXT_PUBLIC_`.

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

Use HTTPS, a unique production `AUTH_SECRET`, a least-privilege MongoDB user, restricted Atlas network access, and a persistent asset provider. Run the seed once with initial administrator variables, then remove `INITIAL_ADMIN_PASSWORD` from the deployed environment if no further bootstrap is needed.

## Documentation

- [Admin panel](docs/ADMIN_PANEL.md)
- [Database architecture](docs/DATABASE_ARCHITECTURE.md)
- [Content management](docs/CONTENT_MANAGEMENT.md)
- [Backup and Atlas migration](docs/DATABASE_MIGRATION.md)
- [Dark-mode design](docs/DARK_MODE_DESIGN.md)
- [Dark-mode research references](docs/DARK_MODE_RESEARCH.md)
- [Site audit](docs/SITE_AUDIT.md)
