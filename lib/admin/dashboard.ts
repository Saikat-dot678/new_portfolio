import "server-only";
import { getDb, isDbAvailable } from "@/lib/db/client";
import { typeRegistry } from "@/lib/content/registry";

export async function getAdminOverview() {
  const connected = await isDbAvailable();
  if (!connected) {
    return { connected: false, totals: { all: 0, published: 0, draft: 0, archived: 0 }, byType: {}, recent: [], assets: 0 };
  }
  const db = await getDb();
  const entries = Object.entries(typeRegistry);
  const rows = await Promise.all(entries.map(async ([type, config]) => {
    const collection = db.collection(config.collection);
    const [all, published, draft, archived, recent] = await Promise.all([
      collection.countDocuments(),
      collection.countDocuments({ status: "published" }),
      collection.countDocuments({ status: "draft" }),
      collection.countDocuments({ status: "archived" }),
      collection.find({}).sort({ updatedAt: -1 }).limit(3).project({ _id: 0, mid: 1, status: 1, updatedAt: 1, [config.titleField]: 1 }).toArray(),
    ]);
    return { type, config, all, published, draft, archived, recent };
  }));
  const totals = rows.reduce((sum, item) => ({
    all: sum.all + item.all,
    published: sum.published + item.published,
    draft: sum.draft + item.draft,
    archived: sum.archived + item.archived,
  }), { all: 0, published: 0, draft: 0, archived: 0 });
  const recent = rows.flatMap((row) => row.recent.map((item) => ({
    type: row.type,
    mid: String(item.mid),
    title: String(item[row.config.titleField] || row.config.labelSingular),
    status: String(item.status),
    updatedAt: String(item.updatedAt),
  }))).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 8);
  return {
    connected: true,
    totals,
    byType: Object.fromEntries(rows.map((row) => [row.type, { all: row.all, published: row.published, draft: row.draft }])),
    recent,
    assets: rows.find((row) => row.type === "assets")?.all || 0,
  };
}
