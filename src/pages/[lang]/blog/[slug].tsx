import { Link } from "waku";
import { Meta } from "../../../components/meta";
import { PostToc } from "../../../components/post-toc";
import { fill } from "../../../components/ui";
import { POSTS, renderPost } from "../../../content/posts";
import { isLang, LANGS, t } from "../../../i18n";

export default async function PostPage({ lang, slug }: { lang: string; slug: string }) {
  const l = isLang(lang) ? lang : "en";
  const s = t(l).blog;
  const i = POSTS.findIndex((p) => p.slug === slug);
  const post = POSTS[i];
  const body = post && renderPost(slug);
  if (!post || !body) return <p className="empty">404</p>;
  const newer = POSTS[i - 1];
  const older = POSTS[i + 1];
  const translation = post.translation && POSTS.find((p) => p.slug === post.translation);
  const date = new Date(`${post.date}T00:00:00`).toLocaleDateString(
    l === "vi" ? "vi-VN" : "en-GB",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    },
  );

  return (
    <>
      <Meta lang={l} path={`/blog/${slug}`} title={post.title} />
      <div className="post-layout" id="content">
        <div className="post-col">
          <article className="card post" lang={post.lang}>
            <Link to={`/${l}/blog`} className="back-link">
              {s.post.all}
            </Link>
            <div className="chips">
              {post.tags.map((tag) => (
                <span key={tag} className="chip">
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="post-h1">{post.title}</h1>
            <div className="post-info">
              <span>{date}</span>
              <span>{fill(s.minutes, { n: post.minutes })}</span>
              {translation && (
                <Link to={`/${l}/blog/${translation.slug}`}>
                  {t(translation.lang).blog.post.readIn}
                </Link>
              )}
            </div>
            {body.headings.length > 1 && (
              <details className="toc-mobile">
                <summary>{s.post.onThisPage}</summary>
                <nav aria-label={s.post.onThisPage}>
                  {body.headings.map((h) => (
                    <a key={h.id} href={`#${h.id}`}>
                      {h.text}
                    </a>
                  ))}
                </nav>
              </details>
            )}
            <hr />
            <div className="prose" dangerouslySetInnerHTML={{ __html: body.html }} />
          </article>

          <div className="card author">
            <img className="avatar" src="/avatar.png" alt="" width={64} height={64} />
            <div>
              <b>Hung Tran</b>
              <p className="muted">{s.post.authorLine}</p>
            </div>
            <Link to={`/${l}`} className="author-link">
              {s.post.about}
            </Link>
          </div>

          {(older || newer) && (
            <nav className="post-nav" aria-label={s.post.more}>
              {older ? (
                <Link to={`/${l}/blog/${older.slug}`} className="card">
                  <span className="label">{s.post.older}</span>
                  <span>{older.title}</span>
                </Link>
              ) : (
                <span />
              )}
              {newer && (
                <Link to={`/${l}/blog/${newer.slug}`} className="card post-nav-next">
                  <span className="label">{s.post.newer}</span>
                  <span>{newer.title}</span>
                </Link>
              )}
            </nav>
          )}
        </div>

        {body.headings.length > 1 && (
          <PostToc
            headings={body.headings}
            label={s.post.onThisPage}
            copyLink={s.post.copyLink}
            copied={s.post.copied}
          />
        )}
      </div>
    </>
  );
}

export const getConfig = async () =>
  ({
    render: "static",
    staticPaths: LANGS.flatMap((lang) => POSTS.map((p) => [lang, p.slug])),
  }) as const;
