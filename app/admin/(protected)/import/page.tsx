import { AdminPageHeading } from "@/components/admin/page-heading";
import { ImportTool } from "@/components/admin/import-tool";

export default function ImportPage() {
  return <><AdminPageHeading title="Import content" description="Validate an exported ZIP, inspect record counts and migration-ID conflicts, then merge safely or explicitly replace included collections with an automatic local backup." /><ImportTool /></>;
}
