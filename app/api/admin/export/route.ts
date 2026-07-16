import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { writeAudit } from "@/lib/audit";
import { isCollectionType, type CollectionType } from "@/lib/content/schemas";
import { createExport } from "@/lib/migration/format";

export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    const group = request.nextUrl.searchParams.get("group");
    const groups: CollectionType[] | undefined = group && isCollectionType(group) ? [group] : undefined;
    const includeAssets = request.nextUrl.searchParams.get("includeAssets") === "true";
    const { buffer, manifest } = await createExport({ groups, includeAssets });
    await writeAudit({ adminId: admin.adminId, action: "export.generated", contentType: group || "all", summary: `Generated ${group || "complete"} content export.` });
    const stamp = new Date().toISOString().slice(0, 10);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "content-type": "application/zip",
        "content-disposition": `attachment; filename="portfolio-export-${stamp}.zip"`,
        "cache-control": "no-store",
        "x-export-records": String(Object.values(manifest.recordCounts).reduce((sum, n) => sum + n, 0)),
      },
    });
  } catch {
    return NextResponse.json({ error: "Export failed. Verify the database connection and try again." }, { status: 503 });
  }
}
