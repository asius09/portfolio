"use client";
import { useEffect, useRef } from "react";
import { mountField } from "./particleField";
import styles from "./Workbench.module.css";

export function Inference() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    let dispose: ReturnType<typeof mountField>;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        dispose = mountField(canvas);
      },
      { rootMargin: "240px" },
    );
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      dispose?.();
    };
  }, []);
  return (
    <span className={styles.sculpture} aria-hidden="true">
      <svg viewBox="0 0 360 300" fill="none" stroke="currentColor">
        <path d="M180 18V282" opacity=".22" strokeDasharray="2 5" />
        <path d="M0 150H75" className={styles.wire} opacity=".45" />
        <path
          d="M0 150H75"
          className={styles.packet}
          pathLength="1"
          strokeWidth="3"
        />
      </svg>
      <canvas ref={ref} />
      <svg
        className={styles.fallback}
        viewBox="0 0 360 300"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="1 2"
      >
        <g transform="translate(180 150) rotate(-24)">
          {Array.from({ length: 45 }, (_, i) => {
            const y = (i - 22) * 4.8;
            const r = Math.sqrt(112 ** 2 - y ** 2);
            return <ellipse key={i} cy={y * 0.94} rx={r} ry={r * 0.341} />;
          })}
        </g>
      </svg>
    </span>
  );
}
