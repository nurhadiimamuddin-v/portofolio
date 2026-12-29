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
      <button type="button" aria-label={`Move ${label} ${index + 1} up`} disabled={!index} onClick={() => move(index - 1)}><ArrowUpIcon /></button>
      <button type="button" aria-label={`Move ${label} ${index + 1} down`} disabled={index === list.length - 1} onClick={() => move(index + 1)}><ArrowDownIcon /></button>
      <button type="button" aria-label={`Delete ${label} ${index + 1}`} onClick={async () => {
        if (await confirm(`Delete ${label.toLowerCase()} ${index + 1}?`, "This change will appear on your public CV after you publish it.", "Delete", "delete")) onChange(list.filter((_, i) => i !== index));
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
    if (intent === "publish" && !await confirm("Publish CV?", "Everyone will be able to see all the information in this CV.", "Publish")) return;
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
          setMessage({ success: "CV updated. The public PDF now includes your changes." });
        }
      } catch {
        setMessage({ error: "Connection lost. Check your connection and try again." });
      }
    });
  }

  return (
    <div className={styles.editor} ref={heading}>
      <div className={admin.heading}>
        <Link href="/studio" onNavigate={async event => {
          if (!dirty) return;
          event.preventDefault();
          if (await confirm("Leave the editor?", "You’ll lose any unsaved changes.", "Leave")) router.push("/studio");
        }}><ArrowLeftIcon aria-hidden /> Back to overview</Link>
        <Link className={admin.secondary} href="/cv" target="_blank" rel="noopener noreferrer">View public CV</Link>
      </div>
      <h1>Curriculum Vitae</h1>
      <p className={admin.hint}>{local && "Local mode. "}Choose Publish CV to update your public PDF.</p>
      {preview ? (
        <div className={styles.preview}>
          <button type="button" className={admin.secondary} onClick={() => setPreview("")}>Back to editor</button>
          <PdfViewer cv={cv} preview={preview} />
        </div>
      ) : (
        <fieldset disabled={pending} className={styles.form}>
          <section className={styles.identity}>
          <div className={admin.heading}>
            <h2>Personal details</h2>
            <button type="button" className={admin.secondary} onClick={async () => {
              if (await confirm("Clear the CV editor?", "Your current CV stays public until you publish the new one.", "Clear", "delete")) update(emptyCv);
            }}><PlusIcon aria-hidden /> New CV</button>
          </div>
          <div className={styles.pair}>
            <Field name="name" label="Full name" required max={100} value={cv.name} onChange={(name) => update({ name })} />
            <Field name="headline" label="Job title or profession" max={200} value={cv.headline} onChange={(headline) => update({ headline })} />
            <Field name="email" label="Email" max={160} value={cv.email} onChange={(email) => update({ email })} />
            <Field name="phone" label="Phone number" max={80} value={cv.phone} onChange={(phone) => update({ phone })} />
          </div>
          <Field label="Address" max={400} value={cv.address} onChange={(address) => update({ address })} />
          <Field label="Profiles and links" rows={2} max={800} value={cv.links} onChange={(links) => update({ links })} />
          </section>
          <h2>CV sections</h2>
          {cv.sections.map((section, i) => {
            const entries = section.kind === "list" || section.items.length > 0;
            const changeSection = (patch) => update({ sections: replace(cv.sections, i, patch) });
            return (
              <details key={i} className={styles.section}>
                <summary>{section.title || "New section"}</summary>
                <div className={styles.content}>
                  <Position label="Section" list={cv.sections} index={i} onChange={(sections) => update({ sections })} />
                  <Field label="Section title" max={100} required value={section.title} onChange={(title) => changeSection({ title })} />
                  <label>Content type
                    <select value={entries ? "list" : "text"} disabled={section.items.length > 0}
                      onChange={(event) => changeSection({ kind: event.target.value })}>
                      <option value="text">Text only · summary or skills</option>
                      <option value="list">List · experience, education, and more</option>
                    </select>
                    {section.items.length > 0 && <small>Remove all entries to switch to text only.</small>}
                  </label>
                  <Field label={entries ? "Introduction (optional)" : "Section content"} max={8000} rows={section.body ? 7 : 2} value={section.body} onChange={(body) => changeSection({ body })} />
                  {section.items.map((item, j) => {
                    const changeItem = (patch) => changeSection({ items: replace(section.items, j, patch) });
                    return (
                      <div className={styles.entry} key={j}>
                        <Position label="Entry" list={section.items} index={j} onChange={(items) => changeSection({ items })} />
                        <div className={styles.pair}>
                          <Field label="Title or position" required max={240} value={item.title} onChange={(title) => changeItem({ title })} />
                          <Field label="Period" max={100} value={item.period} onChange={(period) => changeItem({ period })} />
                        </div>
                        <Field label="Organization or subtitle" max={600} value={item.subtitle} onChange={(subtitle) => changeItem({ subtitle })} />
                        <Field label="Description" max={8000} rows={item.description ? 5 : 2} value={item.description} onChange={(description) => changeItem({ description })} />
                      </div>
                    );
                  })}
                  {entries && <button type="button" className={admin.secondary} disabled={section.items.length >= 30}
                    onClick={() => changeSection({ items: [...section.items, emptyEntry] })}><PlusIcon aria-hidden /> Add entry</button>}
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
            }}><PlusIcon aria-hidden /> Add section</button>
        </fieldset>
      )}
      <div className={styles.actions}>
        {message && <p role={message.error ? "alert" : "status"} className={message.error ? admin.error : admin.success}>{message.error || message.success}</p>}
        <div>
          {preview ? (
            <button type="button" className={admin.secondary} onClick={() => { setPreview(""); heading.current?.scrollIntoView(); }}>Edit text</button>
          ) : (
            <button type="button" disabled={pending} className={admin.secondary} onClick={() => submit("preview")}><EyeOpenIcon aria-hidden /> Preview PDF</button>
          )}
          <button type="button" disabled={pending} className={admin.primary} onClick={() => submit("publish")}>
            {pending ? "Processing…" : "Publish CV"}
          </button>
        </div>
      </div>
    </div>
  );
}
