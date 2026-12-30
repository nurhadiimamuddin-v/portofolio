import { getImageProps } from "next/image";
import localFont from "next/font/local";
import styles from "./PortfolioFlow.module.css";

const googleSans = localFont({
  src: "./GoogleSans-latin.woff2",
  weight: "400 700",
  display: "swap",
  preload: false,
});

// Each marker travels on the same curve as its visible connector.
const routes = [
  { path: "M212 115C272 251 391 346 529 346", seconds: 5.8, markers: [["square", 52], ["dash", 60.5], ["dot", 85.5]] },
  { path: "M199 216C285 319 395 341 529 346", seconds: 5, markers: [["square", 67.7]] },
  { path: "M236 345.5H529", seconds: 4.2, markers: [["dot", 37], ["diamond", 44]] },
  { path: "M182 498C263 382 383 347 529 346", seconds: 5.5, markers: [["dot", 25.2], ["dash", 43.7], ["square", 51.4]] },
  { path: "M208 582C277 445 367 351 529 346", seconds: 6, markers: [["dot", 13.2], ["dot", 45.6], ["dash", 73.5]] },
];

function Connectors() {
  return (
    <g fill="#579fff" strokeWidth="1.5">
      {routes.map(({ path, seconds, markers }) => (
        <g key={path}>
          <path d={path} fill="none" stroke="#65abff" />
          {markers.map(([shape, start]) => (
            <g key={start} className={styles.marker} style={{
              offsetPath: `path("${path}")`,
              offsetDistance: `${start}%`,
              animationDuration: `${seconds}s`,
              animationDelay: `${-seconds * start / 100}s`,
            }}>
              {shape === "dot" ? <circle r="3.2" /> :
                shape === "dash" ? <rect x="-6" y="-3.2" width="12" height="6.4" rx="3.2" /> :
                <rect x="-3.1" y="-3.1" width="6.2" height="6.2" rx=".8" transform={shape === "diamond" ? "rotate(45)" : undefined} />}
            </g>
          ))}
        </g>
      ))}
    </g>
  );
}

function Sheen({ id, delay, width, height, radius = 12 }) {
  return (
    <g>
      <clipPath id={id}>
        <rect width={width} height={height} rx={radius} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect className={styles.sheen} width={width * .5} height={height} fill="url(#flow-light)"
          style={{ animationDelay: `${delay}s` }} />
      </g>
    </g>
  );
}

function Sources() {
  return (
    <g fill="#f3f7fb">
      <g transform="translate(89 40)">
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
        <Sheen id="career-sheen" delay={0} width={145} height={101} />
      </g>

      <g transform="translate(141.5 153.5)">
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
        <Sheen id="certificate-sheen" delay={-5} width={195} height={100} />
      </g>

      <g transform="translate(103 266)">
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
        <Sheen id="project-sheen" delay={-4} width={171} height={107.5} />
      </g>

      <g transform="translate(25.5 386)">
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
        <Sheen id="studio-sheen" delay={-3} width={190.5} height={157.5} />
      </g>

      <g transform="translate(135 559)">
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
        <Sheen id="cv-sheen" delay={-2} width={139} height={82} radius={11} />
      </g>
    </g>
  );
}

export default function PortfolioFlow({ profile }) {
  const { props: mark } = getImageProps({ src: "/favicon.ico", alt: "", width: 27, height: 27 });
  return (
    <div className={styles.flow}>
      <svg viewBox="0 0 858 702" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
        <defs>
          <linearGradient id="flow-light" x1="0" x2="1" y1="0" y2=".3">
            <stop stopColor="white" stopOpacity="0" />
            <stop offset=".5" stopColor="white" stopOpacity=".87" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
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
            <rect x="517" y="310" width="268" height="67" rx="19" filter="url(#flow-halo)" opacity=".22" />
            <rect x="518" y="313" width="266" height="58" rx="16" filter="url(#flow-rim)" opacity=".55" />
          </g>
          <rect x="518.5" y="315.5" width="265.5" height="59.5" rx="15" fill="white" />
          <circle cx="552.5" cy="345" r="22.5" fill="#f3f7fb" />
          <image href={mark.src} x="539" y="331.5" width="27" height="27" />
          <path d="M588 337H754M588 353.5H731" stroke="#dbe4ec" strokeWidth="5" />
          <g transform="translate(518.5 315.5)">
            <Sheen id="profile-sheen" delay={-1} width={265.5} height={59.5} radius={15} />
          </g>
        </g>
      </svg>
      <p className={`${styles.intro} ${googleSans.className}`}>From code<br />to <span>stories.</span></p>
      <p className={styles.description}>{profile.blogDescription}</p>
    </div>
  );
}
