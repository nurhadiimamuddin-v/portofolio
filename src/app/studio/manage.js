"use server";

import { restoreItem } from "@/lib/cms/trash";
import { revalidatePath } from "next/cache";
import { manageAccess, isAdmin } from "@/lib/blog/auth";
import { getPortfolio, savePortfolio } from "@/lib/cms/portfolio";
import { updateMessage } from "@/lib/cms/inbox";
import { ContentError, OrderConflict } from "@/lib/cms/model.mjs";
import { StorageError } from "@/lib/storage";

function failure(error) {
  if (error instanceof ContentError || error instanceof StorageError) return { error: error.message };
  console.error("CMS write failed", error.name);
  return { error: "Could not save your changes. Try again." };
}

export async function manageContent(change) {
  if (!await isAdmin()) return { error: "Your session expired. Sign in again in a new tab." };
  try {
    const result = await savePortfolio(change);
    revalidatePath("/");
    revalidatePath("/certificates");
    revalidatePath("/certificates/[id]", "page");
    revalidatePath("/blog", "layout");
    revalidatePath("/cv");
    revalidatePath("/studio");
    return { revision: result.revision, data: result[change.group === "blogSettings" ? "profile" : change.group] };
  } catch (error) {
    if (error instanceof OrderConflict) {
      const latest = await getPortfolio();
      return { error: error.message, revision: latest.revision, data: latest[change.group] };
    }
    return failure(error);
  }
}

export async function manageMessage(id, intent) {
  if (!await isAdmin()) return { error: "Your session expired. Sign in again." };
  try {
    await updateMessage(id, intent);
    revalidatePath("/studio");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function updateAccess(intent, email) {
  try {
    return await manageAccess(intent, email);
  } catch (error) {
    return failure(error);
  }
}

export async function restore(group, key) {
  if (!await isAdmin()) return { error: "Please sign in again." };
  try {
    await restoreItem(group, key);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}
