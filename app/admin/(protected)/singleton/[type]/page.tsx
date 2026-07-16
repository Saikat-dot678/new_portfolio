import { notFound } from "next/navigation";
import { AdminPageHeading } from "@/components/admin/page-heading";
import { SingletonEditor } from "@/components/admin/singleton-editor";
import { singletonRegistry } from "@/lib/content/registry";
import { isSingletonType } from "@/lib/content/schemas";
import { getAdminSingleton } from "@/lib/content/service";

export default async function SingletonPage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  if (!isSingletonType(type) || !singletonRegistry[type]) notFound();
  const config = singletonRegistry[type];
  const data = await getAdminSingleton(type);
  return <><AdminPageHeading title={config.label} description={config.description} /><SingletonEditor type={type} fields={config.fields} initial={data} /></>;
}
