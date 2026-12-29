import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { Secret } from "otpauth";
import QRCode from "qrcode";
import { jsonStore, writable } from "@/lib/storage";
import { authenticator } from "@/lib/cms/totp.mjs";
import { changeAccess, challengeSeconds, completeChallenge, currentAccess, findSession,
  initialAccess, normalize, openChallenge, owner, sessionSeconds } from "@/lib/cms/access.mjs";
import { verifyGoogle, verifyTurnstile } from "@/lib/cms/providers.mjs";
import { ContentError } from "@/lib/cms/model.mjs";

const access = jsonStore("access.json", initialAccess);
const sessionName = "studio-session";
const pendingName = "studio-pending";
const secret = process.env.CMS_SESSION_SECRET || "";
const ownerSecret = process.env.CMS_TOTP_SECRET || "";
const googleId = process.env.GOOGLE_CLIENT_ID?.trim();
const siteKey = process.env.TURNSTILE_SITE_KEY?.trim();
const turnstileSecret = process.env.TURNSTILE_SECRET_KEY?.trim();
const origin = (process.env.STUDIO_ORIGIN || (process.env.VERCEL
  ? "https://www.nurhadiimamuddin.my.id" : "http://localhost:3000")).trim().replace(/\/$/, "");

function trustedSite() {
  try {
    const url = new URL(origin);
    if (url.origin !== origin) return null;
    if (url.protocol === "https:") return url;
    if (!process.env.VERCEL && url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)) return url;
  } catch { return null; }
  return null;
}

const site = trustedSite();
const configured = Boolean(writable && site && authenticator(ownerSecret) && secret.length >= 32 &&
  secret !== ownerSecret && googleId?.endsWith(".apps.googleusercontent.com") &&
  siteKey && turnstileSecret && siteKey !== turnstileSecret &&
  ![siteKey, turnstileSecret].some(key => /^[123]x0{10}/.test(key)));
const options = { httpOnly: true, sameSite: "lax", secure: site?.protocol === "https:", path: "/studio" };
const random = () => randomBytes(32).toString("base64url");
function digest(scope, value) {
  return value && createHmac("sha256", secret).update(JSON.stringify([scope, ownerSecret, googleId, origin, value])).digest("hex");
}

async function trustedRequest(write = false) {
  if (!configured) return false;
  const h = await headers();
  return h.get("host") === site.host && (!write || h.get("origin") === origin);
}

async function accessState() {
  const jar = await cookies();
  const session = digest("session", jar.get(sessionName)?.value);
  const pending = digest("pending", jar.get(pendingName)?.value);
  const state = session || pending ? currentAccess(await access.read()) : initialAccess();
  return { state, pending, session };
}

export async function studioUser() {
  if (!await trustedRequest()) return null;
  const { state, session } = await accessState();
  const email = findSession(state, session);
  if (!email) return null;
  return { email, isOwner: email === owner };
}

export async function isAdmin() {
  return Boolean(await studioUser());
}

export async function loginStep() {
  if (!await trustedRequest()) return { unavailable: true };
  const { state, pending } = await accessState();
  const challenge = state.pending.find(item => item.digest === pending);
  return challenge ? { googleId, nonce: challenge.nonce, expires: challenge.expires } : { siteKey };
}

export async function verifyCode(code, token) {
  if (!await trustedRequest(true)) return "unavailable";
  if (typeof code !== "string" || !/^\d{6}$/.test(code)) return "invalid";
  if (!await verifyTurnstile(token, turnstileSecret, site.hostname)) return "cloudflare";
  const ip = process.env.VERCEL ? (await headers()).get("x-vercel-forwarded-for") : null;
  const source = digest("source", ip || "local");
  const ticket = random();
  const request = { code, ownerSecret, source, digest: digest("pending", ticket), nonce: random() };
  let status;
  await access.update(state => {
    const result = openChallenge(state, request);
    status = result.status;
    return result.state;
  });
  if (status === "ready") {
    (await cookies()).set(pendingName, ticket, { ...options, maxAge: challengeSeconds });
  }
  return status;
}

export async function signInWithGoogle(credential) {
  if (!await trustedRequest(true)) return "unavailable";
  const { state, pending } = await accessState();
  const challenge = state.pending.find(item => item.digest === pending);
  if (!challenge) return "expired";
  const identity = await verifyGoogle(credential, googleId, challenge.nonce).catch(() => null);
  const ticket = random();
  let status;
  await access.update(latest => {
    const result = completeChallenge(latest, pending, identity, digest("session", ticket));
    status = result.status;
    return result.state;
  });
  const jar = await cookies();
  jar.set(pendingName, "", { ...options, maxAge: 0 });
  if (status === "ok") jar.set(sessionName, ticket, { ...options, maxAge: sessionSeconds });
  return status;
}

export async function signOut() {
  const jar = await cookies();
  const session = digest("session", jar.get(sessionName)?.value);
  const pending = digest("pending", jar.get(pendingName)?.value);
  if (await trustedRequest(true) && (session || pending)) {
    await access.update(raw => {
      const state = currentAccess(raw);
      state.sessions = state.sessions.filter(item => item.digest !== session);
      state.pending = state.pending.filter(item => item.digest !== pending);
      return state;
    });
  }
  for (const name of [sessionName, pendingName]) jar.set(name, "", { ...options, maxAge: 0 });
}

export async function listAccounts() {
  if (!(await studioUser())?.isOwner) return [];
  return (await access.read()).accounts.map(({ email, sub }) => ({ email, active: Boolean(sub) }));
}

export async function manageAccess(intent, address) {
  if (!await trustedRequest(true)) throw new ContentError("Masuk kembali sebagai pemilik.");
  const { session, state } = await accessState();
  if (findSession(state, session) !== owner) throw new ContentError("Hanya pemilik yang dapat mengubah akses.");
  const email = normalize(address);
  const key = intent === "add" ? new Secret({ size: 20 }).base32 : null;
  const saved = await access.update(raw => changeAccess(currentAccess(raw), findSession(raw, session), intent, email, key));
  const accounts = saved.accounts.map(({ email, sub }) => ({ email, active: Boolean(sub) }));
  if (!key) return { accounts };
  // A new member's setup QR is returned only on creation, never by listAccounts.
  const qr = await QRCode.toDataURL(authenticator(key, email).toString(), { width: 288, margin: 4 });
  return { accounts, enrollment: { email, qr } };
}
