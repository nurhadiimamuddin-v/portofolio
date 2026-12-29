"use client";

import { useActionState, useState, useTransition } from "react";
import { EnvelopeClosedIcon, TrashIcon, ArrowTopRightIcon, EyeOpenIcon, EyeClosedIcon, LockClosedIcon, ChevronDownIcon } from "@radix-ui/react-icons";
import { resetPassword, manageMessage } from "./manage";
import admin from "./controls.module.css";
import styles from "./studio.module.css";
import { Search } from "./Records";

export function Security() {
  const [error, action, pending] = useActionState(resetPassword, "");
  const [shown, setShown] = useState({});
  return (
    <div className={styles.security}>
      <h1>Keamanan</h1>
      <div className={styles.factor}>
        <LockClosedIcon aria-hidden />
        <div><strong>Google Authenticator</strong><p>Verifikasi dua langkah aktif. Setiap login memerlukan kata sandi dan kode enam digit.</p></div>
      </div>
      <form className={styles.block} action={action}>
        <h2>Ganti kata sandi</h2>
        <p>Gunakan minimal 10 karakter. Perubahan akan mengakhiri semua sesi.</p>
        {[["current", "Kata sandi saat ini"], ["next", "Kata sandi baru"], ["confirm", "Konfirmasi kata sandi baru"]].map(([key, label]) => (
          <div key={key}>
            <label htmlFor={key}>{label}</label>
            <div className={styles.secret}>
              <input type={shown[key] ? "text" : "password"} id={key} name={key} required maxLength={256} minLength={key === "current" ? 1 : 10}
                autoComplete={key === "current" ? "current-password" : "new-password"} />
              <button type="button" aria-label={(shown[key] ? "Sembunyikan " : "Tampilkan ") + label.toLowerCase()}
                onClick={() => setShown(prev => ({ ...prev, [key]: !prev[key] }))}>
                {shown[key] ? <EyeClosedIcon /> : <EyeOpenIcon />}
              </button>
            </div>
          </div>
        ))}
        {error && <p className={admin.error} role="alert">{error}</p>}
        <button className={admin.primary} type="submit" disabled={pending}>{pending ? "Menyimpan…" : "Simpan kata sandi"}</button>
      </form>
    </div>
  );
}

export function Inbox({ messages }) {
  const [open, setOpen] = useState(null);
  const [unread, setUnread] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [notice, setNotice] = useState("");
  const visible = messages.filter((row) => (!unread || !row.read || open === row.id) &&
    [row.name, row.email, row.message].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  function update(id, intent) {
    if (intent === "delete" && !window.confirm("Hapus pesan ini ke Sampah selama 30 hari?")) return;
    setError("");
    setNotice("");
    start(async () => {
      try {
        const result = await manageMessage(id, intent);
        if (result.error) setError(result.error);
        else if (intent !== "read") {
          setOpen(null);
          setNotice(intent === "delete" ? "Pesan dipindahkan ke Sampah selama 30 hari." : "Pesan ditandai belum dibaca.");
        }
      } catch { setError("Gagal memperbarui pesan. Coba lagi."); }
    });
  }
  return (
    <>
      <h1>Kotak masuk</h1>
      <div className={admin.filters}>
        <div>
          <button aria-pressed={!unread} onClick={() => setUnread(false)}>Semua ({messages.length})</button>
          <button aria-pressed={unread} onClick={() => { setOpen(null); setUnread(true); }}>Belum dibaca ({messages.filter((m) => !m.read).length})</button>
        </div>
        <Search label="Cari pesan" query={query} onChange={setQuery} />
      </div>
      {error && <p role="alert" className={admin.error}>{error}</p>}
      {notice && <p role="status" className={admin.success}>{notice}</p>}
      {visible.length === 0 && <div className={styles.emptyPanel}><EnvelopeClosedIcon /><strong>{messages.length ? "Tidak ada hasil" : "Belum ada pesan"}</strong>
        <p>{messages.length ? "Coba kata kunci atau filter lain." : "Pesan dari formulir kontak akan muncul di sini."}</p></div>}
      {visible.map((row) => (
        <article className={styles.message} key={row.id}>
          <button aria-expanded={open === row.id} disabled={pending} onClick={() => {
            setOpen(open === row.id ? null : row.id);
            if (!row.read) update(row.id, "read");
          }}>
            <div className={styles.avatar} aria-hidden>{Array.from(row.name)[0]?.toUpperCase()}</div>
            <div className={styles.sender}><strong>{row.name}</strong> {!row.read && <span>Baru</span>}<small>{row.email}</small></div>
            <time dateTime={row.createdAt}>{new Date(row.createdAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" })} WIB</time>
            <ChevronDownIcon aria-hidden />
          </button>
          {open === row.id && (
            <div className={styles.messageBody}>
              <p>{row.message}</p>
              <div>
                <a href={`mailto:${row.email}`}>Balas via email <ArrowTopRightIcon /></a>
                <button disabled={pending} onClick={() => update(row.id, row.read ? "unread" : "read")}>{row.read ? "Tandai belum dibaca" : "Tandai dibaca"}</button>
                <button className={admin.danger} disabled={pending} onClick={() => update(row.id, "delete")}><TrashIcon /> Hapus</button>
              </div>
            </div>
          )}
        </article>
      ))}
    </>
  );
}
