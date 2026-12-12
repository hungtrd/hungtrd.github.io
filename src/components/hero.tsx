import type { ReactNode } from "react";

/**
 * Text laid over the full-screen diorama. The hero lets drags fall through to
 * the scene behind it; only its links and buttons take the pointer.
 */
export function Hero({ children, scroll }: { children: ReactNode; scroll?: string }) {
  return (
    <section className="hero">
      <div className="hero-text">
        {children}
        {scroll && (
          <a className="scroll-hint" href="#content">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M12 5v14M6 13l6 6 6-6" />
            </svg>
            {scroll}
          </a>
        )}
      </div>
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
