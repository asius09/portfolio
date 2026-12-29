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
import { IconArrowUpRight, IconSchool } from "@tabler/icons-react";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
} from "react";
import styles from "./Record.module.css";
import { setFaviconOverride } from "../../lib/favicon";
import { sound } from "../../lib/sound";

export interface CompanyRecordItem {
  id: string;
  companyName: string;
  websiteUrl?: string;
  domain?: string;
  logoUrl?: string;
  siteShot?: string;
  role: string;
  employmentType: string;
  tenure: string;
  start: string;
  startLabel: string;
  end?: string;
  endLabel: string;
  summary?: string;
}

export interface EducationRecordItem {
  qualification: string;
}

const SMOOTH_OUT = [0.22, 1, 0.36, 1] as const;
const CARD_SPRING = { stiffness: 300, damping: 30, mass: 0.6 };
const TILT_SPRING = { stiffness: 250, damping: 26, mass: 0.58 };
const NODE_SHIFT_PX = 14;
const HOVER_IN_SEC = 0.18;
const HOVER_OUT_SEC = 0.14;
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Exact cubic-bezier(0.22, 1, 0.36, 1) (--ease-smooth-out) evaluator.
function evalSmoothOut(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  // Solve x(u) = t for u via 4 Newton-Raphson iterations (x1=0.22, x2=0.36).
  let u = t;
  const cx = 3 * 0.22;
  const bx = 3 * (0.36 - 0.22) - cx;
  const ax = 1 - cx - bx;
  for (let i = 0; i < 4; i++) {
    const x = ((ax * u + bx) * u + cx) * u - t;
    const dx = (3 * ax * u + 2 * bx) * u + cx;
    if (Math.abs(dx) < 1e-5) break;
    u = Math.max(0, Math.min(1, u - x / dx));
  }
  const cy = 3 * 1;
  const by = 3 * (1 - 1) - cy;
  const ay = 1 - cy - by;
  return ((ay * u + by) * u + cy) * u;
}

type NodePoint = { x: number; y: number };
type RailSpan = { topY: number; botY: number };
type ShiftTrack = {
  from: number;
  to: number;
  elapsed: number;
  duration: number;
};

function pushSegment(
  cmds: string[],
  ax: number,
  ay: number,
  bx: number,
  by: number,
  preferLowerBend: boolean,
) {
  const dy = by - ay;
  if (Math.abs(bx - ax) < 0.25 || dy <= 0) {
    cmds.push(`L ${bx.toFixed(1)} ${by.toFixed(1)}`);
    return;
  }
  const curveSpan = Math.min(46, dy * 0.62);
  if (preferLowerBend) {
    const sy = by - curveSpan;
    if (sy > ay + 0.5) cmds.push(`L ${ax.toFixed(1)} ${sy.toFixed(1)}`);
    const c1y = sy + curveSpan * 0.54;
    const c2y = by - curveSpan * 0.46;
    cmds.push(
      `C ${ax.toFixed(1)} ${c1y.toFixed(1)}, ${bx.toFixed(1)} ${c2y.toFixed(1)}, ${bx.toFixed(1)} ${by.toFixed(1)}`,
    );
  } else {
    const ey = ay + curveSpan;
    const c1y = ay + curveSpan * 0.46;
    const c2y = ey - curveSpan * 0.54;
    cmds.push(
      `C ${ax.toFixed(1)} ${c1y.toFixed(1)}, ${bx.toFixed(1)} ${c2y.toFixed(1)}, ${bx.toFixed(1)} ${ey.toFixed(1)}`,
    );
    if (by > ey + 0.5) cmds.push(`L ${bx.toFixed(1)} ${by.toFixed(1)}`);
  }
}

function buildCleanRailPath(
  points: NodePoint[],
  shifts: number[],
  span: RailSpan,
): string {
  if (points.length < 2) return "";
  const cmds: string[] = [];
  const { topY, botY } = span;

  // Equal symmetrical top and bottom extensions beyond first and last nodes.
  cmds.push(`M ${points[0].x.toFixed(1)} ${topY.toFixed(1)}`);
  pushSegment(
    cmds,
    points[0].x,
    topY,
    points[0].x + (shifts[0] ?? 0),
    points[0].y,
    true,
  );

  for (let i = 0; i < points.length - 1; i++) {
    const sa = shifts[i] ?? 0;
    const sb = shifts[i + 1] ?? 0;
    pushSegment(
      cmds,
      points[i].x + sa,
      points[i].y,
      points[i + 1].x + sb,
      points[i + 1].y,
      Math.abs(sb) >= Math.abs(sa),
    );
  }

  const last = points.length - 1;
  pushSegment(
    cmds,
    points[last].x + (shifts[last] ?? 0),
    points[last].y,
    points[last].x,
    botY,
    false,
  );

  return cmds.join(" ");
}

export function RecordTimeline({
  companies,
  education,
}: {
  companies: CompanyRecordItem[];
  education: EducationRecordItem;
}) {
  const reduced = useReducedMotion();
  const gradId = useId();
  const totalRows = companies.length + 1;
  const listRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const gradRef = useRef<SVGLinearGradientElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const basePointsRef = useRef<NodePoint[]>([]);
  const railSpanRef = useRef<RailSpan>({ topY: 0, botY: 320 });
  const shiftsRef = useRef<number[]>(new Array(totalRows).fill(0));
  const tracksRef = useRef<ShiftTrack[]>(
    Array.from({ length: totalRows }, () => ({
      from: 0,
      to: 0,
      elapsed: 1,
      duration: HOVER_IN_SEC,
    })),
  );
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const curveRafRef = useRef<number>(0);

  const [hoverCapable, setHoverCapable] = useState(false);
  const [activeRow, setActiveRow] = useState<number | null>(null);
  const [suppressCard, setSuppressCard] = useState(false);

  const cardX = useSpring(0, CARD_SPRING);
  const cardY = useSpring(0, CARD_SPRING);
  const tiltX = useSpring(0, TILT_SPRING);
  const tiltY = useSpring(0, TILT_SPRING);

  const applyShifts = useCallback(() => {
    const pts = basePointsRef.current;
    if (pathRef.current && pts.length >= 2) {
      const span = railSpanRef.current;
      if (gradRef.current) {
        gradRef.current.setAttribute("y1", span.topY.toFixed(1));
        gradRef.current.setAttribute("y2", span.botY.toFixed(1));
      }
      pathRef.current.setAttribute(
        "d",
        buildCleanRailPath(pts, shiftsRef.current, span),
      );
    }
    rowRefs.current.forEach((rowEl, idx) => {
      if (!rowEl) return;
      rowEl.style.setProperty(
        "--shift",
        `${(shiftsRef.current[idx] ?? 0).toFixed(2)}px`,
      );
    });
  }, []);

  const kickCurveAnimation = useCallback(() => {
    if (curveRafRef.current) return;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let settled = true;
      for (let i = 0; i < totalRows; i++) {
        const track = tracksRef.current[i];
        if (!track) continue;
        if (reduced) {
          track.elapsed = track.duration;
          shiftsRef.current[i] = track.to;
          continue;
        }
        if (track.elapsed < track.duration) {
          track.elapsed = Math.min(track.duration, track.elapsed + dt);
          const p = evalSmoothOut(track.elapsed / track.duration);
          shiftsRef.current[i] = track.from + (track.to - track.from) * p;
          if (track.elapsed < track.duration) settled = false;
        } else {
          shiftsRef.current[i] = track.to;
        }
      }
      applyShifts();
      if (!settled) {
        curveRafRef.current = requestAnimationFrame(step);
      } else {
        curveRafRef.current = 0;
      }
    };
    curveRafRef.current = requestAnimationFrame(step);
  }, [applyShifts, reduced, totalRows]);

  useEffect(() => {
    for (let i = 0; i < totalRows; i++) {
      const nextTarget = activeRow === i ? NODE_SHIFT_PX : 0;
      const track = tracksRef.current[i];
      if (!track || track.to === nextTarget) continue;
      track.from = shiftsRef.current[i] ?? 0;
      track.to = nextTarget;
      track.elapsed = 0;
      track.duration = nextTarget > track.from ? HOVER_IN_SEC : HOVER_OUT_SEC;
    }
    kickCurveAnimation();
  }, [activeRow, kickCurveAnimation, totalRows]);

  const measureNodes = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const railX =
      parseFloat(getComputedStyle(list).getPropertyValue("--rail")) || 16;
    const nodes = list.querySelectorAll<HTMLElement>("[data-timeline-node]");
    const pts: NodePoint[] = [];
    nodes.forEach((node) => {
      const rowEl = node.parentElement;
      const y = rowEl ? rowEl.offsetTop + rowEl.offsetHeight / 2 : 0;
      pts.push({ x: railX, y });
    });
    const firstRow = nodes[0]?.parentElement;
    const lastRow = nodes[nodes.length - 1]?.parentElement;
    const padTop = firstRow
      ? parseFloat(getComputedStyle(firstRow).paddingTop) || 0
      : 0;
    const padBot = lastRow
      ? parseFloat(getComputedStyle(lastRow).paddingBottom) || 0
      : 0;
    const firstCenter = pts[0]?.y ?? 0;
    const lastCenter = pts[pts.length - 1]?.y ?? list.offsetHeight;
    railSpanRef.current = {
      topY: firstRow
        ? Math.max(firstRow.offsetTop + padTop, firstCenter - 12)
        : 0,
      botY: lastRow
        ? Math.min(
            lastRow.offsetTop + lastRow.offsetHeight - padBot,
            lastCenter + 12,
          )
        : list.offsetHeight,
    };
    basePointsRef.current = pts;
    applyShifts();
  }, [applyShifts]);

  useIsomorphicLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    measureNodes();
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measureNodes)
        : null;
    ro?.observe(list);
    window.addEventListener("resize", measureNodes);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measureNodes);
      if (curveRafRef.current) cancelAnimationFrame(curveRafRef.current);
    };
  }, [measureNodes, totalRows]);

  useEffect(() => {
    const media = matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 801px)",
    );
    const update = () => {
      setHoverCapable(media.matches);
      if (!media.matches) setActiveRow(null);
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
        Math.min(352, Math.max(276, bounds.width * 0.34));
      const cardH =
        cardRef.current?.offsetHeight ??
        Math.round((cardW - 12) * (9 / 16) + 38);

      const localX = clientX - bounds.left;
      const rawX =
        localX > bounds.width * 0.52
          ? localX - cardW - 28
          : Math.max(bounds.width * 0.54, localX + 28);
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
        tiltY.set((relX - 0.5) * 5);
        tiltX.set((0.5 - relY) * 4);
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
    (index: number, isCompany: boolean, e: PointerEvent<HTMLElement>) => {
      if (!hoverCapable || e.pointerType !== "mouse") return;
      const overControl = Boolean(
        (e.target as Element | null)?.closest("a, button"),
      );
      const wasClosed = activeRow === null || suppressCard;
      if (activeRow !== index) sound.hover(index);
      setActiveRow(index);
      setSuppressCard(!isCompany || overControl);
      if (isCompany && !overControl) {
        positionCard(e.clientX, e.clientY, e.currentTarget, wasClosed);
      }
    },
    [activeRow, hoverCapable, positionCard, suppressCard],
  );

  const handleRowMove = useCallback(
    (index: number, isCompany: boolean, e: PointerEvent<HTMLElement>) => {
      if (!hoverCapable || e.pointerType !== "mouse") return;
      const overControl = Boolean(
        (e.target as Element | null)?.closest("a, button"),
      );
      const reappearing = suppressCard && !overControl;
      if (activeRow !== index) setActiveRow(index);
      const nextSuppress = !isCompany || overControl;
      if (suppressCard !== nextSuppress) setSuppressCard(nextSuppress);
      if (isCompany && !overControl) {
        positionCard(e.clientX, e.clientY, e.currentTarget, reappearing);
      }
    },
    [activeRow, hoverCapable, positionCard, suppressCard],
  );

  const handleRowFocus = useCallback(
    (index: number, isCompany: boolean, e: FocusEvent<HTMLElement>) => {
      if (!hoverCapable || !e.target.matches(":focus-visible")) return;
      const bounds = listRef.current?.getBoundingClientRect();
      const rowBounds = e.currentTarget.getBoundingClientRect();
      if (!bounds) return;
      setSuppressCard(!isCompany);
      setActiveRow(index);
      if (isCompany) {
        positionCard(
          bounds.right - 220,
          rowBounds.top + rowBounds.height / 2,
          e.currentTarget,
          true,
        );
      }
    },
    [hoverCapable, positionCard],
  );

  const clearHover = useCallback(() => {
    setActiveRow(null);
    setSuppressCard(false);
  }, []);

  const handleListBlur = useCallback((e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setActiveRow(null);
      setSuppressCard(false);
    }
  }, []);

  const currentCompany =
    activeRow !== null && !suppressCard && activeRow < companies.length
      ? companies[activeRow]
      : null;

  useEffect(() => {
    if (activeRow === null) {
      setFaviconOverride(null);
      return;
    }
    const company = companies[activeRow];
    if (!company) {
      setFaviconOverride("exp:education");
    } else if (
      company.id === "babysteps" ||
      company.companyName.startsWith("BabySteps")
    ) {
      setFaviconOverride("exp:babysteps");
    } else {
      setFaviconOverride("exp:only2u");
    }
    return () => setFaviconOverride(null);
  }, [activeRow, companies]);

  return (
    <LazyMotion features={domAnimation}>
      <div
        ref={listRef}
        data-typeset
        data-hovering={activeRow !== null}
        className={styles.timeline}
        onPointerLeave={clearHover}
        onBlur={handleListBlur}
      >
        <svg className={styles.railSvg} aria-hidden="true">
          <defs>
            <linearGradient
              ref={gradRef}
              id={gradId}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="0"
              x2="0"
              y2="300"
            >
              <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
              <stop offset="14%" stopColor="currentColor" stopOpacity="1" />
              <stop offset="86%" stopColor="currentColor" stopOpacity="1" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            ref={pathRef}
            className={styles.railPath}
            stroke={`url(#${gradId})`}
          />
        </svg>

        {companies.map((item, idx) => {
          const isCurrent = !item.end || item.end === "Present";
          return (
            <div
              ref={(el) => {
                rowRefs.current[idx] = el;
              }}
              className={styles.job}
              key={item.id}
              data-company="true"
              data-active={activeRow === idx}
              onPointerEnter={(e) => handleRowEnter(idx, true, e)}
              onPointerMove={(e) => handleRowMove(idx, true, e)}
              onFocus={(e) => handleRowFocus(idx, true, e)}
            >
              <span
                aria-hidden="true"
                data-timeline-node=""
                data-current={isCurrent}
                className={styles.node}
              >
                <span className={styles.nodeDot} />
                <span className={styles.nodeLogo}>
                  {item.logoUrl && (
                    <Image src={item.logoUrl} alt="" width={18} height={18} />
                  )}
                </span>
              </span>
              <span className={styles.rowGlow} aria-hidden="true" />
              <div className={styles.date}>
                <strong className={styles.tenure}>{item.tenure}</strong>
                <time dateTime={item.start}>{item.startLabel}</time> —{" "}
                {isCurrent ? (
                  <>Present</>
                ) : (
                  <time dateTime={item.end}>{item.endLabel}</time>
                )}
              </div>
              <div className={styles.body}>
                <h3 className={styles.role}>
                  <a
                    href={item.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.companyName + " (opens in a new tab)"}
                  >
                    {item.companyName}
                    <IconArrowUpRight size={16} aria-hidden />
                  </a>
                </h3>
                <span>
                  {item.role} · {item.employmentType}
                </span>
              </div>
              {item.summary && (
                <p className={styles.scopeCol}>{item.summary}</p>
              )}
            </div>
          );
        })}

        <div
          ref={(el) => {
            rowRefs.current[companies.length] = el;
          }}
          className={styles.job}
          id="education-section"
          data-company="false"
          data-active={activeRow === companies.length}
          onPointerEnter={(e) => handleRowEnter(companies.length, false, e)}
          onPointerMove={(e) => handleRowMove(companies.length, false, e)}
          onFocus={(e) => handleRowFocus(companies.length, false, e)}
        >
          <span
            aria-hidden="true"
            data-timeline-node=""
            data-current="false"
            className={styles.node}
          >
            <span className={styles.nodeDot} />
            <span className={styles.nodeLogo}>
              <IconSchool size={16} stroke={1.8} />
            </span>
          </span>
          <span className={styles.rowGlow} aria-hidden="true" />
          <div className={styles.date}>Education</div>
          <div className={styles.body}>
            <h3 className={styles.role}>IGNOU</h3>
            <span>{education.qualification}</span>
          </div>
          <p className={styles.scopeCol}>Expected 2026 · Pursuing</p>
        </div>

        {hoverCapable && (
          <AnimatePresence>
            {currentCompany && currentCompany.siteShot && (
              <m.div
                ref={cardRef}
                aria-hidden="true"
                className={styles.floatingCard}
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
                    duration: reduced ? 0.01 : 0.18,
                    ease: SMOOTH_OUT,
                  },
                }}
                exit={{
                  opacity: 0,
                  scale: 0.98,
                  filter: reduced ? "blur(0px)" : "blur(4px)",
                  transition: {
                    duration: reduced ? 0.01 : 0.12,
                    ease: SMOOTH_OUT,
                  },
                }}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <m.div
                    key={currentCompany.id}
                    className={styles.cardBody}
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
                      duration: reduced ? 0.01 : 0.18,
                      ease: SMOOTH_OUT,
                    }}
                  >
                    <div className={styles.siteFrame}>
                      <Image
                        src={currentCompany.siteShot}
                        alt=""
                        width={1024}
                        height={576}
                        sizes="380px"
                      />
                    </div>
                    <div className={styles.cardFoot}>
                      {currentCompany.logoUrl && (
                        <span className={styles.cardLogo}>
                          <Image
                            src={currentCompany.logoUrl}
                            alt=""
                            width={18}
                            height={18}
                          />
                        </span>
                      )}
                      <strong>{currentCompany.companyName}</strong>
                      <span>{currentCompany.domain}</span>
                    </div>
                  </m.div>
                </AnimatePresence>
                <div className={styles.cursorSheen} aria-hidden="true" />
              </m.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </LazyMotion>
  );
}
