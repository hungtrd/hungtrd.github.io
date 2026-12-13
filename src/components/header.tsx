"use client";

import { Link, useRouter } from "waku";
import { isLang, LANGS, type Lang, t } from "../i18n";
import { PixelCup } from "./pixel-cup";

export function Header() {
  const { path } = useRouter();
  const [, seg, ...rest] = path.split("/");
  const lang: Lang = isLang(seg) ? seg : "en";
  const page = rest.join("/");
  const s = t(lang);
  const items = [
    ["about", s.nav.about],
    ["works", s.nav.works],
    ["blog", s.nav.blog],
    ["uses", s.nav.uses],
  ] as const;

  const toggleTheme = () => {
    const dark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("theme", dark ? "dark" : "light");
  };

  return (
    <header className="header">
      <nav className="nav">
        <Link to={`/${lang}`} className="logo">
          <PixelCup className="logo-cup" size={28} /> Hung Tran
        </Link>
        <div className="nav-links">
          {items.map(([slug, label]) => (
            <Link
              key={slug}
              to={`/${lang}/${slug}`}
              className={page === slug || page.startsWith(`${slug}/`) ? "active" : undefined}
            >
              {label}
            </Link>
          ))}
        </div>
        <div className="nav-tools">
          <div className="seg" role="group" aria-label="Language">
            {LANGS.map((code) => (
              <Link
                key={code}
                to={`/${code}${page ? `/${page}` : ""}`}
                className={code === lang ? "on" : undefined}
                aria-current={code === lang ? "true" : undefined}
                onClick={() => localStorage.setItem("lang", code)}
              >
                {code.toUpperCase()}
              </Link>
            ))}
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={s.toggleTheme}
          >
            <svg
              className="icon-sun"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </svg>
            <svg
              className="icon-moon"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
            </svg>
          </button>
        </div>
      </nav>
    </header>
  );
}
