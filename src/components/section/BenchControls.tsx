"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import styles from "./Workbench.module.css";

export function BenchControls({
  title,
  purpose,
  tools,
  children,
  index,
}: {
  title: string;
  purpose: string;
  tools: ReactNode;
  children: ReactNode;
  index: number;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const [intro, setIntro] = useState(false);
  const [hovered, hover] = useState(false);
  const [touch, setTouch] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || !window.IntersectionObserver) return;
    const node = button.current!;
    let start: number, end: number;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.45) return;
        observer.disconnect();
        start = window.setTimeout(() => setIntro(true), index * 500);
        end = window.setTimeout(() => setIntro(false), index * 500 + 1050);
      },
      { threshold: 0.45 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      clearTimeout(start);
      clearTimeout(end);
    };
  }, [index, reduced]);
  useEffect(() => {
    if (!touch) return;
    const timer = setTimeout(() => setTouch(false), 1200);
    return () => clearTimeout(timer);
  }, [touch]);
  return (
    <div className={styles.discipline}>
      <button
        ref={button}
        type="button"
        aria-label={`Animate ${title}`}
        className={styles.figure}
        data-active={intro || touch || hovered}
        onPointerEnter={(event) => {
          setIntro(false);
          hover(event.pointerType !== "touch");
        }}
        onPointerLeave={() => hover(false)}
        onClick={() => setTouch(true)}
      >
        {children}
      </button>
      <div className={styles.copy}>
        <h3>{title}</h3>
        <p>{purpose}</p>
        {index === 2 && <small>AI development tools</small>}
        {tools}
      </div>
    </div>
  );
}
