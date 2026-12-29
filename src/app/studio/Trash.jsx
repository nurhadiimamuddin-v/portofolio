"use client";

import { useConfirm } from "./Confirm";
import { useState, useTransition } from "react";
import { ResetIcon, TrashIcon, ClockIcon } from "@radix-ui/react-icons";
import { groups } from "@/lib/cms/model.mjs";
import { restore } from "./manage";
import styles from "./controls.module.css";
import ui from "./studio.module.css";

export default function Trash({ items }) {
  const confirm = useConfirm();
  const [pending, start] = useTransition();
  const [status, setStatus] = useState(null);
  async function recover(item) {
    const prompt = item.group === "cv"
      ? "Ganti seluruh CV publik dengan versi ini? Versi sekarang akan disimpan di Sampah."
      : "Pulihkan data ini? Konten yang sebelumnya terbit akan kembali terlihat oleh publik.";
    if (!await confirm("Pulihkan konten?", prompt, "Pulihkan")) return;
    setStatus(null);
    start(async () => {
      try { setStatus(await restore(item.group, item.key)); }
      catch { setStatus({ error: "Gagal memulihkan data. Coba lagi." }); }
    });
  }
  return <>
    <h1>Sampah</h1>
    <div className={ui.restore}>
      <ClockIcon aria-hidden />
      <p><strong>Waktu pemulihan 30 hari</strong>Setelah batas waktu, data dihapus permanen pada pembersihan berikutnya. Memulihkan CV mengganti seluruh CV publik dan menyimpan versi sekarang di sini.</p>
    </div>
    {status && <p role={status.error ? "alert" : "status"} className={status.error ? styles.error : styles.success}>{status.error || "Data dipulihkan."}</p>}
    {!items.length && <div className={ui.emptyPanel}><TrashIcon aria-hidden /><strong>Sampah kosong</strong><p>Entri yang dihapus dan versi CV sebelumnya akan muncul di sini.</p></div>}
    {items.map(item => <div key={item.key} className={ui.row}>
      <div>
        <div><span className={ui.sectionTag}>{groups[item.group]?.label || ({ messages: "Pesan", blog: "Artikel", cv: "Versi CV" })[item.group]}</span></div>
        <strong>{item.title}</strong>
        <small>Pulihkan sebelum {new Date(item.expires).toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" })} WIB</small>
      </div>
      <button disabled={pending} className={`${styles.secondary} ${ui.restoreButton}`} onClick={() => recover(item)}><ResetIcon />Pulihkan</button>
    </div>)}
  </>;
}
