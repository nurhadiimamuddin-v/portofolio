import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const hash = (value) => createHash("sha256").update(value).digest();

export async function encodePassword(password) {
  const salt = randomBytes(16).toString("hex");
  const value = await derive(password, salt, 64);
  return `scrypt:${salt}:${value.toString("hex")}`;
}

export async function matchesPassword(password, credential) {
  if (typeof password !== "string" || password.length > 256 || !credential) return false;
  // Existing deployments may have a plain bootstrap secret in the environment.
  if (!credential.startsWith("scrypt:")) return timingSafeEqual(hash(password), hash(credential));
  if (!/^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/.test(credential)) return false;
  const [, salt, encoded] = credential.split(":");
  return timingSafeEqual(await derive(password, salt, 64), Buffer.from(encoded, "hex"));
}
