import dotenv from "dotenv";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { CollectionType } from "../lib/content/schemas";
dotenv.config({ path: ".env.local", quiet: true });

async function main() {
const { createExport } = await import("../lib/migration/format");
const { isCollectionType } = await import("../lib/content/schemas");
const args = process.argv.slice(2);
const groupValue = args.find((arg) => arg.startsWith("--group="))?.split("=")[1];
if (groupValue && !isCollectionType(groupValue)) throw new Error(`Unknown content group: ${groupValue}`);
const group = groupValue as CollectionType | undefined;
const directory = path.resolve(process.cwd(), "exports");
await mkdir(directory, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const target = path.join(directory, `portfolio-export-${stamp}.zip`);
const { buffer, manifest } = await createExport({ groups: group ? [group] : undefined, includeAssets: args.includes("--include-assets") });
await writeFile(target, buffer);
console.log(`Exported ${Object.values(manifest.recordCounts).reduce((sum, count) => sum + count, 0)} records to ${path.relative(process.cwd(), target)}.`);
}

main().then(() => process.exit(0)).catch((error) => { console.error(error instanceof Error ? error.message : "Export failed."); process.exit(1); });
