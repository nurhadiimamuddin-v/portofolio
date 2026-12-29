"use client";

import { useConfirm } from "./Confirm";
import { useEffect, useState, useTransition } from "react";
import { ArrowLeftIcon, ArrowUpIcon, ArrowDownIcon, Pencil1Icon, PlusIcon, TrashIcon } from "@radix-ui/react-icons";
import { groups, profileGroups, blogGroups } from "@/lib/cms/model.mjs";
import BlogIntro from "@/components/blog/BlogIntro";
import Link from "next/link";
import { manageContent } from "./manage";
import MediaField from "./MediaField";
import Thumbnail from "./Thumbnail";
import { Records } from "./Records";
import table from "./records.module.css";
import admin from "./controls.module.css";
import ui from "./studio.module.css";

function Input({ field, value = "", onChange, onBusy }) {
  const { key, type, label, optional } = field;
  const props = { name: key, value, onChange: (event) => onChange(event.target.value), required: !optional };
  if (["image", "document"].includes(type)) {
    return <MediaField label={label} value={value} onChange={onChange} onBusy={onBusy} document={type === "document"} required={!optional} />;
  }
  return (
    <label className={type === "textarea" || type === "color" ? ui.full : undefined}>{label}{!optional && <span className={ui.required}> *</span>}
      {type === "textarea" ? <textarea {...props} rows={3} maxLength={1500} /> :
        type === "row" ? <select {...props}><option value="1">Pertama</option><option value="2">Kedua</option></select> :
        type === "number" ? <input {...props} type="number" min="0" max={key === "latestCount" ? 12 : 6} /> :
        <input {...props} type={type} maxLength={type === "url" ? 2048 : 254} placeholder={type === "url" ? "https://" : undefined} />}
    </label>
  );
}

export default function ContentManager({ group, initial, version }) {
  const confirm = useConfirm();
  const blog = group === "blogSettings";
  const profile = group === "profile" || blog;
  const sections = blog ? blogGroups : profileGroups;
  const config = groups[group];
  const [items, setItems] = useState(initial);
  const [revision, setRevision] = useState(version);
  const [draft, setDraft] = useState(profile ? initial : null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, start] = useTransition();
  const [uploads, setUploads] = useState(0);
  const busy = pending || uploads > 0;
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function edit(value) {
    if (dirty && !await confirm("Batalkan perubahan?", "Isian yang belum disimpan akan hilang.", "Buang perubahan", "delete")) return;
    setDraft(value);
    setDirty(false);
    setNotice("");
    setError("");
    window.scrollTo(0, 0);
  }

  async function save(intent, id, name) {
    if (busy || (intent === "delete" && !await confirm("Hapus entri?", `“${name}” akan dipindahkan ke Sampah. Anda bisa memulihkannya selama 30 hari.`, "Hapus", "delete"))) return;
    setError("");
    setNotice("");
    start(async () => {
      try {
        const result = await manageContent({ group, revision, id, intent, values: draft });
        if (result.error) return setError(result.error);
        setItems(result.data);
        setRevision(result.revision);
        setDirty(false);
        setDraft(profile ? result.data : null);
        setNotice(intent === "delete" ? "Entri dipindahkan ke Sampah selama 30 hari." : "Perubahan sudah tersimpan.");
        if (intent === "save") {
          setQuery("");
          window.scrollTo(0, 0);
        }
      } catch { setError("Perubahan belum tersimpan. Periksa koneksi Anda."); }
    });
  }

  function input(field) {
    return <Input key={field.key} field={field} value={draft[field.key]}
      onBusy={(active) => setUploads((n) => n + (active ? 1 : -1))}
      onChange={(value) => {
        setDirty(true);
        setNotice("");
        setDraft((row) => ({ ...row, [field.key]: value }));
      }} />;
  }

  const message = notice && <p role="status" className={admin.success}>{notice}</p>;
  const failure = error && <p role="alert" className={admin.error}>{error}</p>;
  if (draft) {
    const title = blog ? "Tampilan blog" : profile ? "Profil & tampilan" : (draft.id ? "Edit " : "Tambah ") + config.label.toLowerCase();
    return (
      <div className={ui.edit} data-group={group}>
        {!profile && <button disabled={busy} onClick={() => edit(null)}><ArrowLeftIcon /> Kembali</button>}
        <h1>{title}</h1>
        <p className={admin.hint}>Kolom bertanda * wajib diisi. Perubahan akan tampil setelah disimpan.</p>
        {message}
        {blog && <div className={ui.sample}>
          <small>Pratinjau halaman blog</small>
          <BlogIntro profile={draft} preview />
          <Link href="/blog" target="_blank" rel="noopener noreferrer">Buka blog publik ↗</Link>
        </div>}
        {group === "profile" && <div className={ui.shortcuts}>
          {profileGroups.map(([label], i) => <a key={label} href={"#group-" + i}>{label}</a>)}
          <Link href="/studio?tab=blogSettings">Tampilan blog</Link>
        </div>}
        <form onSubmit={(event) => { event.preventDefault(); save("save", draft.id); }}>
          <fieldset disabled={pending}>
            {(profile ? sections : [[null, config.fields]]).map(([heading, fields], i) => (
              <section id={"group-" + i} className={ui.block} key={heading || "entry"}>
                {heading && <h2>{heading}</h2>}
                {blog && <p className={admin.hint}>{i === 0
                  ? "Isi satu atau beberapa bagian judul. Kosongkan kata yang disorot untuk judul polos. Warna huruf di atas sorotan menyesuaikan kontras."
                  : "Halaman blog memuat semua artikel terbit. Read next menawarkan artikel lain sesuai urutan terbit, lalu kembali ke yang terbaru. Isi 0 untuk menyembunyikan bagian tersebut."}</p>}
                {!profile && <h2>Detail {config.label.toLowerCase()}</h2>}
                {group === "projects" && <p className={admin.hint}>Gambar tampil utuh di bingkai 4:3. Kartu menampilkan dua baris deskripsi.</p>}
                {group === "certifications" && <p className={admin.hint}>Pengunjung dapat membuka sertifikat dalam ukuran penuh.</p>}
                {profile ? <div className={ui.inputs}>{fields.map(input)}</div> : (
                  <div className={ui.entryGrid}>
                    <div className={ui.inputs}>{fields.filter(field => !["image", "document"].includes(field.type)).map(input)}</div>
                    <div className={ui.attachments}>{fields.filter(field => ["image", "document"].includes(field.type)).map(input)}</div>
                  </div>
                )}
              </section>
            ))}
          </fieldset>
          <div className={ui.save}>
            {failure}
            <div>
              <button type="button" className={admin.secondary} disabled={busy} onClick={() => edit(profile ? items : null)}>Batal</button>
              <button className={admin.primary} type="submit" disabled={busy}>{busy ? "Memproses…" : "Simpan perubahan"}</button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  const filtered = items.filter((item) => config.fields.some(({ key }) =>
    item[key]?.toLowerCase().includes(query.trim().toLowerCase())));
  return (
    <>
      <div className={admin.heading}>
        <div>
          <h1>{config.label}<sup className={table.count}>{items.length}</sup></h1>
        </div>
        <button className={admin.primary} disabled={busy} onClick={() => edit(group === "technologies" ? { row: "1" } : {})}>
          <PlusIcon />Tambah {config.label.toLowerCase()}
        </button>
      </div>
      {message}{failure}
      <Records title={config.label} detail={group === "technologies" ? "Baris" : "Periode"}
        empty={!filtered.length && "Belum ada entri yang sesuai."}
        query={query} onSearch={setQuery} searchLabel={`Cari ${config.label.toLowerCase()}`}
        toolbar={<span>Gunakan panah untuk mengatur urutan di portofolio.</span>}>
      {filtered.map((item) => {
        const index = items.indexOf(item);
        const name = item.name || item.title;
        return (
          <tr key={item.id}>
            <td>{String(index + 1).padStart(2, "0")}</td>
            <td><div className={table.identity}>
              {item.image && <Thumbnail src={item.image}
                className={["technologies", "education", "careers"].includes(group) ? table.logo : undefined} />}
              <div><strong>{name}</strong><small>{item.org || item.role || item.description}</small></div>
            </div></td>
            <td><span className={table.badge}>{item.year || (item.row === "1" ? "Pertama" : "Kedua")}</span></td>
            <td><div className={table.actions}>
              <button disabled={busy || index === 0} aria-label={`Naikkan ${name}`} title="Naikkan" onClick={() => save("up", item.id)}><ArrowUpIcon /></button>
              <button disabled={busy || index === items.length - 1} aria-label={`Turunkan ${name}`} title="Turunkan" onClick={() => save("down", item.id)}><ArrowDownIcon /></button>
              <button className={table.edit} disabled={busy} aria-label={`Edit ${name}`} title="Edit" onClick={() => edit(item)}><Pencil1Icon />Edit</button>
              <button className={table.remove} disabled={busy} aria-label={`Hapus ${name}`} title="Hapus" onClick={() => save("delete", item.id, name)}><TrashIcon /></button>
            </div></td>
          </tr>
        );
      })}
      </Records>
    </>
  );
}
