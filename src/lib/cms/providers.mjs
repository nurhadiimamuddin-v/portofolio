import { createRemoteJWKSet, jwtVerify } from "jose";

const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
const siteverify = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export async function verifyTurnstile(token, secret, hostname, request = fetch) {
  if (typeof token !== "string" || !token || token.length > 2048 || !secret || !hostname) return false;
  const response = await request(siteverify, {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(10000),
    body: new URLSearchParams({ secret, response: token }),
  });
  if (!response.ok) return false;
  const result = await response.json();
  return result.success === true && result.hostname === hostname && result.action === "studio_otp";
}

export async function verifyGoogle(token, clientId, nonce, keys = googleKeys) {
  if (typeof token !== "string" || token.length > 12000 || !clientId || !nonce) return null;
  const { payload } = await jwtVerify(token, keys, {
    algorithms: ["RS256"], audience: clientId,
    issuer: ["accounts.google.com", "https://accounts.google.com"],
    requiredClaims: ["exp", "iat", "sub", "email", "email_verified", "nonce"],
    maxTokenAge: "5m", clockTolerance: 5,
  });
  if (payload.nonce !== nonce || payload.email_verified !== true ||
      typeof payload.sub !== "string" || !payload.sub ||
      (payload.azp !== undefined && payload.azp !== clientId)) return null;
  return payload;
}
