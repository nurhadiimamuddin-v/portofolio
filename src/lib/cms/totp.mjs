import { TOTP } from "otpauth";

export const challengeSeconds = 300;
const attemptLimit = 5;
const cooldown = challengeSeconds * 1000;

export function authenticator(secret) {
  const key = secret?.trim().toUpperCase();
  if (!key || !/^[A-Z2-7]{32}$/.test(key)) return null;
  return new TOTP({
    issuer: "Hadi Studio", label: "Admin", secret: key,
    algorithm: "SHA1", digits: 6, period: 30,
  });
}

// Only digests of pending cookies and counters are persisted. Attempts are
// shared across challenges to keep the limit effective across server instances.
export class LoginExpired extends Error {}
export class LoginBlocked extends Error {}

export function beginChallenge(state, digest, now = Date.now()) {
  if (state.blockedUntil > now) throw new LoginBlocked();
  const challenges = (state.challenges || []).filter(item => item.expires > now).slice(-3);
  challenges.push({ digest, expires: now + cooldown });
  return { ...state, challenges };
}

export function checkChallenge(state, digest, token, totp, now = Date.now()) {
  if (state.blockedUntil > now) throw new LoginBlocked();
  const valid = state.challenges?.some(item => item.digest === digest && item.expires > now);
  if (!valid) throw new LoginExpired();
  const code = typeof token === "string" ? token.trim() : "";
  const delta = /^\d{6}$/.test(code) ? totp.validate({ token: code, timestamp: now, window: 1 }) : null;
  const counter = totp.counter({ timestamp: now });
  if (delta !== null && counter + delta > (state.lastCounter ?? -1)) {
    return { verified: true, state: { lastCounter: counter + delta, challenges: [] } };
  }
  const failures = (state.failures || []).filter(at => at > now - cooldown);
  failures.push(now);
  return {
    verified: false,
    state: failures.length >= attemptLimit
      ? { challenges: [], lastCounter: state.lastCounter, blockedUntil: now + cooldown }
      : { ...state, failures },
  };
}
