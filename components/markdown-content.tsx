import { renderSafeMarkdown } from "@/lib/content/markdown";
export function MarkdownContent({ markdown }: { markdown: string }) { return <div className="prose-content" dangerouslySetInnerHTML={{ __html: renderSafeMarkdown(markdown) }} />; }
