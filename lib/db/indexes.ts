import "server-only";
import { getDb } from "./client";
import { typeRegistry } from "@/lib/content/registry";

let indexPromise: Promise<void> | undefined;

async function createIndexes() {
  const db = await getDb();
  const collections = new Set(Object.values(typeRegistry).map((item) => item.collection));

  await Promise.all(
    [...collections].map(async (name) => {
      const collection = db.collection(name);
      await collection.createIndex({ mid: 1 }, { unique: true, name: "mid_unique" });
      await collection.createIndex({ status: 1, order: 1 }, { name: "public_order" });
      await collection.createIndex({ updatedAt: -1 }, { name: "recently_updated" });
      const config = Object.values(typeRegistry).find((entry) => entry.collection === name);
      if (config?.hasSlug) {
        await collection.createIndex(
          { slug: 1 },
          { unique: true, name: "slug_unique", partialFilterExpression: { slug: { $type: "string" } } },
        );
      }
    }),
  );

  await Promise.all([
    db.collection("singletons").createIndex({ key: 1 }, { unique: true, name: "singleton_key" }),
    db.collection("admins").createIndexes([{ key: { email: 1 }, unique: true, name: "admin_email" }, { key: { mid: 1 }, unique: true, name: "admin_mid" }]),
    db.collection("auditLogs").createIndexes([{ key: { createdAt: -1 }, name: "audit_recent" }, { key: { mid: 1 }, unique: true, name: "audit_mid" }]),
    db.collection("loginAttempts").createIndex({ key: 1 }, { unique: true, name: "login_attempt_key" }),
    db.collection("loginAttempts").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0, name: "login_attempt_ttl" }),
    db.collection("importPreviews").createIndex({ token: 1 }, { unique: true, name: "import_preview_token" }),
    db.collection("importPreviews").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0, name: "import_preview_ttl" }),
  ]);
}

/** Idempotent index bootstrap, cached per Node.js process. */
export function ensureIndexes(): Promise<void> {
  indexPromise ??= createIndexes().catch((error) => {
    indexPromise = undefined;
    throw error;
  });
  return indexPromise;
}
