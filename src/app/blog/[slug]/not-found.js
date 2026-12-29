import Link from "next/link";
import styles from "@/components/blog/blog.module.css";

export default function NotFound() {
  return (
    <div className={styles.empty}>
      <h1>Article not found</h1>
      <Link href="/blog">Browse all articles</Link>
    </div>
  );
}
