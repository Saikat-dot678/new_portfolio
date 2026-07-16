# Database architecture

## Connection lifecycle

`lib/db/client.ts` owns the only MongoDB client. Its connection promise is cached on `globalThis`, so Next.js development hot reloads reuse the pool instead of opening a client per request. Failed connection promises are cleared so a later request can reconnect. Server selection uses a short timeout to keep the public fallback responsive.

The module imports `server-only`; database code and `MONGODB_URI` cannot enter Client Component bundles.

## Collections

Application-owned content is split by responsibility:

```text
admins                 application administrator accounts
singletons             profile, about, site settings and SEO
pages                  public route headings, copy and page-level SEO
researchInterests      structured research areas and relationships
education              academic entries
experience             roles and involvement
projects               structured technical case studies
publications           verifiable research output
articles               Markdown technical writing
skills                  grouped skills and context
achievements           awards, programs and involvement
navigationItems        safe public navigation configuration
socialLinks            contact and research-profile links
assetReferences        metadata and paths, never binaries
auditLogs              safe administrative activity summaries
loginAttempts          TTL-limited brute-force records
importPreviews         TTL-limited validated import previews
```

Collection documents have a stable migration ID (`mid`), `status`, numeric `order`, and ISO 8601 `createdAt`/`updatedAt` fields. MongoDB `_id` remains internal. Slug-bearing collections have unique indexes. Public queries use the `{ status, order }` index and never return draft or archived records.

Singleton data is validated by key. The system deliberately avoids one unstructured website document.

## Validation and repository boundaries

`lib/content/schemas.ts` contains Zod schemas for all content and singletons. The same definitions validate admin writes, seed shapes, and imports. Safe URL schemas block arbitrary schemes such as `javascript:`. Rich Markdown is rendered server-side and sanitized with an explicit tag, attribute, and URL-scheme allowlist.

Presentation components never open MongoDB connections. They call `lib/content/public-site.ts`, which adapts validated published records into public view models. Admin pages call content, dashboard, audit, or migration services.

## Caching and invalidation

Public collection and singleton reads use Next.js data caching with a short revalidation interval and the `portfolio-content` tag. Successful create, update, archive, delete, singleton edit, or import expires the tag and revalidates public routes. Updates appear without redeployment.

## Secrets and assets

Only the server reads `.env.local`. `.env*`, exports, and backups are ignored by Git. MongoDB stores asset paths and descriptive metadata only. Asset files remain in `public/` or external object storage.
