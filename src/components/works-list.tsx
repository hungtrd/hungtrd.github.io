"use client";

import { type ReactNode, useState } from "react";
import { Link } from "waku";
import type { WorkKind, WorkStatus } from "../content/works";
import { Chips, fill, Picture } from "./ui";

export type WorkCard = {
  slug: string;
  title: string;
  summary: string;
  kind: WorkKind;
  status: WorkStatus;
  tags: string[];
  featured?: boolean;
  image?: string;
  href?: string;
};

type Strings = {
  filters: { all: string; web: string; tool: string; progress: string };
  filterLabel: string;
  count: string;
  featured: string;
  status: Record<WorkStatus, string>;
  screenshot: string;
  empty: string;
};

type Filter = keyof Strings["filters"];

const match = (f: Filter, w: WorkCard) =>
  f === "all" || (f === "progress" ? w.status !== "done" : w.kind === f);

/** Filter bar, the featured project as a wide card, the rest in two columns. */
export function WorksList({ works, s }: { works: WorkCard[]; s: Strings }) {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = works.filter((w) => match(filter, w));
  const featured = shown.find((w) => w.featured);
  const rest = shown.filter((w) => w !== featured);

  return (
    <>
      <div className="card toolbar">
        <div className="pills" role="group" aria-label={s.filterLabel}>
          {(Object.keys(s.filters) as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              className={f === filter ? "pill on" : "pill"}
              aria-pressed={f === filter}
              onClick={() => setFilter(f)}
            >
              {s.filters[f]}
            </button>
          ))}
        </div>
        <span className="muted small">{fill(s.count, { n: shown.length })}</span>
      </div>

      {featured && (
        <Item w={featured} className="work work-featured">
          <Picture
            src={featured.image}
            label={`${featured.title} · ${s.screenshot}`}
            ratio="16 / 10"
          />
          <div className="work-body">
            <span className="eyebrow">
              {s.featured} · {s.status[featured.status]}
            </span>
            <h2 className="work-title-lg">{featured.title}</h2>
            <p className="muted lead">{featured.summary}</p>
            <Chips items={featured.tags} />
          </div>
        </Item>
      )}

      {rest.length > 0 && (
        <div className="grid-2">
          {rest.map((w) => (
            <Item key={w.slug} w={w} className="work">
              <Picture src={w.image} label={`${w.title} · ${s.screenshot}`} ratio="16 / 9" />
              <div className="work-body">
                <div className="work-head">
                  <h3 className="work-title">{w.title}</h3>
                  {w.status !== "done" && <span className="eyebrow">{s.status[w.status]}</span>}
                </div>
                <p className="muted">{w.summary}</p>
                <Chips items={w.tags} />
              </div>
            </Item>
          ))}
        </div>
      )}

      {shown.length === 0 && <p className="card empty">{s.empty}</p>}
    </>
  );
}

function Item({ w, className, children }: { w: WorkCard; className: string; children: ReactNode }) {
  return w.href ? (
    <Link to={w.href} className={`card ${className} card-link`}>
      {children}
    </Link>
  ) : (
    <article className={`card ${className}`}>{children}</article>
  );
}
