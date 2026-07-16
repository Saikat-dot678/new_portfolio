import { AdminPageHeading } from "@/components/admin/page-heading";
import { listAuditLogs } from "@/lib/audit";

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number((await searchParams).page || 1));
  const logs = await listAuditLogs(page);
  return <><AdminPageHeading title="Audit log" description="A safe operational trail of authentication, publishing, content changes, exports, and imports. Secrets and request bodies are never recorded." /><div className="admin-card overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-slate-50 text-[11px] uppercase text-slate-500"><tr><th className="p-4">Time</th><th className="p-4">Action</th><th className="p-4">Content</th><th className="p-4">Summary</th><th className="p-4">Admin</th></tr></thead><tbody className="divide-y divide-slate-100">{logs.items.map((item) => <tr key={String(item.mid)}><td className="whitespace-nowrap p-4 text-xs text-slate-500">{new Date(String(item.createdAt)).toLocaleString()}</td><td className="p-4 font-mono text-xs text-cyan-800">{String(item.action)}</td><td className="p-4 text-xs text-slate-600">{String(item.contentType || "—")}</td><td className="p-4">{String(item.summary)}</td><td className="p-4 font-mono text-[10px] text-slate-400">{String(item.adminId).slice(0, 8)}…</td></tr>)}</tbody></table>{!logs.items.length && <p className="p-8 text-center text-sm text-slate-500">No audit events yet.</p>}</div></>;
}
