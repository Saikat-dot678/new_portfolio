import dotenv from "dotenv";
dotenv.config({ path: ".env.local", quiet: true });

async function main() {
const { getDb } = await import("../lib/db/client");
const { ensureIndexes } = await import("../lib/db/indexes");
const { seedInitialAdmin } = await import("../lib/auth/admins");
const { fallbackCollections, fallbackSingletons } = await import("../lib/content/fallback");
const { typeRegistry } = await import("../lib/content/registry");

await ensureIndexes();
const db = await getDb();
let inserted = 0;

for (const [type, records] of Object.entries(fallbackCollections)) {
  const collection = db.collection(typeRegistry[type].collection);
  if ((await collection.countDocuments()) === 0 && records.length) {
    await collection.insertMany(records.map((record) => ({ ...record })));
    inserted += records.length;
  }
}

for (const [key, value] of Object.entries(fallbackSingletons)) {
  const result = await db.collection("singletons").updateOne(
    { key },
    { $setOnInsert: { key, ...value, updatedAt: new Date().toISOString() } },
    { upsert: true },
  );
  inserted += result.upsertedCount;
}

// ADMIN_EMAIL / ADMIN_PASSWORD are the documented names; the INITIAL_* names
// remain supported for existing .env.local files.
const email = process.env.ADMIN_EMAIL || process.env.INITIAL_ADMIN_EMAIL || "";
const password = process.env.ADMIN_PASSWORD || process.env.INITIAL_ADMIN_PASSWORD || "";
if (email.startsWith("replace-with") || password.startsWith("replace-with")) {
  throw new Error("Replace the admin placeholders in .env.local before seeding.");
}
const admin = await seedInitialAdmin(email, password);

console.log(`Seed complete: ${inserted} content records added; administrator ${admin.created ? "created" : "preserved"}.`);
}

main().then(() => process.exit(0)).catch((error) => { console.error(error instanceof Error ? error.message : "Seed failed."); process.exit(1); });
