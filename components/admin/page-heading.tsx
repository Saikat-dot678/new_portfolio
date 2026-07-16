import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function AdminPageHeading({ title, description, parent, action }: { title: string; description?: string; parent?: { label: string; href: string }; action?: React.ReactNode }) {
  return (
    <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1 text-xs text-slate-500"><Link href="/admin" className="hover:text-cyan-800">Admin</Link>{parent && <><ChevronRight className="h-3 w-3" /><Link href={parent.href} className="hover:text-cyan-800">{parent.label}</Link></>}<ChevronRight className="h-3 w-3" /><span aria-current="page" className="text-slate-700">{title}</span></nav>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}
