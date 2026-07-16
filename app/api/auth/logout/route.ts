import { NextResponse, type NextRequest } from "next/server";
import { clearAdminSession, getAdminSession } from "@/lib/auth/session";
import { writeAudit } from "@/lib/audit";
import { isTrustedMutation } from "@/lib/security/request";

export async function POST(request: NextRequest) {
  if (!isTrustedMutation(request)) return NextResponse.json({ error: "Request origin was rejected." }, { status: 403 });
  const session = await getAdminSession();
  await clearAdminSession();
  if (session) await writeAudit({ adminId: session.adminId, action: "admin.logout", summary: "Administrator signed out." });
  return NextResponse.json({ ok: true });
}
