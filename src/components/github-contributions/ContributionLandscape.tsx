"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { TextMorph } from "torph/react";
import { animate } from "motion";
import { useContributionData } from "./useContributionData";
import { formatCount, formatDayLabel } from "./utils";
import { THEMES } from "./constants";
import { calendarCells } from "./calendar";
import {
  createRenderer,
  initialCamera,
  weekday,
  type Camera,
  type Cells,
} from "./landscapeRenderer";
import {
  width,
  height,
  nearestTurn,
  limitZoom,
  contactPair,
  pinchAnchor,
} from "./terrainCamera";
import type { WeekData } from "./types";
import styles from "./Landscape.module.css";

const views = ["Terrain", "Calendar", "Weekly"] as const;
type View = (typeof views)[number];
const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));
const describe = (cell: Cells[number]) =>
  `${weekday[cell.row]}, ${formatDayLabel(cell.date)} · ${cell.count} contribution${cell.count === 1 ? "" : "s"}`;

function Surface({
  cells,
  weeks,
  view,
  index,
  select,
  palette,
}: {
  cells: Cells;
  weeks: WeekData[];
  view: View;
  index: number;
  select: (i: number) => void;
  palette: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const renderer = useRef<ReturnType<typeof createRenderer>>(undefined);
  const camera = useRef<Camera>({ ...initialCamera });
  const selected = useRef(index);
  const pinching = useRef(false);
  const motionClock = useRef<ReturnType<typeof animate> | null>(null);
  function sizeCanvas(value: number) {
    const node = canvas.current!;
    node.style.width = value * 100 + "%";
    node.parentElement!.style.overflow = value > 1 ? "auto" : "hidden";
  }
  const drag = useRef<{
    x: number;
    angle: number;
    moved: boolean;
    id: number;
  } | null>(null);
  const [angle, setAngle] = useState(initialCamera.angle);
  const [zoom, setZoom] = useState(initialCamera.zoom);
  const terrain = view === "Terrain",
    weekly = view === "Weekly";
  const cell = cells[index],
    week = weeks[cell.col];
  const text = weekly
    ? `${week.rangeLong} · ${week.commits} contributions`
    : describe(cell);
  function draw() {
    renderer.current?.draw(camera.current, selected.current);
  }
  function reveal(center = false) {
    const viewport = box.current!,
      x = renderer.current?.centers[selected.current];
    if (x === undefined) return;
    const py =
      (renderer.current!.elevations[selected.current] / height) *
      viewport.scrollHeight;
    if (
      center ||
      py < viewport.scrollTop + 8 ||
      py > viewport.scrollTop + viewport.clientHeight - 8
    )
      viewport.scrollTop = py - viewport.clientHeight / 2;
    const px = (x / width) * viewport.scrollWidth;
    if (
      center ||
      px < viewport.scrollLeft + 12 ||
      px > viewport.scrollLeft + viewport.clientWidth - 12
    )
      viewport.scrollLeft = px - viewport.clientWidth / 2;
  }
  useEffect(() => {
    const node = canvas.current!;
    renderer.current = createRenderer(node, cells, weeks);
    draw();
    const resize = new ResizeObserver(() => reveal());
    resize.observe(box.current!);
    const observer = new MutationObserver(() => {
      renderer.current?.palette();
      draw();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => {
      observer.disconnect();
      resize.disconnect();
      renderer.current = undefined;
    };
  }, [cells, weeks]);
  useEffect(() => {
    renderer.current?.palette();
    draw();
  }, [palette]);
  useEffect(() => {
    selected.current = index;
    draw();
    reveal();
  }, [index, cells]);
  useEffect(() => {
    if (!terrain) return;
    const node = canvas.current!,
      viewport = box.current!;
    let anchor: ReturnType<typeof pinchAnchor> | undefined;
    function start(event: TouchEvent) {
      if (event.targetTouches.length !== 2) return;
      if (event.cancelable) event.preventDefault();
      motionClock.current?.stop();
      // A second finger can arrive partway through the calendar morph.
      if (camera.current.terrain !== 1) {
        camera.current.terrain = 1;
        camera.current.weekly = 0;
        draw();
      }
      drag.current = null;
      pinching.current = true;
      const [a, b] = event.targetTouches;
      anchor = pinchAnchor(
        contactPair(a, b),
        node.getBoundingClientRect(),
        camera.current.zoom,
      );
    }
    function move(event: TouchEvent) {
      if (!anchor || event.targetTouches.length !== 2) return;
      if (event.cancelable) event.preventDefault();
      const [a, b] = event.targetTouches;
      const next = anchor(contactPair(a, b));
      camera.current.zoom = next.zoom;
      sizeCanvas(next.zoom);
      setZoom(next.zoom);
      const rect = node.getBoundingClientRect();
      viewport.scrollBy({
        left: rect.left + next.u * rect.width - next.x,
        top: rect.top + next.v * rect.height - next.y,
        behavior: "instant",
      });
    }
    function end(event: TouchEvent) {
      if (!pinching.current) return;
      if (event.targetTouches.length < 2) anchor = undefined;
      if (event.targetTouches.length === 0) {
        pinching.current = false;
        setZoom(camera.current.zoom);
      }
    }
    const ctl = new AbortController();
    const opts = { passive: false, signal: ctl.signal };
    node.addEventListener("touchstart", start, opts);
    node.addEventListener("touchmove", move, opts);
    node.addEventListener("touchend", end, opts);
    node.addEventListener("touchcancel", end, opts);
    return () => {
      ctl.abort();
      pinching.current = false;
    };
  }, [terrain]);
  useEffect(() => {
    if (pinching.current) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const start = { ...camera.current };
    const end = {
      terrain: Number(terrain),
      weekly: Number(weekly),
      angle: nearestTurn(terrain ? angle : 0, start.angle),
      zoom: terrain ? zoom : 1,
    };
    function frame(t: number) {
      const current = camera.current;
      for (const key of Object.keys(end) as (keyof Camera)[])
        current[key] = start[key] + (end[key] - start[key]) * t;
      if (start.zoom !== end.zoom) {
        sizeCanvas(current.zoom);
      }
      draw();
      if (start.zoom !== end.zoom) {
        reveal(true);
      } else if (start.angle !== end.angle) reveal();
    }
    if (
      motion.matches ||
      drag.current ||
      Object.keys(end).every(
        (k) => start[k as keyof Camera] === end[k as keyof Camera],
      )
    ) {
      frame(1);
      return;
    }
    const transition = animate(0, 1, {
      duration:
        start.terrain !== end.terrain || start.weekly !== end.weekly
          ? 0.58
          : 0.27,
      ease: [0.2, 0.75, 0.25, 1],
      onUpdate: frame,
    });
    motionClock.current = transition;
    const finish = () => {
      transition.stop();
      frame(1);
    };
    motion.addEventListener("change", finish);
    return () => {
      motionClock.current = null;
      transition.stop();
      motion.removeEventListener("change", finish);
    };
  }, [terrain, weekly, angle, zoom]);
  const rotate = setAngle;
  const magnify = (v: number) => setZoom(limitZoom(v));
  function inspect(e: React.PointerEvent<HTMLCanvasElement>) {
    const node = e.currentTarget,
      r = node.getBoundingClientRect();
    const i = renderer.current?.hit(
      ((e.clientX - r.left) * node.width) / r.width,
      ((e.clientY - r.top) * node.height) / r.height,
    );
    if (i === undefined) return;
    if (!weekly) select(i);
    else if (cells[i].col !== cell.col)
      select(i + Math.max(0, cell.row - cells[i].row));
  }
  function moveWeek(step: number) {
    const target = clamp(cell.col + step, 0, weeks.length - 1);
    const days = weeks[target].days;
    const day = days[cell.row].date
      ? days[cell.row]
      : days.find((d) => d.date)!;
    select(cells.findIndex((c) => c.date === day.date));
  }
  return (
    <>
      <div className={styles.scroll} ref={box}>
        <canvas
          ref={canvas}
          width={width * 2}
          height={height * 2}
          role="slider"
          tabIndex={0}
          data-terrain={terrain}
          aria-label={
            weekly ? "GitHub contribution week" : "GitHub contribution date"
          }
          aria-valuemin={1}
          aria-valuemax={weekly ? weeks.length : cells.length}
          aria-valuenow={1 + (weekly ? cell.col : index)}
          aria-valuetext={text}
          aria-describedby="daily-controls"
          onPointerDown={(e) => {
            if (
              !terrain ||
              e.button !== 0 ||
              !e.isPrimary ||
              e.pointerType === "touch"
            )
              return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = {
              x: e.clientX,
              angle: camera.current.angle,
              moved: false,
              id: e.pointerId,
            };
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
          onPointerUp={(e) => {
            if (!drag.current?.moved && !pinching.current && e.isPrimary)
              inspect(e);
            drag.current = null;
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (d && d.id === e.pointerId) {
              const delta = e.clientX - d.x;
              if (Math.abs(delta) > 3) d.moved = true;
              if (d.moved) rotate(d.angle + delta * 0.32);
            } else if (e.pointerType === "mouse" && !e.buttons) inspect(e);
          }}
          onKeyDown={(e) => {
            if (e.altKey || e.metaKey || e.ctrlKey) return;
            if (terrain && ["-", "+", "=", "0", "[", "]"].includes(e.key)) {
              e.preventDefault();
              if (e.key === "0") {
                rotate(initialCamera.angle);
                magnify(1);
              } else if (e.key === "[" || e.key === "]")
                rotate(angle + (e.key === "[" ? -15 : 15));
              else magnify(zoom + (e.key === "-" ? -0.25 : 0.25));
              return;
            }
            const steps: Record<string, number> = {
              ArrowRight: 7,
              ArrowLeft: -7,
              ArrowUp: -1,
              ArrowDown: 1,
              Home: -index,
              End: cells.length,
            };
            if (Object.hasOwn(steps, e.key)) {
              e.preventDefault();
              if (weekly && e.key.startsWith("Arrow"))
                moveWeek(Math.sign(steps[e.key]));
              else select(index + steps[e.key]);
            }
          }}
        />
      </div>
      <div className={styles.row}>
        <div className={styles.inspect}>
          <button
            type="button"
            aria-label={weekly ? "Previous week" : "Previous day"}
            disabled={weekly ? !cell.col : !index}
            onClick={() => (weekly ? moveWeek(-1) : select(index - 1))}
          >
            ←
          </button>
          <output>
            <TextMorph duration={190} respectReducedMotion>
              {text}
            </TextMorph>
          </output>
          <button
            type="button"
            aria-label={weekly ? "Next week" : "Next day"}
            disabled={
              weekly
                ? cell.col === weeks.length - 1
                : index === cells.length - 1
            }
            onClick={() => (weekly ? moveWeek(1) : select(index + 1))}
          >
            →
          </button>
        </div>
        {terrain ? (
          <div
            className={styles.camera}
            role="group"
            aria-label="Terrain camera"
          >
            <button
              type="button"
              aria-label="Rotate left"
              onClick={() => rotate((v) => v - 15)}
            >
              ↶
            </button>
            <button
              type="button"
              aria-label="Rotate right"
              onClick={() => rotate((v) => v + 15)}
            >
              ↷
            </button>
            <button
              type="button"
              aria-label="Zoom out"
              disabled={zoom === 1}
              onClick={() => magnify(zoom - 0.25)}
            >
              −
            </button>
            <span>
              <TextMorph duration={150}>
                {Math.round(zoom * 100) + "%"}
              </TextMorph>
            </span>
            <button
              type="button"
              aria-label="Zoom in"
              disabled={zoom >= 2.5}
              onClick={() => magnify(zoom + 0.25)}
            >
              +
            </button>
            <button
              type="button"
              onClick={() => {
                rotate(initialCamera.angle);
                magnify(1);
                reveal(true);
              }}
            >
              Reset
            </button>
          </div>
        ) : weekly ? (
          <p>
            <TextMorph
              duration={200}
            >{`${week.activeDays} active days · Daily peak ${week.maxDayCount}`}</TextMorph>
          </p>
        ) : (
          <p>
            <TextMorph
              duration={200}
            >{`${week.commits} contributions this week`}</TextMorph>
          </p>
        )}
      </div>
      <p className={styles.hint} id="daily-controls">
        {terrain && (
          <>
            <span className={styles.desktop}>
              Drag to rotate · + / − to zoom ·{" "}
            </span>
            <span className={styles.touch}>
              Pinch to zoom · Swipe to pan · ↶ ↷ to rotate
            </span>
          </>
        )}
        {weekly ? (
          "Select a week or use the arrow keys."
        ) : (
          <span className={terrain ? styles.desktop : undefined}>
            ↑ ↓ for days · ← → for weeks
          </span>
        )}
      </p>
    </>
  );
}

export function ContributionLandscape() {
  const { contributions, totalCount, source, weeksData } = useContributionData(
    {},
  );
  const cells = useMemo(() => calendarCells(contributions), [contributions]);
  const [date, setDate] = useState("");
  const [view, setView] = useState<View>("Terrain");
  const [palette, setPalette] = useState("monochrome");
  const match = cells.findIndex((c) => c.date === date);
  const peak = useMemo(
    () => cells.reduce((a, b) => (a.count >= b.count ? a : b)),
    [cells],
  );
  const index = match < 0 ? peak.i : match;
  const select = (i: number) =>
    setDate(cells[clamp(i, 0, cells.length - 1)].date);
  const tabs = useRef<HTMLDivElement>(null);
  return (
    <div className={styles.landscape} data-palette={palette}>
      <header className={styles.editorial}>
        <h2 id="activity-heading">Built over time.</h2>
        <p className="lead">
          A year of small fixes, experiments and features, one day at a time.
        </p>
      </header>
      <div className={styles.row}>
        <div className={styles.stats}>
          <strong>
            <TextMorph duration={260}>{formatCount(totalCount)}</TextMorph>{" "}
            contributions
          </strong>{" "}
          <span>
            across{" "}
            <TextMorph duration={260}>
              {String(cells.filter((c) => c.count > 0).length)}
            </TextMorph>{" "}
            active days
          </span>
          <p>
            <a href="https://github.com/asius09">GitHub ↗</a> ·{" "}
            {source === "snapshot"
              ? "Saved snapshot · "
              : source === "public"
                ? "Public calendar · "
                : ""}
            {formatDayLabel(cells[0].date)} –{" "}
            {formatDayLabel(cells.at(-1)!.date)}
          </p>
        </div>
        <div
          ref={tabs}
          className={styles.views}
          style={{ "--active-tab": views.indexOf(view) } as React.CSSProperties}
          role="tablist"
          aria-label="Activity view"
        >
          {views.map((label, i) => (
            <button
              type="button"
              role="tab"
              id={"activity-" + label}
              aria-controls="activity-panel"
              key={label}
              aria-selected={view === label}
              onFocus={() => setView(label)}
              onClick={() => setView(label)}
              onKeyDown={(e) => {
                const keys: Record<string, number> = {
                  ArrowRight: (i + 1) % views.length,
                  ArrowLeft: (i + views.length - 1) % views.length,
                  Home: 0,
                  End: views.length - 1,
                };
                if (!Object.hasOwn(keys, e.key)) return;
                e.preventDefault();
                const next = keys[e.key];
                setView(views[next]);
                tabs.current?.querySelectorAll("button")[next].focus();
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div
        id="activity-panel"
        role="tabpanel"
        aria-labelledby={"activity-" + view}
      >
        <Surface
          cells={cells}
          weeks={weeksData}
          view={view}
          index={index}
          select={select}
          palette={palette}
        />
      </div>
      <div className={styles.footer}>
        <button
          type="button"
          onClick={() => {
            select(peak.i);
            if (view === "Weekly") setView("Calendar");
          }}
        >
          Peak day ↗
        </button>
        <details className={styles.palette}>
          <summary
            aria-label="Change contribution palette"
            className={styles.key}
          >
            Less <i />
            <i />
            <i />
            <i />
            <i /> More{" "}
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16">
              <path
                d="M3 6l5 5 5-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </summary>
          <div
            role="radiogroup"
            aria-label="Contribution palette"
            className={styles.swatches}
          >
            {Object.values(THEMES).map((t) => (
              <label key={t.name} title={t.label}>
                <input
                  type="radio"
                  name="contribution-color"
                  aria-label={t.label}
                  checked={palette === t.name}
                  onChange={() => setPalette(t.name)}
                />
                <span data-color={t.name} />
              </label>
            ))}
          </div>
        </details>
      </div>
    </div>
  );
}
