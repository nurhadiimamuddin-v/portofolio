"use client";

import Script from "next/script";
import StudioGlobe from "./StudioGlobe";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { googleLogin, verifyOtp } from "./actions";
import styles from "./login.module.css";

const emptyDigits = Array(6).fill("");

function OtpStep({ siteKey, notice }) {
  const [error, action, pending] = useActionState(verifyOtp, "");
  const [digits, setDigits] = useState(emptyDigits);
  const code = digits.join("");
  const [token, setToken] = useState("");
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState("");
  const container = useRef(null);
  const widget = useRef(null);
  const form = useRef(null);
  const inputs = useRef([]);
  const submitting = useRef(false);

  function focusDigit(index) {
    const input = inputs.current[index];
    input?.focus();
    input?.select();
  }

  function write(index, value) {
    const numbers = value.replace(/\D/g, "").slice(0, 6);
    if (pending || (value && !numbers)) return;
    const next = [...digits];
    // A whole code from paste or mobile autofill replaces all six digits.
    const start = numbers.length === 6 ? 0 : index;
    if (!numbers) next[index] = "";
    else [...numbers].forEach((digit, offset) => {
      if (start + offset < 6) next[start + offset] = digit;
    });
    setDigits(next);
    focusDigit(Math.min(start + numbers.length, 5));
  }

  function navigate(event, index) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      event.preventDefault();
      write(index - 1, "");
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      focusDigit(index + (event.key === "ArrowRight" ? 1 : -1));
    }
  }

  useEffect(() => {
    if (!siteKey || !ready) return;
    const turnstile = window.turnstile;
    const node = container.current;
    const clear = () => setToken("");
    const failed = errorCode => {
      clear();
      setProblem(String(errorCode) === "110200"
        ? "Domain ini belum terdaftar di Cloudflare Turnstile."
        : "Cloudflare belum dapat memverifikasi perangkat ini.");
      return true;
    };
    // Flexible Turnstile widgets need 300px. Only remount when crossing that limit.
    let size;
    function render() {
      const nextSize = node.clientWidth < 300 ? "compact" : "flexible";
      if (size === nextSize) return;
      if (widget.current != null) {
        turnstile.remove(widget.current);
        widget.current = null;
        clear();
      }
      size = nextSize;
      try {
        widget.current = turnstile.render(node, {
          sitekey: siteKey, action: "studio_otp", theme: "light", language: "id",
          appearance: "always", size, "response-field": false,
          callback(value) { setToken(value); setProblem(""); },
          "expired-callback": clear, "error-callback": failed, "timeout-callback": failed,
        });
      } catch { failed(); }
    }
    render();
    const observer = new ResizeObserver(render);
    observer.observe(node);
    return () => {
      observer.disconnect();
      if (widget.current != null) turnstile.remove(widget.current);
      widget.current = null;
    };
  }, [ready, siteKey]);

  // The widget can finish before or after the sixth digit. Submit exactly once per attempt.
  const complete = Boolean(siteKey && token && code.length === 6);
  useEffect(() => {
    if (complete && !pending && !submitting.current) form.current.requestSubmit();
  }, [complete, pending]);

  useEffect(() => {
    if (pending || !error || !submitting.current) return;
    setDigits(emptyDigits);
    setToken("");
    submitting.current = false;
    if (widget.current != null) window.turnstile.reset(widget.current);
    inputs.current[0]?.focus();
  }, [error, pending]);

  const message = !pending && (problem || (!code && (error || notice)));
  return (
    <form ref={form} action={action} className={styles.form} aria-busy={pending}
      onSubmit={event => {
        if (!complete || pending || submitting.current) event.preventDefault();
        else submitting.current = true;
      }}>
      <div className={styles.digits} role="group" aria-label="Kode verifikasi enam digit" aria-describedby="login-intro">
        {digits.map((digit, index) => (
          <input key={index} ref={node => { inputs.current[index] = node; }}
            id={index === 0 ? "otp" : `otp-${index + 1}`} type="text" inputMode="numeric"
            aria-label={`Digit ${index + 1} dari 6`} autoComplete={index === 0 ? "one-time-code" : "off"}
            required pattern="[0-9]" value={digit} readOnly={pending} disabled={!siteKey}
            onFocus={event => event.target.select()} onClick={event => event.target.select()}
            onKeyDown={event => navigate(event, index)}
            onChange={event => write(index, event.target.value)}
            onPaste={event => {
              event.preventDefault();
              write(index, event.clipboardData.getData("text"));
            }} />
        ))}
      </div>
      <input type="hidden" name="otp" value={code} />
      {siteKey && <>
        <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          onReady={() => setReady(true)} onError={() => setProblem("Cloudflare tidak dapat dimuat. Periksa koneksi Anda.")} />
        <div className={styles.challenge} role="group" aria-label="Verifikasi Cloudflare Turnstile" ref={container} />
        <input type="hidden" name="turnstile" value={token} />
      </>}
      {message && <p className={styles.error} role="alert">{message} {problem && <a href="/studio">Muat ulang</a>}</p>}
      {!message && (pending || code.length === 6) && (
        <p role="status">{pending ? "Memeriksa kode…" : "Menunggu verifikasi Cloudflare…"}</p>
      )}
    </form>
  );
}

function GoogleStep({ googleId, nonce, expires }) {
  const slot = useRef(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setExpired(true), Math.max(0, expires - Date.now()));
    return () => clearTimeout(timer);
  }, [expires]);

  useEffect(() => {
    if (!ready || expired) return;
    const node = slot.current;
    let active = true;
    let observer;
    try {
      const google = window.google.accounts.id;
      google.initialize({
        client_id: googleId, nonce, auto_select: false, ux_mode: "popup",
        callback: ({ credential }) => {
          if (active && credential) start(async () => {
            try { setError(await googleLogin(credential)); }
            catch { setError("Google belum dapat dihubungi. Coba lagi."); }
          });
        },
      });
      // Scale the entire official button uniformly within the responsive form.
      const frame = node.parentElement;
      let lastWidth;
      const render = () => {
        const available = frame.clientWidth;
        if (!active || !available || available === lastWidth) return;
        lastWidth = available;
        const width = Math.min(320, available);
        node.style.zoom = String(available / width);
        node.replaceChildren();
        google.renderButton(node, { type: "standard", theme: "outline", size: "large", shape: "pill",
          text: "signin_with", logo_alignment: "center", locale: "id", width });
      };
      render();
      observer = new ResizeObserver(render);
      observer.observe(frame);
    } catch { setError("Tombol Google tidak dapat dimuat. Coba muat ulang."); }
    return () => { active = false; observer?.disconnect(); node.replaceChildren(); };
  }, [googleId, nonce, ready, expired]);

  return (
    <div className={styles.google}>
      <Script src="https://accounts.google.com/gsi/client" onReady={() => setReady(true)}
        onError={() => setError("Google tidak dapat dimuat. Periksa koneksi Anda.")} />
      <div ref={slot} hidden={expired || pending} />
      {(!ready || pending) && !error && <p role="status">{pending ? "Memeriksa akun…" : "Memuat Google…"}</p>}
      {(expired || error) && <p role="alert" className={styles.error}>
        {expired ? "Waktu verifikasi habis." : error} <a href="/studio">Muat ulang</a>
      </p>}
    </div>
  );
}

export default function Login({ step, reason }) {
  const google = Boolean(step.nonce);
  const notice = reason === "denied" ? "Akun belum diizinkan atau tidak sesuai dengan kode OTP. Coba lagi."
    : reason === "expired" ? "Waktu masuk habis. Masukkan kode baru." : "";
  return (
    <main className={styles.login} lang="id">
      <section aria-labelledby="login-title">
        <img className={styles.logo} alt={google ? "Google" : "Google Authenticator"}
          src={google ? "/studio/google.svg" : "/studio/authenticator.png"} width={google ? 105 : 144}
          height={google ? 105 : 144} />
        <h1 id="login-title">{google ? "Masuk ke Hadi Studio" : "Verifikasi akun Anda"}</h1>
        <p className={styles.intro} id="login-intro">
          {google ? "Masuk dengan akun Google yang terdaftar untuk mengelola portofolio Anda."
            : "Masukkan enam digit dari Google Authenticator untuk masuk ke Hadi Studio."}
        </p>
        {google ? <GoogleStep {...step} /> : <OtpStep siteKey={step.siteKey} notice={notice} />}
        <div className={styles.note}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none">
            <circle cx="12" cy="12" r="12" fill="currentColor" />
            <path d="M12 11v6" stroke="white" strokeWidth="2.25" strokeLinecap="round" />
            <circle cx="12" cy="7" r="1.35" fill="white" />
          </svg>
          {step.unavailable ? <div role="alert">
            <strong>Login belum tersedia</strong>
            <p>Periksa pengaturan Google dan Cloudflare untuk alamat situs ini.</p>
          </div> : google ? <div>
            <strong>Gunakan akun Google yang sesuai dengan kode Anda</strong>
            <p>Masuk dari perangkat pribadi. Anda punya waktu lima menit setelah kode diterima.</p>
          </div> : <div>
            <strong>Kode berubah setiap 30 detik</strong>
            <p>Setelah verifikasi Cloudflare selesai, kode akan diperiksa secara otomatis.</p>
          </div>}
        </div>
      </section>
      <StudioGlobe />
    </main>
  );
}
