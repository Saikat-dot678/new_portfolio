# Admin panel

## Routes and protection

The public header exposes an accessible `Open admin panel` entry. `/admin/login` accepts only application administrator credentials; MongoDB credentials are never accepted or displayed.

All `/admin/*` routes (except login) and `/api/admin/*` endpoints are guarded by `proxy.ts`. Every page and mutation also performs a server-side authorization check, including an active-administrator lookup. API requests without authorization receive JSON `401` responses; page requests redirect to login.

Sessions are HMAC-signed JWTs in an HTTP-only, SameSite=Lax cookie. They expire after eight hours and are Secure in production. Logout clears the cookie. Disabling an administrator invalidates server-side access even if a token has not expired.

Login protection includes:

- bcrypt password verification;
- a generic error that does not disclose account existence;
- five attempts per email/IP fingerprint per 15-minute window;
- MongoDB TTL cleanup of attempt records;
- same-origin checks on state-changing requests;
- secure-cookie enforcement in production.

Generate a unique `AUTH_SECRET` of at least 32 characters. Do not reuse a database password.

## Dashboard and navigation

The responsive control room has a desktop sidebar and mobile drawer. It shows content totals, published/draft/archive counts, recent edits, database status, asset-reference count, quick-add links, public preview, and migration tools.

Generic content routes are driven by `lib/content/registry.ts`:

```text
/admin/content/[type]
/admin/content/[type]/new
/admin/content/[type]/[migration-id]
/admin/singleton/[type]
/admin/audit
/admin/export
/admin/import
```

Editors support explicit save, save as draft, publish, status changes, numeric ordering, generated/editable slugs, Markdown preview, duplicate, archive, permanent-delete confirmation, character counts, and an unsaved-change warning. Numeric ordering remains available without drag and drop.

## Audit log

The audit collection records safe summaries for login/logout, create/update/publish/unpublish/archive/delete/duplicate, export, and import. It stores administrator ID, action, content group, content ID, timestamp, and a short summary. Passwords, cookies, secrets, complete request bodies, and database connection details are never logged.

## Error behaviour

The admin UI reports validation, duplicate slug, unavailable database, import version, confirmation, and authentication errors without exposing stack traces. Public pages use a bundled read-only fallback if MongoDB is temporarily unavailable; admin writes never silently fall back.
