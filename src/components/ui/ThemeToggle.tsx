"use client";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";

// Sample the leading edge at fixed heights so adjacent polygons interpolate continuously.
function front(x: number, y: number) {
  const w = innerWidth,
    h = innerHeight;
  const points = Array.from({ length: 57 }, (_, i) => (h * i) / 56);
  return Array.from({ length: 23 }, (_, frame) => {
    const t = frame / 22;
    const edge = points.map((v) => {
      const d = Math.abs(v - y) / h;
      const lag = 0.35 * d + 0.12 * d * d;
      const p = Math.max(0, Math.min(1, (t - lag) / 0.53));
      const ripple =
        Math.sin(Math.PI * p) *
        (0.062 * Math.sin((v / h) * 8 - t * 6) +
          0.03 * Math.sin((v / h) * 15 + t * 4));
      const left = x - (x + 3) * p + w * ripple;
      const right = x + (w - x + 3) * Math.min(1, p * 6);
      return [left, right];
    });
    const coords = (side: number) =>
      edge.map(
        (pair, i) =>
          `${((100 * pair[side]) / w).toFixed(3)}% ${((100 * points[i]) / h).toFixed(3)}%`,
      );
    return {
      clipPath:
        "polygon(" + [...coords(0), ...coords(1).reverse()].join(",") + ")",
    };
  });
}
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, mount] = useState(false);
  const revision = useRef(0);
  const pending = useRef<ViewTransition | null>(null);
  useEffect(() => {
    mount(true);
    const stop = () => pending.current?.skipTransition();
    window.addEventListener("scroll", stop, { passive: true });
    window.addEventListener("resize", stop);
    return () => {
      stop();
      window.removeEventListener("scroll", stop);
      window.removeEventListener("resize", stop);
    };
  }, []);
  function switchTo(theme: string, button: HTMLButtonElement) {
    const request = ++revision.current;
    const interrupted = pending.current;
    interrupted?.skipTransition();
    pending.current = null;
    if (
      !document.startViewTransition ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      interrupted
    ) {
      setTheme(theme);
      return;
    }
    if (theme === resolvedTheme) return;
    const rect = button.getBoundingClientRect();
    const frames = front(rect.x + rect.width / 2, rect.y + rect.height / 2);
    const transition = document.startViewTransition(() => {
      if (request === revision.current) flushSync(() => setTheme(theme));
    });
    pending.current = transition;
    transition.ready
      .then(() => {
        if (pending.current !== transition) return;
        const rail = document.querySelector(".mast");
        rail?.animate(
          [
            { borderBottomColor: "var(--line)" },
            { borderBottomColor: "var(--wave)", offset: 0.32 },
            { borderBottomColor: "var(--line)" },
          ],
          { duration: 610 },
        );
        document.documentElement.animate(frames, {
          duration: 740,
          easing: "cubic-bezier(.37,0,.19,1)",
          fill: "both",
          pseudoElement: "::view-transition-new(root)",
        });
      })
      .catch(() => transition.skipTransition());
    transition.finished.finally(() => {
      if (pending.current === transition) pending.current = null;
    });
  }
  const dark = mounted && resolvedTheme === "dark";
  return (
    <button
      className="dot"
      type="button"
      role="switch"
      aria-label="Graphite theme"
      aria-checked={dark}
      title={dark ? "Switch to Paper" : "Switch to Graphite"}
      onClick={(e) => switchTo(dark ? "light" : "dark", e.currentTarget)}
    >
      <span aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z" />
        </svg>
      </span>
    </button>
  );
}
