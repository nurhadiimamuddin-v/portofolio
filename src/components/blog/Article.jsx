import Markdown from "react-markdown";
import { validCover } from "@/lib/blog/posts.mjs";
import styles from "./blog.module.css";

const components = {
  h1: "h2",
  a({ href, children, title }) {
    if (/^#ink-[0-9a-f]{6}$/i.test(href)) return <span style={{color: "#" + href.slice(5)}}>{children}</span>;
    if (href === "#underline") return <u>{children}</u>;
    if (href === "#strike") return <s>{children}</s>;
    if (/^#align-(center|right|justify|left)$/.test(href)) {
      return <span style={{ display: "block", textAlign: href.slice(7) }}>{children}</span>;
    }
    return <a href={href} title={title}>{children}</a>;
  },
  img({ src, alt, title }) {
    if (!src || !validCover(src)) return <span>{alt}</span>;
    const [, align, size] = /^(left|center|right)-(25|50|75|100)$/.exec(title) || [];
    return <img alt={alt || ""} src={src} loading="lazy" referrerPolicy="no-referrer"
      style={{width: (size || 100) + "%", marginInline: align === "left" ? "0 auto" : align === "right" ? "auto 0" : "auto"}} />;
  },
};

export default function Article({ post }) {
  return (
    <article className={styles.article} lang="en">
      <header>
        <h1>{post.title}</h1>
        <p>{post.excerpt}</p>
      </header>
      {validCover(post.cover) && (
        <img className={styles.cover} src={post.cover} alt={post.coverAlt} width="960" height="540" referrerPolicy="no-referrer" />
      )}
      <div className={styles.prose} style={{ lineHeight: post.leading || "1.82", "--gap": (post.gap || "1.25") + "em" }}>
        <Markdown skipHtml components={components}>{post.body}</Markdown>
      </div>
    </article>
  );
}
