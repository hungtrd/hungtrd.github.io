"use client";

import { Link, useRouter } from "waku";
import { isLang, type Lang, t } from "../i18n";

export function Header() {
  const { path } = useRouter();
  const [, seg, ...rest] = path.split("/");
  const lang: Lang = isLang(seg) ? seg : "en";
  const other: Lang = lang === "en" ? "vi" : "en";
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
          <span className="logo-cup">☕</span> Hung Tran
        </Link>
        <div className="nav-links">
          {items.map(([slug, label]) => (
            <Link
              key={slug}
              to={`/${lang}/${slug}`}
              className={page === slug ? "active" : undefined}
            >
              {label}
            </Link>
          ))}
        </div>
        <div className="nav-tools">
          <Link
            to={`/${other}${page ? `/${page}` : ""}`}
            className="pill"
            onClick={() => localStorage.setItem("lang", other)}
          >
            {other.toUpperCase()}
          </Link>
          <button type="button" className="pill" onClick={toggleTheme} aria-label={s.toggleTheme}>
            <span className="icon-sun">☀</span>
            <span className="icon-moon">☾</span>
          </button>
        </div>
      </nav>
    </header>
  );
}
