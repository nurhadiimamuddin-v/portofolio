"use client";

import { useState } from "react";
import {
  HeadingIcon, FontBoldIcon, FontItalicIcon, UnderlineIcon, StrikethroughIcon,
  ListBulletIcon, Link2Icon, CodeIcon, ImageIcon, DividerHorizontalIcon,
  TextAlignLeftIcon, TextAlignCenterIcon, TextAlignRightIcon, TextAlignJustifyIcon,
  ColorWheelIcon, LineHeightIcon, DotsHorizontalIcon, QuoteIcon, Cross2Icon, ReaderIcon,
} from "@radix-ui/react-icons";
import MediaField from "./MediaField";
import { validCover } from "@/lib/blog/posts.mjs";
import admin from "./controls.module.css";
import ui from "./formatting.module.css";

const labels = {
  heading: "Subjudul", ink: "Warna teks", align: "Perataan teks", spacing: "Jarak baris dan paragraf",
  link: "Tautan", photo: "Sisipkan atau edit foto", more: "Format lainnya",
};
const alignments = [
  ["left", "Kiri", TextAlignLeftIcon], ["center", "Tengah", TextAlignCenterIcon],
  ["right", "Kanan", TextAlignRightIcon], ["justify", "Kanan kiri", TextAlignJustifyIcon],
];
const initial = { src: "", alt: "", align: "center", width: "75" };
const escapeUrl = value => value.trim().replace(/[()\s"<>\\]/g, c => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"));

function IconButton({ label, icon: Icon, ...props }) {
  return <button type="button" title={label} aria-label={label} {...props}><Icon aria-hidden /></button>;
}

export default function Formatting({ format, fields, currentPhoto, change, onBusy, busy }) {
  const [panel, setPanel] = useState("");
  const [color, setColor] = useState("#354ac9");
  const [link, setLink] = useState("");
  const [photo, setPhoto] = useState(initial);
  const updatePhoto = patch => setPhoto(previous => ({ ...previous, ...patch }));
  const leading = fields.leading || "1.82";
  const gap = fields.gap || "1.25";
  const editing = photo.range && fields.body.slice(...photo.range) === photo.line;

  function menu(name, Icon) {
    return <IconButton label={labels[name]} icon={Icon} aria-expanded={panel === name}
      disabled={busy} onClick={() => {
        if (name === "photo" && panel !== "photo") {
          const selected = currentPhoto();
          setPhoto(selected || (photo.range ? initial : photo));
        }
        setPanel(panel === name ? "" : name);
      }} />;
  }
  function apply(...args) {
    setPanel("");
    format(...args);
  }
  function mark(kind) {
    apply("[", "](#" + kind + ")", "Teks");
  }
  function insertPhoto() {
    const alt = photo.alt.replace(/[\[\]\\]/g, "");
    const markdown = "![" + alt + "](" + escapeUrl(photo.src) + ' "' + photo.align + '-' + photo.width + '")';
    if (editing) apply(markdown, "", "", true, photo.range);
    else apply("\n\n" + markdown + "\n\n", "", "", true);
    setPhoto(initial);
  }

  return (
    <div className={ui.tools} onKeyDown={e => {
      if (e.key === "Escape" && !busy && !e.target.closest("dialog")) setPanel("");
    }}>
      <input type="hidden" name="leading" value={leading} />
      <input type="hidden" name="gap" value={gap} />
      <fieldset className={ui.bar} disabled={busy} aria-label="Format artikel">
        {menu("heading", HeadingIcon)}
        <IconButton icon={FontBoldIcon} label="Tebal" onClick={() => apply("**", "**", "teks")} />
        <IconButton icon={FontItalicIcon} label="Miring" onClick={() => apply("*", "*", "teks")} />
        <IconButton icon={UnderlineIcon} label="Garis bawah" onClick={() => mark("underline")} />
        {menu("ink", ColorWheelIcon)}
        <IconButton icon={ListBulletIcon} label="Daftar" onClick={() => apply("- ", "", "poin")} />
        {menu("align", TextAlignLeftIcon)}
        {menu("spacing", LineHeightIcon)}
        {menu("link", Link2Icon)}
        {menu("photo", ImageIcon)}
        {menu("more", DotsHorizontalIcon)}
      </fieldset>
      {panel && <div className={ui.panel}>
        <div className={ui.title}>
          <strong>{labels[panel]}</strong>
          <IconButton icon={Cross2Icon} label="Tutup pengaturan" disabled={busy} onClick={() => setPanel("")} />
        </div>
        {panel === "heading" && <div className={ui.options}>
          <button type="button" onClick={() => apply("## ", "", "Subjudul")}>H2</button>
          <button type="button" onClick={() => apply("### ", "", "Subjudul")}>H3</button>
        </div>}
        {panel === "ink" && <div className={ui.options}>
          <input type="color" aria-label="Pilih warna" value={color} onChange={e => setColor(e.target.value)} />
          <button type="button" className={admin.primary} onClick={() => mark("ink-" + color.slice(1))}>Warnai pilihan</button>
        </div>}
        {panel === "align" && <div className={ui.options}>
          {alignments.map(([key, label, Icon]) => <IconButton key={key} label={label} icon={Icon} onClick={() => mark("align-" + key)} />)}
        </div>}
        {panel === "spacing" && <div className={ui.options}>
          <label>Jarak baris<select value={leading} onChange={e => change("leading", e.target.value)}>
            {["1.25","1.5","1.75","1.82","2","2.5"].map(n => <option key={n} value={n}>{n}×</option>)}
          </select></label>
          <label>Jarak paragraf<select value={gap} onChange={e => change("gap", e.target.value)}>
            {["0","0.5","1","1.25","1.5","2","3"].map(n => <option key={n} value={n}>{n} em</option>)}
          </select></label>
        </div>}
        {panel === "link" && <div className={ui.options}>
          <label>Alamat tautan<input placeholder="https://" value={link} onChange={e => setLink(e.target.value)} /></label>
          <button type="button" disabled={!/^https?:\/\/[^\s]+$/i.test(link.trim())}
            onClick={() => { apply("[", "](" + escapeUrl(link) + ")", "teks tautan"); setLink(""); }}>Sisipkan</button>
        </div>}
        {panel === "more" && <div className={ui.options}>
          <IconButton icon={StrikethroughIcon} label="Coret" onClick={() => mark("strike")} />
          <button type="button" title="Daftar bernomor" aria-label="Daftar bernomor" onClick={() => apply("1. ", "\n\n", "Langkah")}>1.</button>
          <IconButton icon={QuoteIcon} label="Kutipan" onClick={() => apply("> ", "\n\n", "Kutipan")} />
          <IconButton icon={CodeIcon} label="Kode" onClick={() => apply("`", "`", "kode")} />
          <IconButton icon={ReaderIcon} label="Blok kode" onClick={() => apply("\n\n```\n", "\n```\n\n", "kode")} />
          <IconButton icon={DividerHorizontalIcon} label="Pemisah" onClick={() => apply("\n\n---\n\n", "", "", true)} />
        </div>}
        {panel === "photo" && <div className={ui.photo}>
          <MediaField crop="inline" label="Foto dalam artikel" value={photo.src} onChange={src => updatePhoto({ src })} onBusy={onBusy} />
          <label>Teks alternatif foto<input value={photo.alt} onChange={e => updatePhoto({ alt: e.target.value })} maxLength={180} /></label>
          <div className={ui.options}>
            <label>Posisi<select value={photo.align} onChange={e => updatePhoto({ align: e.target.value })}>
              {alignments.slice(0, 3).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select></label>
            <label>Lebar<select value={photo.width} onChange={e => updatePhoto({ width: e.target.value })}>
              {[25,50,75,100].map(n => <option value={n} key={n}>{n}%</option>)}
            </select></label>
            <button type="button" className={admin.primary} disabled={busy || !validCover(photo.src)} onClick={insertPhoto}>
              {editing ? "Perbarui foto" : "Sisipkan foto"}
            </button>
          </div>
        </div>}
      </div>}
    </div>
  );
}
