import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { authenticateAdmin } from "@/lib/auth/admins";
import { setAdminSession } from "@/lib/auth/session";
import { writeAudit } from "@/lib/audit";
import { isTrustedMutation } from "@/lib/security/request";

const loginSchema = z.object({ email: z.string().email().max(200), password: z.string().min(1).max(500) });

export async function POST(request: NextRequest) {
  if (!isTrustedMutation(request)) return NextResponse.json({ error: "Request origin was rejected." }, { status: 403 });
  try {
    const parsed = loginSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid email or password." }, { status: 400 });
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
    const session = await authenticateAdmin(parsed.data.email, parsed.data.password, ip);
    if (!session) return NextResponse.json({ error: "Invalid email or password. Try again later if attempts are limited." }, { status: 401 });
    await setAdminSession(session);
    await writeAudit({ adminId: session.adminId, action: "admin.login", summary: "Administrator signed in." });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Login is temporarily unavailable. Check the database connection." }, { status: 503 });
  }
}
