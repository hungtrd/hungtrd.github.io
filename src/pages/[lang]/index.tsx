import { Section } from "../../components/section";
import { isLang, LANGS, SOCIALS, t } from "../../i18n";

export default async function Home({ lang }: { lang: string }) {
  const s = t(isLang(lang) ? lang : "en");
  return (
    <>
      <title>Hung Tran</title>
      <div className="hello">{s.hello}</div>
      <div className="profile">
        <div>
          <h1 className="name">Hung Tran</h1>
          <p className="role">{s.role}</p>
        </div>
        <div className="avatar" aria-hidden>
          🧑‍💻
        </div>
      </div>
      <Section title={s.sections.bio}>
        <p>{s.sections.bioText}</p>
      </Section>
      <Section title={s.sections.experience}>
        <ul className="timeline">
          {s.sections.experienceItems.map(([year, what], i) => (
            <li key={i}>
              <b>{year}</b> {what}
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
    </>
  );
}

export const getConfig = async () => ({ render: "static", staticPaths: [...LANGS] }) as const;
