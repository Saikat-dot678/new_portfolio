import Link from "next/link";
import { Activity, Archive, Database, FileEdit, FileText, Plus, Radio, Rocket } from "lucide-react";
import { AdminPageHeading } from "@/components/admin/page-heading";
import { getAdminOverview } from "@/lib/admin/dashboard";
import { typeRegistry } from "@/lib/content/registry";

export default async function AdminDashboardPage() {
  const overview = await getAdminOverview();
  const cards = [
    { label: "All entries", value: overview.totals.all, icon: FileText, tone: "text-slate-700 bg-slate-100" },
    { label: "Published", value: overview.totals.published, icon: Radio, tone: "text-emerald-700 bg-emerald-50" },
    { label: "Drafts", value: overview.totals.draft, icon: FileEdit, tone: "text-amber-700 bg-amber-50" },
    { label: "Archived", value: overview.totals.archived, icon: Archive, tone: "text-violet-700 bg-violet-50" },
  ];
  return (
    <>
      <AdminPageHeading title="Operations overview" description="Content health, recent edits, publishing state, database telemetry, and fast routes into common workflows." action={<Link href="/admin/content/projects/new" className="admin-btn-primary"><Plus className="h-4 w-4" /> New project</Link>} />
      {!overview.connected && <div role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"><strong>MongoDB is unavailable.</strong> Public pages are using bundled fallback content, but admin writes are paused. Start MongoDB and verify MONGODB_URI.</div>}
      <section aria-label="Content counts" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => <div key={card.label} className="admin-card flex items-center justify-between p-5"><div><p className="text-xs font-medium uppercase tracking-wide text-slate-500">{card.label}</p><p className="mt-2 text-3xl font-semibold tracking-tight">{card.value}</p></div><span className={`rounded-lg p-3 ${card.tone}`}><card.icon className="h-5 w-5" /></span></div>)}
      </section>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <section className="admin-card overflow-hidden"><div className="flex items-center justify-between border-b border-slate-200 p-5"><div><p className="admin-eyebrow">Activity</p><h2 className="mt-1 font-semibold">Recently edited</h2></div><Activity className="h-5 w-5 text-slate-400" /></div>{overview.recent.length ? <ul className="divide-y divide-slate-100">{overview.recent.map((item) => <li key={`${item.type}-${item.mid}`}><Link href={`/admin/content/${item.type}/${item.mid}`} className="flex items-center justify-between gap-4 p-4 hover:bg-slate-50"><div className="min-w-0"><p className="truncate text-sm font-medium">{item.title}</p><p className="mt-1 text-xs text-slate-500">{typeRegistry[item.type]?.labelPlural || item.type} · {new Date(item.updatedAt).toLocaleString()}</p></div><span className={`admin-status admin-status-${item.status}`}>{item.status}</span></Link></li>)}</ul> : <p className="p-6 text-sm text-slate-500">No database content yet. Run the seed command to preserve the current public portfolio as editable records.</p>}</section>
        <div className="space-y-6">
          <section className="admin-card p-5"><p className="admin-eyebrow">System status</p><dl className="mt-4 space-y-3 text-sm"><div className="flex justify-between"><dt className="text-slate-500">Database</dt><dd className={overview.connected ? "text-emerald-700" : "text-red-700"}>{overview.connected ? "Connected" : "Unavailable"}</dd></div><div className="flex justify-between"><dt className="text-slate-500">Asset references</dt><dd>{overview.assets}</dd></div><div className="flex justify-between"><dt className="text-slate-500">Storage model</dt><dd>Paths only</dd></div></dl><Link href="/admin/export" className="admin-btn-secondary mt-5 w-full justify-center"><Database className="h-4 w-4" /> Open export tools</Link></section>
          <section className="admin-card p-5"><p className="admin-eyebrow">Quick add</p><div className="mt-4 grid gap-2">{["research", "experience", "projects", "publications", "writing", "achievements", "assets"].map((type) => <Link key={type} href={`/admin/content/${type}/new`} className="admin-action-row"><Plus className="h-4 w-4" /> {typeRegistry[type].labelSingular}</Link>)}</div></section>
          <section className="overflow-hidden rounded-lg bg-[#07101d] p-5 text-slate-200"><Rocket className="h-5 w-5 text-cyan-300" /><h2 className="mt-4 font-semibold">Public site is decoupled</h2><p className="mt-2 text-sm leading-relaxed text-slate-400">The portfolio renders independently of this interface and excludes drafts, archives, admin documents, and private fields.</p><Link href="/" target="_blank" className="mt-4 inline-flex text-sm text-cyan-300 hover:underline">Open site preview →</Link></section>
        </div>
      </div>
    </>
  );
}
