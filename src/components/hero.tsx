import type { ReactNode } from "react";

/**
 * Text laid over the full-screen diorama. The hero lets drags fall through to
 * the scene behind it; only its links and buttons take the pointer.
 */
export function Hero({ children }: { children: ReactNode }) {
  return (
    <section className="hero">
      <div className="hero-text">{children}</div>
    </section>
  );
}

/** A shorter hero for inner pages: the scene stays in view beside the title. */
export function PageHero({ title }: { title: string }) {
  return (
    <section className="hero hero-page">
      <div className="hero-text">
        <h1 className="name">{title}</h1>
      </div>
    </section>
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
