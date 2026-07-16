# Database export, backup, import, and Atlas migration

## Export format

The complete export is a ZIP rooted at `portfolio-export/` containing `manifest.json`, singleton JSON files, collection JSON files, and `asset-manifest.json`. The manifest records format version, schema version, application version, UTC timestamp, source database, included groups, record counts, SHA-256 checksums, asset inclusion, and compatibility notes.

Identifiers are stable migration IDs rather than MongoDB-specific extended JSON. Dates are ISO 8601 strings. Exports exclude administrator records, hashes, sessions, environment variables, connection credentials, login attempts, previews, and audit logs.

Use the admin Export view or:

```bash
npm run db:export
npm run db:export -- --group=projects
npm run db:export -- --include-assets
npm run db:backup
```

Normal exports are written to `exports/`; backups are written to `.backups/`. Both directories are Git-ignored.

## Import safety

The admin importer validates the format version and every Zod schema, then displays collection counts and stable-ID conflicts. Preview tokens expire after 30 minutes.

Merge upserts by stable ID. Replace clears only included application content collections, requires the exact `REPLACE` confirmation, and creates a complete local backup first. Administrators and secrets are never imported.

CLI import is preview-only unless `--apply` is present:

```bash
npm run db:import -- exports/portfolio-export-....zip
npm run db:import -- exports/portfolio-export-....zip --apply
npm run db:import -- export.zip --apply --replace --confirm-replace
```

## Local MongoDB to Atlas

1. Create a MongoDB Atlas cluster in the desired region.
2. Create a least-privilege database user for the portfolio database.
3. Restrict Network Access to the deployment’s egress addresses; avoid broad access in production.
4. Export and retain a local backup.
5. Replace only `MONGODB_URI` in the destination server environment. Keep it server-only.
6. Run a preview import against the new database, inspect counts/conflicts, then apply the merge.
7. Compare manifest counts with the admin dashboard and destination collections.
8. Verify every local asset path. Move local files to persistent object storage if the host has ephemeral storage.
9. Run the application with the Atlas URI and test public pages, detail routes, login, editing, cache invalidation, export, and logout.
10. Rotate temporary migration credentials and retain the verified backup according to your retention policy.

Atlas does not migrate files in `public/`; the asset manifest is the checklist for that separate transfer.
