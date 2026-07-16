import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin, UnauthorizedError } from "@/lib/auth/session";
import { writeAudit, type AuditAction } from "@/lib/audit";
import {
  archiveContent,
  ContentError,
  createContent,
  duplicateContent,
  permanentlyDeleteContent,
  updateContent,
} from "@/lib/content/service";
import { isCollectionType, type CollectionType } from "@/lib/content/schemas";
import { isTrustedMutation } from "@/lib/security/request";

function responseError(error: unknown) {
  if (error instanceof UnauthorizedError) return NextResponse.json({ error: error.message }, { status: 401 });
  if (error instanceof ContentError) {
    const status = error.code === "NOT_FOUND" ? 404 : error.code === "DUPLICATE" ? 409 : error.code === "DATABASE" ? 503 : 400;
    return NextResponse.json({ error: error.message, issues: error.issues }, { status });
  }
  return NextResponse.json({ error: "The operation could not be completed." }, { status: 500 });
}

async function typeFrom(context: { params: Promise<{ type: string }> }): Promise<CollectionType> {
  const { type } = await context.params;
  if (!isCollectionType(type)) throw new ContentError("Unknown content type.", "NOT_FOUND");
  return type;
}

export async function POST(request: NextRequest, context: { params: Promise<{ type: string }> }) {
  if (!isTrustedMutation(request)) return NextResponse.json({ error: "Request origin was rejected." }, { status: 403 });
  try {
    const admin = await requireAdmin();
    const type = await typeFrom(context);
    const body = await request.json() as { data: unknown; status?: "draft" | "published" | "archived"; order?: number };
    const item = await createContent(type, body.data, { status: body.status, order: body.order });
    await writeAudit({ adminId: admin.adminId, action: "content.create", contentType: type, contentId: item.mid, summary: `Created ${type} entry.` });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) { return responseError(error); }
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ type: string }> }) {
  if (!isTrustedMutation(request)) return NextResponse.json({ error: "Request origin was rejected." }, { status: 403 });
  try {
    const admin = await requireAdmin();
    const type = await typeFrom(context);
    const body = await request.json() as {
      mid: string;
      data?: unknown;
      status?: "draft" | "published" | "archived";
      order?: number;
      action?: "archive" | "duplicate";
    };
    if (!body.mid) throw new ContentError("Missing content identifier.");
    if (body.action === "archive") {
      await archiveContent(type, body.mid);
      await writeAudit({ adminId: admin.adminId, action: "content.archive", contentType: type, contentId: body.mid, summary: `Archived ${type} entry.` });
      return NextResponse.json({ ok: true });
    }
    if (body.action === "duplicate") {
      const item = await duplicateContent(type, body.mid);
      await writeAudit({ adminId: admin.adminId, action: "content.duplicate", contentType: type, contentId: item.mid, summary: `Duplicated ${type} entry as a draft.` });
      return NextResponse.json({ item });
    }
    const item = await updateContent(type, body.mid, body.data, { status: body.status, order: body.order });
    let action: AuditAction = "content.update";
    if (body.status === "published") action = "content.publish";
    if (body.status === "draft") action = "content.unpublish";
    await writeAudit({ adminId: admin.adminId, action, contentType: type, contentId: item.mid, summary: `Updated ${type} entry (${item.status}).` });
    return NextResponse.json({ item });
  } catch (error) { return responseError(error); }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ type: string }> }) {
  if (!isTrustedMutation(request)) return NextResponse.json({ error: "Request origin was rejected." }, { status: 403 });
  try {
    const admin = await requireAdmin();
    const type = await typeFrom(context);
    const body = await request.json() as { mid: string; confirm?: string };
    if (body.confirm !== "DELETE") throw new ContentError("Type DELETE to confirm permanent deletion.");
    await permanentlyDeleteContent(type, body.mid);
    await writeAudit({ adminId: admin.adminId, action: "content.delete", contentType: type, contentId: body.mid, summary: `Permanently deleted ${type} entry.` });
    return NextResponse.json({ ok: true });
  } catch (error) { return responseError(error); }
}
