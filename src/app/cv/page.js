import { connection } from "next/server";
import Navbar from "@/components/Navbar";
import PdfViewer from "@/components/cv/PdfViewer";
import { getCv } from "@/lib/cv/store";
import { getPortfolio } from "@/lib/cms/portfolio";
import styles from "@/components/cv/viewer.module.css";

export const metadata = {
  title: "Curriculum Vitae | Nur Hadi Imamuddin",
  description: "Education, work experience, technical skills, training and professional certifications.",
  alternates: { canonical: "/cv" },
};

export default async function CurriculumVitae() {
  await connection();
  const [{ data }, { profile }] = await Promise.all([getCv(), getPortfolio()]);
  return (
    <div className={styles.shell}>
      <Navbar profile={profile} />
      <main>
        <h1>Curriculum <span>Vitae.</span></h1>
        <PdfViewer cv={data} />
      </main>
    </div>
  );
}
