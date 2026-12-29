import { randomBytes } from "node:crypto";
import { Secret } from "otpauth";
import { appendFile, readFile } from "node:fs/promises";

const file = new URL("../.env.local", import.meta.url);
const env = await readFile(file, "utf8").catch((error) => {
  if (error.code === "ENOENT") return "";
  throw error;
});

const missing = ["CMS_SESSION_SECRET", "CRON_SECRET", "CMS_TOTP_SECRET"].filter(
  (name) => !new RegExp(`^\\s*(?:export\\s+)?${name}\\s*=`, "m").test(env)
);

if (missing.length) {
  const lines = missing.map(name => {
    const value = name === "CMS_TOTP_SECRET" ? new Secret({ size: 20 }).base32 : randomBytes(32).toString("base64url");
    return `${name}=${value}`;
  });
  await appendFile(file, `\n${lines.join("\n")}\n`, { mode: 0o600 });
}

console.log("Nilai yang sudah ada tetap sama. Jalankan npm run cms:qr di terminal pribadi untuk memasangkan Google Authenticator. Lengkapi STUDIO_ORIGIN, GOOGLE_CLIENT_ID, TURNSTILE_SITE_KEY dan TURNSTILE_SECRET_KEY sesuai STUDIO-LOGIN.md, lalu mulai ulang server.");
