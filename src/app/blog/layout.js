import Navbar from "@/components/Navbar";
import { getPortfolio } from "@/lib/cms/portfolio";
import styles from "@/components/blog/blog.module.css";

export default async function BlogLayout({ children }) {
  const { profile } = await getPortfolio();
  return (
    <div className={styles.shell}>
      <Navbar profile={profile} />
      <main>{children}</main>
    </div>
  );
}
