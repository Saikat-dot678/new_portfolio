import dotenv from "dotenv";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
dotenv.config({ path: ".env.local", quiet: true });

async function main() {
const { createExport } = await import("../lib/migration/format");
const directory = path.resolve(process.cwd(), ".backups");
await mkdir(directory, { recursive: true });
const target = path.join(directory, `portfolio-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.zip`);
const { buffer, manifest } = await createExport();
await writeFile(target, buffer);
console.log(`Backup complete: ${Object.values(manifest.recordCounts).reduce((sum, count) => sum + count, 0)} records in ${path.relative(process.cwd(), target)}.`);
}

main().then(() => process.exit(0)).catch((error) => { console.error(error instanceof Error ? error.message : "Backup failed."); process.exit(1); });
