"use client";

import { useMemo, useState } from "react";
import { LoaderCircle, Save } from "lucide-react";
import type { FieldSpec } from "@/lib/content/registry";

function blank(field: FieldSpec): unknown {
  if (field.kind === "checkbox") return false;
  if (["stringList", "tags", "pairList", "links"].includes(field.kind)) return [];
  return "";
}

export function SingletonEditor({ type, fields, initial }: { type: string; fields: FieldSpec[]; initial: Record<string, unknown> }) {
  const base = useMemo(() => Object.fromEntries(fields.map((field) => [field.name, initial[field.name] ?? blank(field)])), [fields, initial]);
  const [data, setData] = useState(base);
  const [saved, setSaved] = useState(JSON.stringify(base));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  async function submit() {
    setBusy(true); setMessage(""); setErrors({});
    const response = await fetch(`/api/admin/singleton/${type}`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ data }) });
    const result = await response.json(); setBusy(false);
    if (!response.ok) { setMessage(result.error || "Save failed."); setErrors(result.issues || {}); return; }
    setSaved(JSON.stringify(data)); setMessage("Settings saved successfully.");
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="admin-card space-y-7 p-5 sm:p-7">
        {fields.map((field) => {
          const value = data[field.name];
          const id = `singleton-${field.name}`;
          const set = (next: unknown) => setData((current) => ({ ...current, [field.name]: next }));
          if (field.kind === "checkbox") return <label key={field.name} className="flex gap-3 rounded-md border border-slate-200 bg-slate-50 p-3"><input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => set(e.target.checked)} /><span><span className="block text-sm font-medium">{field.label}</span>{field.help && <span className="text-xs text-slate-500">{field.help}</span>}</span></label>;
          let control: React.ReactNode;
          if (field.kind === "textarea" || field.kind === "markdown") control = <textarea id={id} rows={field.rows || 5} className="admin-input resize-y" value={String(value || "")} onChange={(e) => set(e.target.value)} />;
          else if (field.kind === "stringList") control = <textarea id={id} rows={field.rows || 5} className="admin-input resize-y" value={Array.isArray(value) ? value.join("\n") : ""} onChange={(e) => set(e.target.value.split("\n").map((item) => item.trim()).filter(Boolean))} />;
          else if (field.kind === "tags") control = <input id={id} className="admin-input" value={Array.isArray(value) ? value.join(", ") : ""} onChange={(e) => set(e.target.value.split(",").map((item) => item.trim()).filter(Boolean))} />;
          else if (field.kind === "pairList") control = <textarea id={id} rows={6} className="admin-input font-mono text-xs" value={Array.isArray(value) ? value.map((item) => { const pair = item as { label?: string; value?: string }; return `${pair.label || ""} | ${pair.value || ""}`; }).join("\n") : ""} onChange={(e) => set(e.target.value.split("\n").filter(Boolean).map((line) => { const [label, ...rest] = line.split("|"); return { label: label.trim(), value: rest.join("|").trim() }; }))} />;
          else control = <input id={id} className="admin-input" value={String(value || "")} onChange={(e) => set(e.target.value)} />;
          return <div key={field.name}><label htmlFor={id} className="admin-label">{field.label}</label>{control}{field.help && <p className="mt-1 text-xs text-slate-500">{field.help}</p>}{errors[field.name]?.map((item) => <p key={item} className="mt-1 text-xs text-red-600">{item}</p>)}</div>;
        })}
      </div>
      <aside className="xl:sticky xl:top-24 xl:self-start"><div className="admin-card p-5"><button disabled={busy} onClick={submit} className="admin-btn-primary w-full justify-center">{busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save settings</button><p className={`mt-3 text-xs ${JSON.stringify(data) === saved ? "text-emerald-700" : "text-amber-700"}`}>{JSON.stringify(data) === saved ? "All changes saved" : "Unsaved changes"}</p>{message && <p role="status" className="mt-3 rounded bg-slate-50 p-3 text-xs text-slate-700">{message}</p>}</div></aside>
    </div>
  );
}
