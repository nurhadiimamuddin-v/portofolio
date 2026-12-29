import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { unpack } from "../src/lib/cms/recycle.mjs";
import { mediaName } from "../src/lib/cms/model.mjs";

// Prepare a local snapshot for an empty private Blob store. No network or credentials.
const local = fileURLToPath(new URL("../.blog/", import.meta.url));
const snapshots = new Map();
const media = new Set();
for (const file of ["portfolio.json", "cv.json", "posts.json"]) {
  let raw;
  try {
    raw = await readFile(join(local, file), "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    continue;
  }
  const { current } = unpack(JSON.parse(raw));
  const json = JSON.stringify(current, null, 2);
  for (const [, name] of json.matchAll(/\/api\/media\/([a-f0-9-]{36}\.\w+)/g)) {
    if (mediaName.test(name)) media.add(name);
  }
  snapshots.set(file, json);
}
if (!snapshots.size) {
  console.log("Belum ada konten lokal yang disimpan. Vercel akan memakai data awal dari kode.");
} else {
  const folder = await mkdtemp(join(local, "export-"));
  const root = join(folder, "portfolio");
  await mkdir(join(root, "blog"), { recursive: true });
  if (media.size) await mkdir(join(root, "media"));
  for (const name of media) {
    const file = await readFile(join(local, "media", name));
    await writeFile(join(root, "media", name), file, { flag: "wx", mode: 0o600 });
  }
  for (const [name, data] of snapshots) {
    await writeFile(join(root, "blog", name), data, { flag: "wx", mode: 0o600 });
  }
  console.log(`Ekspor lokal selesai di ${folder}`);
  console.log(`${snapshots.size} berkas JSON dan ${media.size} media. Tinjau artikel terbit, draf, dan CV sebelum memindahkan data ke Blob privat.`);
}
