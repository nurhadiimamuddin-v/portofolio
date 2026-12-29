import { connection } from "next/server";
import { getPortfolio } from "@/lib/cms/portfolio";
import { getPublished } from "@/lib/blog/store";
import { summary } from "@/lib/blog/posts.mjs";
import styles from "@/components/blog/blog.module.css";
import Archive from "./Archive";
import BlogIntro from "@/components/blog/BlogIntro";

export async function generateMetadata() {
  const { profile } = await getPortfolio();
  const title = [profile.blogTitle, profile.blogAccent, profile.blogEnd].filter(Boolean).join(" ") + " | " + profile.name;
  const description = profile.blogDescription;
  return {
    title, description, alternates: { canonical: "/blog" },
    openGraph: { title, description, url: "/blog", type: "website" },
  };
}

export default async function Blog() {
  await connection();
  const [posts, { profile }] = await Promise.all([getPublished(), getPortfolio()]);
  return (
    <>
      <BlogIntro profile={profile} />
      {posts.length ? <Archive posts={posts.map(summary)} /> : (
        <p className={styles.empty}>No articles published yet.</p>
      )}
    </>
  );
}
