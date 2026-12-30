"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, ArrowTopRightIcon, Cross2Icon } from "@radix-ui/react-icons";
import styles from "./Certifications.module.css";

export default function ImagePreview({ items, initialIndex, label, onClose }) {
  const dialog = useRef(null);
  const [index, setIndex] = useState(initialIndex);
  const current = items[index];

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  function move(step) {
    setIndex(value => (value + step + items.length) % items.length);
  }

  return (
    <dialog
      className={styles.dialog} ref={dialog} aria-label={`${label} preview`} data-lenis-prevent=""
      onClose={onClose}
      onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}
      onKeyDown={event => {
        if (event.key === "ArrowLeft") move(-1);
        if (event.key === "ArrowRight") move(1);
      }}
    >
      <div className={styles.preview}>
        <header>
          <h3 aria-live="polite">{current.title}</h3>
          <button type="button" aria-label="Close preview" onClick={() => dialog.current.close()}>
            <Cross2Icon width={22} height={22} aria-hidden />
          </button>
        </header>
        <img key={current.image} src={current.image} alt={current.title} />
        <footer>
          {items.length > 1 && (
            <div className={styles.controls}>
              <button type="button" aria-label="Previous preview" onClick={() => move(-1)}>
                <ArrowLeftIcon aria-hidden />
              </button>
              {index + 1} / {items.length}
              <button type="button" aria-label="Next preview" onClick={() => move(1)}>
                <ArrowRightIcon aria-hidden />
              </button>
            </div>
          )}
          <a href={current.pdf || current.image} target="_blank" rel="noopener noreferrer">
            Open original <ArrowTopRightIcon aria-hidden />
          </a>
        </footer>
      </div>
    </dialog>
  );
}
