"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdmin, verifyCode, signInWithGoogle, signOut } from "@/lib/blog/auth";
import { savePosts } from "@/lib/blog/store";
import { PostError } from "@/lib/blog/posts.mjs";
import { StorageError } from "@/lib/storage";

export async function verifyOtp(_, form) {
  let status;
  try {
    status = await verifyCode(form.get("otp"), form.get("turnstile"));
  } catch {
    return "Verifikasi belum berhasil. Muat ulang halaman dan coba lagi.";
  }
  if (status === "blocked") return "Terlalu banyak percobaan. Tunggu lima menit.";
  if (status === "cloudflare") return "Verifikasi Cloudflare gagal atau kedaluwarsa. Coba lagi.";
  if (status === "unavailable") return "Login belum tersedia di alamat ini.";
  if (status !== "ready") return "Kode salah atau sudah dipakai. Masukkan kode terbaru.";
  redirect("/studio");
}

export async function googleLogin(credential) {
  let status;
  try {
    status = await signInWithGoogle(credential);
  } catch {
    return "Login belum berhasil. Muat ulang halaman dan coba lagi.";
  }
  if (status === "ok") redirect("/studio");
  redirect(status === "denied" ? "/studio?login=denied" : "/studio?login=expired");
}

export async function logout() {
  await signOut();
  redirect("/studio");
}

export async function save(_, form) {
  if (!(await isAdmin())) return "Sesi berakhir. Masuk lagi di tab baru, lalu simpan ulang.";
  try {
    await savePosts(form);
  } catch (error) {
    if (error instanceof PostError || error instanceof StorageError) return error.message;
    console.error("Blog write failed", error.name);
    return "Penyimpanan gagal. Periksa koneksi penyimpanan dan coba lagi.";
  }
  revalidatePath("/");
  revalidatePath("/blog", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/studio");
  redirect(`/studio?tab=blog&saved=${form.get("intent")}`);
}
