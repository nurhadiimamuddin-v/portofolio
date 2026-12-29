import styles from "./blog.module.css";

function foreground(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(pair => {
    const n = parseInt(pair, 16) / 255;
    return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b > .179 ? "#000" : "#fff";
}

export default function BlogIntro({ profile, preview = false }) {
  const { blogTitle, blogAccent, blogEnd, blogDescription, blogColor } = profile;
  const Heading = preview ? "h2" : "h1";
  return (
    <div className={preview ? styles.sample : styles.intro}>
      <Heading>
        {blogTitle}
        {blogAccent && <> <span className={styles.highlight} style={{ backgroundColor: blogColor, color: foreground(blogColor) }}>{blogAccent}</span></>}
        {blogEnd && ` ${blogEnd}`}
      </Heading>
      <p lang="id">{blogDescription}</p>
    </div>
  );
}
