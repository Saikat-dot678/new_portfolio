import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE, verifySessionToken, type AdminSession } from "./token";
import { getDb } from "@/lib/db/client";

export class UnauthorizedError extends Error {}

export async function getAdminSession(): Promise<AdminSession | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token ? verifySessionToken(token) : null;
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) throw new UnauthorizedError("Authentication required.");
  const active = await (await getDb()).collection("admins").findOne({ mid: session.adminId, active: true }, { projection: { _id: 1 } });
  if (!active) throw new UnauthorizedError("This administrator session is no longer active.");
  return session;
}

export async function requireAdminPage(): Promise<AdminSession> {
  try {
    return await requireAdmin();
  } catch {
    redirect("/admin/login");
  }
}

export async function setAdminSession(session: AdminSession) {
  const token = await createSessionToken(session);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearAdminSession() {
  (await cookies()).set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
}
