"use client";

import Image from "next/image";
import {
  AnimatePresence,
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { IconArrowUpRight, IconBrandGithub } from "@tabler/icons-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
} from "react";
import { selectedWork, type ProjectEntry } from "@/data/workIndex";
import { Brain } from "./Brain";
import s from "./Work.module.css";

const SMOOTH_OUT = [0.22, 1, 0.36, 1] as const;
const CARD_SPRING = { stiffness: 320, damping: 28, mass: 0.55 };
const TILT_SPRING = { stiffness: 260, damping: 24, mass: 0.6 };

function MobileProjectPreview({
  item,
  reduced,
}: {
  item: ProjectEntry;
  reduced: boolean | null;
}) {
  const [activeShot, setActiveShot] = useState(0);
  const surfaceRef = useRef<HTMLDivElement>(null);

  const handleSurfacePointer = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      const el = surfaceRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const rx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ry = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      el.style.setProperty("--px", `${(rx * 100).toFixed(1)}%`);
      el.style.setProperty("--py", `${(ry * 100).toFixed(1)}%`);
      if (item.shots.length > 1 && e.pointerType !== "touch") {
        const next = Math.min(
          item.shots.length - 1,
          Math.floor(rx * item.shots.length),
        );
        setActiveShot((prev) => (prev === next ? prev : next));
      }
    },
    [item.shots.length],
  );

  if (item.kind === "interactive") {
    return (
      <m.div
        className={s.mobilePreview}
        initial={reduced ? false : { opacity: 0, y: 12, filter: "blur(6px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: reduced ? 0.01 : 0.45, ease: SMOOTH_OUT }}
      >
        <div className={s.mobileBrainCard}>
          <Brain />
        </div>
      </m.div>
    );
  }

  if (item.shots.length === 1) {
    const shot = item.shots[0];
    return (
      <m.div
        ref={surfaceRef}
        className={s.mobilePreview}
        onPointerMove={handleSurfacePointer}
        onPointerDown={handleSurfacePointer}
        initial={reduced ? false : { opacity: 0, y: 12, filter: "blur(6px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: reduced ? 0.01 : 0.45, ease: SMOOTH_OUT }}
      >
        <div className={s.mobileSingleFrame}>
          <Image
            src={shot.src}
            alt={shot.alt}
            width={shot.width}
            height={shot.height}
            sizes="(max-width: 800px) 90vw, 420px"
            className={s.mobileSingleImg}
          />
          <div className={s.cursorSheen} aria-hidden="true" />
        </div>
      </m.div>
    );
  }

  const current = item.shots[activeShot] ?? item.shots[0];

  return (
    <m.div
      ref={surfaceRef}
      className={s.mobilePreview}
      onPointerMove={handleSurfacePointer}
      onPointerDown={handleSurfacePointer}
      initial={reduced ? false : { opacity: 0, y: 12, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: reduced ? 0.01 : 0.45, ease: SMOOTH_OUT }}
    >
      <div
        className={s.mobileReel}
        data-kind={item.kind}
        role="group"
        aria-label={`${item.title} screenshots`}
      >
        {item.shots.map((shot, idx) => {
          const isFocused = idx === activeShot;
          const dist = Math.abs(idx - activeShot);
          return (
            <button
              key={shot.src}
              type="button"
              className={s.mobileShotBtn}
              data-focused={isFocused}
              aria-pressed={isFocused}
              aria-label={`Show ${shot.label}`}
              onClick={() => setActiveShot(idx)}
              style={{
                filter:
                  reduced || isFocused
                    ? "blur(0px)"
                    : `blur(${Math.min(3.5, dist * 1.6)}px)`,
                opacity: isFocused ? 1 : Math.max(0.45, 0.85 - dist * 0.18),
                transform: isFocused
                  ? "scale(1) translateY(0px)"
                  : `scale(${Math.max(0.88, 0.96 - dist * 0.03)}) translateY(4px)`,
              }}
            >
              <Image
                src={shot.src}
                alt={shot.alt}
                width={shot.width}
                height={shot.height}
                sizes={item.kind === "mobile" ? "140px" : "220px"}
              />
            </button>
          );
        })}
        <div className={s.cursorSheen} aria-hidden="true" />
      </div>
      <div className={s.mobileCaptionRow}>
        <span key={current.label} className={s.shotCaption}>
          {current.label}
        </span>
        <span className={s.shotCounter} aria-hidden="true">
          {activeShot + 1} / {item.shots.length}
        </span>
      </div>
    </m.div>
  );
}

function FloatingCardContent({
  item,
  shotIndex,
  reduced,
}: {
  item: ProjectEntry;
  shotIndex: number;
  reduced: boolean | null;
}) {
  if (item.kind === "interactive") {
    return (
      <div className={s.cardInnerBrain} inert>
        <div className={s.brainScaler}>
          <Brain />
        </div>
        <div className={s.cardFooter}>
          <span>{item.title}</span>
          <span>Hybrid vector + keyword search</span>
        </div>
      </div>
    );
  }

  const shots = item.shots;
  const active = shots[Math.min(shotIndex, shots.length - 1)] ?? shots[0];
  const prev =
    shots.length > 1
      ? shots[(shotIndex - 1 + shots.length) % shots.length]
      : null;
  const next = shots.length > 1 ? shots[(shotIndex + 1) % shots.length] : null;

  if (item.kind === "mobile") {
    return (
      <div className={s.cardInnerMobile}>
        <div className={s.mobileStage}>
          {prev && (
            <div className={s.phoneGhostLeft} aria-hidden="true">
              <Image
                src={prev.src}
                alt=""
                width={prev.width}
                height={prev.height}
                sizes="120px"
              />
            </div>
          )}
          <AnimatePresence mode="popLayout" initial={false}>
            <m.div
              key={active.src}
              className={s.phoneFocus}
              initial={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.94, filter: "blur(7px)" }
              }
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 1.03, filter: "blur(7px)" }
              }
              transition={{ duration: reduced ? 0.01 : 0.24, ease: SMOOTH_OUT }}
            >
              <Image
                src={active.src}
                alt={active.alt}
                width={active.width}
                height={active.height}
                sizes="160px"
                priority
              />
            </m.div>
          </AnimatePresence>
          {next && (
            <div className={s.phoneGhostRight} aria-hidden="true">
              <Image
                src={next.src}
                alt=""
                width={next.width}
                height={next.height}
                sizes="120px"
              />
            </div>
          )}
        </div>
        <div className={s.cardFooter}>
          <span key={active.label} className={s.shotCaption}>
            {active.label}
          </span>
          <div className={s.cardDots} aria-hidden="true">
            {shots.map((shot, idx) => (
              <i key={shot.src} data-active={idx === shotIndex} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={s.cardInnerWeb}>
      <div className={s.webFrame}>
        <AnimatePresence mode="popLayout" initial={false}>
          <m.div
            key={active.src}
            className={s.webShot}
            initial={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, filter: "blur(7px)" }
            }
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 1.02, filter: "blur(7px)" }
            }
            transition={{ duration: reduced ? 0.01 : 0.24, ease: SMOOTH_OUT }}
          >
            <Image
              src={active.src}
              alt={active.alt}
              width={active.width}
              height={active.height}
              sizes="380px"
              priority
              className={
                active.width < active.height
                  ? s.webShotPortrait
                  : s.webShotCover
              }
            />
          </m.div>
        </AnimatePresence>
      </div>
      <div className={s.cardFooter}>
        <span key={active.label} className={s.shotCaption}>
          {shots.length > 1 ? active.label : item.title}
        </span>
        {shots.length > 1 ? (
          <div className={s.cardDots} aria-hidden="true">
            {shots.map((shot, idx) => (
              <i key={shot.src} data-active={idx === shotIndex} />
            ))}
          </div>
        ) : (
          <span>{active.label}</span>
        )}
      </div>
    </div>
  );
}

export function Work() {
  const reduced = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [hoverCapable, setHoverCapable] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [shotIndex, setShotIndex] = useState(0);

  const cardX = useSpring(0, CARD_SPRING);
  const cardY = useSpring(0, CARD_SPRING);
  const tiltX = useSpring(0, TILT_SPRING);
  const tiltY = useSpring(0, TILT_SPRING);

  useEffect(() => {
    const media = matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 801px)",
    );
    const update = () => {
      setHoverCapable(media.matches);
      if (!media.matches) setActiveIndex(null);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const positionCard = useCallback(
    (clientX: number, clientY: number, rowEl: HTMLElement, snap: boolean) => {
      const container = listRef.current;
      if (!container) return;
      const bounds = container.getBoundingClientRect();
      const rowBounds = rowEl.getBoundingClientRect();
      const cardW = Math.min(390, Math.max(290, bounds.width * 0.36));
      const cardH = 264;

      // Keep the preview floating cleanly on the right/cursor side without covering the left title.
      const rawX = Math.max(bounds.width * 0.46, clientX - bounds.left + 28);
      const clampedX = Math.max(16, Math.min(bounds.width - cardW - 12, rawX));
      const rawY = clientY - bounds.top - cardH * 0.52;
      const clampedY = Math.max(
        -16,
        Math.min(bounds.height - cardH + 16, rawY),
      );

      const relX = (clientX - rowBounds.left) / Math.max(1, rowBounds.width);
      const relY = (clientY - rowBounds.top) / Math.max(1, rowBounds.height);

      if (reduced || snap) {
        cardX.jump(clampedX);
        cardY.jump(clampedY);
        tiltX.jump(0);
        tiltY.jump(0);
      } else {
        cardX.set(clampedX);
        cardY.set(clampedY);
        tiltY.set((relX - 0.5) * 6);
        tiltX.set((0.5 - relY) * 5);
      }

      if (cardRef.current) {
        cardRef.current.style.setProperty(
          "--mx",
          `${(relX * 100).toFixed(1)}%`,
        );
        cardRef.current.style.setProperty(
          "--my",
          `${(relY * 100).toFixed(1)}%`,
        );
      }

      rowEl.style.setProperty("--rx", `${(relX * 100).toFixed(1)}%`);
      rowEl.style.setProperty("--ry", `${(relY * 100).toFixed(1)}%`);
    },
    [cardX, cardY, reduced, tiltX, tiltY],
  );

  const handleRowEnter = useCallback(
    (index: number, e: PointerEvent<HTMLElement>) => {
      if (!hoverCapable || e.pointerType !== "mouse") return;
      const wasClosed = activeIndex === null;
      setActiveIndex(index);
      const item = selectedWork[index];
      const rowBounds = e.currentTarget.getBoundingClientRect();
      const ratio = Math.max(
        0,
        Math.min(
          0.999,
          (e.clientX - rowBounds.left) / Math.max(1, rowBounds.width),
        ),
      );
      setShotIndex(
        item.shots.length > 1 ? Math.floor(ratio * item.shots.length) : 0,
      );
      positionCard(e.clientX, e.clientY, e.currentTarget, wasClosed);
    },
    [activeIndex, hoverCapable, positionCard],
  );

  const handleRowMove = useCallback(
    (index: number, e: PointerEvent<HTMLElement>) => {
      if (!hoverCapable || e.pointerType !== "mouse") return;
      if (activeIndex !== index) setActiveIndex(index);
      const item = selectedWork[index];
      const rowBounds = e.currentTarget.getBoundingClientRect();
      const ratio = Math.max(
        0,
        Math.min(
          0.999,
          (e.clientX - rowBounds.left) / Math.max(1, rowBounds.width),
        ),
      );
      if (item.shots.length > 1) {
        const nextShot = Math.floor(ratio * item.shots.length);
        setShotIndex((prev) => (prev === nextShot ? prev : nextShot));
      }
      positionCard(e.clientX, e.clientY, e.currentTarget, false);
    },
    [activeIndex, hoverCapable, positionCard],
  );

  const handleRowFocus = useCallback(
    (index: number, e: FocusEvent<HTMLElement>) => {
      if (!hoverCapable || !e.currentTarget.matches(":focus-within")) return;
      if (!e.target.matches(":focus-visible")) return;
      const bounds = listRef.current?.getBoundingClientRect();
      const rowBounds = e.currentTarget.getBoundingClientRect();
      if (!bounds) return;
      setActiveIndex(index);
      setShotIndex(0);
      positionCard(
        bounds.right - 200,
        rowBounds.top + rowBounds.height / 2,
        e.currentTarget,
        true,
      );
    },
    [hoverCapable, positionCard],
  );

  const handleListLeave = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const handleListBlur = useCallback((e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setActiveIndex(null);
    }
  }, []);

  const activeItem = activeIndex !== null ? selectedWork[activeIndex] : null;

  return (
    <LazyMotion features={domAnimation}>
      <section
        id="project-section"
        className={`band ${s.work}`}
        aria-labelledby="projects-heading"
        tabIndex={-1}
      >
        <header data-handoff="heading" className={s.header}>
          <h2 className="index" id="projects-heading">
            Shipped projects
          </h2>
          <a
            className={s.allRepos}
            href="https://github.com/asius09?tab=repositories"
            target="_blank"
            rel="noreferrer"
          >
            All repositories{" "}
            <IconArrowUpRight size={15} stroke={2.1} aria-hidden />
          </a>
        </header>

        <div
          ref={listRef}
          className={s.list}
          data-handoff="projects"
          onPointerLeave={handleListLeave}
          onBlur={handleListBlur}
        >
          {selectedWork.map((item, i) => {
            const isHovered = activeIndex === i;
            return (
              <article
                key={item.id}
                id={item.id}
                tabIndex={-1}
                className={s.row}
                data-active={isHovered}
                aria-labelledby={item.id + "-title"}
                onPointerEnter={(e) => handleRowEnter(i, e)}
                onPointerMove={(e) => handleRowMove(i, e)}
                onFocus={(e) => handleRowFocus(i, e)}
              >
                <div className={s.content}>
                  <div className={s.titleLine}>
                    <h3
                      id={item.id + "-title"}
                      className={s.title}
                      data-typeset
                    >
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${item.title} — ${item.action} (opens in a new tab)`}
                      >
                        {item.title}
                        <IconArrowUpRight size={16} aria-hidden />
                      </a>
                    </h3>
                    <div className={s.actions} data-actions="">
                      <a href={item.link} target="_blank" rel="noreferrer">
                        {item.action}
                        <IconArrowUpRight size={14} stroke={2.2} aria-hidden />
                      </a>
                      <a
                        href={"https://github.com/asius09/" + item.repo}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={item.title + " on GitHub"}
                      >
                        <IconBrandGithub size={15} aria-hidden />
                        GitHub
                      </a>
                    </div>
                  </div>
                  <p className={s.summary}>{item.summary}</p>
                  <MobileProjectPreview item={item} reduced={reduced} />
                </div>
              </article>
            );
          })}

          {hoverCapable && (
            <AnimatePresence>
              {activeItem && (
                <m.div
                  ref={cardRef}
                  aria-hidden="true"
                  className={s.floatingCard}
                  style={{
                    x: cardX,
                    y: cardY,
                    rotateX: tiltX,
                    rotateY: tiltY,
                  }}
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.94, filter: "blur(8px)" }
                  }
                  animate={{
                    opacity: 1,
                    scale: 1,
                    filter: "blur(0px)",
                    transition: {
                      duration: reduced ? 0.01 : 0.22,
                      ease: SMOOTH_OUT,
                    },
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.96,
                    filter: reduced ? "blur(0px)" : "blur(8px)",
                    transition: {
                      duration: reduced ? 0.01 : 0.15,
                      ease: SMOOTH_OUT,
                    },
                  }}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    <m.div
                      key={activeItem.id}
                      className={s.cardSlot}
                      initial={
                        reduced
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.97, filter: "blur(6px)" }
                      }
                      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                      exit={
                        reduced
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 1.02, filter: "blur(6px)" }
                      }
                      transition={{
                        duration: reduced ? 0.01 : 0.2,
                        ease: SMOOTH_OUT,
                      }}
                    >
                      <FloatingCardContent
                        item={activeItem}
                        shotIndex={shotIndex}
                        reduced={reduced}
                      />
                    </m.div>
                  </AnimatePresence>
                  <div className={s.cursorSheen} aria-hidden="true" />
                </m.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </section>
    </LazyMotion>
  );
}
