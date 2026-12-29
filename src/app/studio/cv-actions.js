"use server";

import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/blog/auth";
import { StorageError } from "@/lib/storage";
import { publishCv } from "@/lib/cv/store";
import { createPdf } from "@/lib/cv/pdf.mjs";
import { CvError, validateCv } from "@/lib/cv/model.mjs";

export async function processCv(input, intent, revision) {
  if (!(await isAdmin())) return { error: "Your session expired. Sign in in a new tab, then try again." };
  if (intent !== "publish" && intent !== "preview") return { error: "Invalid action." };
  try {
    const data = validateCv(input);
    const pdf = await createPdf(data);
    if (intent === "preview") return { preview: Buffer.from(pdf).toString("base64") };
    const result = await publishCv(data, revision);
    revalidatePath("/cv");
    revalidatePath("/cv/pdf");
    return { revision: result.revision };
  } catch (error) {
    if (error instanceof CvError || error instanceof StorageError) return { error: error.message };
    console.error("CV processing failed", error.name);
    return { error: "Could not process your CV. Check the fields and storage connection, then try again." };
  }
}
