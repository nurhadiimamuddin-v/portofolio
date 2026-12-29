import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeftIcon, ArrowRightIcon } from "@radix-ui/react-icons";
import { getPublished } from "@/lib/blog/store";
import { nextPosts } from "@/lib/blog/posts.mjs";
import { getPortfolio } from "@/lib/cms/portfolio";
import Article from "@/components/blog/Article";
import styles from "@/components/blog/blog.module.css";

async function entry(params) {
  await connection();
  const { slug } = await params;
  const posts = await getPublished();
  const index = posts.findIndex((post) => post.slug === slug);
  if (index < 0 && slug === "halo-saya-hadi") {
    const intro = posts.find((post) => post.id === "perkenalan");
    if (intro) permanentRedirect(`/blog/${intro.slug}`);
  }
  if (index < 0) notFound();
  const { profile } = await getPortfolio();
  return { post: posts[index], next: nextPosts(posts, index, profile.nextCount), label: profile.nextLabel };
}

export async function generateMetadata({ params }) {
  const [{ post }, { profile }] = await Promise.all([entry(params), getPortfolio()]);
  const url = `/blog/${post.slug}`;
  return {
    title: `${post.title} | ${profile.name}`,
    description: post.excerpt, alternates: { canonical: url },
    authors: [{ name: profile.name }],
    openGraph: {
      type: "article", title: post.title, description: post.excerpt, url,
      images: [{ url: post.cover, alt: post.coverAlt || post.title }],
    },
  };
}

export default async function Post({ params }) {
  const { post, next, label } = await entry(params);
  return (
    <>
      <Link href="/blog" className={styles.back}><ArrowLeftIcon aria-hidden /> All articles</Link>
      <Article post={post} />
      {next.length > 0 && (
        <nav className={styles.next} aria-label={label}>
          <h2>{label}</h2>
          {next.map((item) => (
            <Link key={item.slug} href={`/blog/${item.slug}`}>
              {item.title}<ArrowRightIcon aria-hidden />
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
