"use client";

import Link from "next/link";
import { useState } from "react";
import { PlusIcon, Pencil1Icon, ArrowTopRightIcon } from "@radix-ui/react-icons";
import styles from "./controls.module.css";
import { Records } from "./Records";
import Thumbnail from "./Thumbnail";
import table from "./records.module.css";

const labels = { all: "Semua", published: "Terbit", draft: "Draf" };
const messages = { published: "Artikel sudah terbit.", draft: "Draf tersimpan.", delete: "Artikel dipindahkan ke Sampah selama 30 hari." };

export default function Dashboard({ posts, saved }) {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const visible = posts.filter((post) =>
    (filter === "all" || filter === post.status) &&
    post.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <>
      <div className={styles.heading}>
        <h1>Artikel<sup className={table.count}>{posts.length}</sup></h1>
        <div className={styles.controls}>
          <Link href="/studio?tab=blogSettings" className={styles.secondary}>Tampilan blog</Link>
          <Link href="/studio?edit=new" className={styles.primary}><PlusIcon aria-hidden /> Tulis artikel</Link>
        </div>
      </div>
      {Object.hasOwn(messages, saved) && <p className={styles.success} role="status">{messages[saved]}</p>}
      <Records title="Judul artikel" detail="Status" empty={!visible.length && "Belum ada artikel yang sesuai."}
        query={query} onSearch={setQuery} searchLabel="Cari judul artikel" filter={filter} toolbar={
        <div className={table.filters} role="group" aria-label="Filter status">
          {Object.entries(labels).map(([key, label]) => (
            <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
              {label} <span>{key === "all" ? posts.length : posts.filter((post) => post.status === key).length}</span>
            </button>
          ))}
        </div>
      }>
        {visible.map((post, index) => (
          <tr key={post.id}>
            <td>{String(index + 1).padStart(2, "0")}</td>
            <td><Link prefetch={false} href={`/studio?edit=${post.id}`} className={table.identity}>
              <Thumbnail className={table.cover} src={post.cover} width="96" height="54" />
              <div><strong>{post.title}</strong><small>/blog/{post.slug}</small></div>
            </Link></td>
            <td><span className={table.badge} data-status={post.status}>{labels[post.status]}</span></td>
            <td><div className={table.actions}>
              {post.status === "published" && (
                <Link prefetch={false} href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer"
                  aria-label={`Lihat ${post.title}`} title="Lihat artikel"><ArrowTopRightIcon aria-hidden /></Link>
              )}
              <Link prefetch={false} href={`/studio?edit=${post.id}`} className={table.edit} aria-label={`Edit ${post.title}`} title="Edit artikel"><Pencil1Icon aria-hidden />Edit</Link>
            </div></td>
          </tr>
        ))}
      </Records>
    </>
  );
}
