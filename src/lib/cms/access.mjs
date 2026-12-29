import { ContentError, isEmail } from "./model.mjs";
import { matchedCounter } from "./totp.mjs";

export const owner = "nurhadiimamuddin@gmail.com";
export const challengeSeconds = 300;
export const sessionSeconds = 8 * 60 * 60;
const cooldown = challengeSeconds * 1000;
export const normalize = value => typeof value === "string" ? value.trim().toLowerCase() : "";

export function initialAccess() {
  return { accounts: [{ email: owner }], pending: [], sessions: [], limits: [] };
}

export function currentAccess(state, now = Date.now()) {
  const valid = item => item.expires > now;
  return { ...state, pending: state.pending.filter(valid), sessions: state.sessions.filter(valid),
    limits: state.limits.filter(valid) };
}

export function findSession(state, digest, now = Date.now()) {
  const session = state.sessions.find(item => item.digest === digest && item.expires > now);
  return state.accounts.find(a => a.email === session?.email && a.sub && a.sub === session.sub)?.email;
}

export function changeAccess(state, actor, intent, address, secret) {
  if (actor !== owner) throw new ContentError("Only the owner can manage access.");
  const email = normalize(address);
  if (!isEmail(email) || email === owner) throw new ContentError("Enter a different, valid Google email address.");
  const exists = state.accounts.some(a => a.email === email);
  if (intent === "add" && secret) {
    if (exists) throw new ContentError("This account is already registered.");
    return { ...state, accounts: [...state.accounts, { email, secret }] };
  }
  if (intent !== "remove" || !exists) throw new ContentError("Account not found.");
  const keep = item => item.email !== email;
  return { ...state, accounts: state.accounts.filter(keep), sessions: state.sessions.filter(keep),
    pending: state.pending.filter(keep) };
}

// Only called after a successful, server-side Turnstile check. The OTP identifies
// a single account. Ambiguous matches must wait for the next time step.
export function openChallenge(raw, { code, ownerSecret, digest, nonce, source, flow }, now = Date.now()) {
  const state = currentAccess(raw, now);
  const limit = state.limits.find(entry => entry.source === source);
  if (limit?.count >= 5) return { state, status: "blocked" };
  const matches = [];
  for (const account of state.accounts) {
    const counter = matchedCounter(account.email === owner ? ownerSecret : account.secret, code, now);
    if (counter !== null) matches.push({ account, counter });
  }
  const [match] = matches;
  const limits = state.limits.filter(entry => entry !== limit);
  if (matches.length !== 1 || match.counter <= (match.account.lastCounter ?? -1)) {
    const count = (limit?.count || 0) + 1;
    limits.push({ source, count, expires: now + cooldown });
    return { state: { ...state, limits }, status: count >= 5 ? "blocked" : "invalid" };
  }
  const accounts = state.accounts.map(a => a === match.account ? { ...a, lastCounter: match.counter } : a);
  const pending = [...state.pending, { email: match.account.email, digest, nonce, flow, expires: now + cooldown }];
  return { state: { ...state, accounts, pending, limits }, status: "ready" };
}

export function completeChallenge(raw, digest, identity, sessionDigest, now = Date.now()) {
  const state = currentAccess(raw, now);
  const challenge = state.pending.find(item => item.digest === digest);
  if (!challenge) return { state, status: "expired" };
  state.pending = state.pending.filter(item => item !== challenge);
  const account = state.accounts.find(a => a.email === challenge.email);
  if (!account || !identity?.sub || identity.email_verified !== true ||
      identity.nonce !== challenge.nonce || normalize(identity.email) !== account.email ||
      (account.sub && account.sub !== identity.sub) ||
      state.accounts.some(a => a !== account && a.sub === identity.sub)) {
    return { state, status: "denied" };
  }
  // Pin the stable Google subject on the account's first successful sign-in.
  state.accounts = state.accounts.map(a => a === account ? { ...a, sub: identity.sub } : a);
  state.sessions.push({ email: account.email, sub: identity.sub, digest: sessionDigest,
    expires: now + sessionSeconds * 1000 });
  return { state, status: "ok" };
}
