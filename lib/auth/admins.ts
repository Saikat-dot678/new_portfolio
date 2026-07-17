import "server-only";
import bcrypt from "bcryptjs";
import { createHash, randomUUID } from "node:crypto";
import { getDb } from "@/lib/db/client";
import { ensureIndexes } from "@/lib/db/indexes";
import type { AdminSession } from "./token";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function normalizedEmail(email: string) {
  return email.trim().toLowerCase();
}

function attemptKey(email: string, ip: string) {
  return createHash("sha256").update(`${normalizedEmail(email)}:${ip}`).digest("hex");
}

export type AuthResult = { status: "ok"; session: AdminSession } | { status: "invalid" } | { status: "locked" };

export async function authenticateAdmin(email: string, password: string, ip: string): Promise<AuthResult> {
  await ensureIndexes();
  const db = await getDb();
  const key = attemptKey(email, ip);
  const now = new Date();
  const attempt = await db.collection("loginAttempts").findOne({ key, expiresAt: { $gt: now } });
  if ((attempt?.count as number | undefined) && Number(attempt!.count) >= MAX_ATTEMPTS) return { status: "locked" };

  const admin = await db.collection("admins").findOne({ email: normalizedEmail(email), active: true });
  const valid = admin?.passwordHash && (await bcrypt.compare(password, String(admin.passwordHash)));
  if (!valid) {
    await db.collection("loginAttempts").updateOne(
      { key },
      { $inc: { count: 1 }, $set: { expiresAt: new Date(Date.now() + WINDOW_MS), updatedAt: now } },
      { upsert: true },
    );
    return { status: "invalid" };
  }

  await db.collection("loginAttempts").deleteOne({ key });
  await db.collection("admins").updateOne({ _id: admin._id }, { $set: { lastLoginAt: now.toISOString() } });
  return {
    status: "ok",
    session: { adminId: String(admin.mid), email: String(admin.email), name: String(admin.name || "Administrator") },
  };
}

export async function seedInitialAdmin(email: string, password: string, name = "Administrator") {
  if (!email || !password || password.length < 12) {
    throw new Error("ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters are required.");
  }
  await ensureIndexes();
  const db = await getDb();
  const existing = await db.collection("admins").findOne({ email: normalizedEmail(email) });
  if (existing) return { created: false, email: existing.email as string };
  const now = new Date().toISOString();
  await db.collection("admins").insertOne({
    mid: randomUUID(),
    email: normalizedEmail(email),
    name,
    passwordHash: await bcrypt.hash(password, 12),
    active: true,
    createdAt: now,
    updatedAt: now,
  });
  return { created: true, email: normalizedEmail(email) };
}
