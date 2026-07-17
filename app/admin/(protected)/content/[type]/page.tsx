import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { AdminPageHeading } from "@/components/admin/page-heading";
import { isCollectionType } from "@/lib/content/schemas";
import { listAdminContent } from "@/lib/content/service";
import { typeRegistry } from "@/lib/content/registry";

export default async function ContentListPage({ params, searchParams }: { params: Promise<{ type: string }>; searchParams: Promise<{ q?: string; status?: string; page?: string }> }) {
  const { type } = await params;
  if (!isCollectionType(type)) notFound();
  const query = await searchParams;
  const config = typeRegistry[type];
  const status = ["draft", "published", "archived"].includes(query.status || "") ? query.status as "draft" | "published" | "archived" : "all";
  const result = await listAdminContent(type, { page: Number(query.page || 1), search: query.q, status });
  const pageCount = Math.max(1, Math.ceil(result.total / result.pageSize));
  const pageHref = (page: number) => `/admin/content/${type}?${new URLSearchParams({ ...(query.q ? { q: query.q } : {}), ...(status !== "all" ? { status } : {}), page: String(page) })}`;
  return (
    <>
      <AdminPageHeading title={config.labelPlural} description={config.description} action={<Link href={`/admin/content/${type}/new`} className="admin-btn-primary"><Plus className="h-4 w-4" /> Add {config.labelSingular.toLowerCase()}</Link>} />
      <div className="admin-card overflow-hidden">
        <form className="flex flex-col gap-3 border-b border-slate-200 bg-white p-4 sm:flex-row" role="search"><label htmlFor="content-search" className="sr-only">Search {config.labelPlural}</label><input id="content-search" name="q" defaultValue={query.q} className="admin-input flex-1" placeholder={`Search ${config.labelPlural.toLowerCase()}…`} /><select name="status" defaultValue={status} className="admin-input sm:w-40" aria-label="Filter status"><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft</option><option value="archived">Archived</option></select><button className="admin-btn-secondary justify-center">Filter</button></form>
        {result.items.length ? <div className="scrollbar-thin overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">{config.labelSingular}</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Order</th><th className="px-5 py-3">Updated</th><th className="px-5 py-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-slate-100">{result.items.map((item) => <tr key={item.mid} className="hover:bg-slate-50/70"><td className="px-5 py-4"><p className="font-medium text-slate-900">{String(item[config.titleField] || "Untitled")}</p>{config.subtitleField && item[config.subtitleField] ? <p className="mt-1 max-w-xl truncate text-xs text-slate-500">{String(item[config.subtitleField])}</p> : null}</td><td className="px-5 py-4"><span className={`admin-status admin-status-${item.status}`}>{item.status}</span></td><td className="px-5 py-4 font-mono text-xs text-slate-500">{item.order}</td><td className="px-5 py-4 text-xs text-slate-500">{new Date(item.updatedAt).toLocaleDateString()}</td><td className="px-5 py-4 text-right"><Link href={`/admin/content/${type}/${item.mid}`} className="text-sm font-medium text-cyan-800 hover:underline">Edit</Link></td></tr>)}</tbody></table></div> : <div className="p-10 text-center"><p className="text-sm text-slate-500">No entries match this view.</p><Link href={`/admin/content/${type}/new`} className="admin-btn-primary mt-4"><Plus className="h-4 w-4" /> Create the first one</Link></div>}
        <div className="flex items-center justify-between border-t border-slate-200 p-4 text-sm text-slate-500"><p>{result.total} total · page {result.page} of {pageCount}</p><div className="flex gap-2"><Link aria-disabled={result.page <= 1} href={result.page <= 1 ? pageHref(1) : pageHref(result.page - 1)} className={`admin-icon-btn ${result.page <= 1 ? "pointer-events-none opacity-40" : ""}`} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></Link><Link aria-disabled={result.page >= pageCount} href={result.page >= pageCount ? pageHref(pageCount) : pageHref(result.page + 1)} className={`admin-icon-btn ${result.page >= pageCount ? "pointer-events-none opacity-40" : ""}`} aria-label="Next page"><ChevronRight className="h-4 w-4" /></Link></div></div>
      </div>
    </>
  );
}
