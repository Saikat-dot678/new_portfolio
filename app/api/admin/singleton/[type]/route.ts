import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin, UnauthorizedError } from "@/lib/auth/session";
import { writeAudit } from "@/lib/audit";
import { ContentError, updateSingleton } from "@/lib/content/service";
import { isSingletonType } from "@/lib/content/schemas";
import { isTrustedMutation } from "@/lib/security/request";

export async function PUT(request: NextRequest, context: { params: Promise<{ type: string }> }) {
  if (!isTrustedMutation(request)) return NextResponse.json({ error: "Request origin was rejected." }, { status: 403 });
  try {
    const admin = await requireAdmin();
    const { type } = await context.params;
    if (!isSingletonType(type)) return NextResponse.json({ error: "Unknown settings group." }, { status: 404 });
    const data = await updateSingleton(type, (await request.json()).data);
    await writeAudit({ adminId: admin.adminId, action: "content.update", contentType: type, contentId: type, summary: `Updated ${type} settings.` });
    return NextResponse.json({ data });
  } catch (error) {
    if (error instanceof UnauthorizedError) return NextResponse.json({ error: error.message }, { status: 401 });
    if (error instanceof ContentError) return NextResponse.json({ error: error.message, issues: error.issues }, { status: 400 });
    return NextResponse.json({ error: "Settings could not be saved." }, { status: 503 });
  }
}
