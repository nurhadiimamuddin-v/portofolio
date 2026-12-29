import ui from "./studio.module.css";

export default function OverviewArt() {
  return (
    <svg className={ui.welcomeArt} viewBox="0 0 640 280" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="studio-grid" width="108" height="58" patternUnits="userSpaceOnUse" x="36" y="20">
          <path d="M0 0 108 58M108 0 0 58" stroke="white" strokeOpacity=".16" />
          <circle cx="54" cy="29" r="1.7" fill="#defaff" fillOpacity=".65" />
        </pattern>
        <linearGradient id="studio-edge">
          <stop stopColor="#a9edff" />
          <stop offset=".08" stopColor="#708cff" />
          <stop offset=".42" stopColor="#495bdf" />
          <stop offset=".5" stopColor="#96c7ff" />
          <stop offset=".6" stopColor="#5576f0" />
          <stop offset=".94" stopColor="#698eff" />
          <stop offset="1" stopColor="#c7faff" />
        </linearGradient>
        <linearGradient id="studio-glass" x2=".85" y2="1">
          <stop stopColor="#9deaff" />
          <stop offset=".48" stopColor="#3444ba" />
          <stop offset=".76" stopColor="#5168ea" />
          <stop offset="1" stopColor="#8feaff" />
        </linearGradient>
        <linearGradient id="studio-surface" x2=".4" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".6" stopColor="#e8f1ff" />
          <stop offset="1" stopColor="#a8caff" />
        </linearGradient>
        <linearGradient id="studio-ink" x2=".9" y2="1">
          <stop stopColor="#699dff" />
          <stop offset=".55" stopColor="#4259ed" />
          <stop offset="1" stopColor="#283bc0" />
        </linearGradient>
        <radialGradient id="studio-shadow">
          <stop stopColor="#10177c" stopOpacity=".8" />
          <stop offset="1" stopColor="#1b1f99" stopOpacity="0" />
        </radialGradient>
        <path id="studio-face" d="M-24-62Q0-75 24-62L113-14Q139 0 113 14L24 62Q0 75-24 62L-113 14Q-139 0-113-14Z" />
        <path id="studio-rim" d="M-126 0V11Q-126 18-113 25L-24 73Q0 86 24 73L113 25Q126 18 126 11V0Z" />
        <g id="studio-layer" stroke="#c8f5ff" strokeWidth="1.2">
          <use href="#studio-rim" fill="url(#studio-edge)" fillOpacity=".68" />
          <use href="#studio-face" fill="url(#studio-glass)" fillOpacity=".85" />
          <use href="#studio-face" transform="scale(.91)" strokeOpacity=".45" />
          <ellipse cy="-10" rx="133" ry="66" stroke="none" fill="url(#studio-shadow)" />
        </g>
        <path id="studio-h" transform="matrix(.92 .5 -.92 .5 0 0)"
          d="M-35-36Q-35-42-29-42C-11-42-27-8-12-8Q0-6 12-8C27-8 11-42 29-42Q35-42 35-36V36Q35 42 29 42C11 42 27 8 12 8Q0 6-12 8C-27 8-11 42-29 42Q-35 42-35 36Z" />
      </defs>
      <rect x="-300" y="-300" width="1300" height="900" fill="url(#studio-grid)" />
      <g stroke="#d4f8ff" strokeWidth="1.5" strokeLinecap="round">
        <path className={ui.trace} d="M36 252 252 136 360 194 684 20" />
        <path className={ui.trace} d="M684 310 360 136 252 194 36 78" />
      </g>
      <g transform="translate(360 88)">
        <ellipse cy="112" rx="160" ry="82" fill="url(#studio-shadow)" />
        <use href="#studio-layer" y="80" opacity=".65" />
        <g className={ui.middleLayer}>
          <use href="#studio-layer" y="40" />
        </g>
        <g className={ui.topLayer}>
          <use href="#studio-rim" fill="url(#studio-edge)" stroke="#d0f5ff" strokeWidth="1.5" />
          <use href="#studio-face" fill="url(#studio-surface)" stroke="white" strokeWidth="2" />
          <use href="#studio-face" transform="scale(.93)" stroke="white" strokeOpacity=".8" />
          <use href="#studio-h" y="2" fill="#273eb7" />
          <use href="#studio-h" y="-3" fill="url(#studio-ink)" />
        </g>
      </g>
    </svg>
  );
}
