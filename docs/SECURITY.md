# Security

Pragmatic protections for a personal portfolio deployed on Vercel. The site holds no
sensitive financial or business data; the goal is to protect the admin panel, the content
database, and the public forms without enterprise complexity.

## Admin authentication

- **Single admin account** stored in the `admins` collection. Passwords are hashed with
  **bcrypt (cost 12)** — plaintext is never stored.
- **Sessions** are signed JWTs (`jose`, HS256) in an **HttpOnly**, `SameSite=Lax` cookie,
  marked **Secure in production**. Sessions expire after **8 hours**
  (`SESSION_MAX_AGE` in `lib/auth/token.ts`).
- **Login** (`POST /api/auth/login`) returns a generic `Invalid email or password.` — it
  never reveals whether an email exists.
- **Logout** (`POST /api/auth/logout`) clears the cookie.
- The MongoDB database user (in `MONGODB_URI`) is **infrastructure auth only** — it is not
  the website login.

Helpers in `lib/auth/session.ts`:

- `requireAdmin()` — throws `UnauthorizedError` if there is no valid session or the admin
  is no longer active. Use in API routes and Server Actions.
- `requireAdminPage()` — same check, redirects to `/admin/login` for page rendering.

## Server-side authorization

Every state-changing endpoint calls `requireAdmin()` **on the server** and additionally
requires a same-origin request (`isTrustedMutation`, `lib/security/request.ts`). Hiding
buttons in the client is never the control. Protected surfaces:

- Content create / update / delete / archive / duplicate / publish / reorder
- Singleton editing (profile, about, site settings)
- Database export and import
- Everything under `/admin` and `/api/admin` (enforced again in `proxy.ts` middleware:
  unauthenticated API calls get `401`, pages redirect to login).

## Login rate limiting

`authenticateAdmin` (`lib/auth/admins.ts`) records failed attempts in the `loginAttempts`
collection, keyed by a SHA-256 of `email:ip`. After **5 failures in 15 minutes** the
endpoint returns **`429`**; a successful login clears the counter. This is stored in
MongoDB (not memory), so it works correctly across Vercel's stateless serverless
invocations without adding Redis. Attempts expire via a TTL index.

## Input validation

All input is validated with **Zod** (`lib/content/schemas.ts`) before it reaches MongoDB:

- Login, every content form, singletons, import records, contact fields.
- Slugs are constrained to `^[a-z0-9]+(?:-[a-z0-9]+)*$`; asset paths to site-relative or
  `https://`; links to `http(s)://`, `mailto:`, `/`, or `#` (script URLs rejected).
- **No raw request object is passed to MongoDB.** Handlers destructure only the fields they
  expect (`mid`, `data`, `status`, `order`, …); Zod `.parse` strips unknown keys, so Mongo
  operators like `$ne`/`$gt`/`$where` cannot arrive as query operators.
- Content type and singleton names are matched with `Object.hasOwn` (not `in`), so
  prototype keys (`__proto__`, `constructor`) are rejected as unknown types.

## XSS prevention

- Stored content is treated as **untrusted** at render time.
- Markdown (articles) is rendered by `renderSafeMarkdown` (`lib/content/markdown.ts`):
  `marked` → **sanitize-html** with a tag allowlist and schemes limited to
  `http`, `https`, `mailto`. `javascript:` links and event handlers (`onerror`, …) are
  stripped; raw `<script>` is removed.
- Database content is never executed as MDX or JavaScript.
- The only `dangerouslySetInnerHTML` uses are the sanitized markdown output and
  `JSON.stringify`-ed structured data (JSON-LD) — no user string is injected raw.

## Contact form

`components/contact-form.tsx` validates name/email/message with length caps
(120 / 200 / 4000) and `maxLength` on the inputs, checks email format, and shows generic
messages. It composes a `mailto:` link to a **fixed recipient supplied by the server** from
the profile document — the browser cannot choose an arbitrary recipient. No message is
posted to a backend, so there is no stored-submission surface to abuse; if a server-side
endpoint is added later, apply the same rate limiting used for login. A hidden honeypot can
be added if spam appears.

## Import / export

- Both require `requireAdmin()`; import also requires same-origin.
- **Export never includes secrets**: `_id`, `passwordHash`, and any `secret` field are
  stripped (`lib/migration/format.ts`); the `admins` and `loginAttempts` collections are
  not exported at all. No env vars or connection strings are ever serialized.
- **Import** accepts only the expected ZIP, validates the manifest format and version,
  validates **every record** with its Zod schema, rejects unknown collections, caps upload
  size at **15 MB** (`413` over), and requires typing `REPLACE` to confirm destructive
  replacement. Imported data is never executed. Validation errors return generic messages;
  driver/internal errors are not echoed to the client.

## Security headers

Set in `next.config.ts` for all routes:

- **Content-Security-Policy** — `default-src 'self'`; self-hosted scripts/styles
  (`'unsafe-inline'` for Next.js bootstrap and Tailwind; `'unsafe-eval'` in dev only for
  React Refresh); `img-src 'self' data: https:` (inline SVG + externally hosted asset
  references); `object-src 'none'`; `frame-ancestors 'none'`.
- **X-Content-Type-Options: nosniff**, **Referrer-Policy: strict-origin-when-cross-origin**,
  **X-Frame-Options: DENY**, **Strict-Transport-Security** (production only).
- **Permissions-Policy** disables camera, microphone, geolocation, payment, and USB.

## Safe error handling

Public and API errors are generic (`The operation could not be completed.`, `Import
failed. Check the file and try again.`). Stack traces, MongoDB errors, connection strings,
filesystem paths, env vars, tokens, and password hashes are never returned or logged.
Passwords, cookies, and connection strings are never logged.

## MongoDB configuration

**Local development**

- MongoDB bound to `127.0.0.1`, authentication enabled.
- Dedicated `portfolioUser` scoped to the `portfolio` database — not a root user.

**Production (Vercel)**

- MongoDB Atlas (or another hosted MongoDB). Dedicated application user with access to only
  the portfolio database and a strong password.
- Connection string stored in Vercel env vars — never committed, never exposed to the
  client. All access is server-only (`lib/db/client.ts` imports `server-only`).
- The connection promise is cached across invocations to avoid connection storms.
- Indexes exist for slugs, published status, and display order (`lib/db/indexes.ts`);
  admin lists are paginated.

## Environment variables

Only `MONGODB_URI`, `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`. None are prefixed
`NEXT_PUBLIC_`, so none reach the browser bundle. `.env.local` and all `.env*` files (except
`.env.example`) are git-ignored. See `.env.example` for the template.

## Rotating the admin password

1. Generate a new strong password (≥ 12 chars).
2. Set `ADMIN_PASSWORD` (and matching `ADMIN_EMAIL`) in the environment.
3. Currently the seed only creates a missing admin; to reset an existing one, either delete
   the document from the `admins` collection and re-run `npm run db:seed`, or update its
   `passwordHash` with a bcrypt hash of the new password.
4. Rotating `AUTH_SECRET` invalidates all existing sessions (forces re-login).

## Rotating the MongoDB password

1. In Atlas (or your host) change the application user's password.
2. Update `MONGODB_URI` in Vercel env vars (and `.env.local` locally).
3. Redeploy. The cached connection is per-instance, so new instances pick up the new
   string; trigger a fresh deploy to roll all instances.

## Asset storage

The admin panel manages **asset references** (paths), not binaries. If direct upload is
added, it must require admin auth, cap size, allow only expected types, generate safe
filenames, block `../` traversal, and reject executable/HTML/JS (and treat SVG carefully).
**Vercel's filesystem is ephemeral** — production uploads must go to Vercel Blob,
Cloudinary, S3, or similar; the storage layer is kept replaceable for that reason.
