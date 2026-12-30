"use client";

import { useState } from "react";
import { UploadIcon, CropIcon } from "@radix-ui/react-icons";
import ImageCrop from "./ImageCrop";
import Thumbnail from "./Thumbnail";
import { validCover } from "@/lib/blog/posts.mjs";
import ui from "./studio.module.css";

export default function MediaField({ label, value, onChange, document = false, required = false, onBusy, crop }) {
  const [source, setSource] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploaded, setUploaded] = useState("");
  function selectFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploaded("");
    if (file.size > 4 * 1024 * 1024) return setError("The file size limit is 4 MB.");
    setError("");
    if (crop) setSource(file);
    else upload(file);
  }

  async function upload(file) {
    setSource(null);
    setError("");
    setUploaded("");
    setBusy(true);
    onBusy(true);
    try {
      const response = await fetch("/studio/media", {
        method: "POST", body: file, headers: { "Content-Type": file.type, "X-CMS-Upload": "1" },
      });
      const data = await response.json();
      if (!response.ok) return setError(data.error);
      onChange(data.url);
      setUploaded(data.url);
    } catch {
      setError("Upload failed. Check your connection and try again.");
    } finally {
      setBusy(false);
      onBusy(false);
    }
  }
  const showImage = !document && /^(https:\/\/|\/(images\/|api\/media\/|blog\/|mine_nobg\.png))/.test(value);
  return (
    <div className={ui.media} data-crop={crop}>
      <label>{label}{required && " *"}
        <input value={value} placeholder="https://" maxLength={2048}
          onChange={(event) => { setError(""); onChange(event.target.value); }} required={required} disabled={busy} />
      </label>
      <div>
        {showImage && <Thumbnail src={value} />}
        <label className={ui.upload}><UploadIcon aria-hidden />{busy ? "Uploading…" : "Upload file"}
          <input type="file" onChange={selectFile} disabled={busy}
            accept={document ? "application/pdf,image/jpeg,image/png,image/webp" : "image/jpeg,image/png,image/webp"} />
        </label>
        {crop && value && validCover(value) && <button type="button" className={ui.crop} disabled={busy}
          onClick={() => setSource(value)}><CropIcon />Crop</button>}
        <small>
          {document && "PDF, "}JPG, PNG, WebP · up to 4 MB
          {crop === "logo" && " · Use a transparent PNG or WebP. Choose a square or wide crop."}
        </small>
      </div>
      {error && <p role="alert">{error}</p>}
      {source && <ImageCrop source={source} mode={crop} onCancel={() => setSource(null)} onApply={upload} />}
      {uploaded && value === uploaded && <p role="status">File uploaded.</p>}
    </div>
  );
}
