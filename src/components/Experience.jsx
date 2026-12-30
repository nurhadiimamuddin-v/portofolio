"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowTopRightIcon } from "@radix-ui/react-icons";
import Certifications from "./Certifications";
import styles from "./Experience.module.css";
import ImagePreview from "./ImagePreview";
import ScrollReveal from "./ScrollReveal";

export default function Experience({ career, certifications, profile }) {
  const [preview, setPreview] = useState(null);

  if (!career.length && !certifications.length) return null;
  const heading = [
    career.length ? profile.careerTitle : "",
    certifications.length ? profile.certificationTitle : "",
  ].filter(Boolean).join(" & ");

  const careerPreviews = career.filter(entry => entry.image)
    .map(({ id, org, image, pdf }) => ({ id, title: org, image, pdf }));

  return (
    <section className="container portfolio-section" id="experience" aria-labelledby="experience-title">
      <h2 className="portfolio-heading" id="experience-title">{heading}</h2>
      {career.length > 0 && (
        <div className={styles.list}>
          {career.map(item => (
            <ScrollReveal key={item.id} className="career-entry">
              <article className={styles.entry}>
                <span className={styles.date}>{item.year}</span>
                <div className={styles.details}>
                  <h3>{item.org}</h3>
                  <p>{item.title}</p>
                </div>
                {item.companyLogo && (
                  <Image className={styles.logo} src={item.companyLogo} width={88} height={44} alt=""
                    unoptimized={item.companyLogo.startsWith("https:") || item.companyLogo.startsWith("/api/media/")} />
                )}
                {item.image ? (
                  <button type="button" className={styles.action} aria-haspopup="dialog"
                    aria-label={`View certificate for ${item.org}`}
                    onClick={() => setPreview({
                      items: careerPreviews,
                      initialIndex: careerPreviews.findIndex(entry => entry.id === item.id),
                      label: "Career",
                    })}>
                    <ArrowTopRightIcon aria-hidden />
                  </button>
                ) : item.pdf && (
                  <a className={styles.action} href={item.pdf} target="_blank" rel="noopener noreferrer"
                    aria-label={`Open document for ${item.org}`}>
                    <ArrowTopRightIcon aria-hidden />
                  </a>
                )}
              </article>
            </ScrollReveal>
          ))}
        </div>
      )}
      <Certifications certifications={certifications} profile={profile}
        onOpen={initialIndex => setPreview({ items: certifications, initialIndex, label: "Certification" })} />
      {preview && <ImagePreview {...preview} onClose={() => setPreview(null)} />}
    </section>
  );
}
