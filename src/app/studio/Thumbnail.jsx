"use client";

import { useState } from "react";

export default function Thumbnail({ src, ...attributes }) {
  const [failed, setFailed] = useState(null);
  const unavailable = !src || failed === src;
  return (
    <img {...attributes} loading="lazy" referrerPolicy="no-referrer"
      src={unavailable ? "/image-unavailable.svg" : src}
      alt={unavailable ? "Gambar tidak tersedia" : ""}
      title={unavailable ? "Gambar tidak tersedia" : undefined}
      onError={unavailable ? undefined : () => setFailed(src)} />
  );
}
