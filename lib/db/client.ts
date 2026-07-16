import "server-only";
import { MongoClient, type Db } from "mongodb";

/**
 * Cached MongoDB connection.
 * - One client per process; survives Next.js dev hot-reloads via globalThis.
 * - Short server-selection timeout so the public site can fall back to the
 *   bundled seed content quickly when the database is unreachable.
 * - Never imported by Client Components (`server-only` guard).
 */

const globalForMongo = globalThis as unknown as {
  _mongoClientPromise?: Promise<MongoClient>;
};

function createClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return Promise.reject(new Error("MONGODB_URI is not set. Add it to .env.local."));
  }
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 3000,
    connectTimeoutMS: 3000,
    maxPoolSize: 10,
  });
  return client.connect();
}

export function getMongoClient(): Promise<MongoClient> {
  if (!globalForMongo._mongoClientPromise) {
    globalForMongo._mongoClientPromise = createClient().catch((err) => {
      // Clear the cache so the next request retries instead of caching a rejection.
      globalForMongo._mongoClientPromise = undefined;
      throw err;
    });
  }
  return globalForMongo._mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  return client.db(); // database name comes from the connection string
}

/** Ping the database; returns false instead of throwing. */
export async function isDbAvailable(): Promise<boolean> {
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    return true;
  } catch {
    return false;
  }
}
