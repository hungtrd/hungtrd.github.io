import { BlogList } from "../../../components/blog-list";
import { PageBody, PageHero } from "../../../components/hero";
import { Meta } from "../../../components/meta";
import { POSTS } from "../../../content/posts";
import { isLang, LANGS, t } from "../../../i18n";

export default async function Page({ lang }: { lang: string }) {
  const l = isLang(lang) ? lang : "en";
  const s = t(l).blog;
  return (
    <>
      <Meta lang={l} path="/blog" title={s.title} />
      <PageHero title={s.title} lede={s.lede} />
      <PageBody>
        <BlogList posts={POSTS} s={s} locale={l} />
      </PageBody>
    </>
  );
}

export const getConfig = async () => ({ render: "static", staticPaths: [...LANGS] }) as const;
