import { notFound } from "next/navigation";
import { AdminPageHeading } from "@/components/admin/page-heading";
import { ContentEditor } from "@/components/admin/content-editor";
import { isCollectionType } from "@/lib/content/schemas";
import { getAdminContent } from "@/lib/content/service";
import { typeRegistry } from "@/lib/content/registry";

export default async function ContentEditPage({ params }: { params: Promise<{ type: string; mid: string }> }) {
  const { type, mid } = await params;
  if (!isCollectionType(type)) notFound();
  const config = typeRegistry[type];
  const item: Record<string, unknown> | null = mid === "new" ? {} : await getAdminContent(type, mid);
  if (mid !== "new" && !item) notFound();
  const title = mid === "new" ? `New ${config.labelSingular.toLowerCase()}` : `Edit ${String(item?.[config.titleField] || config.labelSingular)}`;
  return <><AdminPageHeading title={title} description={mid === "new" ? `Create a draft or publish a new ${config.labelSingular.toLowerCase()}.` : "Update content, publication state, order, relationships, and asset references."} parent={{ label: config.labelPlural, href: `/admin/content/${type}` }} /><ContentEditor config={config} initial={item || {}} mid={mid} /></>;
}
