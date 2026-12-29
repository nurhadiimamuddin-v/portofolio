"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "@radix-ui/react-icons";
import ui from "./studio.module.css";

// Use the artwork's pixel grid, with extra resolution for the small CRT text.
const width = 448;
const height = 236;
const scale = 3;
const blue = "#99baff", green = "#7de7b3", yellow = "#ffdb79";

function siteCode(projects, articles) {
  return [
    [["const ", blue], ["site = {"]],
    [["  name: "], ['"Hadverse"', yellow], [","]],
    [["  projects: "], [String(projects), green], [","]],
    [["  articles: "], [String(articles), green]],
    [["}"]],
    [],
    [["render", blue], ["(site)"]],
  ];
}

function drawScreen(ctx, program, time, reduced, fontFamily) {
  // Begin partway through a line so the first frame already looks like an editor.
  const phase = (time + 3.6) % 14;
  ctx.textBaseline = "middle";
  if (!reduced && phase >= 10.5) {
    ctx.font = `700 24px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.fillStyle = blue;
    ctx.fillText("<", 278, 104);
    ctx.fillText(">", 306, 104);
    ctx.fillStyle = yellow;
    ctx.fillText("/", 292, 104);
    ctx.textAlign = "left";
    return;
  }

  ctx.font = `700 7.5px ${fontFamily}`;
  let remaining = reduced ? Infinity : Math.floor(phase * 13);
  let x, y;
  for (const [index, line] of program.entries()) {
    x = 254;
    y = 81 + 8.2 * index;
    for (const [text, color = "#f6f7f9"] of line) {
      const part = text.slice(0, remaining);
      ctx.fillStyle = color;
      ctx.fillText(part, x, y);
      x += ctx.measureText(part).width;
      remaining -= part.length;
      if (!remaining) break;
    }
    if (remaining < 3) break;
    remaining -= 3;
  }
  if (reduced || phase < 7.4 || phase % 1 < .55) {
    ctx.fillStyle = green;
    ctx.fillRect(x + .5, y - 3, 1, 7);
  }
}

function drawMorning(ctx, time) {
  // A pair of birds glides across the open sky above the city.
  const flight = (time + 4) % 18;
  if (flight < 12) {
    ctx.fillStyle = "#365176";
    ctx.globalAlpha = Math.min(1, flight, 12 - flight);
    for (let i = 0; i < 2; i++) {
      const x = Math.round(216 - flight * 8 - i * 12);
      const y = Math.round(59 + i * 6 + 2 * Math.sin(flight + i));
      const wing = Math.round(Math.sin(time * 4 + i));
      ctx.fillRect(x, y + 1, 1, 1);
      for (const side of [-1, 1]) {
        ctx.fillRect(x + side, y, 1, 1);
        ctx.fillRect(x + 2 * side, y - 1, 1, 1);
        ctx.fillRect(x + 3 * side, y - 1 - wing, 1, 1);
      }
    }
  }

  // Two wisps drift from the cup and fade as they rise.
  ctx.fillStyle = "#fff";
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 18; j++) {
      const wave = Math.sin(j * .46 - time * 3 + i * 2);
      ctx.globalAlpha = (.4 + .24 * wave) * (1 - j / 18);
      ctx.fillRect(211 + 8 * i + Math.round(wave * 1.8), 130 - j, 2, 1);
    }
  }

  const sleep = (time % 5) / 3;
  if (sleep < 1) {
    ctx.fillStyle = "#fffbe0";
    ctx.globalAlpha = .9 * Math.sin(sleep * Math.PI);
    const x = 359 + Math.round(sleep * 8);
    const y = 130 - Math.round(sleep * 14);
    ctx.fillRect(x, y, 5, 1);
    ctx.fillRect(x, y + 4, 5, 1);
    for (let i = 1; i < 4; i++) ctx.fillRect(x + 4 - i, y + i, 1, 1);
  }
  ctx.globalAlpha = 1;
}

export default function OverviewArt({ projects, articles }) {
  const canvas = useRef(null);
  const elapsed = useRef(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    const ctx = element.getContext("2d");
    if (!ctx) return;
    const program = siteCode(projects, articles);
    const fontFamily = getComputedStyle(element).fontFamily;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame, last, visible = false;
    function draw() {
      ctx.clearRect(0, 0, width, height);
      const time = reduced.matches ? 0 : elapsed.current;
      drawScreen(ctx, program, time, reduced.matches, fontFamily);
      drawMorning(ctx, time);
    }
    function tick(now) {
      if (now - last >= 60) {
        elapsed.current += Math.min(now - last, 100) / 1000;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    function update() {
      cancelAnimationFrame(frame);
      if (!visible || document.hidden) return;
      draw();
      if (!paused && !reduced.matches) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    document.fonts.addEventListener("loadingdone", update);
    reduced.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", update);
      reduced.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      cancelAnimationFrame(frame);
    };
  }, [paused, projects, articles]);

  return (
    <>
      <div className={ui.welcomeArt} aria-hidden="true">
        <div className={ui.deskScene}>
          <Image src="/studio/day-shift.png" alt="" fill loading="eager" unoptimized />
          <canvas ref={canvas} width={width * scale} height={height * scale} />
        </div>
      </div>
      <button type="button" className={ui.motionToggle} onClick={() => setPaused(value => !value)}
        aria-label={paused ? "Play coding animation" : "Pause coding animation"}>
        {paused ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}
      </button>
    </>
  );
}
