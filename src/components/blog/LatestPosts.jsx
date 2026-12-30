import Link from "next/link";
import { ArrowRightIcon } from "@radix-ui/react-icons";
import { getPublished } from "@/lib/blog/store";
import { summary } from "@/lib/blog/posts.mjs";
import PortfolioFlow from "./PortfolioFlow";
import PostGrid from "./PostGrid";
import styles from "./blog.module.css";

export default async function LatestPosts({ profile, hasCertifications }) {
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
    <>
      {hasCertifications && !profile.articleTitle && <PortfolioFlow profile={profile} />}
      <section className={`container portfolio-section ${styles.latest}`} id="blog" aria-labelledby="articles-title">
        <h2 id="articles-title" className={profile.articleTitle ? "portfolio-heading" : "visually-hidden"}>
          {profile.articleTitle || profile.blogLabel}
        </h2>
        <PostGrid posts={posts.slice(0, Number(profile.latestCount)).map(summary)} />
        <Link className={styles.allArticles} href="/blog">
          {profile.articleButton} <ArrowRightIcon aria-hidden />
        </Link>
      </section>
    </>
  );
}
