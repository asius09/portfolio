"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { useMotionValueEvent, useSpring } from "motion/react";
import styles from "./Workbench.module.css";

const follow = { stiffness: 560, damping: 32, mass: 0.52 };

// Ease toward each center without jumping at the midpoint between tiles.
function attract(position: number, center: number, pitch: number) {
  const phase = ((position - center) * 2 * Math.PI) / pitch;
  return position - Math.sin(phase) * pitch * 0.1;
}

export function StackLens({ children }: { children: ReactNode }) {
  const lens = useRef<HTMLDivElement>(null);
  const horizontal = useSpring(0, follow);
  const vertical = useSpring(0, follow);

  useMotionValueEvent(horizontal, "change", (value) => {
    const el = lens.current;
    if (!el) return;
    el.style.setProperty("--x", value + "px");
    const vx = Math.max(-12, Math.min(12, horizontal.getVelocity() * 0.012));
    el.style.setProperty("--vx", `${vx.toFixed(2)}px`);
  });
  useMotionValueEvent(vertical, "change", (value) => {
    const el = lens.current;
    if (!el) return;
    el.style.setProperty("--y", value + "px");
    const vy = Math.max(-12, Math.min(12, vertical.getVelocity() * 0.012));
    el.style.setProperty("--vy", `${vy.toFixed(2)}px`);
  });

  const caption = useRef<HTMLSpanElement>(null);

  function inspect(event: PointerEvent<HTMLDivElement>) {
    const root = event.currentTarget;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = root.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    if (x < 0 || x >= bounds.width || y < 0 || y >= bounds.height) {
      close(event);
      return;
    }

    // Resolve the nearest lane and mark even in the gaps or during touch capture.
    const lanes = root.firstElementChild!.children;
    const first = lanes[0].getBoundingClientRect();
    const center = first.top + first.height / 2 - bounds.top;
    const spacing = lanes[1].getBoundingClientRect().top - first.top;
    const row = Math.max(
      0,
      Math.min(lanes.length - 1, Math.round((y - center) / spacing)),
    );
    const lane = lanes[row];
    const list = lane.firstElementChild!;
    const pitch = list.getBoundingClientRect().width / list.children.length;
    const start =
      lane.getBoundingClientRect().left - bounds.left + first.height / 2;
    const index = Math.round((x - start) / pitch);
    const tile = lane.querySelectorAll("li")[index];
    if (!tile) return;

    const targetX = attract(x, start + index * pitch, pitch);
    const targetY = attract(y, center + row * spacing, spacing);
    if (root.dataset.inspecting === undefined) {
      horizontal.jump(targetX);
      vertical.jump(targetY);
    } else {
      horizontal.set(targetX);
      vertical.set(targetY);
    }
    root.dataset.inspecting = String(row);
    const label =
      tile.querySelector('[role="img"]')?.getAttribute("aria-label") ?? "";
    if (caption.current && caption.current.textContent !== label)
      caption.current.textContent = label;
  }

  function close(event: PointerEvent<HTMLDivElement>) {
    delete event.currentTarget.dataset.inspecting;
  }

  return (
    <div
      className={styles.stack}
      onPointerMove={inspect}
      onPointerDown={inspect}
      onPointerLeave={close}
      onPointerCancel={close}
      onPointerUp={(event) => {
        if (event.pointerType !== "mouse") close(event);
      }}
    >
      <div className={styles.window}>{children}</div>
      <div ref={lens} aria-hidden="true" className={styles.lens}>
        <div className={styles.window}>{children}</div>
        <div className={styles.glassMeniscus} />
        <div className={styles.rim} />
        <span className={styles.caption} ref={caption} />
      </div>
    </div>
  );
}
