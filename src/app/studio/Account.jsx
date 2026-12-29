"use client";

import { useConfirm } from "./Confirm";
import { useState, useTransition } from "react";
import { EnvelopeClosedIcon, TrashIcon, ArrowTopRightIcon, ChevronDownIcon } from "@radix-ui/react-icons";
import { updateAccess, manageMessage } from "./manage";
import admin from "./controls.module.css";
import styles from "./studio.module.css";
import { Search } from "./Records";

export function Security({ user, initial }) {
  const confirm = useConfirm();
  const [accounts, setAccounts] = useState(initial);
  const [enrollment, setEnrollment] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, start] = useTransition();

  async function update(intent, email) {
    if (pending || (intent === "remove" && !await confirm("Cabut akses akun?", `Semua sesi ${email} akan berakhir. Akun ini tidak dapat masuk lagi.`, "Cabut akses", "delete"))) return;
    setError("");
    setNotice("");
    start(async () => {
      try {
        const result = await updateAccess(intent, email);
        if (result.error) return setError(result.error);
        setAccounts(result.accounts);
        setEnrollment(result.enrollment || null);
        if (intent === "remove") setNotice("Akses dan sesi akun telah dicabut.");
      } catch { setError("Gagal mengubah akses. Muat ulang untuk memeriksa daftar akun."); }
    });
  }

  return (
    <div className={styles.security}>
      <h1>Keamanan</h1>
      <p>Anda masuk sebagai <strong>{user.email}</strong>. Sesi berlaku selama delapan jam.</p>
      {!user.isOwner ? <p>Hubungi pemilik Studio jika Anda perlu mengganti perangkat Authenticator.</p> : <>
        <section className={styles.invite}>
          <h2><img src="/studio/google.png" alt="" width="28" height="28" />Akses Google</h2>
          <p>Pengelola dapat menyunting situs, menerbitkan CV, dan membaca pesan. Hanya pemilik yang dapat mengatur akses.</p>
          {enrollment ? <section className={styles.enrollment} aria-live="polite">
            <h3>Pasangkan Google Authenticator</h3>
            <p>Minta pemilik <strong>{enrollment.email}</strong> memindai kode ini secara pribadi. QR hanya tampil sekali.</p>
            <img src={enrollment.qr} alt="Kode pemasangan Google Authenticator untuk akun baru" width="240" height="240" />
            <button type="button" className={admin.secondary} onClick={() => setEnrollment(null)}>Tutup kode QR</button>
          </section> : <form onSubmit={event => {
            event.preventDefault();
            update("add", new FormData(event.currentTarget).get("email"));
          }}>
            <label>Alamat email Google
              <input type="email" name="email" maxLength={254} autoComplete="off" required placeholder="nama@gmail.com" />
            </label>
            <button className={admin.primary} type="submit" disabled={pending}>Tambah akun</button>
          </form>}
          {error && <p role="alert" className={admin.error}>{error}</p>}
          {notice && <p role="status" className={admin.success}>{notice}</p>}
        </section>
        <h2>Akun terdaftar</h2>
        {accounts.map(account => (
          <div className={styles.row} key={account.email}>
            <div><strong>{account.email}</strong>
              <small>{account.email === user.email ? "Pemilik" : account.active ? "Pengelola" : "Menunggu login pertama"}</small>
            </div>
            {account.email !== user.email && <button type="button" disabled={pending}
              onClick={() => update("remove", account.email)}>Cabut akses</button>}
          </div>
        ))}
      </>}
    </div>
  );
}

export function Inbox({ messages }) {
  const confirm = useConfirm();
  const [open, setOpen] = useState(null);
  const [unread, setUnread] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [notice, setNotice] = useState("");
  const visible = messages.filter((row) => (!unread || !row.read || open === row.id) &&
    [row.name, row.email, row.message].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  async function update(id, intent) {
    if (intent === "delete" && !await confirm("Hapus pesan?", "Anda masih bisa memulihkan pesan ini dari Sampah selama 30 hari.", "Hapus", "delete")) return;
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
      {visible.length === 0 && <div className={styles.emptyPanel}><EnvelopeClosedIcon aria-hidden /><strong>{messages.length ? "Tidak ada hasil" : "Belum ada pesan"}</strong>
        <p>{messages.length ? "Coba kata kunci atau filter lain." : "Pesan dari formulir kontak akan muncul di sini."}</p></div>}
      {visible.map((row) => (
        <article className={styles.message} key={row.id}>
          <button aria-expanded={open === row.id} disabled={pending} onClick={() => {
            setOpen(open === row.id ? null : row.id);
            if (!row.read) update(row.id, "read");
          }}>
            <span className={styles.initial} aria-hidden>{row.name[0]?.toUpperCase()}</span>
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
