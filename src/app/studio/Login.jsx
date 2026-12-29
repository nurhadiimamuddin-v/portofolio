"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { EyeOpenIcon, EyeClosedIcon } from "@radix-ui/react-icons";
import { login, logout, verifyOtp } from "./actions";
import StudioArt from "./StudioArt";
import styles from "./login.module.css";

export default function Login({ configured, changed, otp, reason }) {
  const [error, action, pending] = useActionState(otp ? verifyOtp : login, "");
  const [show, setShow] = useState(false);
  const otpInput = useRef(null);
  const [editingCode, setEditingCode] = useState(false);
  const notice = reason === "blocked" ? "Terlalu banyak kode salah. Coba masuk lagi dalam lima menit."
    : reason === "expired" ? "Waktu verifikasi habis. Masukkan kembali kata sandi." : "";
  const alert = !pending && !editingCode && (error || notice);

  useEffect(() => {
    if (!pending && error && otpInput.current) {
      otpInput.current.value = "";
      otpInput.current.focus();
    }
  }, [error, pending]);

  function enterCode(event) {
    const input = event.currentTarget;
    input.value = input.value.replace(/\D/g, "").slice(0, 6);
    setEditingCode(input.value.length < 6);
    if (input.value.length === 6 && !pending) input.form.requestSubmit();
  }

  return (
    <main className={styles.login} lang="id">
      <section className={styles.left}>
        <div className={styles.center}>
          <span className={styles.mark} aria-hidden="true" />
          <h1>{otp ? "Verifikasi Kode OTP" : <>Selamat Datang di Hadi&nbsp;Studio</>}</h1>
          {configured && <p className={styles.intro} id="login-hint">
            {otp ? "Masukkan 6 digit dari Google Authenticator. Kode akan diperiksa otomatis."
              : "Masukkan kata sandi, lalu lanjutkan dengan kode dari Google Authenticator."}
          </p>}
          {changed && <p role="status">Kata sandi baru berhasil disimpan.</p>}
          {configured ? (
            <form action={action} className={styles.form} onSubmit={event => {
              if (pending) event.preventDefault();
            }}>
              {alert && <p id="login-error" role="alert">{alert}</p>}
              {otp ? (
                <input ref={otpInput} className={styles.code} id="otp" name="otp" type="text" inputMode="numeric"
                  aria-label="Kode OTP" aria-invalid={Boolean(alert)} aria-describedby={alert ? "login-hint login-error" : "login-hint"}
                  autoComplete="one-time-code" pattern="[0-9]{6}" placeholder="000000" required autoFocus
                  onChange={enterCode} readOnly={pending} />
              ) : (
                <div className={styles.password}>
                  <input id="password" name="password" aria-label="Kata sandi" aria-describedby="login-hint" placeholder="Kata sandi"
                    type={show ? "text" : "password"} maxLength={256} autoComplete="current-password" required />
                  <button type="button" aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} onClick={() => setShow(!show)}>
                    {show ? <EyeClosedIcon /> : <EyeOpenIcon />}
                  </button>
                </div>
              )}
              {otp ? (
                pending && <span className={styles.checking} role="status">Memeriksa kode…</span>
              ) : (
                <button type="submit" className={styles.submit} disabled={pending}>
                  {pending ? "Memeriksa…" : "Lanjutkan"}
                </button>
              )}
            </form>
          ) : <p role="alert">Login belum tersedia. Periksa konfigurasi CMS, Google Authenticator, dan penyimpanan di README.</p>}
          {otp && <form action={logout}><button className={styles.back} type="submit" disabled={pending}>
            Mulai ulang
          </button></form>}
          {configured && <div className={styles.note}>
            <div>
              <span aria-hidden="true">i</span>
              <div>
                <strong>{otp ? "Kode berubah setiap 30 detik" : "Gunakan perangkat pribadi"}</strong>
                <p>{otp ? "Jika kode sudah kedaluwarsa, tunggu kode berikutnya di aplikasi."
                  : "Jangan bagikan kata sandi atau kode OTP kepada siapa pun."}</p>
              </div>
            </div>
          </div>}
        </div>
      </section>
      <StudioArt />
    </main>
  );
}
