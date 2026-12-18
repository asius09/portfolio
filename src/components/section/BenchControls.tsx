"use client";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { tween } from "../../lib/choreography";
import { Inference } from "./Inference";
import styles from "./Workbench.module.css";
const sequence = [
  { at: 0, stage: 0 },
  { at: 610, stage: 1 },
  { at: 1190, stage: 2 },
  { at: 1950, stage: 1 },
  { at: 2530, stage: 0 },
] as const;
type Stage = { title: string; purpose: string; tools: ReactNode };

export function BenchControls({
  children,
  stages,
}: {
  children: ReactNode;
  stages: Stage[];
}) {
  const [current, choose] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const [run, start] = useState<"hover" | number>(0);
  const [phase, setPhase] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const bench = useRef<HTMLDivElement>(null);
  const view = phase === null ? current : sequence[phase].stage;
  const active = phase === null ? preview : view;
  function select(index: number) {
    start(0);
    choose(index);
    setPreview(index);
  }
  useEffect(() => {
    if (!run || reduced) {
      setPhase(run ? 4 : null);
      return;
    }
    const timers = sequence.map(({ at }, i) =>
      window.setTimeout(() => setPhase(i), at),
    );
    function finish() {
      timers.forEach(clearTimeout);
      start(0);
    }
    timers.push(window.setTimeout(finish, 3050));
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) finish();
    });
    observer.observe(bench.current!);
    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [run, reduced]);
  function inspect(i: number) {
    return {
      onPointerEnter: (e: React.PointerEvent) => {
        if (e.pointerType !== "touch") setPreview(i);
      },
      onPointerLeave: () => {
        const focused = bench.current?.querySelector(
          '[aria-pressed="true"]:focus-visible',
        );
        setPreview(focused ? current : null);
      },
      onFocus: (e: React.FocusEvent) => {
        if (e.currentTarget.matches(":focus-visible")) setPreview(i);
      },
      onBlur: () => setPreview(null),
    };
  }
  return (
    <div
      ref={bench}
      className={styles.bench}
      onPointerEnter={(event) => {
        if (!reduced && event.pointerType !== "touch" && !event.buttons) {
          start((previous) => previous || "hover");
        }
      }}
      onPointerLeave={() =>
        start((previous) => (previous === "hover" ? 0 : previous))
      }
      data-step={current}
      data-active={active}
      data-phase={phase}
      data-view={view}
    >
      <div className={styles.figure}>
        <div className={styles.track}>
          {children}
          <Inference active={active === 2} />
        </div>
        {stages.map(({ title }, i) => (
          <button
            key={title}
            {...inspect(i)}
            className={styles.target}
            tabIndex={-1}
            aria-label={`Inspect ${title}`}
            onClick={() => select(i)}
            type="button"
          />
        ))}
      </div>
      <div
        className={styles.choices}
        role="group"
        aria-label="Explore the stack"
      >
        {stages.map(({ title }, i) => (
          <button
            key={title}
            {...inspect(i)}
            type="button"
            aria-pressed={i === current}
            aria-controls="workbench-description"
            onClick={() => select(i)}
            onKeyDown={(event) => {
              if (event.key !== "ArrowRight" && event.key !== "ArrowLeft")
                return;
              event.preventDefault();
              const next =
                (i + (event.key === "ArrowRight" ? 1 : -1) + stages.length) %
                stages.length;
              event.currentTarget.parentElement
                ?.querySelectorAll("button")
                [next].focus();
              select(next);
            }}
          >
            {title}
          </button>
        ))}
        <motion.span
          initial={false}
          animate={{ x: current * 100 + "%" }}
          transition={reduced ? { duration: 0 } : tween}
        />
      </div>
      <div className={styles.catalog}>
        {stages.map(({ tools, title }, i) => (
          <div key={title} {...inspect(i)} data-selected={i === current}>
            <strong>{title}</strong>
            {i === 2 && <small>AI development tools</small>}
            {tools}
          </div>
        ))}
      </div>
      <div id="workbench-description" className={styles.caption}>
        <a href="#stylesnap">StyleSnap AI ↗</a>
        <div aria-live={run === "hover" ? "off" : "polite"}>
          {stages.map(({ title, purpose }, i) => (
            <p key={title} aria-hidden={view !== i || phase === 4}>
              {purpose}
            </p>
          ))}
          <p aria-hidden={phase !== 4}>
            The styled photo returns to the preview.
          </p>
        </div>
        <button
          type="button"
          onClick={() => start((n) => (n === "hover" ? 1 : n + 1))}
        >
          Run example <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
