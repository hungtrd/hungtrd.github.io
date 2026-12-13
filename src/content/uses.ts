import { type Bi, both } from "./types";

export type UseItem = { name: string; note: Bi; image?: string };
export type UseGroup = { id: "hardware" | "terminal" | "stack" | "desk"; items: UseItem[] };

const todo = both("TODO");

// TODO: fill in the real setup.
export const USES: UseGroup[] = [
  {
    id: "hardware",
    items: [
      { name: "Laptop", note: todo },
      { name: "Monitor", note: todo },
      { name: "Mouse", note: todo },
    ],
  },
  {
    id: "terminal",
    items: [
      { name: "Editor", note: todo },
      { name: "Terminal", note: todo },
      { name: "Shell", note: todo },
    ],
  },
  {
    id: "stack",
    items: [
      { name: "TODO", note: todo },
      { name: "TODO", note: todo },
    ],
  },
  {
    id: "desk",
    items: [
      {
        name: "Coffee",
        note: { en: "TODO: beans, grinder, brew method", vi: "TODO: hạt, máy xay, cách pha" },
      },
      { name: "Chair", note: todo },
      { name: "Desk", note: todo },
    ],
  },
];

export const KEYBOARD = {
  name: "TODO: keyboard name",
  blurb: {
    en: "TODO: one or two sentences on why you built it and what makes it yours.",
    vi: "TODO: một hai câu về lý do bạn tự build và điều làm nó thành của riêng bạn.",
  } as Bi,
  specs: {
    case: "TODO",
    plate: "TODO",
    switches: "TODO",
    keycaps: "TODO",
    pcb: "TODO",
    mods: "TODO: lube, foam, tape…",
  },
  /** Main photo first; up to four in all. */
  photos: [] as string[],
  soundHref: "",
  buildLogHref: "",
};

export const USES_UPDATED = "TODO";
