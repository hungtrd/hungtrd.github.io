import { PageHero, Sheet } from "../../components/hero";
import { Empty, Section } from "../../components/section";
import { isLang, LANGS, t } from "../../i18n";

export default async function Page({ lang }: { lang: string }) {
  const s = t(isLang(lang) ? lang : "en").works;
  return (
    <>
      <title>{`${s.title} · Hung Tran`}</title>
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
