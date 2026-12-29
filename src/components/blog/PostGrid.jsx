import Link from "next/link";
import { ArrowRightIcon } from "@radix-ui/react-icons";
import styles from "./blog.module.css";

export default function PostGrid({ posts, heading: Heading = "h3" }) {
  return (
    <div className={styles.grid} lang="id">
      {posts.map((post) => (
        <Link className={styles.card} key={post.slug} href={`/blog/${post.slug}`}>
          <div className={styles.media}>
            <img src={post.cover} alt={post.coverAlt} width="960" height="540" loading="lazy" referrerPolicy="no-referrer" />
          </div>
          <div className={styles.cardText}>
            <Heading className={styles.cardTitle}>{post.title}</Heading>
            <p>{post.excerpt}</p>
            {posts.length === 1 && (
              <span className={styles.read}>Baca tulisan <ArrowRightIcon aria-hidden /></span>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}
