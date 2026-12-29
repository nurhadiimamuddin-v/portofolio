import { recycledStore } from "@/lib/cms/recycle.mjs";
import "server-only";
import { randomUUID } from "node:crypto";
import { cache } from "react";
import { initialPosts } from "@/data/posts.mjs";
import { jsonStore } from "@/lib/storage";
import { editPosts, movePost, orderedPosts, publishedPosts } from "./posts.mjs";

export const articles = recycledStore(jsonStore("posts.json", () => [...initialPosts]));

export const getPublished = cache(async () => publishedPosts(await articles.read()));

export async function getAllPosts() {
  return orderedPosts(await articles.read());
}

export function reorderPosts(id, direction, neighborId, filter) {
  return articles.update(posts => movePost(posts, id, direction, neighborId, filter));
}

export function savePosts(form) {
  return articles.update((posts) => editPosts(posts, form, randomUUID(), new Date().toISOString()), form.get("intent") === "delete" ? "blog" : null, form.get("id"));
}
