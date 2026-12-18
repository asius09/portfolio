"use client";
import { useEffect, useRef } from "react";
import { followScroll } from "../../lib/choreography";
import { construct, tasks } from "../../lib/opening";
import { sectionSwarm } from "../../lib/sectionSwarm";
import { attachPeel } from "../../lib/peel";
import "./opening.css";

export function Sequence() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const stage = ref.current?.parentElement;
    if (!stage) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const peel = attachPeel(stage, reduced);
    let stop: (() => void) | undefined, cleanup: (() => void) | undefined;
    let sections: ReturnType<typeof sectionSwarm> | undefined;
    const initial = document.documentElement.dataset;
    function release() {
      delete initial.opening;
      document.dispatchEvent(new Event("opening-ready"));
    }
    function settle() {
      if (initial.opening !== "pending" && !stop) return;
      release();
      stop?.();
      stop = undefined;
      sections?.start();
    }
    function play() {
      peel?.reset();
      release();
      stop?.();
      if (!stage || reduced.matches || document.hidden) return;
      try {
        stop = construct(stage, () => sections?.start(), peel?.show);
      } catch (error) {
        sections?.start();
        console.error("Opening skipped", error);
      }
    }
    function replay() {
      play();
    }
    function configure() {
      cleanup?.();
      sections?.dispose();
      if (!reduced.matches) {
        cleanup = followScroll();
        if (initial.opening === "pending" && stage)
          sections = sectionSwarm(stage);
      }
    }
    function change() {
      settle();
      configure();
    }
    configure();
    const frame = requestAnimationFrame(() => {
      if (initial.opening === "pending") play();
      else sections?.start();
    });
    const events = [
      "scroll",
      "pointerdown",
      "wheel",
      "keydown",
      "touchstart",
      "resize",
      "pagehide",
    ] as const;
    events.forEach((event) =>
      window.addEventListener(event, settle, { passive: true }),
    );
    window.addEventListener("replay-opening", replay);
    document.addEventListener("visibilitychange", settle);
    reduced.addEventListener("change", change);
    return () => {
      peel?.dispose();
      cancelAnimationFrame(frame);
      sections?.dispose();
      stop?.();
      cleanup?.();
      events.forEach((event) => window.removeEventListener(event, settle));
      window.removeEventListener("replay-opening", replay);
      document.removeEventListener("visibilitychange", settle);
      reduced.removeEventListener("change", change);
    };
  }, []);
  return (
    <div className="swarm" ref={ref} aria-hidden>
      <span className="quota">Agent quota reached</span>
      <div className="snap-ring" />
      <div className="selection-frame">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="type-guides" />
      <div className="inspection" />
      <div className="next-rule" />
      {Object.entries(tasks)
        .filter(([id]) => id !== "release")
        .map(([id, [owner]]) => (
          <div key={id} data-owner={id} className="agent">
            <i />
            <svg width="17" height="22" viewBox="0 0 17 22">
              <path
                d="M1 1L15 11L8 12L5 20Z"
                stroke="currentColor"
                strokeWidth="1.6"
                fill="var(--paper)"
              />
            </svg>
            <span>{owner}</span>
          </div>
        ))}
    </div>
  );
}
