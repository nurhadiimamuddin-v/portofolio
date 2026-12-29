import { TOTP } from "otpauth";

export function authenticator(secret, label = "Admin") {
  const key = secret?.trim().toUpperCase();
  if (!key || !/^[A-Z2-7]{32}$/.test(key)) return null;
  return new TOTP({
    issuer: "Hadi Studio", label, secret: key,
    algorithm: "SHA1", digits: 6, period: 30,
  });
}

export function matchedCounter(secret, code, now) {
  if (typeof code !== "string" || !/^\d{6}$/.test(code)) return null;
  const otp = authenticator(secret);
  if (!otp) return null;
  const delta = otp.validate({ token: code, timestamp: now, window: 1 });
  return delta === null ? null : otp.counter({ timestamp: now }) + delta;
}
