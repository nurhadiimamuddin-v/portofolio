import { randomUUID } from "node:crypto";
import { after } from "next/server";
import nodemailer from "nodemailer";
import { writable } from "@/lib/storage";
import { contactMessage, ContentError } from "@/lib/cms/model.mjs";
import { getPortfolio } from "@/lib/cms/portfolio";
import { receiveMessage } from "@/lib/cms/inbox";

const attempts = new Map();
function limited(request) {
  const ip = process.env.VERCEL ? request.headers.get("x-vercel-forwarded-for") : "local";
  const now = Date.now();
  for (const [id, value] of attempts) if (value.until <= now) attempts.delete(id);
  const entry = attempts.get(ip) || { count: 0, until: now + 60000 };
  if (entry.count >= 8 || attempts.size >= 2000) return true;
  attempts.set(ip, { ...entry, count: entry.count + 1 });
  return false;
}

async function notify({ name, email, message }) {
  const user = process.env.EMAIL_USER;
  const { profile } = await getPortfolio();
  const transport = nodemailer.createTransport({
    service: "gmail", auth: { user, pass: process.env.EMAIL_PASS },
    connectionTimeout: 10000, socketTimeout: 15000,
  });
  await transport.sendMail({
    from: { name: "Portofolio", address: user },
    to: profile.email, replyTo: email,
    subject: `Pesan portofolio dari ${name}`,
    text: `Nama: ${name}\nEmail: ${email}\n\n${message}`,
  });
}

export async function POST(request) {
  const fail = (error, status) => Response.json({ success: false, error }, { status });
  if (!request.headers.get("content-type")?.includes("application/json") || Number(request.headers.get("content-length")) > 32000) {
    return fail("Format pesan tidak valid.", 400);
  }
  if (limited(request)) return fail("Terlalu banyak pesan. Tunggu satu menit.", 429);
  try {
    const entry = contactMessage(await request.json(), randomUUID(), new Date().toISOString());
    const emailEnabled = process.env.CONTACT_EMAIL_DISABLED !== "1" && process.env.EMAIL_USER && process.env.EMAIL_PASS;
    if (writable) {
      await receiveMessage(entry);
      if (emailEnabled) after(async () => {
        try { await notify(entry); } catch (error) { console.error("Contact notification failed", error.name); }
      });
    } else if (emailEnabled) {
      // Preserve the original email channel while the deployment has no Blob store.
      await notify(entry);
    } else return fail("Kontak belum tersedia.", 503);
    return Response.json({ success: true });
  } catch (error) {
    if (error instanceof ContentError || error instanceof SyntaxError) return fail("Periksa data kontak.", 400);
    console.error("Contact storage failed", error.name);
    return fail("Gagal menyimpan pesan. Coba lagi.", 503);
  }
}
