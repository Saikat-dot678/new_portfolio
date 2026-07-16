import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Atom, ShieldCheck } from "lucide-react";
import { getAdminSession } from "@/lib/auth/session";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect("/admin");
  return (
    <div className="admin-root fixed inset-0 z-[100] grid min-h-dvh place-items-center overflow-y-auto bg-[#050b14] p-5 text-slate-100">
      <div className="pointer-events-none absolute inset-0 opacity-50 [background-image:linear-gradient(rgba(34,211,238,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,.06)_1px,transparent_1px)] [background-size:42px_42px]" />
      <main className="relative w-full max-w-md rounded-xl border border-cyan-300/15 bg-[#0a1422]/95 p-6 shadow-2xl shadow-black/50 sm:p-8">
        <div className="mb-7 flex items-start justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-300">Restricted system</p><h1 className="mt-2 text-2xl font-semibold">Portfolio control room</h1></div><div className="rounded-lg border border-cyan-300/15 bg-cyan-300/5 p-3 text-cyan-300"><Atom className="h-5 w-5" /></div></div>
        <p className="mb-7 text-sm leading-relaxed text-slate-400">Authenticate with the application administrator account. Database credentials are never accepted here.</p>
        <LoginForm />
        <p className="mt-6 flex items-center gap-2 text-xs text-slate-500"><ShieldCheck className="h-3.5 w-3.5" /> Signed, expiring, HTTP-only session</p>
      </main>
    </div>
  );
}
