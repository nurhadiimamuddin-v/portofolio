"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdmin, startLogin, finishLogin, signOut } from "@/lib/blog/auth";
import { LoginExpired, LoginBlocked } from "@/lib/cms/totp.mjs";
import { savePosts } from "@/lib/blog/store";
import { PostError } from "@/lib/blog/posts.mjs";
import { StorageError } from "@/lib/storage";

export async function login(_, form) {
  try {
    if (!(await startLogin(form.get("password")))) {
      return "Gagal masuk. Periksa kata sandi atau coba lagi dalam satu menit.";
    }
  } catch (error) {
    if (error instanceof LoginBlocked) return "Terlalu banyak kode salah. Tunggu lima menit sebelum masuk lagi.";
    console.error("Login unavailable", error.name);
    return "Penyimpanan akun belum tersedia. Silakan coba lagi.";
  }
  redirect("/studio");
}

export async function verifyOtp(_, form) {
  try {
    if (!await finishLogin(form.get("otp"))) return "Kode salah atau sudah digunakan. Periksa kode terbaru di aplikasi.";
  } catch (error) {
    if (error instanceof LoginExpired || error instanceof LoginBlocked) {
      await signOut();
      redirect(error instanceof LoginBlocked ? "/studio?login=blocked" : "/studio?login=expired");
    }
    console.error("OTP unavailable", error.name);
    return "Kode belum dapat diverifikasi. Silakan coba kembali.";
  }
  redirect("/studio");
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
