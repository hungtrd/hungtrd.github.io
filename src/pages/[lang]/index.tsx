import { Link } from "waku";
import { Hero, Sheet } from "../../components/hero";
import { Meta } from "../../components/meta";
import { Section } from "../../components/section";
import { isLang, LANGS, SOCIALS, t } from "../../i18n";

export default async function Home({ lang }: { lang: string }) {
  const l = isLang(lang) ? lang : "en";
  const s = t(l);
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
          title={s.sections.bio}
          aside={<img className="avatar avatar-lg" src="/avatar.png" alt={s.avatar} />}
        >
          <p>{s.sections.bioText}</p>
        </Section>
        <Section title={s.sections.experience}>
          <ul className="timeline">
            {s.sections.experienceItems.map(([year, what], i) => (
              <li key={i}>
                <b>{year}</b>
                <span>{what}</span>
              </li>
            ))}
          </ul>
        </Section>
        <Section title={s.sections.love}>
          <p>{s.sections.loveText}</p>
        </Section>
        <Section title={s.sections.web}>
          <ul className="links">
            {SOCIALS.map(({ label, href }) => (
              <li key={label}>
                {href ? (
                  <a href={href} target="_blank" rel="noreferrer">
                    {label}
                  </a>
                ) : (
                  <span className="muted">{label} · TODO</span>
                )}
              </li>
            ))}
          </ul>
        </Section>
      </Sheet>
    </>
  );
}

export const getConfig = async () => ({ render: "static", staticPaths: [...LANGS] }) as const;
