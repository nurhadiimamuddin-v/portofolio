"use client";

import { useEffect, useRef, useState } from "react";
import { OpenInNewWindowIcon, PauseIcon, PlayIcon } from "@radix-ui/react-icons";
import rows from "@/data/globe.json";
import styles from "./login.module.css";

// Half-degree land spans sampled from Natural Earth 1:110m, north to south.
// https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/
const longitudeSteps = rows.length * 2;
const land = rows.map(spans => {
  const row = new Uint8Array(longitudeSteps);
  for (let i = 0; i < spans.length; i += 2) row.fill(1, spans[i], spans[i + 1]);
  return row;
});

const radians = Math.PI / 180;
const tilt = 3 * radians;
const roll = -6 * radians;
const initialLongitude = 110 * radians;

// Cast rays from a fixed grid onto the sphere. As the Earth turns, each square
// stays aligned with the screen while the coastline moves across it.
function projectGrid(width, height) {
  const scale = Math.max(width / 948, Math.min(height / 1030, width / 720));
  const radius = 635 * scale;
  const centerX = width * 0.74;
  const centerY = height * 0.5 + 134 * scale;
  const step = Math.max(6, 9.5 * scale);
  const size = step * 0.52;
  const pixels = [];
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      const u = (x - centerX) / radius, v = (y - centerY) / radius;
      const depth = 1 - u * u - v * v;
      if (depth <= 0) continue;
      const z = Math.sqrt(depth);
      const east = u * Math.cos(roll) + v * Math.sin(roll);
      const up = u * Math.sin(roll) - v * Math.cos(roll);
      const lat = Math.asin(up * Math.cos(tilt) + z * Math.sin(tilt));
      const lon = Math.atan2(east, z * Math.cos(tilt) - up * Math.sin(tilt));
      const row = Math.min(rows.length - 1, Math.floor((Math.PI / 2 - lat) / Math.PI * rows.length));
      const column = (lon + initialLongitude + Math.PI * 3) / (Math.PI * 2) * longitudeSteps;
      const brightness = Math.min(1, 1.55 * x / width) * z;
      pixels.push({ x: x - size / 2, y: y - size / 2, row, column, brightness });
    }
  }
  return { pixels, size, width, height };
}

function draw(ctx, grid, seconds) {
  const shift = seconds * longitudeSteps / 180;
  ctx.clearRect(0, 0, grid.width, grid.height);
  ctx.fillStyle = "#fff";
  for (const pixel of grid.pixels) {
    const { x, y, row, column, brightness } = pixel;
    const position = (column + shift) % longitudeSteps;
    const left = Math.floor(position);
    const fraction = position - left;
    const opacity = land[row][left] * (1 - fraction) + land[row][(left + 1) % longitudeSteps] * fraction;
    if (!opacity) continue;
    ctx.globalAlpha = brightness * opacity;
    ctx.fillRect(x, y, grid.size, grid.size);
  }
  ctx.globalAlpha = 1;
}

export default function StudioGlobe() {
  const canvas = useRef(null);
  const time = useRef(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    const ctx = element.getContext("2d");
    if (!ctx) return;
    let grid;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame, last, visible = false;
    function tick(now) {
      if (now - last >= 32) {
        time.current += Math.min(now - last, 100) / 1000;
        draw(ctx, grid, time.current);
        last = now;
      }
      frame = requestAnimationFrame(tick);
    }
    function update() {
      cancelAnimationFrame(frame);
      const { width, height } = element.getBoundingClientRect();
      if (!width || !height || !visible || document.hidden) return;
      const dpr = Math.min(2, window.devicePixelRatio);
      element.width = Math.round(width * dpr);
      element.height = Math.round(height * dpr);
      ctx.scale(dpr, dpr);
      grid = projectGrid(width, height);
      draw(ctx, grid, time.current);
      if (!paused && !reducedMotion.matches) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    const resize = new ResizeObserver(update);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    resize.observe(element);
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    reducedMotion.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      reducedMotion.removeEventListener("change", update);
    };
  }, [paused]);

  return (
    <div className={styles.globe}>
      <canvas ref={canvas} aria-hidden="true" width="600" height="600" />
      <div className={styles.caption}>
        <span>Hadverse</span>
        <h2>Your work,<br />in one place.</h2>
        <p>Showcase your projects, publish articles, and keep your portfolio up to date.</p>
        <a href="/" target="_blank" rel="noopener noreferrer"><OpenInNewWindowIcon aria-hidden />View portfolio</a>
      </div>
      <button type="button" onClick={() => setPaused(value => !value)}
        aria-label={paused ? "Play globe animation" : "Pause globe animation"}>
        {paused ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}
      </button>
    </div>
  );
}
