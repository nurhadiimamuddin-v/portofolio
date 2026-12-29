"use client";

import { useConfirm } from "./Confirm";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { TrashIcon, ArrowLeftIcon, EyeOpenIcon, Pencil1Icon } from "@radix-ui/react-icons";
import Article from "@/components/blog/Article";
import { covers, slugify, validCover } from "@/lib/blog/posts.mjs";
import { save } from "./actions";
import Formatting from "./Formatting";
import MediaField from "./MediaField";
import styles from "./controls.module.css";

const blank = {
  title: "", slug: "", excerpt: "", body: "", cover: covers[0].src, coverAlt: "",
};

export default function Editor({ post }) {
  const confirm = useConfirm();
  const [fields, setFields] = useState(post || blank);
  const [preview, setPreview] = useState(false);
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  const [uploads, setUploads] = useState(0);
  const uploading = uploads > 0;
  const setUploading = active => setUploads(n => n + (active ? 1 : -1));
  const [error, action, pending] = useActionState(save, "");
  const text = useRef(null);
  const cursor = useRef([0, 0]);
  const isPublished = post?.status === "published";
  const isPreset = covers.some(({ src }) => fields.cover === src);

  useEffect(() => {
    if (!dirty || pending) return;
    const warn = (event) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, pending]);

  function change(name, value) {
    setFields((current) => ({ ...current, [name]: value }));
    setDirty(true);
  }

  function field(name) {
    return { name, value: fields[name], onChange: (event) => change(name, event.target.value) };
  }

  function format(before, after, placeholder, insert = false, replacement = null) {
    const [start, end] = replacement || cursor.current;
    const value = fields.body;
    let selection = insert ? "" : value.slice(start, end) || placeholder;
    let prefix = before;
    if (["## ", "### ", "- ", "1. ", "> "].includes(before)) {
      prefix = (start && value[start - 1] !== "\n" ? "\n" : "") + before;
      let number = 1;
      selection = selection.replace(/\n(?=.)/g, () => "\n" + (before === "1. " ? ++number + ". " : before));
    }
    if (after.startsWith("](http")) selection = selection.replace(/\]/g, "\\]");
    const next = value.slice(0, start) + prefix + selection + after + value.slice(insert && !replacement ? start : end);
    if (next.length > 100000) return window.alert("Articles can contain up to 100,000 characters.");
    change("body", next);
    const from = start + prefix.length;
    cursor.current = [from, from + selection.length];
    requestAnimationFrame(() => {
      text.current?.focus();
      text.current?.setSelectionRange(from, from + selection.length);
    });
  }

  function rememberCursor(event) {
    const { selectionStart, selectionEnd } = event.currentTarget;
    cursor.current = [selectionStart, selectionEnd];
  }

  function shortcut(event) {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
    const mark = { b: "**", i: "*" }[event.key.toLowerCase()];
    if (mark) {
      event.preventDefault();
      rememberCursor(event);
      format(mark, mark, "text");
    }
  }

  function currentPhoto() {
    const [at] = cursor.current;
    const start = fields.body.lastIndexOf("\n", at - 1) + 1;
    const line = fields.body.slice(start).split("\n", 1)[0];
    const match = /^!\[([^\]]*)\]\((\S+?)(?: "(left|center|right)-(25|50|75|100)")?\)$/.exec(line);
    if (!match || !validCover(match[2])) return null;
    return { alt: match[1], src: match[2], align: match[3] || "center", width: match[4] || "100", range: [start, start + line.length], line };
  }

  async function confirmAction(event) {
    const { submitter } = event.nativeEvent;
    if (uploading || pending || !submitter) return event.preventDefault();
    const removing = submitter.value === "delete";
    if (!removing && !(submitter.value === "draft" && isPublished)) return;
    event.preventDefault();
    const data = new FormData(event.currentTarget, submitter);
    const accepted = removing
      ? await confirm("Delete article?", `“${post.title}” can be restored from Trash for 30 days.`, "Delete", "delete")
      : await confirm("Move article to drafts?", "This article will disappear from the blog until you publish it again.", "Move to drafts");
    if (accepted) startTransition(() => action(data));
  }

  return (
    <form className={styles.editor} action={action} onSubmit={confirmAction}
      onKeyDown={e => { if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type === "text") e.preventDefault(); }}>
      <input type="hidden" name="id" value={post?.id || ""} />
      <input type="hidden" name="updatedAt" value={post?.updatedAt || ""} />
      <div className={styles.heading}>
        <Link href="/studio?tab=blog" onNavigate={async event => {
          if (!dirty) return;
          event.preventDefault();
          if (await confirm("Leave the editor?", "You’ll lose any unsaved changes.", "Leave")) router.push("/studio?tab=blog");
        }}><ArrowLeftIcon aria-hidden /> All articles</Link>
        <button type="button" className={styles.secondary} onClick={() => setPreview(!preview)}>
          {preview ? <><Pencil1Icon aria-hidden /> Continue writing</> : <><EyeOpenIcon aria-hidden /> Preview</>}
        </button>
      </div>
      <div hidden={preview}>
        <h1>{post ? "Edit article" : "New article"}</h1>
        <div className={styles.columns}>
          <div className={styles.fields}>
            <h2>Article content</h2>
            <label>Title<input {...field("title")} maxLength={150} placeholder="Article title" /></label>
            <label>Summary
              <textarea {...field("excerpt")} rows={3} maxLength={300} placeholder="Summarize your article in one or two sentences." />
            </label>
            <div>
              <label htmlFor="body">Body</label>
              <Formatting format={format} fields={fields} currentPhoto={currentPhoto}
                change={change} onBusy={setUploading} busy={uploading} />
              <textarea ref={text} id="body" {...field("body")} className={styles.body}
                onSelect={rememberCursor} onBlur={rememberCursor} onKeyDown={shortcut}
                placeholder="Start writing here…" rows={17} maxLength={100000} />
              <p className={styles.hint}>{fields.body.trim().split(/\s+/).filter(Boolean).length} words · {fields.body.length.toLocaleString("en-US")} / 100,000 characters</p>
            </div>
          </div>
          <div className={styles.fields}>
            <h2>Article settings</h2>
            <label>Slug
              <input {...field("slug")} maxLength={100} placeholder={slugify(fields.title) || "article-title"} />
              <small>/blog/{fields.slug || slugify(fields.title)}</small>
            </label>
            <div>
              <span>Cover</span>
              <div className={styles.covers} role="group" aria-label="Choose a cover">
                {covers.map(({ src, label }) => (
                  <button key={src} type="button" aria-label={label} aria-pressed={fields.cover === src}
                    onClick={() => change("cover", src)}>
                    <img src={src} alt="" width="96" height="54" />
                  </button>
                ))}
              </div>
              <input type="hidden" name="cover" value={fields.cover} />
              <MediaField crop="cover" label="Custom cover · 16:9" value={isPreset ? "" : fields.cover}
                onBusy={setUploading} onChange={(value) => change("cover", value || covers[0].src)} />
              {!isPreset && !validCover(fields.cover) && <small>Use an HTTPS image URL.</small>}
            </div>
            <label>Alt text
              <input {...field("coverAlt")} maxLength={180} placeholder="Leave blank for decorative images" />
            </label>
            <Link href="/studio?tab=guide#articles" target="_blank" className={styles.secondary}>Writing guide ↗</Link>
          </div>
        </div>
      </div>
      {preview && <Article post={fields} />}
      <div className={styles.actions}>
        {error && <p role="alert" className={styles.error}>{error}</p>}
        <div>
          <button type="submit" name="intent" value="draft" className={styles.secondary} disabled={pending || uploading}>
            {isPublished ? "Move to drafts" : "Save draft"}
          </button>
          <button type="submit" name="intent" value="published" className={styles.primary} disabled={pending || uploading}>
            {pending ? "Processing…" : isPublished ? "Update" : "Publish"}
          </button>
        </div>
        {post && <button type="submit" name="intent" value="delete" className={styles.danger} disabled={pending || uploading}><TrashIcon />Delete article</button>}
      </div>
    </form>
  );
}
