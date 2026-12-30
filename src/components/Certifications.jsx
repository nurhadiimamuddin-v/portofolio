"use client";

import { getImageProps } from "next/image";
import { ArrowTopRightIcon } from "@radix-ui/react-icons";
import styles from "./Certifications.module.css";

function CertificationCard({ cert, action, single, onOpen }) {
  // Keep the thumbnail's natural aspect ratio so the fade follows the bottom of the page.
  const { props: image } = getImageProps({
    src: cert.image, alt: "", fill: true,
    sizes: single ? "(max-width: 579px) 80vw, 36vw" : "(max-width: 579px) 80vw, (max-width: 1261px) 36vw, 18vw",
    unoptimized: !cert.image.startsWith("/") || cert.image.startsWith("/api/media/"),
  });
  return (
    <article className={styles.card} style={{ "--accent": cert.gradientColor }}>
      <div className={styles.info}>
        <div className={styles.meta}>
          {cert.issuerLogo && <img className={styles.logo} src={cert.issuerLogo} alt="" loading="lazy" />}
          <span>{cert.valid || cert.year}</span>
        </div>
        <h3>{cert.title}</h3>
        <p className={styles.issuer}>{cert.issuer}</p>
        <button
          type="button" className={styles.view} aria-haspopup="dialog"
          aria-label={`${action} — ${cert.title}`} onClick={onOpen}
        >
          {action} <ArrowTopRightIcon width={15} height={15} aria-hidden />
        </button>
      </div>
      <div className={styles.thumbnail}>
        <img alt="" loading="lazy" decoding="async" sizes={image.sizes} srcSet={image.srcSet} src={image.src} />
      </div>
    </article>
  );
}

export default function Certifications({ certifications: items, profile, onOpen }) {
  if (!items.length) return null;
  return (
    <section className={styles.section} id="certifications" aria-label={profile.certificationTitle}>
      <div className={styles.grid}>
        {items.map((cert, i) => (
          <CertificationCard key={cert.id} cert={cert} action={profile.certificationButton} single={items.length === 1}
            onOpen={() => onOpen(i)}
          />
        ))}
      </div>
    </section>
  );
}
