import { PageBody, PageHero } from "../../components/hero";
import { KeyboardGallery } from "../../components/keyboard-gallery";
import { Meta } from "../../components/meta";
import { Card, fill, Picture } from "../../components/ui";
import { KEYBOARD, USES, USES_UPDATED } from "../../content/uses";
import { isLang, LANGS, t } from "../../i18n";

export default async function Page({ lang }: { lang: string }) {
  const l = isLang(lang) ? lang : "en";
  const s = t(l).uses;
  const specs = Object.entries(KEYBOARD.specs) as [keyof typeof s.specs, string][];
  return (
    <>
      <Meta lang={l} path="/uses" title={s.title} />
      <PageHero title={s.title} lede={s.lede} />
      <PageBody>
        <Card as="figure" className="desk">
          <Picture label={s.desk} ratio="21 / 9" />
          <figcaption className="muted small">{s.deskCaption}</figcaption>
        </Card>

        <Card as="section" className="keyboard grid-2" label={s.keyboard}>
          <KeyboardGallery photos={KEYBOARD.photos} label={s.keyboardPhoto} photoLabel={s.photo} />
          <div className="keyboard-text">
            <span className="eyebrow">{s.keyboard}</span>
            <h2 className="work-title-lg">{KEYBOARD.name}</h2>
            <p className="muted">{KEYBOARD.blurb[l]}</p>
            <dl className="specs">
              {specs.map(([k, v]) => (
                <div key={k}>
                  <dt>{s.specs[k]}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            {(KEYBOARD.soundHref || KEYBOARD.buildLogHref) && (
              <div className="cta">
                {KEYBOARD.soundHref && (
                  <a
                    className="btn btn-primary"
                    href={KEYBOARD.soundHref}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {s.hear}
                  </a>
                )}
                {KEYBOARD.buildLogHref && (
                  <a className="btn" href={KEYBOARD.buildLogHref}>
                    {s.buildLog}
                  </a>
                )}
              </div>
            )}
          </div>
        </Card>

        <div className="grid-2 grid-top">
          {USES.map((g) => (
            <Card as="section" key={g.id}>
              <h2 className="section-title">{s.groups[g.id]}</h2>
              <ul className="use-list">
                {g.items.map((it, i) => (
                  <li key={i} className="use-item">
                    {it.image ? <img className="use-thumb" src={it.image} alt="" /> : <span />}
                    <div>
                      <b>{it.name}</b>
                      <span className="muted">{it.note[l]}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>

        <p className="muted small center">{fill(s.updated, { d: USES_UPDATED })}</p>
      </PageBody>
    </>
  );
}

export const getConfig = async () => ({ render: "static", staticPaths: [...LANGS] }) as const;
