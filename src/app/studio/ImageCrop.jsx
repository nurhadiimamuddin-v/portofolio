"use client";

import { useEffect, useRef, useState } from "react";
import { Cross2Icon, ResetIcon, CropIcon } from "@radix-ui/react-icons";
import styles from "./crop.module.css";
import admin from "./controls.module.css";

const center = { x: .5, y: .5, zoom: 1 };
const clamp = n => Math.max(0, Math.min(1, n));
const ratios = { "16:9": 16 / 9, "4:3": 4 / 3, "1:1": 1, "3:4": .75, "9:16": 9 / 16 };

// Coordinates are in source pixels. Both the preview and the export use this rectangle.
function rectangle(image, ratio, { x, y, zoom }) {
  const { naturalWidth: w, naturalHeight: h } = image;
  const width = Math.min(w, h * ratio) / zoom;
  const height = width / ratio;
  return { x: (w - width) * x, y: (h - height) * y, width, height };
}

export default function ImageCrop({ source, mode, onCancel, onApply }) {
  const dialog = useRef(null);
  const drag = useRef(null);
  const [image, setImage] = useState(null);
  const [position, setPosition] = useState(center);
  const [shape, setShape] = useState(mode === "cover" ? "16:9" : "Asli");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const local = typeof source !== "string";

  useEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    const original = new Image();
    original.crossOrigin = "anonymous";
    original.referrerPolicy = "no-referrer";
    original.onload = () => setImage(original);
    original.onerror = () => setError(local ? "Gambar tidak bisa dibaca." :
      "Gambar tidak tersedia atau situs sumber membatasi pemotongan. Unggah berkas dari perangkat Anda.");
    original.src = local ? URL.createObjectURL(source) : source;
    return () => {
      original.onload = original.onerror = null;
      if (local) URL.revokeObjectURL(original.src);
      modal.close();
    };
  }, [source, local]);

  const ratio = ratios[shape] || (image && image.naturalWidth / image.naturalHeight);
  const box = image && rectangle(image, ratio, position);

  function move(event) {
    const start = drag.current;
    if (!start || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const dx = (start.x - event.clientX) * box.width / event.currentTarget.clientWidth;
    const dy = (start.y - event.clientY) * box.height / event.currentTarget.clientHeight;
    setPosition({
      zoom: position.zoom,
      x: clamp(start.position.x + dx / Math.max(1, image.naturalWidth - box.width)),
      y: clamp(start.position.y + dy / Math.max(1, image.naturalHeight - box.height)),
    });
  }

  async function apply() {
    setSaving(true);
    try {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 1920 / Math.max(box.width, box.height));
      canvas.width = Math.max(1, Math.round(box.width * scale));
      canvas.height = Math.max(1, Math.round(box.height * scale));
      const context = canvas.getContext("2d");
      context.imageSmoothingQuality = "high";
      context.drawImage(image, box.x, box.y, box.width, box.height, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", .92));
      if (!blob || blob.size > 4 * 1024 * 1024) throw new Error();
      onApply(blob);
    } catch {
      setSaving(false);
      setError("Potongan tidak dapat disimpan. Pilih area lebih kecil atau unggah gambar lain.");
    }
  }

  return (
    <dialog className={styles.dialog} ref={dialog} aria-label="Potong gambar"
      onCancel={e => { e.preventDefault(); if (!saving) onCancel(); }}>
      <div className={styles.row}>
        <h2>{mode === "cover" ? "Potong sampul" : "Potong foto"}</h2>
        <button type="button" disabled={saving} onClick={onCancel} aria-label="Tutup pemotong"><Cross2Icon /></button>
      </div>
      {error && <p className={admin.error} role="alert">{error}</p>}
      {!image && !error && <p role="status">Memuat gambar…</p>}
      {image && <>
        <p>Geser foto atau gunakan tombol panah saat bingkai dipilih.</p>
        <div className={styles.stage}>
          <div className={styles.frame} tabIndex={0} role="group" aria-label="Posisi foto"
            style={{ aspectRatio: ratio, width: `min(100%, ${44 * ratio}svh)` }}
            onPointerDown={e => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX, y: e.clientY, position };
            }}
            onPointerMove={move} onLostPointerCapture={() => { drag.current = null; }}
            onKeyDown={e => {
              const step = { ArrowLeft: ["x", -.04], ArrowRight: ["x", .04], ArrowUp: ["y", -.04], ArrowDown: ["y", .04] }[e.key];
              if (!step) return;
              e.preventDefault();
              setPosition({ ...position, [step[0]]: clamp(position[step[0]] + step[1]) });
            }}>
            <img alt="" draggable={false} crossOrigin="anonymous" referrerPolicy="no-referrer" src={image.src} style={{
              width: image.naturalWidth / box.width * 100 + "%", height: image.naturalHeight / box.height * 100 + "%",
              left: -box.x / box.width * 100 + "%", top: -box.y / box.height * 100 + "%",
            }} />
          </div>
        </div>
        <div className={styles.row}>
          {mode === "cover" ? <strong>Sampul 16:9</strong> :
            <label>Rasio<select value={shape} onChange={e => { setShape(e.target.value); setPosition(center); }}>
              {["Asli", ...Object.keys(ratios)].map(key => <option key={key}>{key}</option>)}
            </select></label>}
          <label className={styles.zoom}>Zoom {Math.round(position.zoom * 100)}%
            <input type="range" min="1" max="5" step=".01" value={position.zoom}
              onChange={e => setPosition({ ...position, zoom: Number(e.target.value) })} />
          </label>
          <button type="button" onClick={() => setPosition(center)} title="Atur ulang" aria-label="Atur ulang"><ResetIcon /></button>
        </div>
      </>}
      <div className={styles.actions}>
        <button type="button" disabled={saving} onClick={onCancel}>Batal</button>
        {local && <button type="button" className={admin.secondary} disabled={saving || !image} onClick={() => onApply(source)}>Gunakan asli</button>}
        <button type="button" className={admin.primary} disabled={saving || !image} onClick={apply}>
          <CropIcon />{saving ? "Memproses…" : "Terapkan"}
        </button>
      </div>
    </dialog>
  );
}
