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
import { IconArrowUpRight, IconBrandGithubFilled } from "@tabler/icons-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
} from "react";
import { selectedWork, type ProjectEntry } from "@/data/workIndex";
import { setFaviconOverride, type FaviconState } from "../../lib/favicon";
import { sound } from "../../lib/sound";
import { Brain } from "./Brain";
import s from "./Work.module.css";

const SMOOTH_OUT = [0.22, 1, 0.36, 1] as const;
const CARD_SPRING = { stiffness: 250, damping: 30, mass: 0.72 };
const TILT_SPRING = { stiffness: 220, damping: 26, mass: 0.65 };

function MobileProjectPreview({
  item,
  reduced,
}: {
  item: ProjectEntry;
  reduced: boolean | null;
}) {
  const [activeShot, setActiveShot] = useState(0);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const reelRef = useRef<HTMLDivElement>(null);
  const shotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const scrollRafRef = useRef<number>(0);

  const handleSurfacePointer = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      const el = surfaceRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const rx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ry = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      el.style.setProperty("--px", `${(rx * 100).toFixed(1)}%`);
      el.style.setProperty("--py", `${(ry * 100).toFixed(1)}%`);
    },
    [],
  );

  const handleReelScroll = useCallback(() => {
    if (item.shots.length <= 1 || scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = 0;
      const reel = reelRef.current;
      if (!reel) return;
      const center = reel.scrollLeft + reel.clientWidth / 2;
      let closest = 0;
      let bestDist = Infinity;
      shotRefs.current.forEach((btn, idx) => {
        if (!btn) return;
        const btnCenter = btn.offsetLeft + btn.offsetWidth / 2;
        const dist = Math.abs(btnCenter - center);
        if (dist < bestDist) {
          bestDist = dist;
          closest = idx;
        }
      });
      setActiveShot((prev) => (prev === closest ? prev : closest));
    });
  }, [item.shots.length]);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    };
  }, []);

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
        ref={reelRef}
        className={s.mobileReel}
        data-kind={item.kind}
        role="group"
        aria-label={`${item.title} screenshots`}
        onScroll={handleReelScroll}
      >
        {item.shots.map((shot, idx) => {
          const isFocused = idx === activeShot;
          return (
            <button
              key={shot.src}
              ref={(el) => {
                shotRefs.current[idx] = el;
              }}
              type="button"
              className={s.mobileShotBtn}
              data-focused={reduced || isFocused ? "true" : "false"}
              aria-pressed={isFocused}
              aria-label={`Show ${shot.label}`}
              onClick={(e) => {
                sound.tab(idx);
                setActiveShot(idx);
                e.currentTarget.scrollIntoView({
                  behavior: reduced ? "auto" : "smooth",
                  inline: "center",
                  block: "nearest",
                });
              }}
            >
              <Image
                src={shot.src}
                alt={shot.alt}
                width={shot.width}
                height={shot.height}
                sizes={item.kind === "mobile" ? "140px" : "220px"}
                loading={idx < 3 ? "eager" : "lazy"}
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
  const [suppressCard, setSuppressCard] = useState(false);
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
      const cardW =
        cardRef.current?.offsetWidth ??
        Math.min(348, Math.max(276, bounds.width * 0.32));
      const cardH =
        cardRef.current?.offsetHeight ??
        Math.round((cardW - 12) * (9 / 16) + 38);

      // Flip horizontally before crossing the right-side action buttons so controls stay clear.
      const localX = clientX - bounds.left;
      const rawX =
        localX > bounds.width * 0.56
          ? localX - cardW - 24
          : Math.max(bounds.width * 0.48, localX + 26);
      const clampedX = Math.max(12, Math.min(bounds.width - cardW - 12, rawX));
      const rawY = clientY - bounds.top - cardH * 0.45;
      const clampedY = Math.max(
        -10,
        Math.min(bounds.height - cardH + 10, rawY),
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
      const overControl = Boolean(
        (e.target as Element | null)?.closest("[data-actions], a, button"),
      );
      const wasClosed = activeIndex === null || suppressCard;
      if (activeIndex !== index) sound.hover(index);
      setActiveIndex(index);
      setSuppressCard(overControl);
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
      if (!overControl) {
        positionCard(e.clientX, e.clientY, e.currentTarget, wasClosed);
      }
    },
    [activeIndex, hoverCapable, positionCard, suppressCard],
  );

  const handleRowMove = useCallback(
    (index: number, e: PointerEvent<HTMLElement>) => {
      if (!hoverCapable || e.pointerType !== "mouse") return;
      const overControl = Boolean(
        (e.target as Element | null)?.closest("[data-actions], a, button"),
      );
      const reappearing = suppressCard && !overControl;
      if (activeIndex !== index) setActiveIndex(index);
      if (suppressCard !== overControl) setSuppressCard(overControl);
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
      if (!overControl) {
        positionCard(e.clientX, e.clientY, e.currentTarget, reappearing);
      }
    },
    [activeIndex, hoverCapable, positionCard, suppressCard],
  );

  const handleRowFocus = useCallback(
    (index: number, e: FocusEvent<HTMLElement>) => {
      if (!hoverCapable || !e.currentTarget.matches(":focus-within")) return;
      if (!e.target.matches(":focus-visible")) return;
      const bounds = listRef.current?.getBoundingClientRect();
      const rowBounds = e.currentTarget.getBoundingClientRect();
      if (!bounds) return;
      setSuppressCard(false);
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
    setSuppressCard(false);
  }, []);

  const handleListBlur = useCallback((e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setActiveIndex(null);
      setSuppressCard(false);
    }
  }, []);

  const activeItem =
    activeIndex !== null && !suppressCard ? selectedWork[activeIndex] : null;

  useEffect(() => {
    const item = activeIndex !== null ? selectedWork[activeIndex] : null;
    if (!item) {
      setFaviconOverride(null);
      return;
    }
    setFaviconOverride(`project:${item.id}` as FaviconState);
    return () => setFaviconOverride(null);
  }, [activeIndex]);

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
            const githubUrl = "https://github.com/asius09/" + item.repo;
            const hasDistinctGithubLink = item.link !== githubUrl;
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
                      {hasDistinctGithubLink && (
                        <a
                          href={githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={item.title + " on GitHub"}
                        >
                          <IconBrandGithubFilled size={15} aria-hidden />
                          GitHub
                        </a>
                      )}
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
                          : { opacity: 0, scale: 0.98, filter: "blur(3px)" }
                      }
                      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                      exit={
                        reduced
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.99, filter: "blur(2px)" }
                      }
                      transition={{
                        duration: reduced ? 0.01 : 0.25,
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
