"use client";

import { useRouter } from "waku";
import { isLang, SOCIALS, t } from "../i18n";
import { PixelCup } from "./pixel-cup";

export function Footer() {
  const { path } = useRouter();
  const seg = path.split("/")[1];
  const s = t(isLang(seg) ? seg : "en");
  const links = SOCIALS.filter((x) => x.href);
  return (
    <footer className="footer">
      <span>
        © {new Date().getFullYear()} Hung Tran. {s.footer}
      </span>
      {links.length > 0 && (
        <nav className="footer-links" aria-label="Social">
          {links.map((x) => (
            <a
              key={x.label}
              {...(x.label === "Email"
                ? { href: `mailto:${x.href}` }
                : { href: x.href, target: "_blank", rel: "noreferrer" })}
            >
              {x.label}
            </a>
          ))}
        </nav>
      )}
      <span className="footer-note">
        <PixelCup size={16} /> {s.brewed}
      </span>
    </footer>
  );
}
