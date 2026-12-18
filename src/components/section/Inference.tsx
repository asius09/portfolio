"use client";
import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";
import styles from "./Workbench.module.css";

// Project a braided tube. Each sample has a second position on the tightened strand.
function samples() {
  const points = [];
  for (let i = 0; i < 256; i++) {
    const t = (Math.PI * i) / 128;
    for (let j = 0; j < 24; j++) {
      const a = (Math.PI * j) / 12 + 2 * t;
      function project(k: number) {
        const r =
          68 + 26 * Math.cos(3 * t + k * 0.72) + (24 - 9 * k) * Math.cos(a + k);
        const x = r * Math.cos(2 * t + k * 0.32),
          y = r * Math.sin(2 * t + k * 0.32),
          z = 42 * Math.sin(3 * t + k * 0.72) + (24 - 9 * k) * Math.sin(a + k);
        const v = y * 0.72 - z * 0.694;
        return [
          130 + x * 0.94 + v * 0.34,
          130 + v * 0.94 - x * 0.34,
          (y * 0.694 + z * 0.72 + 125) / 250,
        ];
      }
      const [x, y, d] = project(0),
        [u, v] = project(1);
      points.push({ x, y, d, dx: u - x, dy: v - y, phase: i / 256 });
    }
  }
  return points.sort((a, b) => a.d - b.d);
}
export function Inference({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const progress = useRef(0);
  const cloud = useRef<ReturnType<typeof samples> | null>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const points = (cloud.current ??= samples());
    function draw(p: number) {
      progress.current = p;
      const size = canvas.width / 260;
      ctx!.setTransform(size, 0, 0, size, 0, 0);
      ctx!.clearRect(0, 0, 260, 260);
      for (const { x, y, d, dx, dy, phase } of points) {
        const k = Math.min(1, Math.max(0, p * 1.45 - phase * 0.45));
        const r = 0.42 + 1.08 * d;
        ctx!.globalAlpha = 0.18 + d * 0.82;
        ctx!.fillStyle = k > 0.25 && d > 0.38 ? "#7544bb" : "#121212";
        ctx!.fillRect(x + dx * k - r, y + dy * k - r, 2 * r, 2 * r);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        motion?.stop();
        draw(active ? 1 : 0);
      }
    });
    const instant = reduced || progress.current === Number(active);
    const motion = instant
      ? null
      : animate(progress.current, active ? 1 : 0, {
          duration: 0.65,
          ease: [0.23, 0.72, 0.2, 1],
          onUpdate: draw,
        });
    if (instant) draw(active ? 1 : 0);
    observer.observe(canvas.parentElement!);
    return () => {
      observer.disconnect();
      motion?.stop();
    };
  }, [active, reduced]);
  return (
    <canvas
      aria-hidden="true"
      ref={ref}
      width="750"
      height="750"
      className={styles.knot}
    />
  );
}
