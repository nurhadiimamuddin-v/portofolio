"use client";

import styles from "@/components/blog/blog.module.css";

export default function BlogError({ unstable_retry }) {
  return (
    <div role="alert" className={styles.empty}>
      <p>Articles are temporarily unavailable.</p>
      <button onClick={() => unstable_retry()}>Try again</button>
    </div>
  );
}
