import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { writeAudit } from "@/lib/audit";
import { commitImport, parseImport, previewImport } from "@/lib/migration/format";
import { invalidatePublicContent } from "@/lib/content/service";
import { isTrustedMutation } from "@/lib/security/request";

const MAX_IMPORT_SIZE = 15 * 1024 * 1024;

export async function POST(request: NextRequest) {
  if (!isTrustedMutation(request)) return NextResponse.json({ error: "Request origin was rejected." }, { status: 403 });
  try {
    const admin = await requireAdmin();
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const file = form.get("file");
      if (!(file instanceof File)) return NextResponse.json({ error: "Choose an export ZIP." }, { status: 400 });
      if (file.size > MAX_IMPORT_SIZE) return NextResponse.json({ error: "Import files are limited to 15 MB." }, { status: 413 });
      const parsed = parseImport(Buffer.from(await file.arrayBuffer()));
      const preview = await previewImport(parsed);
      await writeAudit({ adminId: admin.adminId, action: "import.previewed", summary: "Validated an import and generated a conflict preview." });
      return NextResponse.json(preview);
    }

    const body = await request.json() as { token?: string; mode?: "merge" | "replace"; confirmation?: string };
    if (!body.token || !["merge", "replace"].includes(String(body.mode))) return NextResponse.json({ error: "Invalid import request." }, { status: 400 });
    if (body.mode === "replace" && body.confirmation !== "REPLACE") {
      return NextResponse.json({ error: "Type REPLACE to confirm destructive replacement." }, { status: 400 });
    }
    const result = await commitImport(body.token, body.mode!);
    invalidatePublicContent();
    await writeAudit({ adminId: admin.adminId, action: "import.completed", summary: `Completed ${body.mode} import.` });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Import failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
