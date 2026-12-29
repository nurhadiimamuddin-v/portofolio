import { connection } from "next/server";
import { getPublished } from "@/lib/blog/store";

export default async function sitemap() {
  await connection();
  const site = new URL(process.env.SITE_URL || "https://nurhadiimamuddin.com").origin;
  const posts = await getPublished();
  return [
    ...["", "/certificates", "/cv", "/blog"].map((path) => ({ url: site + path })),
    ...posts.map((post) => ({ url: `${site}/blog/${post.slug}`, lastModified: post.updatedAt })),
  ];
}
