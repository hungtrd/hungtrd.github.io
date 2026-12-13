import { type Bi, both } from "./types";

/** Facts beside the intro, top to bottom. */
export const FACTS: { label: Bi; value: Bi; href?: string }[] = [
  { label: { en: "Based in", vi: "Sống ở" }, value: { en: "Vietnam", vi: "Việt Nam" } },
  { label: { en: "Speaks", vi: "Ngôn ngữ" }, value: both("Tiếng Việt, English") },
  {
    label: { en: "Focus", vi: "Mảng chính" },
    value: { en: "Backend & infrastructure", vi: "Backend & hạ tầng" },
  },
  { label: { en: "Building", vi: "Đang làm" }, value: both("TODO") },
];

/** A PDF under /public, e.g. "/cv.pdf"; the button shows once it is set. */
export const CV = "";

export type Skill = { icon: "server" | "network" | "wrench"; title: Bi; text: Bi; tags: string[] };

export const SKILLS: Skill[] = [
  {
    icon: "server",
    title: { en: "Backend systems", vi: "Hệ thống backend" },
    text: {
      en: "Services and internal tools, mostly in Go.",
      vi: "Dịch vụ và công cụ nội bộ, chủ yếu viết bằng Go.",
    },
    tags: ["Go", "TODO"],
  },
  {
    icon: "network",
    title: { en: "Infrastructure", vi: "Hạ tầng" },
    text: {
      en: "Networks, servers and the config that keeps them in line.",
      vi: "Mạng, máy chủ và đống cấu hình giữ cho chúng ngoan ngoãn.",
    },
    tags: ["AWS VPC", "Salt Project", "VMware"],
  },
  {
    icon: "wrench",
    title: { en: "Tools & side projects", vi: "Công cụ & dự án phụ" },
    text: {
      en: "Web apps for an audience of one, often built with a team of AI agents.",
      vi: "Web app cho đúng một người dùng, thường làm cùng một đội AI agent.",
    },
    tags: ["TypeScript", "Claude Code"],
  },
];

/** Newest first. */
export const EXPERIENCE: { role: Bi; when: Bi; what: Bi }[] = [
  {
    role: both("TODO: role"),
    when: { en: "TODO – now", vi: "TODO – nay" },
    what: both("TODO: company · one line on what you do there"),
  },
  { role: both("TODO: role"), when: both("TODO – TODO"), what: both("TODO: company · one line") },
  {
    role: both("TODO: studies or first job"),
    when: both("TODO"),
    what: both("TODO: one line"),
  },
];

/** The "Now" list: what you're up to these days. aboutOnly keeps a line off Home. */
export const NOW: { verb: Bi; what: Bi; aboutOnly?: boolean }[] = [
  { verb: { en: "Building", vi: "Đang làm" }, what: both("TODO") },
  {
    verb: { en: "Designing", vi: "Đang thiết kế" },
    what: { en: "this site", vi: "chính trang này" },
    aboutOnly: true,
  },
  { verb: { en: "Learning", vi: "Đang học" }, what: both("TODO") },
  {
    verb: { en: "Drinking", vi: "Đang uống" },
    what: both("TODO: current coffee"),
    aboutOnly: true,
  },
];
export const NOW_UPDATED = "TODO";

export const STACK: { label: Bi; items: string[] }[] = [
  { label: { en: "Languages", vi: "Ngôn ngữ" }, items: ["Go", "TypeScript", "JavaScript"] },
  { label: { en: "Infra", vi: "Hạ tầng" }, items: ["AWS", "Salt", "VMware", "Docker"] },
  { label: { en: "Tools", vi: "Công cụ" }, items: ["Claude Code", "herdr", "TODO"] },
];
