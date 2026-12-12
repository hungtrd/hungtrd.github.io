import { PageHero, Sheet } from "../../components/hero";
import { Meta } from "../../components/meta";
import { Empty, Section } from "../../components/section";
import { isLang, LANGS, t } from "../../i18n";

export default async function Page({ lang }: { lang: string }) {
  const l = isLang(lang) ? lang : "en";
  const s = t(l).works;
  return (
    <>
      <Meta lang={l} path="/works" title={s.title} />
      <PageHero title={s.title} />
      <Sheet cols={1}>
        <Section>
          <Empty>{s.empty}</Empty>
        </Section>
      </Sheet>
    </>
  );
}

export const getConfig = async () => ({ render: "static", staticPaths: [...LANGS] }) as const;
