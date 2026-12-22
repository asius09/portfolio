"use client";

import {
  IconArrowLeft,
  IconArrowRight,
  IconRotate,
  IconRotateClockwise,
  IconMinus,
  IconPlus,
  IconChevronDown,
  IconRestore,
  IconMountain,
  IconAdjustmentsHorizontal,
} from "@tabler/icons-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { TextMorph } from "torph/react";
import { animate } from "motion";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@ui-sdk/react/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/react/popover";
import { Radio, RadioGroup } from "@ui-sdk/react/radio";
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
import { setFaviconPalette } from "../../lib/favicon";
import { sound } from "../../lib/sound";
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
  children,
}: {
  cells: Cells;
  weeks: WeekData[];
  view: View;
  index: number;
  select: (i: number) => void;
  palette: string;
  children: React.ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const renderer = useRef<ReturnType<typeof createRenderer>>(undefined);
  const camera = useRef<Camera>({ ...initialCamera });
  const selected = useRef(index);
  const prevSelected = useRef(index);
  const activeMix = useRef(1);
  const pinching = useRef(false);
  const motionClock = useRef<ReturnType<typeof animate> | null>(null);
  const focusClock = useRef<ReturnType<typeof animate> | null>(null);
  const paletteClock = useRef<ReturnType<typeof animate> | null>(null);
  const mountedPalette = useRef(false);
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
    renderer.current?.draw(
      camera.current,
      selected.current,
      prevSelected.current,
      activeMix.current,
    );
  }
  useEffect(() => {
    const node = canvas.current!;
    renderer.current = createRenderer(node, cells, weeks);
    activeMix.current = 1;
    draw();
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
      focusClock.current?.stop();
      paletteClock.current?.stop();
      renderer.current = undefined;
    };
  }, [cells, weeks]);
  useEffect(() => {
    if (!renderer.current) return;
    const reducedMotion = matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!mountedPalette.current || reducedMotion) {
      mountedPalette.current = true;
      renderer.current.palette();
      renderer.current.setPaletteBlend(1);
      draw();
      return;
    }
    paletteClock.current?.stop();
    renderer.current.captureSnapshot();
    renderer.current.palette();
    renderer.current.setPaletteBlend(0);
    draw();
    const anim = animate(0, 1, {
      duration: 0.26,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(t) {
        renderer.current?.setPaletteBlend(t);
        draw();
      },
      onComplete() {
        renderer.current?.setPaletteBlend(1);
        draw();
      },
    });
    paletteClock.current = anim;
    return () => anim.stop();
  }, [palette]);
  useEffect(() => {
    const prev = selected.current;
    selected.current = index;
    const reducedMotion = matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prev === index || reducedMotion) {
      prevSelected.current = index;
      activeMix.current = 1;
      draw();
      return;
    }
    focusClock.current?.stop();
    prevSelected.current = prev;
    activeMix.current = 0;
    const anim = animate(0, 1, {
      duration: 0.24,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(t) {
        activeMix.current = t;
        draw();
      },
      onComplete() {
        prevSelected.current = index;
        activeMix.current = 1;
        draw();
      },
    });
    focusClock.current = anim;
    return () => anim.stop();
  }, [index, cells]);
  useEffect(() => {
    if (!terrain) return;
    const node = canvas.current!;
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
      setZoom(next.zoom);
      draw();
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
      draw();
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
  const rotate = (v: React.SetStateAction<number>) => {
    sound.rotate();
    setAngle(v);
  };
  const magnify = (v: number) => {
    const next = limitZoom(v);
    if (next !== zoom) sound.zoom(next > zoom ? 1 : -1);
    setZoom(next);
  };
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
      <span hidden id="activity-keys">
        {weekly
          ? "Arrow keys change week."
          : "Up and down change day, left and right change week." +
            (terrain
              ? " Use brackets to rotate, plus and minus to zoom, zero to reset."
              : "")}
      </span>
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
          aria-describedby="activity-keys"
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
            if (!drag.current?.moved && !pinching.current && e.isPrimary) {
              inspect(e);
              sound.selectStep(Math.min(1, cell.count / 12));
            }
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
          <Button
            type="button"
            aria-label={weekly ? "Previous week" : "Previous day"}
            disabled={weekly ? !cell.col : !index}
            onClick={() => {
              sound.selectStep(Math.min(1, cell.count / 12));
              if (weekly) moveWeek(-1);
              else select(index - 1);
            }}
          >
            <IconArrowLeft aria-hidden />
          </Button>
          <output>
            <TextMorph duration={190} respectReducedMotion>
              {text}
            </TextMorph>
          </output>
          <Button
            type="button"
            aria-label={weekly ? "Next week" : "Next day"}
            disabled={
              weekly
                ? cell.col === weeks.length - 1
                : index === cells.length - 1
            }
            onClick={() => {
              sound.selectStep(Math.min(1, cell.count / 12));
              if (weekly) moveWeek(1);
              else select(index + 1);
            }}
          >
            <IconArrowRight aria-hidden />
          </Button>
        </div>
        <div className={styles.options}>
          <Popover onOpenChange={(nextOpen) => sound.pop(nextOpen)}>
            <PopoverTrigger className={styles.optionsTrigger}>
              <IconAdjustmentsHorizontal aria-hidden />
              View options <IconChevronDown aria-hidden />
            </PopoverTrigger>
            <PopoverContent
              side="bottom"
              align="end"
              sideOffset={6}
              collisionPadding={12}
              className={styles.tools}
            >
              <PopoverTitle className="sr-only">View options</PopoverTitle>
              <div className={styles.toolsTop}>
                {terrain ? (
                  <div
                    className={styles.camera}
                    role="group"
                    aria-label="Terrain camera"
                  >
                    <Button
                      type="button"
                      aria-label="Rotate left"
                      onClick={() => rotate((v) => v - 15)}
                    >
                      <IconRotate aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      aria-label="Rotate right"
                      onClick={() => rotate((v) => v + 15)}
                    >
                      <IconRotateClockwise aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      aria-label="Zoom out"
                      disabled={zoom === 1}
                      onClick={() => magnify(zoom - 0.25)}
                    >
                      <IconMinus aria-hidden />
                    </Button>
                    <span className={styles.zoomValue}>
                      <TextMorph duration={240} respectReducedMotion>
                        {Math.round(zoom * 100) + "%"}
                      </TextMorph>
                    </span>
                    <Button
                      type="button"
                      aria-label="Zoom in"
                      disabled={zoom >= 2.5}
                      onClick={() => magnify(zoom + 0.25)}
                    >
                      <IconPlus aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      onClick={() => {
                        rotate(initialCamera.angle);
                        magnify(1);
                      }}
                    >
                      <IconRestore aria-hidden /> Reset
                    </Button>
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
              {children}
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </>
  );
}

export function ContributionLandscape() {
  const reduced = useReducedMotion();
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
        <h2 id="activity-heading">
          <TextMorph duration={260} respectReducedMotion>
            {formatCount(totalCount)}
          </TextMorph>{" "}
          contributions
        </h2>
      </header>
      <div className={styles.metaBar}>
        <div className={styles.statsLine}>
          <span>
            Across{" "}
            <TextMorph duration={260} respectReducedMotion>
              {String(cells.filter((c) => c.count > 0).length)}
            </TextMorph>{" "}
            active days ·{" "}
            {source === "snapshot"
              ? "Saved snapshot · "
              : source === "public"
                ? "Public calendar · "
                : ""}
            {formatDayLabel(cells[0].date)} –{" "}
            {formatDayLabel(cells.at(-1)!.date)} ·{" "}
          </span>
          <a
            href="https://github.com/asius09"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub ↗
          </a>
        </div>
        <div
          ref={tabs}
          className={styles.views}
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
              tabIndex={view === label ? 0 : -1}
              onClick={() => {
                sound.tab(i);
                setView(label);
              }}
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
                sound.tab(next);
                setView(views[next]);
                tabs.current?.querySelectorAll("button")[next].focus();
              }}
            >
              {view === label && (
                <motion.span
                  aria-hidden
                  className={styles.activeView}
                  layoutId={reduced ? undefined : "activity-view"}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                />
              )}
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
        >
          <div className={styles.footer}>
            <Button
              type="button"
              onClick={() => {
                sound.selectStep(1);
                select(peak.i);
                if (view === "Weekly") setView("Calendar");
              }}
            >
              <IconMountain aria-hidden /> Peak day
            </Button>
            <div className={styles.palette}>
              <Popover onOpenChange={(nextOpen) => sound.pop(nextOpen)}>
                <PopoverTrigger
                  aria-label="Change color palette"
                  className={`${styles.key} ${styles.paletteTrigger}`}
                >
                  Less <i />
                  <i />
                  <i />
                  <i />
                  <i /> More <IconChevronDown aria-hidden />
                </PopoverTrigger>
                <PopoverContent
                  side="top"
                  align="end"
                  sideOffset={8}
                  collisionPadding={12}
                  className={styles.swatches}
                >
                  <PopoverTitle className="sr-only">Color palette</PopoverTitle>
                  <RadioGroup
                    value={palette}
                    onValueChange={(next) => {
                      if (next && next !== palette) {
                        sound.click(1.1);
                        setFaviconPalette(next);
                        setPalette(next);
                      }
                    }}
                    aria-label="Accent colors"
                    className={styles.radioGroup}
                  >
                    {Object.values(THEMES).map((t) => (
                      <Radio
                        key={t.name}
                        value={t.name}
                        aria-label={t.label}
                        title={t.label}
                        className={styles.swatch}
                      >
                        <span data-color={t.name} aria-hidden="true" />
                      </Radio>
                    ))}
                  </RadioGroup>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </Surface>
      </div>
    </div>
  );
}
