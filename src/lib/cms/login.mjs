import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const entryName = "studio-entry";
export const sessionName = "studio-session";
export const pendingName = "studio-pending";
export const entrySeconds = 600;
export const isLoginPath = value => typeof value === "string" && /^[A-Za-z0-9_-]{250}$/.test(value);

function signature(path, expires, secret) {
  return createHmac("sha256", secret).update(`studio-entry:${expires}:${path}`).digest("hex");
}

// The URL is public. Only the browser receives the short-lived proof of issuance.
export function newEntry(secret, now = Date.now()) {
  const path = randomBytes(188).toString("base64url").slice(0, 250);
  const expires = now + entrySeconds * 1000;
  const proof = secret?.length >= 32 ? `${expires}.${signature(path, expires, secret)}` : "";
  return { path, proof };
}

export function validEntry(path, proof, secret, now = Date.now()) {
  if (!isLoginPath(path) || !secret || secret.length < 32 || !/^\d{13}\.[a-f0-9]{64}$/.test(proof)) return false;
  const [expires, mac] = proof.split(".");
  return Number(expires) > now && timingSafeEqual(Buffer.from(mac), Buffer.from(signature(path, expires, secret)));
}

export function pendingForPath(state, pending, flow, now = Date.now()) {
  if (!pending || !flow) return null;
  return state.pending.find(item => item.digest === pending && item.flow === flow && item.expires > now);
}
