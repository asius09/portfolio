"use client";
import {
  animate,
  m,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import Image from "next/image";
import { useState, useRef, useLayoutEffect } from "react";
import { IconChevronRight } from "@tabler/icons-react";
import { Brain } from "./Brain";
import s from "./ProductPreview.module.css";

const screens = [
  ["0", "Explore", "Open Banff"],
  ["1", "Banff National Park", "See highlights"],
  ["highlights", "Highlights & budget", "Save Banff"],
  ["saved", "Banff saved", "View itinerary"],
  ["2", "My trip", "Explore again"],
];
const wrap = (value: number) =>
  ((value % screens.length) + screens.length) % screens.length;
const relative = (value: number) =>
  wrap(value + screens.length / 2) - screens.length / 2;

function Phone({
  index,
  step,
  position,
  move,
}: {
  index: number;
  step: number;
  position: MotionValue<number>;
  move: (by: number) => void;
}) {
  const [file, title] = screens[index];
  const offset = relative(index - step);
  const distance = useTransform(position, (value) => relative(index - value));
  // Spread the phones apart as they pass so the change in depth stays hidden.
  const transform = useTransform(distance, (d) => {
    const depth = Math.min(2, Math.abs(d));
    const x =
      Math.sign(d) *
      (depth <= 1 ? 65 * Math.sin((depth * Math.PI) / 2) : 65 * (2 - depth));
    return `translate3d(${x}%,${depth * 5}%,${-85 * depth}px) rotateY(${-14 * d}deg) rotateZ(${9 * d}deg) scale(${1 - 0.09 * depth})`;
  });
  const opacity = useTransform(distance, [-1.8, -1, 1, 1.8], [0, 1, 1, 0]);
  const zIndex = useTransform(distance, (d) =>
    Math.round(100 - 30 * Math.abs(d)),
  );
  return (
    <m.button
      type="button"
      style={{ transform, opacity, zIndex }}
      data-offset={offset}
      inert={Math.abs(offset) > 1}
      tabIndex={offset === 0 ? 0 : -1}
      aria-label={offset === 0 ? screens[step][2] : "Show " + title}
      onClick={() => move(offset || 1)}
    >
      <Image
        src={"/outta-" + file + ".webp"}
        alt={title}
        draggable={false}
        width={300}
        height={650}
      />
    </m.button>
  );
}

function ProgressTick({
  position,
  index,
}: {
  position: MotionValue<number>;
  index: number;
}) {
  const strength = useTransform(position, (value) =>
    Math.max(0, 1 - Math.abs(relative(index - value))),
  );
  return (
    <b>
      <m.span style={{ opacity: strength, scaleX: strength }} />
    </b>
  );
}

function Trip() {
  const deck = useRef<HTMLDivElement>(null);
  const followFocus = useRef(false);
  const [step, setStep] = useState(0);
  const target = useRef(0);
  const position = useMotionValue(0);
  const reduced = useReducedMotion();
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    origin: number;
    stride: number;
    axis?: "x" | "y";
  } | null>(null);
  const suppressClick = useRef(false);
  const [, label, action] = screens[step];

  useLayoutEffect(() => {
    if (followFocus.current)
      deck.current
        ?.querySelector<HTMLButtonElement>('[data-offset="0"]')
        ?.focus({ preventScroll: true });
    followFocus.current = false;
  }, [step]);

  function move(by: number) {
    followFocus.current = !!deck.current?.querySelector("button:focus-visible");
    target.current += by;
    setStep(wrap(target.current));
    if (reduced) position.jump(target.current);
    else
      animate(position, target.current, {
        type: "spring",
        stiffness: 310,
        damping: 31,
        mass: 1,
      });
  }

  function finish(e: React.PointerEvent<HTMLDivElement>, cancelled = false) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== e.pointerId) return;
    drag.current = null;
    if (gesture.axis !== "x") return;
    const delta = (gesture.x - e.clientX) / gesture.stride;
    const velocity = reduced ? 0 : position.getVelocity();
    const projected = delta + Math.max(-0.23, Math.min(0.23, velocity * 0.06));
    move(!cancelled && Math.abs(projected) > 0.32 ? Math.sign(projected) : 0);
  }

  return (
    <div
      className={s.trip}
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        move(e.key === "ArrowRight" ? 1 : -1);
      }}
    >
      <div
        ref={deck}
        className={s.phone}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          suppressClick.current = false;
          drag.current = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            origin: position.get(),
            stride: e.currentTarget.clientHeight * 0.39,
          };
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const g = drag.current;
          if (!g || g.id !== e.pointerId) return;
          const dx = g.x - e.clientX,
            dy = g.y - e.clientY;
          if (!g.axis) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return;
            suppressClick.current = true;
            g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
            if (g.axis === "x") {
              position.stop();
              g.origin = position.get();
            }
          }
          if (g.axis === "x" && !reduced)
            position.set(g.origin + Math.max(-1, Math.min(1, dx / g.stride)));
        }}
        onPointerUp={(e) => finish(e)}
        onPointerCancel={(e) => finish(e, true)}
        onLostPointerCapture={(e) => finish(e, true)}
        onClickCapture={(e) => {
          if (e.detail && suppressClick.current) e.stopPropagation();
        }}
      >
        {screens.map(([file], i) => (
          <Phone
            key={file}
            index={i}
            step={step}
            position={position}
            move={move}
          />
        ))}
      </div>
      <nav aria-label="Outta walkthrough">
        <button
          type="button"
          aria-label="Previous screen"
          onClick={() => move(-1)}
        >
          <IconChevronRight size={17} />
        </button>
        <span aria-live="polite" aria-atomic="true">
          <span key={step} className={s.caption}>
            <span className="sr-only">
              {step + 1} of {screens.length} ·{" "}
            </span>
            {label}
          </span>
          <i aria-hidden className={s.steps}>
            {screens.map(([id], i) => (
              <ProgressTick key={id} index={i} position={position} />
            ))}
          </i>
        </span>
        <button
          type="button"
          aria-label="Next screen"
          title={action}
          onClick={() => move(1)}
        >
          <IconChevronRight size={17} />
        </button>
      </nav>
    </div>
  );
}
export function ProductPreview({ id }: { id: string }) {
  return (
    <div className={s.frame}>
      {id === "company-brain" ? <Brain /> : <Trip />}
    </div>
  );
}
