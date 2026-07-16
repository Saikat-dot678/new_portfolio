import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = "portfolio_admin_session";
export const SESSION_MAX_AGE = 60 * 60 * 8;

export interface AdminSession {
  adminId: string;
  email: string;
  name: string;
}

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32 || secret.startsWith("replace-with")) {
    throw new Error("AUTH_SECRET must be a unique value of at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(session: AdminSession) {
  return new SignJWT({ email: session.email, name: session.name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.adminId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secretKey());
}

export async function verifySessionToken(token: string): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    if (!payload.sub || typeof payload.email !== "string" || typeof payload.name !== "string") return null;
    return { adminId: payload.sub, email: payload.email, name: payload.name };
  } catch {
    return null;
  }
}
