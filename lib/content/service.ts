import "server-only";
import { unstable_cache, revalidatePath, revalidateTag } from "next/cache";
import { randomUUID } from "node:crypto";
import type { Document, Filter } from "mongodb";
import { getDb } from "@/lib/db/client";
import { ensureIndexes } from "@/lib/db/indexes";
import {
  collectionSchemas,
  singletonSchemas,
  type CollectionType,
  type SingletonType,
  type BaseDoc,
} from "./schemas";
import { typeRegistry } from "./registry";
import { fallbackCollections, fallbackSingletons } from "./fallback";

export type ContentStatus = BaseDoc["status"];
export type StoredContent = Record<string, unknown> & BaseDoc;

export class ContentError extends Error {
  constructor(
    message: string,
    public readonly code: "INVALID" | "DUPLICATE" | "NOT_FOUND" | "DATABASE" = "INVALID",
    public readonly issues?: Record<string, string[]>,
  ) {
    super(message);
  }
}

function collectionName(type: CollectionType) {
  const config = typeRegistry[type];
  if (!config) throw new ContentError("Unknown content type.");
  return config.collection;
}

function clean<T>(value: T): T {
  if (!value || typeof value !== "object") return value;
  const copy = { ...(value as Record<string, unknown>) };
  delete copy._id;
  return copy as T;
}

function mapDatabaseError(error: unknown): never {
  if (typeof error === "object" && error && "code" in error && (error as { code: number }).code === 11000) {
    throw new ContentError("That slug or migration identifier is already in use.", "DUPLICATE");
  }
  if (error instanceof ContentError) throw error;
  throw new ContentError("The database operation could not be completed.", "DATABASE");
}

async function readPublicCollection(type: CollectionType): Promise<StoredContent[]> {
  try {
    await ensureIndexes();
    const db = await getDb();
    const documents = await db
      .collection(collectionName(type))
      .find({ status: "published" })
      .sort({ order: 1, updatedAt: -1 })
      .limit(500) // safety cap — public sections never need more
      .toArray();
    return documents.map((item) => clean<StoredContent>(item as unknown as StoredContent));
  } catch {
    return (fallbackCollections[type] as readonly unknown[]).map((item) => ({ ...(item as StoredContent) }));
  }
}

async function readPublicSingleton(type: SingletonType): Promise<Record<string, unknown>> {
  try {
    await ensureIndexes();
    const db = await getDb();
    const document = await db.collection("singletons").findOne({ key: type });
    if (!document) throw new Error("missing singleton");
    const result = clean<Record<string, unknown>>(document);
    delete result.key;
    delete result.updatedAt;
    return singletonSchemas[type].parse(result) as Record<string, unknown>;
  } catch {
    return { ...(fallbackSingletons[type] as Record<string, unknown>) };
  }
}

const cachedPublicCollection = unstable_cache(readPublicCollection, ["public-content-collection-v1"], {
  revalidate: 60,
  tags: ["portfolio-content"],
});

const cachedPublicSingleton = unstable_cache(readPublicSingleton, ["public-content-singleton-v1"], {
  revalidate: 60,
  tags: ["portfolio-content"],
});

export async function getPublicCollection<T extends BaseDoc>(type: CollectionType): Promise<T[]> {
  return (await cachedPublicCollection(type)) as T[];
}

export async function getPublicSingleton<T extends object>(type: SingletonType): Promise<T> {
  return (await cachedPublicSingleton(type)) as T;
}

export async function getPublicBySlug<T extends BaseDoc & { slug: string }>(type: CollectionType, slug: string): Promise<T | null> {
  const entries = await getPublicCollection<T>(type);
  return entries.find((item) => item.slug === slug) ?? null;
}

export interface AdminListResult {
  items: StoredContent[];
  total: number;
  page: number;
  pageSize: number;
}

export async function listAdminContent(
  type: CollectionType,
  options: { page?: number; pageSize?: number; search?: string; status?: ContentStatus | "all" } = {},
): Promise<AdminListResult> {
  await ensureIndexes();
  const page = Math.max(1, options.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, options.pageSize ?? 25));
  const filter: Filter<Document> = {};
  if (options.status && options.status !== "all") filter.status = options.status;
  if (options.search?.trim()) {
    const safe = options.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const config = typeRegistry[type];
    filter.$or = [config.titleField, config.subtitleField].filter(Boolean).map((field) => ({ [field!]: { $regex: safe, $options: "i" } }));
  }
  const collection = (await getDb()).collection(collectionName(type));
  const [documents, total] = await Promise.all([
    collection.find(filter).sort({ order: 1, updatedAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).toArray(),
    collection.countDocuments(filter),
  ]);
  return { items: documents.map((item) => clean<StoredContent>(item as unknown as StoredContent)), total, page, pageSize };
}

export async function getAdminContent(type: CollectionType, mid: string): Promise<StoredContent | null> {
  await ensureIndexes();
  const item = await (await getDb()).collection(collectionName(type)).findOne({ mid });
  return item ? clean<StoredContent>(item as unknown as StoredContent) : null;
}

function parsePayload(type: CollectionType, input: unknown) {
  const result = collectionSchemas[type].safeParse(input);
  if (!result.success) {
    throw new ContentError("Please correct the highlighted fields.", "INVALID", result.error.flatten().fieldErrors);
  }
  return result.data as Record<string, unknown>;
}

export async function createContent(
  type: CollectionType,
  input: unknown,
  options: { status?: ContentStatus; order?: number } = {},
): Promise<StoredContent> {
  try {
    await ensureIndexes();
    const now = new Date().toISOString();
    const item: StoredContent = {
      ...parsePayload(type, input),
      mid: randomUUID(),
      status: options.status ?? "draft",
      order: Number.isFinite(options.order) ? Number(options.order) : Date.now(),
      createdAt: now,
      updatedAt: now,
    } as StoredContent;
    await (await getDb()).collection(collectionName(type)).insertOne(item);
    invalidatePublicContent(type);
    return item;
  } catch (error) {
    mapDatabaseError(error);
  }
}

export async function updateContent(
  type: CollectionType,
  mid: string,
  input: unknown,
  options: { status?: ContentStatus; order?: number } = {},
): Promise<StoredContent> {
  try {
    await ensureIndexes();
    const set: Record<string, unknown> = { ...parsePayload(type, input), updatedAt: new Date().toISOString() };
    if (options.status) set.status = options.status;
    if (Number.isFinite(options.order)) set.order = Number(options.order);
    const result = await (await getDb()).collection(collectionName(type)).findOneAndUpdate(
      { mid },
      { $set: set },
      { returnDocument: "after" },
    );
    if (!result) throw new ContentError("Content entry not found.", "NOT_FOUND");
    invalidatePublicContent(type);
    return clean<StoredContent>(result as unknown as StoredContent);
  } catch (error) {
    mapDatabaseError(error);
  }
}

export async function archiveContent(type: CollectionType, mid: string): Promise<void> {
  const result = await (await getDb()).collection(collectionName(type)).updateOne(
    { mid },
    { $set: { status: "archived", updatedAt: new Date().toISOString() } },
  );
  if (!result.matchedCount) throw new ContentError("Content entry not found.", "NOT_FOUND");
  invalidatePublicContent(type);
}

export async function permanentlyDeleteContent(type: CollectionType, mid: string): Promise<void> {
  await (await getDb()).collection(collectionName(type)).deleteOne({ mid });
  invalidatePublicContent(type);
}

export async function duplicateContent(type: CollectionType, mid: string): Promise<StoredContent> {
  const source = await getAdminContent(type, mid);
  if (!source) throw new ContentError("Content entry not found.", "NOT_FOUND");
  const { mid: _mid, status: _status, order: _order, createdAt: _created, updatedAt: _updated, ...input } = source;
  void _mid; void _status; void _order; void _created; void _updated;
  if (typeof input.slug === "string") input.slug = `${input.slug}-copy-${Date.now().toString(36)}`.slice(0, 80);
  const titleField = typeRegistry[type].titleField;
  if (typeof input[titleField] === "string") input[titleField] = `${input[titleField]} (copy)`;
  return createContent(type, input, { status: "draft", order: source.order + 1 });
}

export async function getAdminSingleton(type: SingletonType): Promise<Record<string, unknown>> {
  await ensureIndexes();
  const document = await (await getDb()).collection("singletons").findOne({ key: type });
  if (!document) return { ...(fallbackSingletons[type] as Record<string, unknown>) };
  const cleaned = clean<Record<string, unknown>>(document);
  delete cleaned.key;
  delete cleaned.updatedAt;
  return cleaned;
}

export async function updateSingleton(type: SingletonType, input: unknown): Promise<Record<string, unknown>> {
  const result = singletonSchemas[type].safeParse(input);
  if (!result.success) {
    throw new ContentError("Please correct the highlighted fields.", "INVALID", result.error.flatten().fieldErrors);
  }
  await ensureIndexes();
  await (await getDb()).collection("singletons").updateOne(
    { key: type },
    { $set: { ...result.data, updatedAt: new Date().toISOString() }, $setOnInsert: { key: type } },
    { upsert: true },
  );
  invalidatePublicContent(type);
  return result.data as Record<string, unknown>;
}

export function invalidatePublicContent(type?: CollectionType | SingletonType) {
  revalidateTag("portfolio-content", { expire: 0 });
  revalidatePath("/", "layout");
  if (type && type in typeRegistry) {
    const path = typeRegistry[type as CollectionType].publicPath;
    if (path?.startsWith("/")) revalidatePath(path.split("#")[0]);
  }
}
