"use client";

import { useRouter } from "waku";
import { isLang, t } from "../i18n";
import { PixelCup } from "./pixel-cup";

export function Footer() {
  const { path } = useRouter();
  const seg = path.split("/")[1];
  const s = t(isLang(seg) ? seg : "en");
  return (
    <footer className="footer">
      <span>
        © {new Date().getFullYear()} Hung Tran. {s.footer}
      </span>
      <span className="footer-note">
        <PixelCup size={16} /> {s.brewed}
      </span>
    </footer>
  );
}
