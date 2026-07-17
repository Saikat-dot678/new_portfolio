"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ExternalLink, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { adminNavSections } from "@/lib/content/registry";
import { cn } from "@/lib/utils";

export function AdminShell({ children, adminName }: { children: React.ReactNode; adminName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  const navigation = [{ label: "Dashboard", href: "/admin" }, ...adminNavSections];
  const sidebar = (
    <div className="flex h-full flex-col bg-[#07101d] text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link href="/admin" className="font-mono text-sm font-semibold tracking-[0.12em] text-cyan-300" onClick={() => setOpen(false)}>
          PORTFOLIO / CMS
        </Link>
        <button className="admin-icon-btn lg:hidden" onClick={() => setOpen(false)} aria-label="Close admin navigation"><X className="h-4 w-4" /></button>
      </div>
      <nav aria-label="Admin navigation" className="scrollbar-hidden flex-1 overflow-y-auto p-3">
        <ul className="space-y-0.5">
          {navigation.map((item, index) => {
            const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition", active ? "bg-cyan-300/10 text-cyan-200" : "text-slate-400 hover:bg-white/5 hover:text-white")}
                >
                  {/* LOCAL admin sidebar numbering — unrelated to the public
                      route index in lib/navigation.ts. */}
                  <span aria-hidden="true" className="w-5 font-mono text-[10px] text-slate-600">{String(index + 1).padStart(2, "0")}</span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-white/10 p-3">
        <p className="truncate px-3 pb-2 text-xs text-slate-500">Signed in as {adminName}</p>
        <Link href="/" target="_blank" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-400 hover:bg-white/5 hover:text-white">
          <ExternalLink className="h-4 w-4" /> Preview public site
        </Link>
        <button onClick={logout} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-400 hover:bg-white/5 hover:text-white">
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin-root min-h-dvh bg-[#f4f7fa] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>
      {open && <div className="fixed inset-0 z-50 lg:hidden"><button className="absolute inset-0 bg-slate-950/60" aria-label="Close navigation" onClick={() => setOpen(false)} /><aside className="relative h-full w-72">{sidebar}</aside></div>}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-7">
          <button className="admin-icon-btn lg:hidden" onClick={() => setOpen(true)} aria-label="Open admin navigation"><Menu className="h-5 w-5" /></button>
          <div className="hidden items-center gap-2 text-sm text-slate-500 lg:flex"><LayoutDashboard className="h-4 w-4" /> Content operations</div>
          <Link href="/" target="_blank" className="admin-btn-secondary text-xs">Public preview <ExternalLink className="h-3.5 w-3.5" /></Link>
        </header>
        <main className="mx-auto w-full max-w-[1500px] p-4 sm:p-7 lg:p-9">{children}</main>
      </div>
    </div>
  );
}
