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
      ? "Replace your entire public CV with this version? The current version will move to Trash."
      : "Previously published content will be visible to everyone again.";
    if (!await confirm("Restore content?", prompt, "Restore")) return;
    setStatus(null);
    start(async () => {
      try { setStatus(await restore(item.group, item.key)); }
      catch { setStatus({ error: "Could not restore this item. Try again." }); }
    });
  }
  return <>
    <h1>Trash</h1>
    <div className={ui.restore}>
      <ClockIcon aria-hidden />
      <p><strong>Restore items within 30 days</strong>After 30 days, the next cleanup permanently deletes expired items. Restoring a CV replaces the public version and moves the current version here.</p>
    </div>
    {status && <p role={status.error ? "alert" : "status"} className={status.error ? styles.error : styles.success}>{status.error || "Item restored."}</p>}
    {!items.length && <div className={ui.emptyPanel}><TrashIcon aria-hidden /><strong>Trash is empty</strong><p>Deleted items and previous CV versions will appear here.</p></div>}
    {items.map(item => <div key={item.key} className={ui.row}>
      <div>
        <div><span className={ui.sectionTag}>{groups[item.group]?.label || ({ messages: "Messages", blog: "Articles", cv: "CV version" })[item.group]}</span></div>
        <strong>{item.title}</strong>
        <small>Restore before {new Date(item.expires).toLocaleString("en-GB", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" })} (UTC+7)</small>
      </div>
      <button disabled={pending} className={`${styles.secondary} ${ui.restoreButton}`} onClick={() => recover(item)}><ResetIcon />Restore</button>
    </div>)}
  </>;
}
