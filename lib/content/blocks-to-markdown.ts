import type { ContentBlock } from "@/data/types";

/**
 * Converts the legacy typed-block article format (data/writing.ts) into
 * Markdown. Used by the seed script and by the no-database fallback so the
 * public renderer only ever deals with Markdown.
 */
export function blocksToMarkdown(blocks: ContentBlock[]): string {
  const out: string[] = [];
  for (const block of blocks) {
    switch (block.type) {
      case "p":
        out.push(block.text);
        break;
      case "h2":
        out.push(`## ${block.text}`);
        break;
      case "h3":
        out.push(`### ${block.text}`);
        break;
      case "list":
        out.push(
          block.items
            .map((item, i) => (block.ordered ? `${i + 1}. ${item}` : `- ${item}`))
            .join("\n"),
        );
        break;
      case "code":
        out.push(`\`\`\`${block.lang}\n${block.code}\n\`\`\``);
        break;
      case "quote":
        out.push(`> ${block.text}${block.cite ? `\n>\n> — ${block.cite}` : ""}`);
        break;
      case "aside":
        // Rendered as a blockquote with a bold title line.
        out.push(`> **${block.title}**\n>\n> ${block.text}`);
        break;
    }
  }
  return out.join("\n\n");
}
