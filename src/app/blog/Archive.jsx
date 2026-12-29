"use client";

import { useState } from "react";
import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
import PostGrid from "@/components/blog/PostGrid";
import styles from "@/components/blog/blog.module.css";

export default function Archive({ posts }) {
  const [query, setQuery] = useState("");
  if (posts.length === 1) return <PostGrid posts={posts} heading="h2" />;

  const filtered = posts.filter((post) =>
    [post.title, post.excerpt].join(" ").toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <section aria-label="Articles">
      <div className={styles.filters}>
        <h2>All articles</h2>
        <label className={styles.search}>
          <MagnifyingGlassIcon width={20} height={20} aria-hidden />
          <input type="search" placeholder="Search articles" aria-label="Search articles"
            value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
      </div>
      <div aria-live="polite">
        {filtered.length ? <PostGrid posts={filtered} /> : (
          <div className={styles.empty}>
            <p>No articles match your search.</p>
            <button type="button" onClick={() => setQuery("")}>Clear search</button>
          </div>
        )}
      </div>
    </section>
  );
}
