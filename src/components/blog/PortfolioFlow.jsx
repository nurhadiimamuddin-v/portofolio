import { getImageProps } from "next/image";
import { googleSans } from "../fonts";
import styles from "./PortfolioFlow.module.css";

const routes = [
  "M808 99C718 242 537 346 329 346",
  "M821 208C693 314 528 341 329 346",
  "M784 345.5H329",
  "M838 506C719 385 543 347 329 346",
  "M812 598C708 453 573 351 329 346",
];

function Connectors() {
  return (
    <g fill="none" strokeWidth="1.7">
      <defs>
        {/* Only the stroke changes color. Both ends extend in the original blue. */}
        <linearGradient id="flow-glint" gradientUnits="userSpaceOnUse" x1="-82" x2="82" y1="0" y2="0">
          <stop stopColor="#65abff" />
          <stop offset=".24" stopColor="#287aff" />
          <stop offset=".4" stopColor="#92d6ff" />
          <stop offset=".5" stopColor="#f5fcff" />
          <stop offset=".6" stopColor="#92d6ff" />
          <stop offset=".76" stopColor="#287aff" />
          <stop offset="1" stopColor="#65abff" />
        </linearGradient>
        {routes.map((path, index) => (
          <linearGradient key={path} id={`flow-route-${index}`} href="#flow-glint">
            <animateTransform attributeName="gradientTransform" type="translate"
              values="920 0;245 0;245 0" keyTimes="0;.66;1" dur="6s"
              begin={`${(index - routes.length) * 1.2}s`} repeatCount="indefinite" />
          </linearGradient>
        ))}
      </defs>
      {routes.map((path, index) => (
        <path key={path} className={styles.connector} d={path} stroke={`url(#flow-route-${index}) #65abff`} />
      ))}
    </g>
  );
}

function Sources() {
  return (
    <g fill="#f3f7fb">
      <g transform="translate(786 24)">
        <rect width="145" height="101" rx="12" />
        <g transform="translate(12 11)" stroke="#1567ed" strokeWidth="1.6" fill="none">
          <rect x="1" y="4" width="14" height="10" rx="2" />
          <path d="M5 4V2h6v2M1 8q7 4 14 0M8 9v3" />
        </g>
        <path d="M38 19.5H103" stroke="#d6dfe7" strokeWidth="3" />
        <rect x="9" y="36" width="126" height="57" rx="8" fill="white" />
        <path d="M20 50H124M20 65H124M20 80H124" stroke="#edf2fa" />
        <path d="M22 77 52 62 80 66 119 48" fill="none" stroke="#dce7ff" strokeWidth="2" />
        <path className={styles.journey} d="M22 77 52 62 80 66 119 48" pathLength="1"
          fill="none" stroke="#3779f9" strokeWidth="2.4" />
        <g fill="#3779f9" stroke="white" strokeWidth="1.5">
          <circle cx="22" cy="77" r="3.5" />
          <circle cx="52" cy="62" r="3.5" />
          <circle cx="80" cy="66" r="3.5" />
          <circle cx="119" cy="48" r="4" />
        </g>
        <circle className={styles.milestone} cx="119" cy="48" r="7" fill="none" stroke="#3779f9" />
      </g>

      <g transform="translate(683.5 145.5)">
        <rect width="195" height="100" rx="12" />
        <g fill="#3185ff" transform="translate(11 11)">
          <path d="M4 9h7l1 8-4.5-2.5L3 17Z" />
          <circle cx="7.5" cy="6.5" r="6.4" />
          <circle cx="7.5" cy="6.5" r="3.5" fill="none" stroke="white" strokeWidth="1.4" />
        </g>
        <path d="M38 20H160" stroke="#d6dfe7" strokeWidth="3" />
        <rect x="10" y="36" width="175" height="54" rx="7" fill="white" />
        <path d="M23 51H112M23 61H94M23 71H73" stroke="#dbe4f1" strokeWidth="4" />
        <g className={styles.stamp}>
          <path d="m145 69-4 15 9-4 9 4-4-15" fill="#a0bfff" />
          <circle cx="150" cy="60" r="16.5" fill="#e7efff" />
          <circle cx="150" cy="60" r="12" fill="#397eff" />
          <path className={styles.check} d="m144 60 4 4 8-9" stroke="white" strokeWidth="2.5"
            pathLength="1" fill="none" />
        </g>
      </g>

      <g transform="translate(746 266)">
        <rect width="171" height="107.5" rx="12" fill="#e5ecf2" />
        <path d="M41 17H105" stroke="#c6cdd2" strokeWidth="3" />
        <path d="M12 13q0-3 3-3h5l2 2h6q3 0 3 3v6q0 2-3 2H15q-3 0-3-3Z" fill="#f03" />
        <path d="m19.5 14-2.5 2.8 2.5 2.6m4-5.4 2.5 2.8-2.5 2.6" stroke="white" strokeWidth="1.4" fill="none" />
        <rect x="9" y="33.5" width="153.5" height="64.5" rx="9" fill="white" />
        <g strokeWidth="4" fill="none" stroke="#dbe4ed">
          <path className={styles.line} pathLength="1" d="M22 47H49M57 47H98" />
          <path className={styles.line} pathLength="1" d="M36 59H65M73 59H142" stroke="#c7d3e0" />
          <path className={styles.line} pathLength="1" d="M36 71H82M90 71H111" />
          <path className={styles.line} pathLength="1" d="M22 83H44" stroke="#c7d3e0" />
        </g>
      </g>

      <g transform="translate(804 394)">
        <rect width="190.5" height="157.5" rx="12" />
        <rect x="11" y="14.5" width="16.5" height="16.5" rx="1.5" fill="#ffcb00" />
        <path d="M13 19h4v8h-4zm5 0h7v3h-7zm0 4h7v4h-7z" fill="white" />
        <path d="M38 22.5H134" stroke="#d6dfe7" strokeWidth="3" />
        <rect x="14" y="42.5" width="162.5" height="77" rx="8" fill="white" />
        <rect className={styles.swatch} x="24" y="53" width="63" height="55" rx="5" fill="#ffcf46" />
        <g fill="#fff" opacity=".83">
          <circle cx="67" cy="68" r="6" />
          <path d="m30 100 19-25 12 15 6-7 14 17Z" />
        </g>
        <path d="M99 63H155M99 74H144M99 85H132" stroke="#dae4ef" strokeWidth="4" />
        <rect className={styles.swatch} x="97" y="95" width="31" height="8" rx="4" fill="#ffcf46" />
        <rect x="14" y="126" width="162.5" height="24" rx="7" fill="white" />
        <circle cx="36" cy="138" r="6" fill="#ffcf46" />
        <circle cx="62" cy="138" r="6" fill="#8799ff" />
        <circle cx="88" cy="138" r="6" fill="#4ac8ad" />
        <path d="M126 138H161" stroke="#dce5ef" strokeWidth="4" />
        <path className={styles.pointer} d="m36 138 2 18 4-5 4 7 4-2-4-7 7-1Z" stroke="white" strokeWidth="1.5" fill="#253758" />
      </g>

      <g transform="translate(746 575)">
        <rect width="139" height="82" rx="11" fill="#e5ecf2" />
        <g fill="none" stroke="#ff4747" strokeWidth="1.6">
          <path d="M13 14h9l5 5v12H13ZM22 14v5h5" />
          <path d="M16 28q6-12 3-10t5 8q2-4-7 0Z" strokeWidth="1.1" />
        </g>
        <path d="M38 22H94" stroke="#c6cdd2" strokeWidth="3" />
        <rect x="9.5" y="40" width="120.5" height="33" rx="8" fill="white" />
        <circle cx="28" cy="52" r="4" fill="#b3c6dc" />
        <path d="M20 64q0-7 8-7t8 7Z" fill="#b3c6dc" />
        <path d="M46 53H85M46 61H71" stroke="#dbe4ed" strokeWidth="3" />
        <g stroke="#ff4747" fill="none" strokeWidth="2">
          <path className={styles.download} d="M110 47v12m-5-5 5 5 5-5" />
          <path d="M102 61v4h16v-4" />
        </g>
      </g>
    </g>
  );
}

export default function PortfolioFlow({ profile }) {
  const { props: mark } = getImageProps({ src: "/favicon.ico", alt: "", width: 27, height: 27 });
  return (
    <div className={styles.flow}>
      <svg viewBox="0 0 1020 702" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
        <defs>
          <linearGradient id="flow-spectrum">
            <stop stopColor="#86bbff" />
            <stop offset=".32" stopColor="#82acff" />
            <stop offset=".51" stopColor="#78d6ed" />
            <stop offset=".64" stopColor="#83e5b2" />
            <stop offset=".79" stopColor="#ffee77" />
            <stop offset="1" stopColor="#ff9b9e" />
          </linearGradient>
          <filter id="flow-halo" x="-30%" y="-100%" width="160%" height="300%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <filter id="flow-rim" x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="2.6" />
          </filter>
        </defs>
        <Connectors />
        <Sources />
        <g className={styles.identity}>
          <g className={styles.glow} fill="url(#flow-spectrum)">
            <rect x="73" y="310" width="268" height="67" rx="19" filter="url(#flow-halo)" opacity=".22" />
            <rect x="74" y="313" width="266" height="58" rx="16" filter="url(#flow-rim)" opacity=".55" />
          </g>
          <rect x="74" y="315.5" width="265.5" height="59.5" rx="15" fill="white" />
          <circle cx="108" cy="345" r="22.5" fill="#f3f7fb" />
          <image href={mark.src} x="94.5" y="331.5" width="27" height="27" />
          <path d="M144 337H310M144 353.5H287" stroke="#dbe4ec" strokeWidth="5" />
        </g>
      </svg>
      <p className={`${styles.intro} ${googleSans.className}`}>From code<br />to <span>stories.</span></p>
      <p className={styles.description}>{profile.blogDescription}</p>
    </div>
  );
}
