import { Link } from "waku";
import { PageBody, PageHero } from "../../components/hero";
import { Meta } from "../../components/meta";
import { Card, Chips, fill } from "../../components/ui";
import {
  CV,
  EXPERIENCE,
  FACTS,
  NOW,
  NOW_UPDATED,
  type Skill,
  SKILLS,
  STACK,
} from "../../content/about";
import { isLang, LANGS, SOCIALS, t } from "../../i18n";

const ICONS: Record<Skill["icon"], string> = {
  server:
    "M5 4h14a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM5 14h14a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2zM7 7h.01M7 17h.01",
  network:
    "M12 2.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM5 16.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM19 16.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM12 7.5v4M12 11.5l-5.5 5.5M12 11.5l5.5 5.5",
  wrench:
    "M14.7 6.3a4 4 0 0 0-5.4 5.2L4 16.8V20h3.2l5.3-5.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z",
};

export default async function AboutPage({ lang }: { lang: string }) {
  const l = isLang(lang) ? lang : "en";
  const all = t(l);
  const s = all.about;
  const email = SOCIALS.find((x) => x.label === "Email")?.href;
  const elsewhere = SOCIALS.filter((x) => x.label !== "Email" && x.href);

  return (
    <>
      <Meta lang={l} path="/about" title={s.title} />
      <PageHero title={s.title} lede={s.lede} />
      <PageBody>
        <Card as="section" className="intro">
          <div className="intro-text">
            <span className="eyebrow">{s.hi}</span>
            <h2 className="intro-name">{s.name}</h2>
            <p className="intro-lead">{all.sections.bioText}</p>
            <p className="intro-lead muted">{s.more}</p>
            <p className="intro-lead muted">{s.todo}</p>
          </div>
          <aside className="intro-side">
            <img className="avatar avatar-xl" src="/avatar.png" alt={all.avatar} />
            <dl className="specs facts-list">
              {FACTS.map((f) => (
                <div key={f.label.en}>
                  <dt>{f.label[l]}</dt>
                  <dd>{f.href ? <a href={f.href}>{f.value[l]}</a> : f.value[l]}</dd>
                </div>
              ))}
            </dl>
            <div className="cta">
              {CV && (
                <a className="btn btn-primary" href={CV} download>
                  {s.cv}
                </a>
              )}
              <a className={CV ? "btn" : "btn btn-primary"} href="#contact">
                {s.sayHello}
              </a>
            </div>
          </aside>
        </Card>

        <section className="about-group" aria-labelledby="what">
          <h2 id="what" className="section-title">
            {s.whatIDo}
          </h2>
          <div className="grid-3">
            {SKILLS.map((k) => (
              <Card key={k.icon} className="skill">
                <span className="skill-icon" aria-hidden>
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={ICONS[k.icon]} />
                  </svg>
                </span>
                <h3 className="skill-title">{k.title[l]}</h3>
                <p className="muted">{k.text[l]}</p>
                <Chips items={k.tags} />
              </Card>
            ))}
          </div>
        </section>

        <div className="about-row">
          <Card as="section" className="about-exp">
            <h2 className="section-title">{all.sections.experience}</h2>
            <ol className="tl">
              {EXPERIENCE.map((e, i) => (
                <li key={i}>
                  <div className="tl-head">
                    <b>{e.role[l]}</b>
                    <span className="tl-when">{e.when[l]}</span>
                  </div>
                  <p className="muted">{e.what[l]}</p>
                </li>
              ))}
            </ol>
          </Card>
          <Card as="section" className="about-now">
            <div className="now-head">
              <h2 className="section-title">{s.now}</h2>
              <span className="muted small">{fill(s.updated, { d: NOW_UPDATED })}</span>
            </div>
            <ul className="now-list">
              {NOW.map((n, i) => (
                <li key={i}>
                  <span aria-hidden>›</span>
                  <span>
                    <b>{n.verb[l]}</b> {n.what[l]}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <Card as="section" className="grid-2 about-stack">
          <div>
            <h2 className="section-title">{s.stack}</h2>
            <div className="stack-rows">
              {STACK.map((g) => (
                <div key={g.label.en} className="stack-row">
                  <span className="label">{g.label[l]}</span>
                  <Chips items={g.items} />
                </div>
              ))}
            </div>
            <Link to={`/${l}/uses`} className="more-link">
              {s.allUses}
            </Link>
          </div>
          <div>
            <h2 className="section-title">{all.sections.love}</h2>
            <p className="muted">{all.sections.loveText}</p>
          </div>
        </Card>

        <Card as="section" className="contact">
          <div id="contact" className="contact-text">
            <h2 className="contact-title">{s.talk}</h2>
            <p className="muted">{s.talkText}</p>
          </div>
          <div className="cta">
            {email && (
              <a className="btn btn-primary" href={`mailto:${email}`}>
                {s.email}
              </a>
            )}
            {elsewhere.map((x, i) => (
              <a
                key={x.label}
                className={email || i > 0 ? "btn" : "btn btn-primary"}
                href={x.href}
                target="_blank"
                rel="noreferrer"
              >
                {x.label} ↗
              </a>
            ))}
          </div>
        </Card>
      </PageBody>
    </>
  );
}

export const getConfig = async () => ({ render: "static", staticPaths: [...LANGS] }) as const;
