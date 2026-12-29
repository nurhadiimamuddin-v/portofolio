"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "@radix-ui/react-icons";
import ui from "./studio.module.css";

// Use the artwork's pixel grid, with extra resolution for the small CRT text.
const width = 448;
const height = 236;
const scale = 3;

function siteCode(projects, articles) {
  const keyword = "#ff91ba", name = "#8eeaff", string = "#ffda90", number = "#86f6bd";
  return [
    [["const ", keyword], ["site", name], [" = {"]],
    [["  name", name], [": "], ['"Hadverse"', string], [","]],
    [["  projects", name], [": "], [String(projects), number], [","]],
    [["  articles", name], [": "], [String(articles), number]],
    [["}"]],
    [],
    [["render", keyword], ["("], ["site", name], [")"]],
  ];
}

function drawScreen(ctx, program, time, reduced) {
  // Begin partway through a line so the first frame already looks like an editor.
  const phase = (time + 3.6) % 14;
  ctx.textBaseline = "middle";
  if (!reduced && phase >= 10.5) {
    ctx.font = 'bold 23px "Courier New", monospace';
    ctx.fillStyle = "#83f8dc";
    ctx.fillText("<", 271, 104);
    ctx.fillText(">", 299, 104);
    ctx.fillStyle = "#ffcd87";
    ctx.fillText("/", 285, 104);
    return;
  }

  ctx.font = 'bold 6.8px "Courier New", monospace';
  const advance = ctx.measureText("0").width;
  let remaining = reduced ? Infinity : Math.floor(phase * 13);
  let x, y;
  for (const [index, line] of program.entries()) {
    x = 254;
    y = 82 + 7.6 * index;
    for (const [text, color = "#e2eaff"] of line) {
      const part = text.slice(0, remaining);
      ctx.fillStyle = color;
      ctx.fillText(part, x, y);
      x += part.length * advance;
      remaining -= part.length;
      if (!remaining) break;
    }
    if (remaining < 3) break;
    remaining -= 3;
  }
  if (reduced || phase < 7.4 || phase % 1 < .55) {
    ctx.fillStyle = "#87ffe7";
    ctx.fillRect(x + .25, y - 3, 3, 6);
  }
}

const stars = [[125, 54], [169, 79], [228, 58], [366, 74], [404, 53]];

function drawNight(ctx, time) {
  ctx.fillStyle = "#fff5ce";
  for (const [x, y] of stars) {
    ctx.globalAlpha = (.5 + .5 * Math.sin(time * 2 + x)) ** 4;
    ctx.fillRect(x - 3, y, 7, 1);
    ctx.fillRect(x, y - 3, 1, 7);
  }

  // Two wisps drift from the cup and fade as they rise.
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 18; j++) {
      const wave = Math.sin(j * .46 - time * 3 + i * 2);
      ctx.globalAlpha = (.4 + .24 * wave) * (1 - j / 18);
      ctx.fillRect(211 + 8 * i + Math.round(wave * 1.8), 130 - j, 2, 1);
    }
  }

  const sleep = (time % 5) / 3;
  if (sleep < 1) {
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
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame, last, visible = false;
    function draw() {
      ctx.clearRect(0, 0, width, height);
      const time = reduced.matches ? 0 : elapsed.current;
      drawScreen(ctx, program, time, reduced.matches);
      drawNight(ctx, time);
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
    reduced.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      cancelAnimationFrame(frame);
    };
  }, [paused, projects, articles]);

  return (
    <>
      <div className={ui.welcomeArt} aria-hidden="true">
        <div className={ui.nightScene}>
          <Image src="/studio/night-shift.png" alt="" fill loading="eager" unoptimized />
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
