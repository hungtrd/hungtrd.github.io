import { LANGS, type Lang, t } from "../i18n";

/** The live site; link previews need absolute URLs. */
export const SITE_URL = "https://hung.rocks";
const NAME = "Hung Tran";
const HOME = "/home/hungtran";
const HOME_TITLE = `${HOME} · Brewed in Terminal`;
const OG_LOCALE: Record<Lang, string> = { en: "en_US", vi: "vi_VN" };

/**
 * Title, description and the Open Graph / Twitter Card tags that chat apps
 * and social sites read to build a link preview. React hoists them into
 * <head>. `path` is the page's path after the language, e.g. "" or "/blog".
 */
export function Meta({ lang, path = "", title }: { lang: Lang; path?: string; title?: string }) {
  const s = t(lang);
  const tabTitle = path ? `${HOME}${path}` : HOME_TITLE;
  const ogTitle = title ? `${title} · ${HOME}` : HOME_TITLE;
  const url = `${SITE_URL}/${lang}${path}/`;
  const image = `${SITE_URL}/og.png`;
  return (
    <>
      <title>{tabTitle}</title>
      <meta name="description" content={s.meta.description} />
      <link rel="canonical" href={url} />
      {LANGS.map((l) => (
        <link key={l} rel="alternate" hrefLang={l} href={`${SITE_URL}/${l}${path}/`} />
      ))}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={NAME} />
      <meta property="og:title" content={ogTitle} />
      <meta property="og:description" content={s.meta.description} />
      <meta property="og:url" content={url} />
      <meta property="og:locale" content={OG_LOCALE[lang]} />
      {LANGS.filter((l) => l !== lang).map((l) => (
        <meta key={l} property="og:locale:alternate" content={OG_LOCALE[l]} />
      ))}
      <meta property="og:image" content={image} />
      <meta property="og:image:type" content="image/png" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={s.meta.imageAlt} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={ogTitle} />
      <meta name="twitter:description" content={s.meta.description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={s.meta.imageAlt} />
    </>
  );
}
