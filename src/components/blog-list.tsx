"use client";

import { useState } from "react";
import { Link } from "waku";
import type { Lang } from "../i18n";
import { fill } from "./ui";

export type PostRow = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  lang: Lang;
  tags: string[];
  minutes: number;
};

type Strings = {
  empty: string;
  latest: string;
  read: string;
  minutes: string;
  language: string;
  langAll: string;
  tags: string;
  allTags: string;
  follow: string;
  rssText: string;
  newer: string;
  older: string;
  page: string;
  pagination: string;
};

const LANG_NAME: Record<Lang, string> = { en: "English", vi: "Tiếng Việt" };

/**
 * Newest post as a big card, the rest grouped by year; filters for the post
 * language and tag in a side column.
 */
export function BlogList({ posts, s, locale }: { posts: PostRow[]; s: Strings; locale: Lang }) {
  const [lang, setLang] = useState<Lang | "all">("all");
  const [tag, setTag] = useState<string | null>(null);
  const tags = [...new Set(posts.flatMap((p) => p.tags))];
  const shown = posts
    .filter((p) => (lang === "all" || p.lang === lang) && (!tag || p.tags.includes(tag)))
    .sort((a, b) => b.date.localeCompare(a.date));
  const [latest, ...rest] = shown;
  const years = [...new Set(rest.map((p) => p.date.slice(0, 4)))];
  const date = (d: string) =>
    new Date(`${d}T00:00:00`).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", {
      day: "numeric",
      month: "short",
    });
  const meta = (p: PostRow) => `${fill(s.minutes, { n: p.minutes })} · ${p.lang.toUpperCase()}`;

  return (
    <div className="blog">
      <div className="blog-main">
        {latest ? (
          <Link to={`/${locale}/blog/${latest.slug}`} className="card card-link latest">
            <div className="latest-meta">
              <span className="eyebrow">{s.latest}</span>
              <span className="muted small">
                {date(latest.date)} {latest.date.slice(0, 4)} · {meta(latest)}
              </span>
            </div>
            <h2 className="latest-title">{latest.title}</h2>
            <p className="muted lead">{latest.excerpt}</p>
            <div className="chips">
              {latest.tags.map((t) => (
                <span key={t} className="chip">
                  {t}
                </span>
              ))}
              <span className="read-more">{s.read}</span>
            </div>
          </Link>
        ) : (
          <p className="card empty">{s.empty}</p>
        )}

        {rest.length > 0 && (
          <section className="card post-list">
            {years.map((y) => (
              <div key={y}>
                <h2 className="label year">{y}</h2>
                {rest
                  .filter((p) => p.date.startsWith(y))
                  .map((p) => (
                    <Link key={p.slug} to={`/${locale}/blog/${p.slug}`} className="post-row">
                      <span className="post-date">{date(p.date)}</span>
                      <div className="post-text">
                        <h3 className="post-title">{p.title}</h3>
                        <p className="muted">{p.excerpt}</p>
                        <div className="post-meta">
                          {p.tags.map((t) => (
                            <span key={t} className="chip">
                              {t}
                            </span>
                          ))}
                          <span>{meta(p)}</span>
                        </div>
                      </div>
                    </Link>
                  ))}
              </div>
            ))}
          </section>
        )}

        <nav className="pager" aria-label={s.pagination}>
          <button type="button" className="pill" disabled>
            {s.newer}
          </button>
          <span className="muted small">{fill(s.page, { p: 1, n: 1 })}</span>
          <button type="button" className="pill" disabled>
            {s.older}
          </button>
        </nav>
      </div>

      <aside className="blog-side">
        <div className="card side-card">
          <span className="label">{s.language}</span>
          <div className="pills" role="group" aria-label={s.language}>
            {(["all", "en", "vi"] as const).map((l) => (
              <button
                key={l}
                type="button"
                className={l === lang ? "pill on" : "pill"}
                aria-pressed={l === lang}
                onClick={() => setLang(l)}
              >
                {l === "all" ? s.langAll : LANG_NAME[l]}
              </button>
            ))}
          </div>
        </div>
        <div className="card side-card">
          <span className="label">{s.tags}</span>
          <div className="chips">
            <button
              type="button"
              className={tag === null ? "chip chip-btn on" : "chip chip-btn"}
              aria-pressed={tag === null}
              onClick={() => setTag(null)}
            >
              {s.allTags}
            </button>
            {tags.map((t) => (
              <button
                key={t}
                type="button"
                className={t === tag ? "chip chip-btn on" : "chip chip-btn"}
                aria-pressed={t === tag}
                onClick={() => setTag(t === tag ? null : t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="card side-card">
          <span className="label">{s.follow}</span>
          <p className="muted small">{s.rssText}</p>
        </div>
      </aside>
    </div>
  );
}
