"use client";

import { useConfirm } from "./Confirm";
import { useState, useTransition } from "react";
import { EnvelopeClosedIcon, TrashIcon, ArrowTopRightIcon, ChevronDownIcon } from "@radix-ui/react-icons";
import { updateAccess, manageMessage } from "./manage";
import admin from "./controls.module.css";
import styles from "./studio.module.css";
import { Search } from "./Records";

export function Security({ user, initial }) {
  const confirm = useConfirm();
  const [accounts, setAccounts] = useState(initial);
  const [enrollment, setEnrollment] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, start] = useTransition();

  async function update(intent, email) {
    if (pending || (intent === "remove" && !await confirm("Revoke account access?", `This will sign ${email} out on all devices and prevent future sign-ins.`, "Revoke access", "delete"))) return;
    setError("");
    setNotice("");
    start(async () => {
      try {
        const result = await updateAccess(intent, email);
        if (result.error) return setError(result.error);
        setAccounts(result.accounts);
        setEnrollment(result.enrollment || null);
        if (intent === "remove") setNotice("Access revoked. All sessions for this account have ended.");
      } catch { setError("Could not update access. Reload the page to check the account list."); }
    });
  }

  return (
    <div className={styles.security}>
      <h1>Security</h1>
      <p>Signed in as <strong>{user.email}</strong>. Sessions last eight hours.</p>
      {!user.isOwner ? <p>Contact the Hadverse owner to change your Authenticator device.</p> : <>
        <section className={styles.invite}>
          <h2><img src="/studio/google.png" alt="" width="28" height="28" />Google access</h2>
          <p>Editors can update the site, publish your CV, and read messages. Only the owner can manage access.</p>
          {enrollment ? <section className={styles.enrollment} aria-live="polite">
            <h3>Set up Google Authenticator</h3>
            <p>Ask the owner of <strong>{enrollment.email}</strong> to scan this code in private. The QR code appears only once.</p>
            <img src={enrollment.qr} alt="Google Authenticator setup code for the new account" width="240" height="240" />
            <button type="button" className={admin.secondary} onClick={() => setEnrollment(null)}>Close QR code</button>
          </section> : <form onSubmit={event => {
            event.preventDefault();
            update("add", new FormData(event.currentTarget).get("email"));
          }}>
            <label>Google email address
              <input type="email" name="email" maxLength={254} autoComplete="off" required placeholder="name@gmail.com" />
            </label>
            <button className={admin.primary} type="submit" disabled={pending}>Add account</button>
          </form>}
          {error && <p role="alert" className={admin.error}>{error}</p>}
          {notice && <p role="status" className={admin.success}>{notice}</p>}
        </section>
        <h2>Registered accounts</h2>
        {accounts.map(account => (
          <div className={styles.row} key={account.email}>
            <div><strong>{account.email}</strong>
              <small>{account.email === user.email ? "Owner" : account.active ? "Editor" : "Awaiting first sign-in"}</small>
            </div>
            {account.email !== user.email && <button type="button" disabled={pending}
              onClick={() => update("remove", account.email)}>Revoke access</button>}
          </div>
        ))}
      </>}
    </div>
  );
}

export function Inbox({ messages }) {
  const confirm = useConfirm();
  const [open, setOpen] = useState(null);
  const [unread, setUnread] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [notice, setNotice] = useState("");
  const visible = messages.filter((row) => (!unread || !row.read || open === row.id) &&
    [row.name, row.email, row.message].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  async function update(id, intent) {
    if (intent === "delete" && !await confirm("Delete message?", "You can restore this message from Trash for 30 days.", "Delete", "delete")) return;
    setError("");
    setNotice("");
    start(async () => {
      try {
        const result = await manageMessage(id, intent);
        if (result.error) setError(result.error);
        else if (intent !== "read") {
          setOpen(null);
          setNotice(intent === "delete" ? "Message moved to Trash for 30 days." : "Message marked as unread.");
        }
      } catch { setError("Could not update this message. Try again."); }
    });
  }
  return (
    <>
      <h1>Inbox</h1>
      <div className={admin.filters}>
        <div>
          <button aria-pressed={!unread} onClick={() => setUnread(false)}>All ({messages.length})</button>
          <button aria-pressed={unread} onClick={() => { setOpen(null); setUnread(true); }}>Unread ({messages.filter((m) => !m.read).length})</button>
        </div>
        <Search label="Search messages" query={query} onChange={setQuery} />
      </div>
      {error && <p role="alert" className={admin.error}>{error}</p>}
      {notice && <p role="status" className={admin.success}>{notice}</p>}
      {visible.length === 0 && <div className={styles.emptyPanel}><EnvelopeClosedIcon aria-hidden /><strong>{messages.length ? "No results" : "No messages yet"}</strong>
        <p>{messages.length ? "Try a different search term or filter." : "Messages from your contact form will appear here."}</p></div>}
      {visible.map((row) => (
        <article className={styles.message} key={row.id}>
          <button aria-expanded={open === row.id} disabled={pending} onClick={() => {
            setOpen(open === row.id ? null : row.id);
            if (!row.read) update(row.id, "read");
          }}>
            <span className={styles.initial} aria-hidden>{row.name[0]?.toUpperCase()}</span>
            <div className={styles.sender}><strong>{row.name}</strong> {!row.read && <span>New</span>}<small>{row.email}</small></div>
            <time dateTime={row.createdAt}>{new Date(row.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" })} (UTC+7)</time>
            <ChevronDownIcon aria-hidden />
          </button>
          {open === row.id && (
            <div className={styles.messageBody}>
              <p>{row.message}</p>
              <div>
                <a href={`mailto:${row.email}`}>Reply by email <ArrowTopRightIcon /></a>
                <button disabled={pending} onClick={() => update(row.id, row.read ? "unread" : "read")}>{row.read ? "Mark as unread" : "Mark as read"}</button>
                <button className={admin.danger} disabled={pending} onClick={() => update(row.id, "delete")}><TrashIcon /> Delete</button>
              </div>
            </div>
          )}
        </article>
      ))}
    </>
  );
}
