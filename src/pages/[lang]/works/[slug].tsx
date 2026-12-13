import { Link } from "waku";
import { PageBody, PageHero } from "../../../components/hero";
import { Meta } from "../../../components/meta";
import { Card, Chips, Picture } from "../../../components/ui";
import { renderWork, WORKS } from "../../../content/works";
import { isLang, LANGS, t } from "../../../i18n";

export default async function WorkPage({ lang, slug }: { lang: string; slug: string }) {
  const l = isLang(lang) ? lang : "en";
  const s = t(l).works;
  const d = s.detail;
  const i = WORKS.findIndex((w) => w.slug === slug);
  const w = WORKS[i];
  if (!w) return <p className="empty">404</p>;
  const next = WORKS[(i + 1) % WORKS.length];
  const body = renderWork(slug, l);
  const facts = [
    [d.year, w.year],
    [d.role, w.role[l]],
    [d.status, s.status[w.status]],
    [d.type, s.kind[w.kind]],
  ] as const;

  return (
    <>
      <Meta lang={l} path={`/works/${slug}`} title={w.title} />
      <PageHero
        title={w.title}
        lede={w.summary[l]}
        crumb={
          <nav className="crumb" aria-label={d.breadcrumb}>
            <Link to={`/${l}/works`}>{s.title}</Link>
            <span aria-hidden>/</span>
            <span aria-current="page">{w.title}</span>
          </nav>
        }
      />
      <PageBody>
        <Card className="shot">
          <Picture src={w.image} label={d.hero} ratio="16 / 9" />
        </Card>

        <Card className="facts">
          {facts.map(([k, v], j) => (
            <div key={k}>
              <span className="label">{k}</span>
              <span className={j === 2 && w.status !== "done" ? "fact accent" : "fact"}>{v}</span>
            </div>
          ))}
        </Card>

        <div className="work-detail">
          <article className="card work-write">
            {body ? (
              <div className="prose prose-work" dangerouslySetInnerHTML={{ __html: body.html }} />
            ) : (
              <p className="empty">{d.empty}</p>
            )}
          </article>
          <aside className="work-side">
            {(w.app || w.source) && (
              <div className="card side-card">
                <span className="label">{d.links}</span>
                {w.app && (
                  <a className="btn btn-primary" href={w.app} target="_blank" rel="noreferrer">
                    {d.open}
                  </a>
                )}
                {w.source && (
                  <a className="btn" href={w.source} target="_blank" rel="noreferrer">
                    {d.source}
                  </a>
                )}
              </div>
            )}
            <div className="card side-card">
              <span className="label">{d.builtWith}</span>
              <Chips items={w.stack} />
            </div>
          </aside>
        </div>

        {w.gallery && w.gallery.length > 0 && (
          <div className="grid-2">
            {w.gallery.map((g, j) => (
              <Card as="figure" key={j} className="shot">
                <Picture src={g.src} label={d.detailShot} ratio="4 / 3" />
                <figcaption className="muted small">{g.caption[l]}</figcaption>
              </Card>
            ))}
          </div>
        )}

        <nav className="grid-2 more-nav" aria-label={d.more}>
          <Link to={`/${l}/works`} className="card card-link">
            <span className="label">{d.all}</span>
            <span className="more-title">{d.back}</span>
          </Link>
          {next && next !== w && (
            <Link to={`/${l}/works/${next.slug}`} className="card card-link more-next">
              <span className="label">{d.next}</span>
              <span className="more-title">{next.title}</span>
            </Link>
          )}
        </nav>
      </PageBody>
    </>
  );
}

export const getConfig = async () =>
  ({
    render: "static",
    staticPaths: LANGS.flatMap((lang) => WORKS.map((w) => [lang, w.slug])),
  }) as const;
