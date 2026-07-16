"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Archive, Copy, ExternalLink, LoaderCircle, Save, Trash2, WandSparkles } from "lucide-react";
import type { FieldSpec, TypeConfig } from "@/lib/content/registry";

type Value = string | number | boolean | string[] | { label: string; value?: string; href?: string; kind?: string }[] | undefined;
type FormData = Record<string, Value>;

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

function blankValue(field: FieldSpec): Value {
  if (field.kind === "checkbox") return false;
  if (["stringList", "tags", "pairList", "links"].includes(field.kind)) return [];
  if (field.kind === "number") return 0;
  if (field.kind === "select") return field.options[0]?.value || "";
  return "";
}

function initialData(fields: FieldSpec[], source: Record<string, unknown>): FormData {
  return Object.fromEntries(fields.map((field) => [field.name, (source[field.name] as Value) ?? blankValue(field)]));
}

function textFromList(value: Value, separator = "\n") {
  return Array.isArray(value) ? value.map((item) => typeof item === "string" ? item : "").filter(Boolean).join(separator) : "";
}

function MarkdownPreview({ value }: { value: string }) {
  const lines = value.split("\n");
  return (
    <div className="admin-markdown-preview" aria-label="Markdown preview">
      {lines.map((line, index) => line.startsWith("### ") ? <h3 key={index}>{line.slice(4)}</h3> : line.startsWith("## ") ? <h2 key={index}>{line.slice(3)}</h2> : line.startsWith("# ") ? <h1 key={index}>{line.slice(2)}</h1> : line.startsWith("> ") ? <blockquote key={index}>{line.slice(2)}</blockquote> : line.startsWith("- ") ? <p key={index}>• {line.slice(2)}</p> : <p key={index}>{line || " "}</p>)}
    </div>
  );
}

function Field({ field, value, setValue, error }: { field: FieldSpec; value: Value; setValue: (value: Value) => void; error?: string[] }) {
  const id = `field-${field.name}`;
  const common = { id, name: field.name, "aria-describedby": error?.length ? `${id}-error` : undefined };
  let control: React.ReactNode;
  if (field.kind === "checkbox") {
    control = <label className="flex items-start gap-3 rounded-md border border-slate-200 bg-slate-50 p-3"><input {...common} type="checkbox" checked={Boolean(value)} onChange={(e) => setValue(e.target.checked)} className="mt-0.5 h-4 w-4 accent-cyan-700" /><span><span className="block text-sm font-medium">{field.label}</span>{field.help && <span className="mt-0.5 block text-xs text-slate-500">{field.help}</span>}</span></label>;
    return <div>{control}{error?.map((item) => <p id={`${id}-error`} key={item} className="mt-1 text-xs text-red-600">{item}</p>)}</div>;
  }
  if (field.kind === "textarea" || field.kind === "markdown") {
    control = <textarea {...common} required={"required" in field && field.required} rows={field.rows || (field.kind === "markdown" ? 16 : 4)} value={String(value ?? "")} onChange={(e) => setValue(e.target.value)} className="admin-input min-h-24 resize-y font-inherit" />;
  } else if (field.kind === "select") {
    control = <select {...common} value={String(value ?? "")} onChange={(e) => setValue(e.target.value)} className="admin-input">{field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>;
  } else if (field.kind === "number") {
    control = <input {...common} type="number" value={Number(value ?? 0)} onChange={(e) => setValue(Number(e.target.value))} className="admin-input" />;
  } else if (field.kind === "stringList") {
    control = <textarea {...common} rows={field.rows || 5} value={textFromList(value)} onChange={(e) => setValue(e.target.value.split("\n").map((item) => item.trim()).filter(Boolean))} className="admin-input resize-y" placeholder="One item per line" />;
  } else if (field.kind === "tags") {
    control = <input {...common} value={textFromList(value, ", ")} onChange={(e) => setValue(e.target.value.split(",").map((item) => item.trim()).filter(Boolean))} className="admin-input" placeholder="Separate values with commas" />;
  } else if (field.kind === "pairList") {
    const text = Array.isArray(value) ? value.map((item) => typeof item === "object" ? `${item.label || ""} | ${item.value || ""}` : "").filter(Boolean).join("\n") : "";
    control = <textarea {...common} rows={5} value={text} onChange={(e) => setValue(e.target.value.split("\n").filter(Boolean).map((line) => { const [label, ...rest] = line.split("|"); return { label: label.trim(), value: rest.join("|").trim() }; }))} className="admin-input resize-y font-mono text-xs" placeholder={`${field.labels[0]} | ${field.labels[1]}`} />;
  } else if (field.kind === "links") {
    const text = Array.isArray(value) ? value.map((item) => typeof item === "object" ? `${item.label || ""} | ${item.href || ""} | ${item.kind || "other"}` : "").filter(Boolean).join("\n") : "";
    control = <textarea {...common} rows={5} value={text} onChange={(e) => setValue(e.target.value.split("\n").filter(Boolean).map((line) => { const [label, href, kind] = line.split("|").map((part) => part.trim()); return { label, href, kind: kind || "other" }; }))} className="admin-input resize-y font-mono text-xs" placeholder="Label | https://… | github" />;
  } else {
    control = <input {...common} required={"required" in field && field.required} value={String(value ?? "")} onChange={(e) => setValue(e.target.value)} className="admin-input" placeholder={"placeholder" in field ? field.placeholder : field.kind === "asset" ? "/images/example.webp" : undefined} />;
  }
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3"><label htmlFor={id} className="admin-label mb-0">{field.label}</label>{field.kind === "slug" && <button type="button" className="text-xs text-cyan-800 hover:underline" onClick={() => setValue(slugify(String(value || "")))}><WandSparkles className="mr-1 inline h-3 w-3" />Clean slug</button>}</div>
      {control}
      {field.help && <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{field.help}</p>}
      {(field.kind === "textarea" || field.kind === "markdown") && <p className="mt-1 text-right font-mono text-[10px] text-slate-400">{String(value || "").length} characters</p>}
      {error?.map((item) => <p id={`${id}-error`} key={item} className="mt-1 text-xs text-red-600">{item}</p>)}
      {field.kind === "markdown" && <details className="mt-3"><summary className="cursor-pointer text-xs font-medium text-cyan-800">Preview Markdown</summary><MarkdownPreview value={String(value || "")} /></details>}
    </div>
  );
}

export function ContentEditor({ config, initial, mid }: { config: TypeConfig; initial: Record<string, unknown>; mid: string }) {
  const router = useRouter();
  const [data, setData] = useState<FormData>(() => initialData(config.fields, initial));
  const [status, setStatus] = useState(String(initial.status || "draft"));
  const [order, setOrder] = useState(Number(initial.order || 0));
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify({ data: initialData(config.fields, initial), status: String(initial.status || "draft"), order: Number(initial.order || 0) }));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const dirty = useMemo(() => JSON.stringify({ data, status, order }) !== savedSnapshot, [data, status, order, savedSnapshot]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (dirty) event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function updateField(field: FieldSpec, value: Value) {
    setData((current) => {
      const next = { ...current, [field.name]: value };
      if (field.kind === "text") {
        const slugField = config.fields.find((candidate) => candidate.kind === "slug" && candidate.fromField === field.name);
        if (slugField && !current[slugField.name]) next[slugField.name] = slugify(String(value));
      }
      return next;
    });
  }

  async function save(nextStatus = status) {
    setBusy(true); setMessage(""); setErrors({});
    const creating = mid === "new";
    const response = await fetch(`/api/admin/content/${config.key}`, {
      method: creating ? "POST" : "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(creating ? { data, status: nextStatus, order } : { mid, data, status: nextStatus, order }),
    });
    const result = await response.json();
    setBusy(false);
    if (!response.ok) { setMessage(result.error || "Save failed."); setErrors(result.issues || {}); return; }
    setStatus(result.item.status); setOrder(result.item.order);
    setSavedSnapshot(JSON.stringify({ data, status: result.item.status, order: result.item.order }));
    setMessage("Changes saved successfully.");
    if (creating) router.replace(`/admin/content/${config.key}/${result.item.mid}`);
    router.refresh();
    return result.item as Record<string, unknown>;
  }

  async function action(kind: "archive" | "duplicate") {
    if (mid === "new") return;
    if (kind === "archive" && !confirm("Archive this entry? It will disappear from the public site.")) return;
    setBusy(true);
    const response = await fetch(`/api/admin/content/${config.key}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ mid, action: kind }) });
    const result = await response.json(); setBusy(false);
    if (!response.ok) { setMessage(result.error || "Action failed."); return; }
    if (kind === "duplicate") router.push(`/admin/content/${config.key}/${result.item.mid}`);
    else router.push(`/admin/content/${config.key}`);
    router.refresh();
  }

  async function remove() {
    if (mid === "new") return;
    const confirmation = prompt("Permanent deletion cannot be undone. Type DELETE to continue.");
    if (confirmation !== "DELETE") return;
    setBusy(true);
    const response = await fetch(`/api/admin/content/${config.key}`, { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ mid, confirm: confirmation }) });
    const result = await response.json(); setBusy(false);
    if (!response.ok) { setMessage(result.error || "Delete failed."); return; }
    router.push(`/admin/content/${config.key}`); router.refresh();
  }

  const previewHref = config.publicPath && typeof data.slug === "string" ? `${config.publicPath}${data.slug}` : config.publicPath;
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="admin-card space-y-7 p-5 sm:p-7">
        {config.fields.map((field) => <Field key={field.name} field={field} value={data[field.name]} setValue={(value) => updateField(field, value)} error={errors[field.name]} />)}
      </div>
      <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
        <div className="admin-card p-5">
          <p className="admin-eyebrow">Publication</p>
          <label className="admin-label mt-4" htmlFor="content-status">Status</label>
          <select id="content-status" className="admin-input" value={status} onChange={(e) => setStatus(e.target.value)}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select>
          <label className="admin-label mt-4" htmlFor="display-order">Display order</label>
          <input id="display-order" className="admin-input" type="number" value={order} onChange={(e) => setOrder(Number(e.target.value))} />
          <p className="mt-2 text-xs text-slate-500">Lower numbers appear first. Numeric ordering is always available as an accessible alternative to drag and drop.</p>
          <div className="mt-5 grid gap-2">
            <button disabled={busy} onClick={() => save(status)} className="admin-btn-primary justify-center">{busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save changes</button>
            <button disabled={busy} onClick={() => save("draft")} className="admin-btn-secondary justify-center">Save as draft</button>
            <button disabled={busy} onClick={() => save("published")} className="admin-btn-secondary justify-center">Publish</button>
          </div>
          <p className={`mt-3 text-xs ${dirty ? "text-amber-700" : "text-emerald-700"}`}>{dirty ? "Unsaved changes" : "All changes saved"}</p>
          {message && <p role="status" aria-live="polite" className={`mt-3 rounded-md p-3 text-xs ${message.includes("success") ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{message}</p>}
        </div>
        {previewHref && <Link target="_blank" href={previewHref} className="admin-btn-secondary w-full justify-center">Preview <ExternalLink className="h-3.5 w-3.5" /></Link>}
        {mid !== "new" && <div className="admin-card space-y-2 p-4"><button onClick={() => action("duplicate")} className="admin-action-row"><Copy className="h-4 w-4" /> Duplicate as draft</button><button onClick={() => action("archive")} className="admin-action-row"><Archive className="h-4 w-4" /> Archive</button><button onClick={remove} className="admin-action-row text-red-700"><Trash2 className="h-4 w-4" /> Delete permanently</button></div>}
      </aside>
    </div>
  );
}
