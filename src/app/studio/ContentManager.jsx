"use client";

import { useConfirm } from "./Confirm";
import { useEffect, useState, useTransition } from "react";
import { ArrowLeftIcon, Pencil1Icon, PlusIcon, TrashIcon } from "@radix-ui/react-icons";
import { groups, profileGroups, blogGroups } from "@/lib/cms/model.mjs";
import BlogIntro from "@/components/blog/BlogIntro";
import Link from "next/link";
import { manageContent } from "./manage";
import MediaField from "./MediaField";
import CertificationGradient from "./CertificationGradient";
import Thumbnail from "./Thumbnail";
import { MoveButtons, Records } from "./Records";
import table from "./records.module.css";
import admin from "./controls.module.css";
import ui from "./studio.module.css";

function Input({ field, value = "", onChange, onBusy }) {
  const { key, type, label, optional } = field;
  const props = { name: key, value, onChange: (event) => onChange(event.target.value), required: !optional };
  if (["image", "document"].includes(type)) {
    return <MediaField label={label} value={value} onChange={onChange} onBusy={onBusy}
      crop={["issuerLogo", "companyLogo"].includes(key) ? "logo" : undefined} document={type === "document"} required={!optional} />;
  }
  return (
    <label className={type === "textarea" || type === "color" ? ui.full : undefined}>{label}{!optional && <span className={ui.required}> *</span>}
      {type === "textarea" ? <textarea {...props} rows={3} maxLength={1500} /> :
        type === "row" ? <select {...props}><option value="1">First</option><option value="2">Second</option></select> :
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
    if (dirty && !await confirm("Discard changes?", "You’ll lose any unsaved changes.", "Discard changes", "delete")) return;
    setDraft(value);
    setDirty(false);
    setNotice("");
    setError("");
    window.scrollTo(0, 0);
  }

  async function save(intent, id, name, neighborId) {
    if (busy || (intent === "delete" && !await confirm("Delete entry?", `“${name}” will move to Trash. You can restore it within 30 days.`, "Delete", "delete"))) return;
    setError("");
    setNotice("");
    start(async () => {
      try {
        const result = await manageContent({ group, revision, id, intent, values: draft, neighborId });
        if (result.data) {
          setItems(result.data);
          setRevision(result.revision);
        }
        if (result.error) return setError(result.error);
        setDirty(false);
        setDraft(profile ? result.data : null);
        setNotice(intent === "delete" ? "Entry moved to Trash for 30 days." : "Changes saved.");
        if (intent === "save") {
          setQuery("");
          window.scrollTo(0, 0);
        }
      } catch { setError("Could not save your changes. Check your connection."); }
    });
  }

  function input(field) {
    const onChange = (value) => {
      setDirty(true);
      setNotice("");
      setDraft((row) => ({ ...row, [field.key]: value }));
    };
    if (field.key === "gradientColor") {
      return <CertificationGradient key={field.key} draft={draft} onChange={onChange} />;
    }
    return <Input key={field.key} field={field} value={draft[field.key]}
      onBusy={(active) => setUploads((n) => n + (active ? 1 : -1))}
      onChange={onChange} />;
  }

  const message = notice && <p role="status" className={admin.success}>{notice}</p>;
  const failure = error && <p role="alert" className={admin.error}>{error}</p>;
  if (draft) {
    const title = blog ? "Blog settings" : profile ? "Profile & appearance" : (draft.id ? "Edit " : "Add ") + config.entry.toLowerCase();
    return (
      <div className={ui.edit} data-group={group}>
        {!profile && <button disabled={busy} onClick={() => edit(null)}><ArrowLeftIcon /> Back</button>}
        <h1>{title}</h1>
        <p className={admin.hint}>Fields marked * are required. Saved changes appear on your site.</p>
        {message}
        {blog && <div className={ui.sample}>
          <small>Blog preview</small>
          <BlogIntro profile={draft} preview />
          <Link href="/blog" target="_blank" rel="noopener noreferrer">View public blog ↗</Link>
        </div>}
        {group === "profile" && <div className={ui.shortcuts}>
          {profileGroups.map(([label], i) => <a key={label} href={"#group-" + i}>{label}</a>)}
          <Link href="/studio?tab=blogSettings">Blog settings</Link>
        </div>}
        <form onSubmit={(event) => { event.preventDefault(); save("save", draft.id); }}>
          <fieldset disabled={pending}>
            {(profile ? sections : [[null, config.fields]]).map(([heading, fields], i) => (
              <section id={"group-" + i} className={ui.block} key={heading || "entry"}>
                {heading && <h2>{heading}</h2>}
                {blog && <p className={admin.hint}>{i === 0
                  ? "Fill in at least one part of the title. Leave the highlight blank for plain text. Text color adjusts automatically for contrast."
                  : "Use the arrows in Articles to set the order on the homepage and blog. Read next follows that order and wraps back to the first article. Set a count to 0 to hide that section."}</p>}
                {profile && !blog && fields.some(field => field.key === "projectIntro") && (
                  <p className={admin.hint}>Leave all three Projects fields or Recent articles blank to hide that heading. Career and Certifications share one heading when both have entries.</p>
                )}
                {!profile && <h2>{config.entry} details</h2>}
                {group === "projects" && <p className={admin.hint}>Cards show the full image in a 4:3 frame and the first two lines of your description.</p>}
                {group === "careers" && <p className={admin.hint}>The company logo fits within 88 × 44 px. Add a separate preview image for visitors to open.</p>}
                {group === "certifications" && <p className={admin.hint}>Visitors can open the full-size certificate.</p>}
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
              <button type="button" className={admin.secondary} disabled={busy} onClick={() => edit(profile ? items : null)}>Cancel</button>
              <button className={admin.primary} type="submit" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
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
          <PlusIcon />Add {config.entry.toLowerCase()}
        </button>
      </div>
      {message}{failure}
      <Records title={config.entry} detail={group === "technologies" ? "Row" : "Period"}
        empty={!filtered.length && (query.trim() ? "No matching entries. Try a different search." : "No entries yet.")}
        query={query} onSearch={setQuery} searchLabel={`Search ${config.label.toLowerCase()}`}
        toolbar={<span>Use the arrows to reorder entries.</span>}>
      {filtered.map((item) => {
        const index = items.indexOf(item);
        const name = item.name || item.title;
        return (
          <tr key={item.id}>
            <td>{String(index + 1).padStart(2, "0")}</td>
            <td><div className={table.identity}>
              {(item.companyLogo || item.image) && <Thumbnail src={item.companyLogo || item.image}
                className={["technologies", "education", "careers"].includes(group) ? table.logo : undefined} />}
              <div><strong>{name}</strong><small>{item.org || item.role || item.description}</small></div>
            </div></td>
            <td><span className={table.badge}>{item.year || (item.row === "1" ? "First" : "Second")}</span></td>
            <td><div className={table.actions}>
              <MoveButtons name={name} items={items} index={index} busy={busy}
                onMove={(direction, neighborId) => save(direction, item.id, name, neighborId)} />
              <button className={table.edit} disabled={busy} aria-label={`Edit ${name}`} title="Edit" onClick={() => edit(item)}><Pencil1Icon />Edit</button>
              <button className={table.remove} disabled={busy} aria-label={`Delete ${name}`} title="Delete" onClick={() => save("delete", item.id, name)}><TrashIcon /></button>
            </div></td>
          </tr>
        );
      })}
      </Records>
    </>
  );
}
