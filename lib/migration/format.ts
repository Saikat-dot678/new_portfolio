import "server-only";
import AdmZip from "adm-zip";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { getDb } from "@/lib/db/client";
import { ensureIndexes } from "@/lib/db/indexes";
import { collectionSchemas, collectionTypes, singletonSchemas, singletonTypes, type CollectionType } from "@/lib/content/schemas";
import { typeRegistry } from "@/lib/content/registry";

export const EXPORT_FORMAT_VERSION = "1.0";
export const SCHEMA_VERSION = 1;

const fileNames: Record<CollectionType, string> = {
  pages: "pages.json",
  research: "research-interests.json",
  education: "education.json",
  experience: "experience.json",
  projects: "projects.json",
  publications: "publications.json",
  writing: "articles.json",
  skills: "skills.json",
  achievements: "achievements.json",
  navigation: "navigation.json",
  "social-links": "social-links.json",
  assets: "asset-references.json",
};

const singletonFileNames = {
  profile: "profile.json",
  about: "about.json",
  settings: "site-settings.json",
} as const;

function stableJson(value: unknown) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function checksum(value: string | Buffer) {
  return createHash("sha256").update(value).digest("hex");
}

function normalize(value: unknown): unknown {
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === "object") {
    const source = value as Record<string, unknown>;
    const result: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(source)) {
      if (key !== "_id" && key !== "passwordHash" && key !== "secret") result[key] = normalize(item);
    }
    return result;
  }
  return value;
}

export interface ExportOptions {
  groups?: CollectionType[];
  includeAssets?: boolean;
}

export async function createExport(options: ExportOptions = {}) {
  await ensureIndexes();
  const db = await getDb();
  const selected = options.groups?.length ? options.groups : collectionTypes;
  const zip = new AdmZip();
  const counts: Record<string, number> = {};
  const checksums: Record<string, string> = {};
  const files: string[] = [];

  const addJson = (name: string, value: unknown) => {
    const body = stableJson(normalize(value));
    zip.addFile(`portfolio-export/${name}`, Buffer.from(body, "utf8"));
    files.push(name);
    checksums[name] = `sha256:${checksum(body)}`;
  };

  for (const type of selected) {
    const documents = await db.collection(typeRegistry[type].collection).find({}).sort({ order: 1 }).toArray();
    counts[type] = documents.length;
    addJson(fileNames[type], documents);
  }

  if (!options.groups?.length) {
    for (const type of singletonTypes) {
      const document = await db.collection("singletons").findOne({ key: type });
      const clean = document ? normalize(document) as Record<string, unknown> : {};
      if (clean && typeof clean === "object") {
        delete clean.key;
        delete clean.updatedAt;
      }
      counts[type] = document ? 1 : 0;
      addJson(singletonFileNames[type], clean);
    }
  }

  const assets = selected.includes("assets")
    ? await db.collection(typeRegistry.assets.collection).find({}).sort({ order: 1 }).toArray()
    : [];
  const assetManifest = [] as Record<string, unknown>[];
  for (const raw of assets) {
    const item = normalize(raw) as Record<string, unknown>;
    const assetPath = typeof item.path === "string" ? item.path : "";
    let existsLocally = false;
    let localSize: number | undefined;
    let localFile: string | undefined;
    if (assetPath.startsWith("/") && !assetPath.startsWith("//")) {
      const publicRoot = path.resolve(process.cwd(), "public");
      const candidate = path.resolve(publicRoot, `.${assetPath}`);
      if (candidate.startsWith(`${publicRoot}${path.sep}`)) {
        try {
          const info = await stat(candidate);
          existsLocally = info.isFile();
          localSize = info.size;
          localFile = candidate;
        } catch { /* referenced files may intentionally live in cloud storage */ }
      }
    }
    assetManifest.push({
      mid: item.mid,
      path: assetPath,
      type: item.type,
      relatedRecord: item.relatedSlug || "",
      alt: item.alt || "",
      existsLocally,
      size: item.size || localSize,
      checksum: undefined,
    });
    if (options.includeAssets && existsLocally && localFile) {
      const archivePath = assetPath.replace(/^\/+/, "");
      zip.addLocalFile(localFile, `portfolio-export/assets/${path.dirname(archivePath)}`);
    }
  }
  addJson("asset-manifest.json", assetManifest);

  const manifest = {
    format: "portfolio-content-export",
    formatVersion: EXPORT_FORMAT_VERSION,
    schemaVersion: SCHEMA_VERSION,
    application: "saikat-portfolio",
    applicationVersion: process.env.npm_package_version || "1.0.0",
    exportedAt: new Date().toISOString(),
    sourceDatabase: db.databaseName,
    collections: selected,
    files,
    recordCounts: counts,
    checksums,
    assetsIncluded: Boolean(options.includeAssets),
    compatibility: "Normalized JSON. Passwords, sessions, environment variables, login attempts and audit logs are excluded.",
  };
  addJson("manifest.json", manifest);
  return { buffer: zip.toBuffer(), manifest };
}

interface ParsedImport {
  manifest: Record<string, unknown>;
  collections: Partial<Record<CollectionType, Record<string, unknown>[]>>;
  singletons: Partial<Record<(typeof singletonTypes)[number], Record<string, unknown>>>;
}

function parseJsonEntry(zip: AdmZip, name: string) {
  const entry = zip.getEntry(`portfolio-export/${name}`) ?? zip.getEntry(name);
  if (!entry) return undefined;
  return JSON.parse(entry.getData().toString("utf8")) as unknown;
}

function validateBase(value: Record<string, unknown>) {
  const status = value.status;
  if (typeof value.mid !== "string" || !value.mid || !["draft", "published", "archived"].includes(String(status))) {
    throw new Error("Every collection record requires a stable mid and a valid status.");
  }
  return {
    mid: value.mid,
    status,
    order: Number.isFinite(Number(value.order)) ? Number(value.order) : 0,
    createdAt: typeof value.createdAt === "string" ? value.createdAt : new Date().toISOString(),
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : new Date().toISOString(),
  };
}

export function parseImport(buffer: Buffer): ParsedImport {
  const zip = new AdmZip(buffer);
  const manifest = parseJsonEntry(zip, "manifest.json") as Record<string, unknown> | undefined;
  if (!manifest || manifest.format !== "portfolio-content-export") throw new Error("This is not a portfolio content export.");
  if (manifest.formatVersion !== EXPORT_FORMAT_VERSION) throw new Error(`Unsupported export version: ${String(manifest.formatVersion)}`);

  const parsed: ParsedImport = { manifest, collections: {}, singletons: {} };
  for (const type of collectionTypes) {
    const raw = parseJsonEntry(zip, fileNames[type]);
    if (raw === undefined) continue;
    if (!Array.isArray(raw)) throw new Error(`${fileNames[type]} must contain an array.`);
    parsed.collections[type] = raw.map((item) => {
      if (!item || typeof item !== "object") throw new Error(`${fileNames[type]} contains an invalid record.`);
      const record = item as Record<string, unknown>;
      const base = validateBase(record);
      const { mid: _mid, status: _status, order: _order, createdAt: _created, updatedAt: _updated, _id: _id, ...body } = record;
      void _mid; void _status; void _order; void _created; void _updated; void _id;
      const result = collectionSchemas[type].safeParse(body);
      if (!result.success) throw new Error(`${fileNames[type]} failed validation: ${result.error.issues[0]?.message || "invalid data"}`);
      return { ...result.data, ...base } as Record<string, unknown>;
    });
  }
  for (const type of singletonTypes) {
    const raw = parseJsonEntry(zip, singletonFileNames[type]);
    if (raw === undefined) continue;
    const result = singletonSchemas[type].safeParse(raw);
    if (!result.success) throw new Error(`${singletonFileNames[type]} failed validation: ${result.error.issues[0]?.message || "invalid data"}`);
    parsed.singletons[type] = result.data as Record<string, unknown>;
  }
  return parsed;
}

export async function previewImport(parsed: ParsedImport) {
  await ensureIndexes();
  const db = await getDb();
  const counts: Record<string, number> = {};
  const conflicts: Record<string, number> = {};
  for (const type of collectionTypes) {
    const records = parsed.collections[type];
    if (!records) continue;
    counts[type] = records.length;
    const mids = records.map((item) => item.mid as string);
    conflicts[type] = await db.collection(typeRegistry[type].collection).countDocuments({ mid: { $in: mids } });
  }
  for (const type of singletonTypes) if (parsed.singletons[type]) counts[type] = 1;
  const token = randomUUID();
  await db.collection("importPreviews").insertOne({
    token,
    payload: parsed,
    counts,
    conflicts,
    expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    createdAt: new Date().toISOString(),
  });
  return { token, counts, conflicts, expiresInMinutes: 30 };
}

export async function commitImport(token: string, mode: "merge" | "replace") {
  await ensureIndexes();
  const db = await getDb();
  const preview = await db.collection("importPreviews").findOne({ token, expiresAt: { $gt: new Date() } });
  if (!preview) throw new Error("Import preview expired. Upload the export again.");
  const parsed = preview.payload as unknown as ParsedImport;

  let backupPath: string | undefined;
  if (mode === "replace") {
    const backup = await createExport();
    const directory = path.resolve(process.cwd(), ".backups");
    await mkdir(directory, { recursive: true });
    backupPath = path.join(directory, `portfolio-pre-import-${new Date().toISOString().replace(/[:.]/g, "-")}.zip`);
    await writeFile(backupPath, backup.buffer);
  }

  const imported: Record<string, number> = {};
  for (const type of collectionTypes) {
    const records = parsed.collections[type];
    if (!records) continue;
    const collection = db.collection(typeRegistry[type].collection);
    if (mode === "replace") await collection.deleteMany({});
    for (const record of records) {
      await collection.replaceOne({ mid: record.mid }, record, { upsert: true });
    }
    imported[type] = records.length;
  }
  for (const type of singletonTypes) {
    const record = parsed.singletons[type];
    if (!record) continue;
    await db.collection("singletons").replaceOne(
      { key: type },
      { key: type, ...record, updatedAt: new Date().toISOString() },
      { upsert: true },
    );
    imported[type] = 1;
  }
  await db.collection("importPreviews").deleteOne({ token });
  return { imported, backupPath };
}
