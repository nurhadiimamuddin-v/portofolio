import { readFile } from "node:fs/promises";
import { parseEnv } from "node:util";
import QRCode from "qrcode";
import { authenticator } from "../src/lib/cms/totp.mjs";

// Never send the enrollment secret to an external QR service or a CMS route.
if (!process.stdout.isTTY) throw new Error("Buka terminal pribadi tanpa pengalihan output untuk menampilkan QR.");
const env = parseEnv(await readFile(new URL("../.env.local", import.meta.url), "utf8"));
const totp = authenticator(env.CMS_TOTP_SECRET);
if (!totp) throw new Error("Periksa CMS_TOTP_SECRET di .env.local atau jalankan npm run cms:setup untuk instalasi baru.");
console.log("Google Authenticator — Hadi Studio. Pilih + lalu Pindai kode QR. Jangan bagikan kode ini.");
console.log(await QRCode.toString(totp.toString(), { type: "terminal", small: true, margin: 4 }));
