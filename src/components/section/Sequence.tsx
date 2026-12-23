"use client";
import { useEffect, useRef } from "react";
import { followScroll } from "../../lib/choreography";
import { construct, tasks } from "../../lib/opening";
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
    }
    function play(automatic = false) {
      peel?.reset();
      stop?.();
      try {
        if (!stage || reduced.matches || document.hidden) return;
        stop = construct(stage, peel?.show, automatic);
      } catch (error) {
        console.error("Opening skipped", error);
      } finally {
        // The first frame owns every mask before the pre-paint guard drops.
        release();
      }
    }
    function replay() {
      play();
    }
    function configure() {
      cleanup?.();
      if (stage && !reduced.matches) {
        cleanup = followScroll();
      }
    }
    function change() {
      settle();
      configure();
    }
    configure();
    let frame: number;
    let disposed = false;
    function begin() {
      if (
        initial.opening === "pending" &&
        window.scrollY < 2 &&
        (!location.hash || location.hash === "#top")
      )
        play(true);
      else {
        release();
      }
      initial.navigation = "ready";
    }
    // Wait for the actual type metrics before sampling line bounds. The head
    // guard releases content independently if the font takes too long.
    if (initial.opening === "pending" && document.fonts?.status === "loading") {
      void document.fonts.ready.then(() => {
        if (!disposed) frame = requestAnimationFrame(begin);
      });
    } else frame = requestAnimationFrame(begin);
    let destination: HTMLElement | null = null;
    function highlight() {
      const mark = destination;
      destination = null;
      if (!mark || reduced.matches) return;
      const { top, bottom } = mark.getBoundingClientRect();
      if (top >= innerHeight || bottom <= 0) return;
      mark.animate?.(
        [
          { translate: "-5px 0", color: "var(--wave)" },
          { translate: "0 0", color: "var(--muted)" },
        ],
        { duration: 650, easing: "ease-out" },
      );
    }
    function arrive() {
      destination = null;
      settle();
      const target = document.getElementById(location.hash.slice(1));
      if (!target) return;
      const region = target.closest<HTMLElement>(".band,footer");
      if (!region) return;
      destination = region.querySelector<HTMLElement>(".index");
      const top = region.getBoundingClientRect().top;
      if (!("onscrollend" in document) || (top >= 0 && top < innerHeight / 3))
        highlight();
    }
    document.addEventListener("scrollend", highlight);
    window.addEventListener("hashchange", arrive);
    const events = [
      "scroll",
      "pointerdown",
      "wheel",
      "keydown",
      "focusin",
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
      document.removeEventListener("scrollend", highlight);
      delete initial.navigation;
      peel?.dispose();
      disposed = true;
      cancelAnimationFrame(frame);
      stop?.();
      cleanup?.();
      events.forEach((event) => window.removeEventListener(event, settle));
      window.removeEventListener("replay-opening", replay);
      window.removeEventListener("hashchange", arrive);
      document.removeEventListener("visibilitychange", settle);
      reduced.removeEventListener("change", change);
    };
  }, []);
  return (
    <div className="swarm" ref={ref} aria-hidden>
      <div className="snap-ring" />
      <div className="selection-frame">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="type-guides" />
      <div className="scan-edge" />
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
