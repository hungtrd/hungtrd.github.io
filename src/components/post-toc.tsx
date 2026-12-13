"use client";

import { useEffect, useState } from "react";
import type { Heading } from "../content/posts";

/** The post's sections, highlighting the one being read, and a copy-link button. */
export function PostToc({
  headings,
  label,
  copyLink,
  copied,
}: {
  headings: Heading[];
  label: string;
  copyLink: string;
  copied: string;
}) {
  const [on, setOn] = useState(headings[0]?.id);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const els = headings
      .map((h) => document.getElementById(h.id))
      .filter((e): e is HTMLElement => !!e);
    const onScroll = () => {
      // The last heading above the upper third of the screen.
      const line = window.innerHeight / 3;
      let cur = els[0]?.id;
      for (const e of els) if (e.getBoundingClientRect().top < line) cur = e.id;
      setOn(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [headings]);

  const copy = async () => {
    await navigator.clipboard.writeText(location.href.split("#")[0]);
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  };

  return (
    <aside className="card toc">
      <span className="label">{label}</span>
      <nav aria-label={label}>
        {headings.map((h) => (
          <a key={h.id} href={`#${h.id}`} className={h.id === on ? "on" : undefined}>
            {h.text}
          </a>
        ))}
      </nav>
      <hr />
      <button type="button" className="link-btn" onClick={copy}>
        {done ? copied : copyLink}
      </button>
    </aside>
  );
}
