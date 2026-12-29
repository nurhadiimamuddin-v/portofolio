import styles from "./login.module.css";

// Silhouette of the H in /mine_nobg.png. Each slice shares the same outline.
const monogram = `
  M19 16 Q19 -3 34 3
  C57 12 61 37 63 74 C64 96 69 108 133 108
  C196 108 201 96 202 74 C204 37 208 12 231 3
  Q247 -3 247 16 V245 Q247 266 231 259
  C207 249 204 221 202 185 C201 157 198 141 133 141
  C67 141 64 157 63 185 C61 221 58 249 34 259
  Q19 266 19 245 Z`;
const layers = 16;

export default function StudioArt() {
  return (
    <div className={styles.art} aria-hidden="true">
      <div className={styles.print}>
        <div className={styles.stack}>
          {Array.from({ length: layers + 1 }, (_, i) => (
            <svg key={i} viewBox="0 0 266 266" style={{ "--plane": i / layers }}>
              <path d={monogram} />
            </svg>
          ))}
        </div>
      </div>
    </div>
  );
}
