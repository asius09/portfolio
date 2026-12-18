"use client";

import { Children, useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { tween } from "@/lib/choreography";
import styles from "./Work.module.css";

export function WorkControls({
  children,
  items,
}: {
  children: ReactNode;
  items: { id: string; title: string }[];
}) {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    function followHash() {
      const index = items.findIndex(({ id }) => location.hash === "#" + id);
      if (index !== -1) setActive(index);
    }
    followHash();
    window.addEventListener("hashchange", followHash);
    return () => window.removeEventListener("hashchange", followHash);
  }, [items]);
  function change(index: number) {
    setActive(index);
    if (items.some(({ id }) => location.hash === "#" + id)) {
      history.replaceState(history.state, "", "#" + items[index].id);
    }
  }
  return (
    <div className={styles.gallery}>
      {items.map(({ id }) => (
        <span key={id} id={id} tabIndex={-1} className={styles.target} />
      ))}
      <details className={styles.list}>
        <summary aria-label="Project list">
          {active + 1} <span>/</span> {items.length}
        </summary>
        {items.map(({ id, title }, index) => (
          <a
            href={"#" + id}
            key={id}
            onClick={(event) => {
              event.preventDefault();
              const panel = event.currentTarget.closest("details");
              if (panel) {
                panel.open = false;
                panel.querySelector("summary")?.focus({ preventScroll: true });
              }
              history.replaceState(history.state, "", "#" + id);
              change(index);
            }}
          >
            {title}
          </a>
        ))}
      </details>
      <div className={styles.slides} aria-live="polite">
        {Children.toArray(children).map((child, index) => (
          <motion.div
            key={items[index].id}
            className={styles.slide}
            aria-hidden={index !== active}
            initial={false}
            animate={{
              clipPath:
                reduced || index === active
                  ? "inset(0 0% 0 0)"
                  : "inset(0 100% 0 0)",
            }}
            transition={index === active ? tween : { duration: 0 }}
          >
            {child}
          </motion.div>
        ))}
      </div>
      <div className={styles.controls}>
        {[-1, 1].map((direction) => (
          <button
            key={direction}
            type="button"
            aria-label={direction === 1 ? "Next project" : "Previous project"}
            onClick={() =>
              change((active + direction + items.length) % items.length)
            }
          >
            <svg
              aria-hidden
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            >
              <path d={direction === 1 ? "M7 4l6 6-6 6" : "M13 4l-6 6 6 6"} />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}
