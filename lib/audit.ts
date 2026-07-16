import "server-only";
import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db/client";

export type AuditAction =
  | "admin.login"
  | "admin.logout"
  | "content.create"
  | "content.update"
  | "content.publish"
  | "content.unpublish"
  | "content.archive"
  | "content.delete"
  | "content.duplicate"
  | "export.generated"
  | "import.previewed"
  | "import.completed";

export async function writeAudit(entry: {
  adminId: string;
  action: AuditAction;
  contentType?: string;
  contentId?: string;
  summary: string;
}) {
  try {
    await (await getDb()).collection("auditLogs").insertOne({
      mid: randomUUID(),
      ...entry,
      summary: entry.summary.slice(0, 300),
      createdAt: new Date().toISOString(),
    });
  } catch {
    // Auditing must never leak database details or mask the primary operation.
  }
}

export async function listAuditLogs(page = 1, pageSize = 50) {
  const db = await getDb();
  const collection = db.collection("auditLogs");
  const [items, total] = await Promise.all([
    collection.find({}).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).toArray(),
    collection.countDocuments(),
  ]);
  return {
    items: items.map(({ _id, ...item }) => ({
      _id: String(_id),
      mid: String(item.mid || ""),
      adminId: String(item.adminId || ""),
      action: String(item.action || ""),
      contentType: item.contentType ? String(item.contentType) : undefined,
      contentId: item.contentId ? String(item.contentId) : undefined,
      summary: String(item.summary || ""),
      createdAt: String(item.createdAt || ""),
    })),
    total,
  };
}
