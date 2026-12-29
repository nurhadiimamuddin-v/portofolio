import { recycledStore } from "@/lib/cms/recycle.mjs";
import "server-only";
import { randomUUID } from "node:crypto";
import { cache } from "react";
import { initialPosts } from "@/data/posts.mjs";
import { jsonStore } from "@/lib/storage";
import { editPosts, publishedPosts } from "./posts.mjs";

export const articles = recycledStore(jsonStore("posts.json", () => [...initialPosts]));

export const getPublished = cache(async () => publishedPosts(await articles.read()));

export async function getAllPosts() {
  const posts = await articles.read();
  return posts.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function savePosts(form) {
  return articles.update((posts) => editPosts(posts, form, randomUUID(), new Date().toISOString()), form.get("intent") === "delete" ? "blog" : null, form.get("id"));
}
