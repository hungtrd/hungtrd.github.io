"use client";

import { useEffect } from "react";
import { useRouter } from "waku";

/** `/` has no content of its own: send visitors to their language. */
export function LangRedirect() {
  const router = useRouter();
  useEffect(() => {
    const saved = localStorage.getItem("lang");
    const lang = saved ?? (navigator.language.toLowerCase().startsWith("vi") ? "vi" : "en");
    router.replace(`/${lang === "vi" ? "vi" : "en"}`);
  }, [router]);
  return null;
}
