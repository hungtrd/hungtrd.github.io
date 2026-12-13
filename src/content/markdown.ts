import { Marked, type RendererObject, type Tokens } from "marked";

export type Heading = { id: string; text: string };

/** Parses a leading ---\nkey: value\n--- block; [a, b] values become arrays. */
export function frontMatter(raw: string) {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(raw);
  const data: Record<string, string | string[]> = {};
  if (!m) return { data, body: raw };
  for (const line of m[1].split("\n")) {
    const kv = /^(\w+):\s*(.*)$/.exec(line);
    if (!kv) continue;
    const v = kv[2].trim();
    data[kv[1]] = v.startsWith("[")
      ? v
          .slice(1, -1)
          .split(",")
          .map((x) => x.trim().replace(/^["']|["']$/g, ""))
          .filter(Boolean)
      : v.replace(/^["']|["']$/g, "");
  }
  return { data, body: raw.slice(m[0].length) };
}

/** Heading ids that read well in both languages: "Tiêu đề" -> "tieu-de". */
export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const ICON =
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg>';

/**
 * Markdown to HTML, with ids on headings (h2s are returned for a table of
 * contents), callouts from quotes starting [!NOTE] / [!TIP] / [!WARNING],
 * and a lone image in a paragraph turned into a figure with its title as the
 * caption.
 */
export function renderMarkdown(src: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = [];
  const renderer: RendererObject = {
    heading({ tokens, depth, text }: Tokens.Heading) {
      const id = slugify(text);
      if (depth === 2) headings.push({ id, text });
      return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
    },
    // A quote starting with [!NOTE], [!TIP] or [!WARNING] is a callout.
    blockquote({ tokens }: Tokens.Blockquote) {
      const body = this.parser.parse(tokens);
      const m = /^<p>\[!(NOTE|TIP|WARNING)\]\s*/.exec(body);
      if (!m) return `<blockquote>${body}</blockquote>\n`;
      const kind = m[1].toLowerCase();
      return `<div class="callout callout-${kind}" role="note">${ICON}<div><p>${body.slice(m[0].length)}</div></div>\n`;
    },
    // An image alone in a paragraph becomes a figure; its title is the caption.
    paragraph({ tokens }: Tokens.Paragraph) {
      const only =
        tokens.length === 1 && tokens[0].type === "image" ? (tokens[0] as Tokens.Image) : null;
      if (only) {
        const cap = only.title ? `<figcaption>${only.title}</figcaption>` : "";
        return `<figure><img src="${only.href}" alt="${only.text}" loading="lazy" />${cap}</figure>\n`;
      }
      return `<p>${this.parser.parseInline(tokens)}</p>\n`;
    },
  };
  const md = new Marked({ renderer });
  const html = md.parse(src, { async: false }) as string;
  return { html, headings };
}
