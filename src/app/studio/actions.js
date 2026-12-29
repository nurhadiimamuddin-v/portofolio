"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdmin, verifyCode, signInWithGoogle, signOut } from "@/lib/blog/auth";
import { reorderPosts, savePosts } from "@/lib/blog/store";
import { PostError } from "@/lib/blog/posts.mjs";
import { StorageError } from "@/lib/storage";

export async function verifyOtp(path, _, form) {
  let status;
  try {
    status = await verifyCode(path, form.get("otp"), form.get("turnstile"));
  } catch {
    return "Verification failed. Reload the page and try again.";
  }
  if (status === "expired") redirect("/studio?login=expired");
  if (status === "blocked") return "Too many attempts. Wait five minutes before trying again.";
  if (status === "cloudflare") return "Cloudflare verification failed or expired. Try again.";
  if (status === "unavailable") return "Sign-in is unavailable at this address.";
  if (status !== "ready") return "That code is incorrect or already used. Enter a new code.";
  // Setting the pending cookie re-renders this page, including its server-side step check.
  return "";
}

export async function googleLogin(path, credential) {
  let status;
  try {
    status = await signInWithGoogle(path, credential);
  } catch {
    return { error: "Sign-in failed. Reload the page and try again." };
  }
  if (status === "ok") return { location: "/studio" };
  return { location: status === "denied" ? "/studio?login=denied" : "/studio?login=expired" };
}

export async function logout() {
  await signOut();
}

function refreshArticles() {
  revalidatePath("/");
  revalidatePath("/blog", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/studio");
}

export async function moveArticle(id, direction, neighborId, filter) {
  if (!(await isAdmin())) return "Your session expired. Sign in again in a new tab.";
  try {
    await reorderPosts(id, direction, neighborId, filter);
  } catch (error) {
    if (error instanceof PostError || error instanceof StorageError) {
      revalidatePath("/studio");
      return error.message;
    }
    console.error("Article move failed", error.name);
    return "Could not move the article. Check the storage connection and try again.";
  }
  refreshArticles();
  return "";
}

export async function save(_, form) {
  if (!(await isAdmin())) return "Your session expired. Sign in again in a new tab, then save your changes.";
  try {
    await savePosts(form);
  } catch (error) {
    if (error instanceof PostError || error instanceof StorageError) return error.message;
    console.error("Blog write failed", error.name);
    return "Could not save the article. Check the storage connection and try again.";
  }
  refreshArticles();
  redirect(`/studio?tab=blog&saved=${form.get("intent")}`);
}
