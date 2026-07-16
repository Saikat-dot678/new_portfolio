"use client";

import { FormEvent, useState } from "react";
import { AlertTriangle, CheckCircle2, LoaderCircle, Upload } from "lucide-react";

interface Preview { token: string; counts: Record<string, number>; conflicts: Record<string, number>; expiresInMinutes: number }

export function ImportTool() {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");
  const [mode, setMode] = useState<"merge" | "replace">("merge");
  const [confirmation, setConfirmation] = useState("");

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setResult("");
    const response = await fetch("/api/admin/import", { method: "POST", body: new FormData(event.currentTarget) });
    const data = await response.json(); setBusy(false);
    if (!response.ok) { setError(data.error || "Import validation failed."); return; }
    setPreview(data);
  }

  async function commit() {
    if (!preview) return; setBusy(true); setError("");
    const response = await fetch("/api/admin/import", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token: preview.token, mode, confirmation }) });
    const data = await response.json(); setBusy(false);
    if (!response.ok) { setError(data.error || "Import failed."); return; }
    setResult(`Imported ${Object.values(data.imported as Record<string, number>).reduce((sum, value) => sum + value, 0)} records successfully.`); setPreview(null);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={upload} className="admin-card p-6">
        <p className="admin-eyebrow">Step 1</p><h2 className="mt-2 text-lg font-semibold">Validate an export</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">Select a portfolio export ZIP. The file is schema-validated and compared with current migration IDs before any records change.</p>
        <label htmlFor="import-file" className="admin-label mt-6">Export ZIP (maximum 15 MB)</label>
        <input id="import-file" name="file" type="file" accept=".zip,application/zip" required className="admin-input file:mr-3 file:rounded file:border-0 file:bg-slate-100 file:px-3 file:py-1" />
        <button disabled={busy} className="admin-btn-primary mt-5">{busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Validate & preview</button>
      </form>
      <div className="admin-card p-6">
        <p className="admin-eyebrow">Step 2</p><h2 className="mt-2 text-lg font-semibold">Review & import</h2>
        {!preview ? <p className="mt-4 text-sm text-slate-500">A validated preview will show record counts and conflicts here.</p> : <div className="mt-4 space-y-4"><div className="overflow-hidden rounded border border-slate-200"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-2">Group</th><th className="p-2">Records</th><th className="p-2">Conflicts</th></tr></thead><tbody>{Object.entries(preview.counts).map(([key, count]) => <tr key={key} className="border-t border-slate-100"><td className="p-2">{key}</td><td className="p-2">{count}</td><td className="p-2">{preview.conflicts[key] || 0}</td></tr>)}</tbody></table></div><label className="admin-label" htmlFor="import-mode">Import mode</label><select id="import-mode" className="admin-input" value={mode} onChange={(e) => setMode(e.target.value as "merge" | "replace")}><option value="merge">Merge (upsert by migration ID)</option><option value="replace">Replace included collections</option></select>{mode === "replace" && <div className="rounded-md border border-amber-200 bg-amber-50 p-3"><p className="flex gap-2 text-sm text-amber-900"><AlertTriangle className="h-4 w-4 shrink-0" /> A ZIP backup is created in .backups before replacement.</p><label htmlFor="replace-confirm" className="admin-label mt-3">Type REPLACE to confirm</label><input id="replace-confirm" className="admin-input" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} /></div>}<button disabled={busy || (mode === "replace" && confirmation !== "REPLACE")} onClick={commit} className="admin-btn-primary">Run {mode} import</button></div>}
      </div>
      {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700 lg:col-span-2">{error}</p>}
      {result && <p role="status" className="flex gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 lg:col-span-2"><CheckCircle2 className="h-4 w-4" /> {result}</p>}
    </div>
  );
}
