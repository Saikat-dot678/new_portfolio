import "server-only";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

export function renderSafeMarkdown(markdown: string) {
  const rendered = marked.parse(markdown, { gfm: true, breaks: false }) as string;
  return sanitizeHtml(rendered, {
    allowedTags: ["p", "br", "strong", "em", "del", "blockquote", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "a", "code", "pre", "hr", "table", "thead", "tbody", "tr", "th", "td", "img"],
    allowedAttributes: { a: ["href", "title", "target", "rel"], img: ["src", "alt", "title", "width", "height"], code: ["class"] },
    allowedSchemes: ["http", "https", "mailto"], allowProtocolRelative: false,
    transformTags: { a: (_tag, attributes) => ({ tagName: "a", attribs: { ...attributes, ...(attributes.href?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {}) } }) },
  });
}
