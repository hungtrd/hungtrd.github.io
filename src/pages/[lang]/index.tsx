import { Link } from "waku";
import { Hero, Sheet } from "../../components/hero";
import { Meta } from "../../components/meta";
import { Section } from "../../components/section";
import { NOW } from "../../content/about";
import { WORKS } from "../../content/works";
import { isLang, LANGS, t } from "../../i18n";

export default async function Home({ lang }: { lang: string }) {
  const l = isLang(lang) ? lang : "en";
  const s = t(l);
  const c = s.sections;
  const work = WORKS.find((w) => w.featured) ?? WORKS[0];
  return (
    <>
      <Meta lang={l} />
      <Hero>
        <p className="hello">{s.hello}</p>
        <div className="id">
          <img className="avatar avatar-sm" src="/avatar.png" alt={s.avatar} />
          <div>
            <h1 className="name">Hung Tran</h1>
            <p className="role">
              {s.role}
              <span className="tagline">{s.tagline}</span>
            </p>
          </div>
        </div>
        <div className="cta">
          <Link className="btn btn-primary" to={`/${l}/works`}>
            {s.cta.works}
          </Link>
          <Link className="btn" to={`/${l}/blog`}>
            {s.cta.blog}
          </Link>
        </div>
      </Hero>
      <Sheet>
        <Section
          title={c.hi}
          aside={<img className="avatar avatar-lg" src="/avatar.png" alt={s.avatar} />}
        >
          <p>{c.teaser}</p>
          <Link className="more-link" to={`/${l}/about`}>
            {c.moreAbout}
          </Link>
        </Section>
        {work && (
          <Section title={c.featured}>
            <p className="home-work">
              <b>{work.title}</b>
              <span className="muted">{work.summary[l]}</span>
            </p>
            <Link className="more-link" to={`/${l}/works/${work.slug}`}>
              {c.seeProject}
            </Link>
          </Section>
        )}
        <Section title={c.love}>
          <p>{c.loveText}</p>
        </Section>
        <Section title={c.now}>
          <ul className="home-now">
            {NOW.slice(0, 3).map((n, i) => (
              <li key={i}>
                <b>{n.verb[l]}</b> {n.what[l]}
              </li>
            ))}
          </ul>
          <Link className="more-link" to={`/${l}/about`}>
            {c.moreNow}
          </Link>
        </Section>
      </Sheet>
    </>
  );
}

export const getConfig = async () => ({ render: "static", staticPaths: [...LANGS] }) as const;
