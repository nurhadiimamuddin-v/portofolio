"use server";

import { restoreItem } from "@/lib/cms/trash";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { changePassword, isAdmin } from "@/lib/blog/auth";
import { savePortfolio } from "@/lib/cms/portfolio";
import { updateMessage } from "@/lib/cms/inbox";
import { ContentError } from "@/lib/cms/model.mjs";
import { StorageError } from "@/lib/storage";

function failure(error) {
  if (error instanceof ContentError || error instanceof StorageError) return { error: error.message };
  console.error("CMS write failed", error.name);
  return { error: "Perubahan gagal disimpan. Coba lagi." };
}

export async function manageContent(change) {
  if (!await isAdmin()) return { error: "Sesi berakhir. Masuk kembali di tab baru." };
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
    return failure(error);
  }
}

export async function manageMessage(id, intent) {
  if (!await isAdmin()) return { error: "Sesi berakhir. Silakan masuk kembali." };
  try {
    await updateMessage(id, intent);
    revalidatePath("/studio");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function resetPassword(_, form) {
  try {
    const error = await changePassword(form.get("current"), form.get("next"), form.get("confirm"));
    if (error) return error;
  } catch (error) {
    return failure(error).error;
  }
  redirect("/studio?changed=1");
}

export async function restore(group, key) {
  if (!await isAdmin()) return { error: "Silakan masuk kembali." };
  try {
    await restoreItem(group, key);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}
