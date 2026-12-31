"use client";

import { useEffect, useRef } from "react";
import styles from "./Recognition.module.css";

const publications = [
  ["BestPortfolio", "https://bestportfolio.in/portfolio/bobby"],
  ["portfolios.here", "https://portfolios.here/bobby"],
  ["mintdesign.site", "https://mintdesign.site/directory/bobby"],
];

const columns = 12;
const rows = 4;

function GlassPixels() {
  return (
    <svg
      className={styles.pixels}
      aria-hidden="true"
      viewBox="0 0 120 40"
      preserveAspectRatio="none"
    >
      {Array.from({ length: columns * rows }, (_, i) => (
        <rect
          key={i}
          x={(i % columns) * 10 + 0.5}
          y={Math.floor(i / columns) * 10 + 0.5}
          width="9"
          height="9"
          rx="3.1"
          opacity={0.4 + ((i * 31) % 13) / 20}
        />
      ))}
    </svg>
  );
}

function illuminate(stage: HTMLDivElement, x: number, y: number) {
  // Read all bounds before updating the three pieces of glass.
  const panes = Array.from(stage.querySelectorAll("a"), (link) => ({
    link,
    box: link.getBoundingClientRect(),
  }));
  for (const { link, box } of panes) {
    const u = (x - box.left) / box.width;
    const v = (y - box.top) / box.height;
    const distance = Math.hypot(Math.max(-u, u - 1, 0), Math.max(-v, v - 1, 0));
    const clamp = (n: number) => Math.min(1, Math.max(0, n));
    link.style.setProperty("--recognition-x", `${clamp(u) * 100}%`);
    link.style.setProperty("--recognition-y", `${clamp(v) * 100}%`);
    link.style.setProperty(
      "--edge-power",
      String(Math.max(0, 1 - distance) ** 2),
    );

    if (distance > 0) {
      if (link.hasAttribute("data-tracking")) releasePixels(link);
      continue;
    }
    link.dataset.tracking = "";
    link.querySelectorAll("rect").forEach((pixel, i) => {
      const dx = u * columns - ((i % columns) + 0.5);
      const dy = v * rows - (Math.floor(i / columns) + 0.5);
      const strength = Math.max(0, 1 - Math.hypot(dx, dy) / 3.6) ** 2;
      if (!strength) {
        if (pixel.hasAttribute("style")) pixel.removeAttribute("style");
        return;
      }
      const pull = strength * 7;
      pixel.style.transform = `translate(${dx * pull}px, ${dy * pull}px) scale(${0.74 + strength * 0.36})`;
      pixel.style.fillOpacity = String(0.045 + strength * 0.82);
    });
  }
}

function releasePixels(link: HTMLAnchorElement) {
  delete link.dataset.tracking;
  link
    .querySelectorAll("rect[style]")
    .forEach((pixel) => pixel.removeAttribute("style"));
}

function trackLight(stage: HTMLDivElement) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let x = 0;
  let y = 0;
  function move(event: PointerEvent) {
    if (reduce.matches) return;
    x = event.clientX;
    y = event.clientY;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      illuminate(stage, x, y);
    });
  }
  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    stage.querySelectorAll("a").forEach((link) => {
      link.style.removeProperty("--edge-power");
      releasePixels(link);
    });
  }
  function up(event: PointerEvent) {
    if (event.pointerType !== "mouse") clear();
  }
  const events = new AbortController();
  const options = { signal: events.signal };
  stage.addEventListener("pointermove", move, options);
  stage.addEventListener("pointerdown", move, options);
  stage.addEventListener("pointerup", up, options);
  stage.addEventListener("pointerleave", clear, options);
  stage.addEventListener("pointercancel", clear, options);
  window.addEventListener("blur", clear, options);
  reduce.addEventListener("change", clear, options);
  return () => {
    events.abort();
    clear();
  };
}

export function Recognition() {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const stop = trackLight(element);
    if (!window.IntersectionObserver) return stop;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.2) return;
        element.dataset.entered = "true";
        observer.disconnect();
      },
      { threshold: 0.2 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      stop();
    };
  }, []);

  return (
    <section
      id="recognition"
      aria-labelledby="recognition-heading"
      className={styles.archive}
    >
      <h2 id="recognition-heading">Featured on</h2>
      <div className={styles.stage} ref={stage}>
        {publications.map(([name, href]) => (
          <a
            key={href}
            aria-label={name}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
          >
            <GlassPixels />
            <span data-word={name}>{name}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
