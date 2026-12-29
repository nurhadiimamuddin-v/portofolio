import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, put } from "@vercel/blob";
import { directory, remote, writable } from "@/lib/storage";
import { ContentError, mediaName } from "./model.mjs";

const mediaDir = path.join(directory, "media");
const types = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", pdf: "application/pdf" };
const maxBytes = 4 * 1024 * 1024;

function extension(bytes) {
  if (bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return "png";
  if (bytes.subarray(0, 3).toString("hex") === "ffd8ff") return "jpg";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (bytes.toString("ascii", 0, 5) === "%PDF-") return "pdf";
}

export async function uploadMedia(request) {
  if (!writable) throw new ContentError("Storage is not connected.");
  if (Number(request.headers.get("content-length")) > maxBytes) throw new ContentError("The file size limit is 4 MB.");
  const bytes = Buffer.from(await request.arrayBuffer());
  if (!bytes.length || bytes.length > maxBytes) throw new ContentError("Upload a file up to 4 MB.");
  const ext = extension(bytes);
  if (!ext || types[ext] !== request.headers.get("content-type")) {
    throw new ContentError("Choose a valid JPG, PNG, WebP, or PDF file.");
  }
  const name = `${randomUUID()}.${ext}`;
  if (remote) {
    await put(`portfolio/media/${name}`, bytes, { access: "private", contentType: types[ext], addRandomSuffix: false });
  } else {
    await mkdir(mediaDir, { recursive: true });
    await writeFile(path.join(mediaDir, name), bytes, { flag: "wx" });
  }
  return `/api/media/${name}`;
}

export async function readMedia(name) {
  if (!writable || !mediaName.test(name)) return null;
  let body;
  if (remote) {
    const file = await get(`portfolio/media/${name}`, { access: "private" });
    if (!file) return null;
    body = file.stream;
  } else {
    try {
      body = await readFile(path.join(mediaDir, name));
    } catch (error) {
      if (error.code === "ENOENT") return null;
      throw error;
    }
  }
  return new Response(body, { headers: {
    "Content-Type": types[path.extname(name).slice(1)],
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'self'",
  } });
}
