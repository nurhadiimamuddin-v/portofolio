import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { jsonStore, writable } from "@/lib/storage";
import { authenticator, beginChallenge, checkChallenge, challengeSeconds, LoginExpired, LoginBlocked } from "@/lib/cms/totp.mjs";
import { encodePassword, matchesPassword } from "@/lib/cms/password.mjs";

const cookieName = "portfolio-cms";
const pendingCookie = "portfolio-otp";
const audience = "portfolio-admin";
const initial = process.env.CMS_PASSWORD || "";
const secret = process.env.CMS_SESSION_SECRET || "";
const otpSecret = process.env.CMS_TOTP_SECRET || "";
const totp = authenticator(otpSecret);
export const configured = Boolean(writable && totp && initial.length >= 10 && secret.length >= 32 &&
  initial !== secret && initial !== otpSecret && secret !== otpSecret);
const credentials = jsonStore("credentials.json", () => ({ hash: initial }));
const challenges = jsonStore("otp.json", () => ({}));
// Changing either factor invalidates all sessions and outstanding challenges.
const key = (hash) => createHash("sha256").update(JSON.stringify([secret, hash, otpSecret])).digest();
const digest = (hash, nonce) => createHash("sha256").update(key(hash)).update(nonce).digest("hex");
const cookieOptions = {
  path: "/studio", httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
};

async function session() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!configured || !token) return null;
  try {
    const { hash } = await credentials.read();
    await jwtVerify(token, key(hash), { algorithms: ["HS256"], audience, requiredClaims: ["exp"] });
    return hash;
  } catch {
    return null;
  }
}

export async function isAdmin() {
  return Boolean(await session());
}

export async function awaitingOtp() {
  return configured && (await cookies()).has(pendingCookie);
}

const attempts = new Map();
async function checkPassword(value, hash) {
  const ip = process.env.VERCEL ? (await headers()).get("x-vercel-forwarded-for") : "local";
  const now = Date.now();
  for (const [id, entry] of attempts) if (entry.until <= now) attempts.delete(id);
  const entry = attempts.get(ip) || { count: 0, until: now + 60000 };
  if (entry.count >= 8 || attempts.size >= 1000) return false;
  attempts.set(ip, { ...entry, count: entry.count + 1 });
  if (!await matchesPassword(value, hash)) return false;
  attempts.delete(ip);
  return true;
}

export async function startLogin(value) {
  if (!configured) return false;
  const { hash } = await credentials.read();
  if (!await checkPassword(value, hash)) return false;
  const nonce = randomBytes(32).toString("base64url");
  await challenges.update(state => beginChallenge(state, digest(hash, nonce)));
  (await cookies()).set(pendingCookie, nonce, { ...cookieOptions, maxAge: challengeSeconds });
  return true;
}

export async function finishLogin(code) {
  const jar = await cookies();
  const nonce = jar.get(pendingCookie)?.value;
  if (!configured || !nonce) throw new LoginExpired();
  const { hash } = await credentials.read();
  let verified = false;
  const saved = await challenges.update(state => {
    const result = checkChallenge(state, digest(hash, nonce), code, totp);
    verified = result.verified;
    return result.state;
  });
  if (saved.blockedUntil > Date.now()) throw new LoginBlocked();
  if (!verified) return false;
  const token = await new SignJWT({}).setProtectedHeader({ alg: "HS256" })
    .setAudience(audience).setIssuedAt().setExpirationTime("8h").sign(key(hash));
  jar.set(pendingCookie, "", { ...cookieOptions, maxAge: 0 });
  jar.set(cookieName, token, { ...cookieOptions, maxAge: 8 * 60 * 60 });
  return true;
}

export async function signOut() {
  const jar = await cookies();
  jar.set(pendingCookie, "", { ...cookieOptions, maxAge: 0 });
  jar.set(cookieName, "", { ...cookieOptions, maxAge: 0 });
}

export async function changePassword(current, next, confirm) {
  const hash = await session();
  if (!hash) return "Sesi berakhir. Silakan masuk lagi.";
  if (!await checkPassword(current, hash)) return "Kata sandi saat ini salah atau terlalu banyak percobaan.";
  if (typeof next !== "string" || next.trim().length < 10 || next.length > 256) return "Gunakan 10–256 karakter.";
  if (next !== confirm) return "Konfirmasi kata sandi belum sama.";
  if (current === next) return "Pilih kata sandi yang berbeda dari sebelumnya.";
  const updated = await encodePassword(next);
  await credentials.update((record) => {
    if (record.hash !== hash) throw new Error("Credentials changed");
    return { hash: updated };
  });
  await signOut();
  return null;
}
