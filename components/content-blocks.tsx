import type { ContentBlock } from "@/data/types";
import { Lightbulb } from "lucide-react";

/** Renders the typed content blocks used by writing posts. */
export function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="prose-content">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "p":
            return <p key={i}>{block.text}</p>;
          case "h2":
            return <h2 key={i}>{block.text}</h2>;
          case "h3":
            return <h3 key={i}>{block.text}</h3>;
          case "list":
            return block.ordered ? (
              <ol key={i}>
                {block.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ol>
            ) : (
              <ul key={i}>
                {block.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            );
          case "code":
            return (
              <pre key={i}>
                <code aria-label={`Code sample in ${block.lang}`}>{block.code}</code>
              </pre>
            );
          case "quote":
            return (
              <blockquote key={i}>
                <p>{block.text}</p>
                {block.cite && <cite className="mt-1 block text-sm not-italic text-ink-faint">— {block.cite}</cite>}
              </blockquote>
            );
          case "aside":
            return (
              <aside
                key={i}
                className="rounded-panel border border-line bg-raised p-5 dark:border-accent/20 dark:bg-accent-soft"
              >
                <p className="mb-2 flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-accent">
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                  {block.title}
                </p>
                <p className="text-sm leading-relaxed">{block.text}</p>
              </aside>
            );
        }
      })}
    </div>
  );
}
