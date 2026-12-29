"use client";

import { useEffect, useRef, useState } from "react";
import { DownloadIcon, MinusIcon, PlusIcon, ReaderIcon } from "@radix-ui/react-icons";
import { contactLine } from "@/lib/cv/model.mjs";
import styles from "./viewer.module.css";

function ReadableCv({ cv }) {
  return (
    <article className={styles.text} lang="id">
      <h2>{cv.name}</h2>
      <strong>{cv.headline}</strong>
      <p>{contactLine(cv)}</p>
      <p>{cv.links}</p>
      {cv.sections.map((section, i) => (
        <section key={i}>
          <h3>{section.title}</h3>
          {section.body && <p>{section.body}</p>}
          {section.items.map((item, j) => (
            <div key={j}>
              <h4>{item.title}</h4>
              {item.period && <small>{item.period}</small>}
              {item.subtitle && <p>{item.subtitle}</p>}
              {item.description && <p>{item.description}</p>}
            </div>
          ))}
        </section>
      ))}
    </article>
  );
}

function PdfPage({ pdf, number, onError }) {
  const canvas = useRef(null);
  useEffect(() => {
    const node = canvas.current;
    let stopped = false;
    let job;
    async function render() {
      try {
        const page = await pdf.getPage(number);
        if (stopped) return;
        // Bound canvas memory even on high-density tablets and longer CVs.
        const pixelWidth = Math.min(1650, Math.floor(2850 / Math.sqrt(pdf.numPages)));
        const viewport = page.getViewport({ scale: pixelWidth / page.getViewport({ scale: 1 }).width });
        node.width = Math.ceil(viewport.width);
        node.height = Math.ceil(viewport.height);
        job = page.render({ canvasContext: node.getContext("2d"), viewport });
        await job.promise;
        if (!stopped) node.dataset.ready = "true";
      } catch {
        if (!stopped) onError(true);
      }
    }
    render();
    return () => {
      stopped = true;
      job?.cancel();
      node.width = node.height = 0;
    };
  }, [pdf, number, onError]);

  return <canvas ref={canvas} className={styles.paper} aria-label={`CV · ${number} / ${pdf.numPages}`} />;
}

export default function PdfViewer({ cv, preview }) {
  const [pdf, setPdf] = useState(null);
  const [failed, setFailed] = useState(false);
  const [textMode, setTextMode] = useState(false);
  const [zoom, setZoom] = useState(100);
  const showPdf = pdf && !failed && !textMode;

  useEffect(() => {
    let stopped = false;
    let task;
    async function load() {
      try {
        const lib = await import("pdfjs-dist/legacy/build/pdf.mjs");
        if (stopped) return;
        lib.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url
        ).toString();
        const source = preview
          ? { data: Uint8Array.from(atob(preview), (c) => c.charCodeAt(0)) }
          : { url: "/cv/pdf" };
        task = lib.getDocument({ ...source, isEvalSupported: false, useSystemFonts: true });
        const document = await task.promise;
        if (!stopped) setPdf(document);
      } catch {
        if (!stopped) setFailed(true);
      }
    }
    load();
    return () => {
      stopped = true;
      task?.destroy().catch(() => {});
    };
  }, [preview]);

  return (
    <div className={styles.viewer} lang="en">
      <div className={styles.controls}>
        <div className={styles.tools}>
          {pdf && !failed && (
            <button type="button" aria-pressed={textMode} onClick={() => setTextMode(!textMode)}>
              <ReaderIcon aria-hidden />{textMode ? "View PDF" : "Read as text"}
            </button>
          )}
          {showPdf && (
            <div className={styles.zoom} role="group" aria-label="Zoom PDF">
              <button type="button" aria-label="Zoom out" disabled={zoom === 100} onClick={() => setZoom(zoom - 25)}><MinusIcon aria-hidden /></button>
              <button type="button" aria-label="Fit to width" onClick={() => setZoom(100)}>{zoom}%</button>
              <button type="button" aria-label="Zoom in" disabled={zoom === 250} onClick={() => setZoom(zoom + 25)}><PlusIcon aria-hidden /></button>
            </div>
          )}
        </div>
        <a className={styles.download} download={preview ? "CV-preview.pdf" : undefined}
          href={preview ? `data:application/pdf;base64,${preview}` : "/cv/pdf?download=1"}>
          <DownloadIcon aria-hidden /> Download PDF
        </a>
      </div>
      {failed && <p role="status">Text view is available. You can also download the PDF above.</p>}
      {showPdf ? (
        <div className={styles.frame} tabIndex={0} role="region" aria-label="Curriculum Vitae PDF">
          <div className={styles.pages} style={{ width: `${zoom}%` }}>
            {Array.from({ length: pdf.numPages }, (_, i) => (
              <PdfPage key={i} pdf={pdf} number={i + 1} onError={setFailed} />
            ))}
          </div>
        </div>
      ) : <ReadableCv cv={cv} />}
    </div>
  );
}
