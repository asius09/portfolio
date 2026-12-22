"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { sound } from "../../lib/sound";
import styles from "./Workbench.module.css";

type DisciplineItem = { title: string; art: ReactNode };
export function BenchControls({
  disciplines,
}: {
  disciplines: DisciplineItem[];
}) {
  const [selected, select] = useState<number | null>(null);
  return (
    <div
      className={styles.bench}
      role="group"
      aria-label="Highlight related tools"
      data-highlight={selected}
    >
      {disciplines.map(({ title, art }, index) => (
        <Discipline
          key={title}
          index={index}
          title={title}
          selected={index === selected}
          choose={() => {
            sound.tab(index);
            select(index === selected ? null : index);
          }}
        >
          {art}
        </Discipline>
      ))}
    </div>
  );
}
function Discipline({
  title,
  children,
  index,
  selected,
  choose,
}: {
  title: string;
  children: ReactNode;
  index: number;
  selected: boolean;
  choose: () => void;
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
    let played = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        node.dataset.visible = String(entry.isIntersecting);
        if (played || entry.intersectionRatio < 0.45) return;
        played = true;
        start = window.setTimeout(() => setIntro(true), index * 500);
        end = window.setTimeout(() => setIntro(false), index * 500 + 1050);
      },
      { threshold: [0, 0.45] },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      delete node.dataset.visible;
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
    <div role="presentation" className={styles.discipline}>
      <button
        ref={button}
        type="button"
        aria-pressed={selected}
        className={styles.figure}
        data-active={intro || touch || hovered}
        onPointerEnter={(event) => {
          setIntro(false);
          hover(event.pointerType !== "touch");
        }}
        onPointerLeave={() => hover(false)}
        onClick={() => {
          setTouch(true);
          choose();
        }}
      >
        {children}
        <span>{title}</span>
      </button>
    </div>
  );
}
