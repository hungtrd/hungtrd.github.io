import { Empty, Section } from "../../components/section";
import { isLang, LANGS, t } from "../../i18n";

export default async function Page({ lang }: { lang: string }) {
  const s = t(isLang(lang) ? lang : "en").works;
  return (
    <>
      <title>{`${s.title} · Hung Tran`}</title>
      <Section title={s.title}>
        <Empty>{s.empty}</Empty>
      </Section>
    </>
  );
}

export const getConfig = async () => ({ render: "static", staticPaths: [...LANGS] }) as const;
