import Link from "next/link";
import { ArrowRightIcon } from "@radix-ui/react-icons";
import { getPublished } from "@/lib/blog/store";
import { summary } from "@/lib/blog/posts.mjs";
import PostGrid from "./PostGrid";
import styles from "./blog.module.css";

export default async function LatestPosts({ profile }) {
  let posts;
  try {
    posts = await getPublished();
  } catch (error) {
    // Keep the rest of the portfolio available during storage outages.
    console.error("Blog unavailable", error.name);
    return null;
  }
  if (!posts.length || !Number(profile.latestCount)) return null;
  return (
    <section className={`container ${styles.latest}`} id="blog">
      <div className={styles.row}>
        <h2 className="works-title">{profile.articleIntro} <span className={styles.highlight}>{profile.articleAccent}</span></h2>
        {posts.length > 1 && (
          <Link className="works-view-all-btn" href="/blog">
            {profile.articleButton} <ArrowRightIcon aria-hidden />
          </Link>
        )}
      </div>
      <PostGrid posts={posts.slice(0, Number(profile.latestCount)).map(summary)} />
    </section>
  );
}
