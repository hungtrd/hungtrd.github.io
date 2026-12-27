import type { Lang } from "../i18n";
import { type Heading, renderMarkdown } from "./markdown";
import { type Bi, both } from "./types";

export type WorkKind = "web" | "tool";
export type WorkStatus = "done" | "progress" | "designing";

export type Work = {
  slug: string;
  title: string;
  summary: Bi;
  kind: WorkKind;
  status: WorkStatus;
  tags: string[];
  /** Shown first, as the wide card. */
  featured?: boolean;
  /** Screenshot under /public, e.g. "/works/foo.png". */
  image?: string;
  year: string;
  role: Bi;
  /** Links on the detail page. */
  app?: string;
  source?: string;
  /** Tools and libraries, for "Built with". */
  stack: string[];
  /** Two detail shots under the write-up. */
  gallery?: { src?: string; caption: Bi }[];
};

/**
 * The write-up for a project's detail page: src/content/works/<slug>.<lang>.md,
 * falling back to the English file. Sections are ## headings.
 */
const bodies = import.meta.glob("./works/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

export function renderWork(slug: string, lang: Lang): { html: string; headings: Heading[] } | null {
  const src = bodies[`./works/${slug}.${lang}.md`] ?? bodies[`./works/${slug}.en.md`];
  return src ? renderMarkdown(src) : null;
}

const personal = { en: "Personal project", vi: "Dự án cá nhân" };

// TODO: replace the remaining placeholders with real projects. They keep the layout honest.
export const WORKS: Work[] = [
  {
    slug: "lazytodo",
    title: "lazytodo",
    summary: {
      en: "A terminal-first task manager: a scriptable CLI, a kanban TUI, and sync through a git repo you own.",
      vi: "Trình quản lý công việc ngay trong terminal: CLI dễ viết script, bảng kanban TUI, đồng bộ qua git repo của chính bạn.",
    },
    kind: "tool",
    status: "done",
    tags: ["Go", "CLI", "TUI"],
    featured: true,
    image: "/works/lazytodo/board.png",
    year: "2025 – 2026",
    role: personal,
    source: "https://github.com/hungtrd/lazytodo",
    stack: ["Go", "Cobra", "Bubble Tea", "Lip Gloss", "Git"],
    gallery: [
      {
        src: "/works/lazytodo/detail.png",
        caption: {
          en: "Task detail: status, space, tags, due date and notes.",
          vi: "Chi tiết task: trạng thái, space, tag, hạn chót và ghi chú.",
        },
      },
      {
        src: "/works/lazytodo/cli.png",
        caption: {
          en: "The same tasks from the command line.",
          vi: "Vẫn những task đó, xem từ dòng lệnh.",
        },
      },
    ],
  },
  {
    slug: "tool-1",
    title: "TODO: a tool",
    summary: both("TODO: one line on what it does and who it's for."),
    kind: "tool",
    status: "done",
    tags: ["TODO"],
    year: "TODO",
    role: personal,
    stack: ["TODO"],
  },
  {
    slug: "app-1",
    title: "TODO: an app",
    summary: both("TODO: one line on what it does and who it's for."),
    kind: "web",
    status: "designing",
    tags: ["TODO"],
    year: "TODO",
    role: personal,
    stack: ["TODO"],
  },
  {
    slug: "tool-2",
    title: "TODO: another tool",
    summary: both("TODO: one line on what it does and who it's for."),
    kind: "tool",
    status: "done",
    tags: ["TODO"],
    year: "TODO",
    role: personal,
    stack: ["TODO"],
  },
  {
    slug: "app-2",
    title: "TODO: another app",
    summary: both("TODO: one line on what it does and who it's for."),
    kind: "web",
    status: "done",
    tags: ["TODO"],
    year: "TODO",
    role: personal,
    stack: ["TODO"],
  },
];
