"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "@radix-ui/react-icons";
import ui from "./studio.module.css";

// The canvas shares the illustration's 3:1 frame, including when it is cropped.
const width = 1086;
const height = 362;
const lanterns = [593, 641, 685, 704, 737, 781];
const flock = [[0, 0, 1], [24, -9, .86], [41, -13, .72], [30, 11, .93], [59, 18, .7]];

function glow(ctx, x, y, radius, strength) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, "#fffcdc");
  light.addColorStop(.15, "#ffdd89dc");
  light.addColorStop(1, "#ff9a3600");
  ctx.globalAlpha = strength;
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawLake(ctx, time) {
  for (const x of lanterns) {
    glow(ctx, x, 249, 14, .42 + .14 * Math.sin(time * 2 + x));
  }
  // Short crests catch the light beneath the jetty and the studio windows.
  for (let i = 0; i < 150; i++) {
    const depth = (i * .618) % 1;
    const phase = i * 13 + time * (1.8 + depth);
    const ripple = Math.sin(phase);
    const source = i < 60 ? lanterns[i % lanterns.length] : 842 + 46 * Math.sin(i * 17);
    const x = source + (3 + depth * 8) * Math.sin(phase * .6);
    const y = 282 + depth * 78 + ripple * 1.6;
    ctx.fillStyle = i % 3 ? "#fff4b9" : "#642942";
    ctx.globalAlpha = .32 * (1 + ripple);
    ctx.beginPath();
    ctx.ellipse(x, y, (2 + depth * 7) * (1 + .45 * ripple), .5 + depth * .5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 16; i++) {
    const x = 661 + i * 25 + 16 * Math.sin(time * .53 + i);
    const y = 215 + 57 * Math.sin(i * 9) + 14 * Math.cos(time * .81 + i);
    glow(ctx, x, y, 5 + i % 5, (.5 + .5 * Math.sin(time * 1.45 + i * 4)) ** 2);
  }
}

function drawBirds(ctx, time) {
  const progress = ((time + 4) % 21) / 17;
  if (progress > 1) return;
  const x = 810 - 550 * progress;
  const y = 54 + 74 * progress + 8 * Math.sin(progress * 8);
  ctx.fillStyle = "#091c42";
  ctx.globalAlpha = .9 * Math.min(1, progress * 8, (1 - progress) * 7);
  for (const [dx, dy, size] of flock) {
    const wing = Math.sin(time * (10 + size) + dx) * (.6 + .4 * Math.sin(time * 1.7 + dy));
    const scale = size * (1.2 - .56 * progress);
    ctx.save();
    ctx.translate(x + dx, y + dy + 3 * Math.sin(time + dx));
    ctx.scale(scale, scale);
    ctx.rotate(.1 * Math.sin(time * .8 + dy));
    ctx.beginPath();
    ctx.moveTo(-9, -3 - wing * 5);
    ctx.quadraticCurveTo(-4, -5 - wing * 2, 0, -1);
    ctx.quadraticCurveTo(4, -5 - wing * 2, 9, -3 - wing * 5);
    ctx.quadraticCurveTo(4, -3 - wing * 2, 0, 2);
    ctx.quadraticCurveTo(-4, -3 - wing * 2, -9, -3 - wing * 5);
    ctx.fill();
    ctx.restore();
  }
}

export default function OverviewArt() {
  const canvas = useRef(null);
  const elapsed = useRef(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    const ctx = element.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame, last, visible = false;
    function draw() {
      ctx.clearRect(0, 0, width, height);
      drawLake(ctx, elapsed.current);
      drawBirds(ctx, elapsed.current);
    }
    function tick(now) {
      if (now - last >= 32) {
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
  }, [paused]);

  return (
    <>
      <div className={ui.welcomeArt} aria-hidden="true">
        <div className={ui.panorama}>
          <Image src="/studio/lakeside.webp" alt="" fill loading="eager" unoptimized />
          <canvas ref={canvas} width={width} height={height} />
        </div>
      </div>
      <button type="button" className={ui.motionToggle} onClick={() => setPaused(value => !value)}
        aria-label={paused ? "Play landscape animation" : "Pause landscape animation"}>
        {paused ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}
      </button>
    </>
  );
}
