"use server";

import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/blog/auth";
import { StorageError } from "@/lib/storage";
import { publishCv } from "@/lib/cv/store";
import { createPdf } from "@/lib/cv/pdf.mjs";
import { CvError, validateCv } from "@/lib/cv/model.mjs";

export async function processCv(input, intent, revision) {
  if (!(await isAdmin())) return { error: "Sesi berakhir. Masuk di tab baru, lalu coba lagi." };
  if (intent !== "publish" && intent !== "preview") return { error: "Tindakan tidak valid." };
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
    return { error: "CV gagal diproses. Periksa isian dan penyimpanan, lalu coba lagi." };
  }
}
