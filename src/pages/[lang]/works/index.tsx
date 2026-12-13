import { PageBody, PageHero } from "../../../components/hero";
import { Meta } from "../../../components/meta";
import { WorksList } from "../../../components/works-list";
import { WORKS } from "../../../content/works";
import { isLang, LANGS, SOCIALS, t } from "../../../i18n";

export default async function Page({ lang }: { lang: string }) {
  const l = isLang(lang) ? lang : "en";
  const s = t(l).works;
  const github = SOCIALS.find((x) => x.label === "GitHub")?.href;
  return (
    <>
      <Meta lang={l} path="/works" title={s.title} />
      <PageHero title={s.title} lede={s.lede} />
      <PageBody>
        <WorksList
          works={WORKS.map((w) => ({
            slug: w.slug,
            title: w.title,
            summary: w.summary[l],
            kind: w.kind,
            status: w.status,
            tags: w.tags,
            featured: w.featured,
            image: w.image,
            href: `/${l}/works/${w.slug}`,
          }))}
          s={s}
        />
        {github && (
          <a className="more-link" href={github} target="_blank" rel="noreferrer">
            {s.more}
          </a>
        )}
      </PageBody>
    </>
  );
}

export const getConfig = async () => ({ render: "static", staticPaths: [...LANGS] }) as const;
