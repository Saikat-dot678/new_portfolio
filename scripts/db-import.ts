import dotenv from "dotenv";
import { readFile } from "node:fs/promises";
import path from "node:path";
dotenv.config({ path: ".env.local", quiet: true });

async function main() {
const { parseImport, previewImport, commitImport } = await import("../lib/migration/format");
const args = process.argv.slice(2);
const file = args.find((arg) => !arg.startsWith("--"));
if (!file) throw new Error("Usage: npm run db:import -- path/to/export.zip [--apply] [--replace --confirm-replace]");
const parsed = parseImport(await readFile(path.resolve(file)));
const preview = await previewImport(parsed);
console.log("Import preview:", JSON.stringify({ counts: preview.counts, conflicts: preview.conflicts }, null, 2));
if (!args.includes("--apply")) {
  console.log("Preview only. Add --apply to commit a merge import.");
  return;
}
const replace = args.includes("--replace");
if (replace && !args.includes("--confirm-replace")) throw new Error("Replacement requires --confirm-replace. A backup will be created first.");
const result = await commitImport(preview.token, replace ? "replace" : "merge");
console.log("Import complete:", JSON.stringify(result.imported));
if (result.backupPath) console.log(`Pre-import backup: ${path.relative(process.cwd(), result.backupPath)}`);
}

main().then(() => process.exit(0)).catch((error) => { console.error(error instanceof Error ? error.message : "Import failed."); process.exit(1); });
