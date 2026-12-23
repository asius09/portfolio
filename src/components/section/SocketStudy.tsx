"use client";
import { useEffect, useRef, useState } from "react";
import { TextMorph } from "torph/react";
import { Button } from "@ui-sdk/react/button";
import { animate, useReducedMotion } from "motion/react";
import { sound } from "../../lib/sound";
import styles from "./Booking.module.css";

function Glyphs() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false,
      frame = 0,
      previous = 0,
      phase = 0;
    function draw() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      const ratio = Math.min(2, devicePixelRatio);
      if (
        canvas.width !== Math.round(w * ratio) ||
        canvas.height !== Math.round(h * ratio)
      ) {
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.font = "10px sans-serif";
      ctx.textAlign = "center";
      for (let x = 0; x < w; x += 8) {
        const u = x / w;
        for (let y = 5; y < h; y += 9) {
          const v = y / h - 0.5;
          const waves =
            Math.sin(15 * u + 5 * v + phase) * 0.13 +
            Math.cos(8 * u - 4 * v - phase * 0.65) * 0.1;
          const ridge = Math.cos((v - waves) * 19 + Math.sin(u * 10) * 2);
          const weight = Math.pow((ridge + 1) / 2, 3);
          const fade = Math.pow(Math.max(0, 1 - 4 * v * v), 1.6);
          const dist = Math.min(
            ...[0.13, 0.5, 0.87].map((center) =>
              Math.hypot((center - u) * w, v * h),
            ),
          );
          ctx.globalAlpha =
            (0.12 + 0.69 * weight) *
            fade *
            Math.min(1, Math.max(0, (dist - 30) / (w < 500 ? 30 : 60)));
          ctx.fillText(
            weight > 0.85
              ? "+"
              : weight > 0.53
                ? "/"
                : weight > 0.2
                  ? "·"
                  : ".",
            x,
            y,
          );
        }
      }
    }
    function tick(t: number) {
      if (t - previous >= 40) {
        phase += Math.min(60, t - previous) * 0.00058;
        previous = t;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    function update() {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden && !preference.matches)
        frame = requestAnimationFrame(tick);
    }
    const resize = new ResizeObserver(draw);
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    viewport.observe(canvas);
    resize.observe(canvas);
    preference.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      cancelAnimationFrame(frame);
      viewport.disconnect();
      resize.disconnect();
      preference.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
}
function Endpoint({ server }: { server: boolean }) {
  return (
    <svg
      viewBox="0 0 80 88"
      fill="var(--paper)"
      stroke="currentColor"
      strokeWidth="1.3"
      aria-hidden="true"
    >
      {server ? (
        [24, 12, 0].map((offset) => (
          <g key={offset} transform={`translate(0 ${offset})`}>
            <path d="M6 25 40 7 74 25V34L40 52 6 34Z" />
            <path d="M6 25 40 43 74 25M40 43V52" fill="none" />
            <path d="M12 32l10 5" strokeWidth="2.5" />
            <circle cx="65" cy="34" r="1" fill="currentColor" />
          </g>
        ))
      ) : (
        <>
          <rect x="19" y="7" width="42" height="74" rx="7" />
          <path d="M34 12h12M33 75h14" strokeLinecap="round" />
          <path d="M11 29Q11 25 15 25H49Q53 25 53 29V43Q53 47 49 47H23L15 53V47Q11 47 11 43Z" />
          <path d="M19 33H45M19 39H34" />
          <path data-receipt d="M42 53H69V66H42Z" fill="currentColor" />
          <path
            d="M49 59l3 3 5-6m-2 5 2 1 5-6"
            stroke="var(--paper)"
            fill="none"
          />
        </>
      )}
    </svg>
  );
}
const states = [
  "Send a test message",
  "Message sent",
  "Routing message",
  "Syncing clients",
  "Both clients synced",
];
export function SocketStudy() {
  const [state, setState] = useState(0);
  const [run, start] = useState(0);
  const reduced = useReducedMotion();
  const field = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!run) return;
    const el = field.current!;
    function finish() {
      setState(4);
      sound.packet(4);
      el.style.setProperty("--travel", "1");
    }
    if (reduced) {
      finish();
      return;
    }
    let previous = 0;
    const clock = animate(0, 1, {
      duration: 2.8,
      ease: "linear",
      onUpdate(t) {
        const phase = t < 0.34 ? 1 : t < 0.56 ? 2 : 3;
        if (previous !== phase) {
          setState(phase);
          if (phase === 1 || phase === 2) sound.packet(phase);
          previous = phase;
        }
        const p = phase === 1 ? t / 0.34 : phase === 2 ? 0 : (t - 0.56) / 0.44;
        el.style.setProperty("--travel", String(p));
      },
      onComplete: finish,
    });
    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        clock.stop();
        finish();
      }
    });
    visibility.observe(el);
    return () => {
      visibility.disconnect();
      clock.stop();
    };
  }, [run, reduced]);
  function send() {
    if (state === 0 || state === 4) start((n) => n + 1);
  }
  return (
    <div ref={field} data-state={state} className={styles.field}>
      <Button
        className={styles.trigger}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse" && !reduced) send();
        }}
        aria-label="Send a test message"
        aria-describedby="chat-status"
        onClick={() => {
          sound.click();
          send();
        }}
      />
      <div className={styles.surface}>
        <Glyphs />
        <svg
          className={styles.lines}
          viewBox="0 0 1000 280"
          preserveAspectRatio="none"
          aria-hidden="true"
          fill="none"
        >
          {[
            "M130 140H234L300 85H435L500 140",
            "M500 140L435 195H300L234 140H130",
            "M500 140H600L665 85H805L870 140",
          ].map((d) => (
            <g key={d}>
              <path
                d={d}
                stroke="var(--muted)"
                strokeOpacity=".65"
                vectorEffect="non-scaling-stroke"
              />
              <path
                className={styles.signal}
                d={d}
                pathLength="1"
                strokeWidth="3"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}
        </svg>
        {["Parent", "Socket server", "Specialist"].map((name, i) => (
          <div
            key={name}
            className={styles.node}
            data-lit={
              state === 4 ||
              (i === 0 && state === 1) ||
              (i === 1 && state === 2)
            }
          >
            <Endpoint server={i === 1} />
            <span>{name}</span>
          </div>
        ))}
      </div>
      <div className={styles.transport}>
        <span role="status" id="chat-status">
          <TextMorph duration={220} respectReducedMotion>
            {states[state]}
          </TextMorph>
        </span>
      </div>
    </div>
  );
}
