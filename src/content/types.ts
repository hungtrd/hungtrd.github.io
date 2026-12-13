import type { Lang } from "../i18n";

/** Text written in both languages. */
export type Bi = Record<Lang, string>;

export const both = (s: string): Bi => ({ en: s, vi: s });
