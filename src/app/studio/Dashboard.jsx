"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { PlusIcon, Pencil1Icon, ArrowTopRightIcon } from "@radix-ui/react-icons";
import styles from "./controls.module.css";
import { moveArticle } from "./actions";
import { MoveButtons, Records } from "./Records";
import Thumbnail from "./Thumbnail";
import table from "./records.module.css";

const labels = { all: "All", published: "Published", draft: "Draft" };
const messages = { published: "Article published.", draft: "Draft saved.", delete: "Article moved to Trash for 30 days." };

export default function Dashboard({ posts, saved }) {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState("");
  const savedMessage = Object.hasOwn(messages, saved) ? messages[saved] : "";
  const [notice, setNotice] = useState("");
  const hint = notice || savedMessage || "New articles start at the top. Use the arrows to reorder them.";
  const items = filter === "all" ? posts : posts.filter(post => post.status === filter);
  const search = query.trim().toLowerCase();
  const visible = items.map((post, index) => ({ post, index }))
    .filter(({ post }) => post.title.toLowerCase().includes(search));

  function move(id, direction, neighborId) {
    if (busy) return;
    setError("");
    startTransition(async () => {
      try {
        const failure = await moveArticle(id, direction, neighborId, filter);
        if (!failure) setNotice("Article order saved.");
        setError(failure);
      } catch {
        setError("Could not move the article. Check your connection and try again.");
      }
    });
  }

  return (
    <>
      <div className={styles.heading}>
        <h1>Articles<sup className={table.count}>{posts.length}</sup></h1>
        <div className={styles.controls}>
          <Link href="/studio?tab=blogSettings" className={styles.secondary}>Blog settings</Link>
          <Link href="/studio?edit=new" className={styles.primary}><PlusIcon aria-hidden /> New article</Link>
        </div>
      </div>
      {error ? <p className={styles.error} role="alert">{error}</p> :
        <p className={savedMessage ? styles.success : styles.hint} role="status">{busy ? "Saving order…" : hint}</p>}
      <Records title="Article title" detail="Status" empty={!visible.length && (posts.length ? "No matching articles. Try a different search or filter." : "No articles yet.")}
        query={query} onSearch={setQuery} searchLabel="Search article titles" filter={filter} toolbar={
        <div className={table.filters} role="group" aria-label="Filter by status">
          {Object.entries(labels).map(([key, label]) => (
            <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
              {label} <span>{key === "all" ? posts.length : posts.filter((post) => post.status === key).length}</span>
            </button>
          ))}
        </div>
      }>
        {visible.map(({ post, index }) => (
          <tr key={post.id}>
            <td>{String(index + 1).padStart(2, "0")}</td>
            <td><Link prefetch={false} href={`/studio?edit=${post.id}`} className={table.identity}>
              <Thumbnail className={table.cover} src={post.cover} width="96" height="54" />
              <div><strong>{post.title}</strong><small>/blog/{post.slug}</small></div>
            </Link></td>
            <td><span className={table.badge} data-status={post.status}>{labels[post.status]}</span></td>
            <td><div className={table.actions}>
              <MoveButtons name={post.title} items={items} index={index} busy={busy}
                onMove={(direction, neighborId) => move(post.id, direction, neighborId)} />
              {post.status === "published" && (
                <Link prefetch={false} href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer"
                  aria-label={`View ${post.title}`} title="View article"><ArrowTopRightIcon aria-hidden /></Link>
              )}
              <Link prefetch={false} href={`/studio?edit=${post.id}`} className={table.edit} aria-label={`Edit ${post.title}`} title="Edit article"><Pencil1Icon aria-hidden />Edit</Link>
            </div></td>
          </tr>
        ))}
      </Records>
    </>
  );
}
