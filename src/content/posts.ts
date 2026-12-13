import { isLang, type Lang } from "../i18n";
import { frontMatter, type Heading, renderMarkdown } from "./markdown";

export type { Heading };

/**
 * Blog posts: one Markdown file per post in ./posts, named <slug>.md, with a
 * front-matter block:
 *
 *   title, date (YYYY-MM-DD), lang (en | vi), tags ([a, b]), excerpt,
 *   optional minutes (read time) and translation (slug of the same post in
 *   the other language).
 *
 * Read at build time; the site is static.
 */
export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  lang: Lang;
  tags: string[];
  minutes: number;
  translation?: string;
};

const files = import.meta.glob("./posts/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const ENTRIES = Object.entries(files).map(([path, raw]) => {
  const slug = path.replace(/^.*\/|\.md$/g, "");
  const { data, body } = frontMatter(raw);
  const str = (k: string) => (typeof data[k] === "string" ? (data[k] as string) : "");
  const words = body.split(/\s+/).filter(Boolean).length;
  const post: Post = {
    slug,
    title: str("title") || slug,
    excerpt: str("excerpt"),
    date: str("date"),
    lang: isLang(str("lang")) ? (str("lang") as Lang) : "en",
    tags: Array.isArray(data.tags) ? data.tags : [],
    minutes: Number(str("minutes")) || Math.max(1, Math.round(words / 200)),
    translation: str("translation") || undefined,
  };
  return { post, body };
});

/** Newest first. */
export const POSTS: Post[] = ENTRIES.map((e) => e.post).sort((a, b) =>
  b.date.localeCompare(a.date),
);

/** The post's HTML and its h2 headings, for the table of contents. */
export function renderPost(slug: string): { html: string; headings: Heading[] } | null {
  const entry = ENTRIES.find((e) => e.post.slug === slug);
  return entry ? renderMarkdown(entry.body) : null;
}
