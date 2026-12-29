"use client";

import { useConfirm } from "./Confirm";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeftIcon, ArrowUpIcon, ArrowDownIcon, PlusIcon, TrashIcon, EyeOpenIcon } from "@radix-ui/react-icons";
import PdfViewer from "@/components/cv/PdfViewer";
import { emptyCv, emptySection, emptyEntry } from "@/lib/cv/model.mjs";
import { processCv } from "./cv-actions";
import admin from "./controls.module.css";
import styles from "./cv.module.css";

function Field({ label, value, onChange, rows, max, required, name }) {
  const Control = rows ? "textarea" : "input";
  return (
    <label>
      {label}{required ? " *" : ""}
      <Control name={name} rows={rows} value={value} maxLength={max} required={required}
        onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function Position({ label, list, index, onChange }) {
  const confirm = useConfirm();
  function move(to) {
    const items = [...list];
    [items[to], items[index]] = [items[index], items[to]];
    onChange(items);
  }
  return (
    <div className={styles.position}>
      <strong>{label} {index + 1}</strong>
      <button type="button" aria-label={`Naikkan ${label} ${index + 1}`} disabled={!index} onClick={() => move(index - 1)}><ArrowUpIcon /></button>
      <button type="button" aria-label={`Turunkan ${label} ${index + 1}`} disabled={index === list.length - 1} onClick={() => move(index + 1)}><ArrowDownIcon /></button>
      <button type="button" aria-label={`Hapus ${label} ${index + 1}`} onClick={async () => {
        if (await confirm(`Hapus ${label.toLowerCase()} ${index + 1}?`, "Perubahan ini akan terlihat di CV publik setelah diterbitkan.", "Hapus", "delete")) onChange(list.filter((_, i) => i !== index));
      }}><TrashIcon /></button>
    </div>
  );
}

function replace(list, index, patch) {
  return list.map((item, i) => i === index ? { ...item, ...patch } : item);
}

export default function CvEditor({ initial, revision, local }) {
  const confirm = useConfirm();
  const [cv, setCv] = useState(initial);
  const [version, setVersion] = useState(revision);
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState(null);
  const [pending, start] = useTransition();
  const heading = useRef(null);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function update(patch) {
    setCv((value) => ({ ...value, ...patch }));
    setDirty(true);
    setMessage(null);
  }

  async function submit(intent) {
    if (intent === "publish" && !await confirm("Terbitkan CV?", "Semua data di dalamnya akan terlihat oleh publik.", "Terbitkan")) return;
    setMessage(null);
    start(async () => {
      try {
        const result = await processCv(cv, intent, version);
        if (result.error) return setMessage({ error: result.error });
        if (result.preview) {
          setPreview(result.preview);
          heading.current?.scrollIntoView();
        } else {
          setVersion(result.revision);
          setDirty(false);
          setMessage({ success: "CV diperbarui. PDF publik sudah menggunakan data terbaru." });
        }
      } catch {
        setMessage({ error: "Koneksi terputus. Periksa koneksi dan coba lagi." });
      }
    });
  }

  return (
    <div className={styles.editor} ref={heading}>
      <div className={admin.heading}>
        <Link href="/studio" onNavigate={async event => {
          if (!dirty) return;
          event.preventDefault();
          if (await confirm("Tinggalkan editor?", "Perubahan yang belum disimpan akan hilang.", "Tinggalkan")) router.push("/studio");
        }}><ArrowLeftIcon aria-hidden /> Kembali ke ringkasan</Link>
        <Link className={admin.secondary} href="/cv" target="_blank" rel="noopener noreferrer">Lihat CV publik</Link>
      </div>
      <h1>Curriculum Vitae</h1>
      <p className={admin.hint}>{local && "Mode lokal. "}Perubahan tampil di PDF publik setelah Anda memilih Terbitkan CV.</p>
      {preview ? (
        <div className={styles.preview}>
          <button type="button" className={admin.secondary} onClick={() => setPreview("")}>Kembali ke editor</button>
          <PdfViewer cv={cv} preview={preview} />
        </div>
      ) : (
        <fieldset disabled={pending} className={styles.form}>
          <section className={styles.identity}>
          <div className={admin.heading}>
            <h2>Identitas</h2>
            <button type="button" className={admin.secondary} onClick={async () => {
              if (await confirm("Kosongkan editor CV?", "Versi publik tetap tersedia hingga Anda menerbitkan perubahan.", "Kosongkan", "delete")) update(emptyCv);
            }}><PlusIcon aria-hidden /> Buat CV baru</button>
          </div>
          <div className={styles.pair}>
            <Field name="name" label="Nama lengkap" required max={100} value={cv.name} onChange={(name) => update({ name })} />
            <Field name="headline" label="Posisi atau profesi" max={200} value={cv.headline} onChange={(headline) => update({ headline })} />
            <Field name="email" label="Email" max={160} value={cv.email} onChange={(email) => update({ email })} />
            <Field name="phone" label="Nomor telepon" max={80} value={cv.phone} onChange={(phone) => update({ phone })} />
          </div>
          <Field label="Alamat" max={400} value={cv.address} onChange={(address) => update({ address })} />
          <Field label="Profil dan tautan" rows={2} max={800} value={cv.links} onChange={(links) => update({ links })} />
          </section>
          <h2>Isi CV</h2>
          {cv.sections.map((section, i) => {
            const entries = section.kind === "list" || section.items.length > 0;
            const changeSection = (patch) => update({ sections: replace(cv.sections, i, patch) });
            return (
              <details key={i} className={styles.section}>
                <summary>{section.title || "Bagian baru"}</summary>
                <div className={styles.content}>
                  <Position label="Bagian" list={cv.sections} index={i} onChange={(sections) => update({ sections })} />
                  <Field label="Judul bagian" max={100} required value={section.title} onChange={(title) => changeSection({ title })} />
                  <label>Jenis isi
                    <select value={entries ? "list" : "text"} disabled={section.items.length > 0}
                      onChange={(event) => changeSection({ kind: event.target.value })}>
                      <option value="text">Teks saja · ringkasan atau keahlian</option>
                      <option value="list">Daftar entri · pengalaman, pendidikan, dan lainnya</option>
                    </select>
                    {section.items.length > 0 && <small>Hapus semua entri untuk beralih ke teks saja.</small>}
                  </label>
                  <Field label={entries ? "Pengantar (opsional)" : "Isi bagian"} max={8000} rows={section.body ? 7 : 2} value={section.body} onChange={(body) => changeSection({ body })} />
                  {section.items.map((item, j) => {
                    const changeItem = (patch) => changeSection({ items: replace(section.items, j, patch) });
                    return (
                      <div className={styles.entry} key={j}>
                        <Position label="Entri" list={section.items} index={j} onChange={(items) => changeSection({ items })} />
                        <div className={styles.pair}>
                          <Field label="Judul atau jabatan" required max={240} value={item.title} onChange={(title) => changeItem({ title })} />
                          <Field label="Periode" max={100} value={item.period} onChange={(period) => changeItem({ period })} />
                        </div>
                        <Field label="Instansi atau keterangan" max={600} value={item.subtitle} onChange={(subtitle) => changeItem({ subtitle })} />
                        <Field label="Deskripsi" max={8000} rows={item.description ? 5 : 2} value={item.description} onChange={(description) => changeItem({ description })} />
                      </div>
                    );
                  })}
                  {entries && <button type="button" className={admin.secondary} disabled={section.items.length >= 30}
                    onClick={() => changeSection({ items: [...section.items, emptyEntry] })}><PlusIcon aria-hidden /> Tambah entri</button>}
                </div>
              </details>
            );
          })}
          <button type="button" className={admin.secondary} disabled={cv.sections.length >= 20}
            onClick={() => {
              update({ sections: [...cv.sections, emptySection] });
              requestAnimationFrame(() => {
                const section = heading.current?.querySelector("details:last-of-type");
                if (section) {
                  section.open = true;
                  section.querySelector("input")?.focus();
                }
              });
            }}><PlusIcon aria-hidden /> Tambah bagian</button>
        </fieldset>
      )}
      <div className={styles.actions}>
        {message && <p role={message.error ? "alert" : "status"} className={message.error ? admin.error : admin.success}>{message.error || message.success}</p>}
        <div>
          {preview ? (
            <button type="button" className={admin.secondary} onClick={() => { setPreview(""); heading.current?.scrollIntoView(); }}>Edit teks</button>
          ) : (
            <button type="button" disabled={pending} className={admin.secondary} onClick={() => submit("preview")}><EyeOpenIcon aria-hidden /> Pratinjau PDF</button>
          )}
          <button type="button" disabled={pending} className={admin.primary} onClick={() => submit("publish")}>
            {pending ? "Memproses…" : "Terbitkan CV"}
          </button>
        </div>
      </div>
    </div>
  );
}
