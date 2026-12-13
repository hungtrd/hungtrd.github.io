import type { ReactNode } from "react";

/**
 * Text laid over the full-screen diorama. The hero lets drags fall through to
 * the scene behind it; only its links and buttons take the pointer.
 */
export function Hero({ children }: { children: ReactNode }) {
  return (
    <section className="hero hero-home">
      <div className="hero-text">{children}</div>
    </section>
  );
}

/**
 * The band at the top of an inner page: title and a line under it on the
 * left, the scene (.stage-inner) on the right. The page's cards overlap its
 * bottom edge.
 */
export function PageHero({
  title,
  lede,
  crumb,
}: {
  title: string;
  lede?: string;
  /** A breadcrumb above the title, e.g. "Works / project". */
  crumb?: ReactNode;
}) {
  return (
    <section className={crumb ? "hero hero-page hero-crumb" : "hero hero-page"}>
      <div className="hero-text">
        {crumb}
        <h1 className="name">{title}</h1>
        {lede && <p className="lede">{lede}</p>}
      </div>
    </section>
  );
}

/** The content column of an inner page. */
export function PageBody({ children }: { children: ReactNode }) {
  return (
    <div className="page-body" id="content">
      {children}
    </div>
  );
}

/** The cards that slide up over the scene. */
export function Sheet({ children, cols = 2 }: { children: ReactNode; cols?: 1 | 2 }) {
  return (
    <div className={cols === 2 ? "sheet sheet-2" : "sheet"} id="content">
      {children}
    </div>
  );
}
