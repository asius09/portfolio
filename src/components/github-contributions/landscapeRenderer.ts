import type { calendarCells } from "./calendar";
import type { WeekData } from "./types";
import { MONTH_SHORT } from "./constants";

import { projection, width, height } from "./terrainCamera";
export const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export type Cells = ReturnType<typeof calendarCells>;
export type Camera = {
  terrain: number;
  weekly: number;
  angle: number;
  zoom: number;
};
export const initialCamera: Camera = {
  terrain: 1,
  weekly: 0,
  angle: 30,
  zoom: 1,
};
export type Hit = { shape: Path2D; i: number };
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const tone = (fraction: number) => Math.ceil(Math.sqrt(fraction) * 4);

const ACTIVE_ACCENTS: Record<
  string,
  { light: [string, string, string]; dark: [string, string, string] }
> = {
  monochrome: {
    light: ["#111113", "#38383f", "rgba(17, 17, 19, 0.55)"],
    dark: ["#ffffff", "#8e8e98", "rgba(255, 255, 255, 0.72)"],
  },
  green: {
    light: ["#e45d26", "#963e16", "rgba(228, 93, 38, 0.45)"],
    dark: ["#fbbf24", "#b45309", "rgba(251, 191, 36, 0.55)"],
  },
  blue: {
    light: ["#ea580c", "#9a3412", "rgba(234, 88, 12, 0.45)"],
    dark: ["#fb923c", "#c2410c", "rgba(251, 146, 60, 0.55)"],
  },
  amber: {
    light: ["#2563eb", "#1e40af", "rgba(37, 99, 235, 0.45)"],
    dark: ["#60a5fa", "#1d4ed8", "rgba(96, 165, 250, 0.55)"],
  },
  rose: {
    light: ["#059669", "#065f46", "rgba(5, 150, 105, 0.45)"],
    dark: ["#34d399", "#047857", "rgba(52, 211, 153, 0.55)"],
  },
  violet: {
    light: ["#d97706", "#92400e", "rgba(217, 119, 6, 0.45)"],
    dark: ["#fbbf24", "#b45309", "rgba(251, 191, 36, 0.55)"],
  },
};

export function createRenderer(
  node: HTMLCanvasElement,
  cells: Cells,
  weeks: WeekData[],
) {
  const ctx = node.getContext("2d");
  if (!ctx) return;
  const max = Math.max(1, ...cells.map((c) => c.count));
  const maxWeek = Math.max(1, ...weeks.map((w) => w.commits));
  const labels = cells.filter((c) => c.date.endsWith("-01"));
  const stacked = weeks.map((w) => {
    let sum = 0;
    return w.days.map((day) => {
      const above = sum;
      sum += day.count;
      return above;
    });
  });
  // Back-to-front traversals for the four quadrants, cached across frames.
  const orders = [1, -1].flatMap((rows) =>
    [1, -1].map((cols) =>
      [...cells].sort(
        (a, b) => rows * (a.row - b.row) || cols * (a.col - b.col),
      ),
    ),
  );
  let colors: string[] = [],
    ink = "",
    accent = "",
    accentSide = "",
    accentStroke = "",
    dark = false;
  let snapshot: HTMLCanvasElement | null = null;
  let paletteBlend = 1;

  function palette() {
    const css = getComputedStyle(node);
    colors = Array.from({ length: 5 }, (_, i) =>
      css.getPropertyValue("--heat-" + i).trim(),
    );
    ink = css.color;
    dark = document.documentElement.dataset.theme === "dark";
    const themeName =
      node.closest("[data-palette]")?.getAttribute("data-palette") ??
      "monochrome";
    const entry = ACTIVE_ACCENTS[themeName] ?? ACTIVE_ACCENTS.monochrome;
    const [top, side, stroke] = dark ? entry.dark : entry.light;
    accent = top;
    accentSide = side;
    accentStroke = stroke;
  }
  palette();

  function captureSnapshot() {
    if (!node.width || !node.height) return;
    if (!snapshot) snapshot = document.createElement("canvas");
    snapshot.width = node.width;
    snapshot.height = node.height;
    snapshot.getContext("2d")?.drawImage(node, 0, 0);
  }

  function setPaletteBlend(value: number) {
    paletteBlend = value;
  }

  let hits: Hit[] = [];
  const centers: number[] = [];
  const elevations: number[] = [];

  function draw(
    camera: Camera,
    selected: number,
    prevSelected = selected,
    activeMix = 1,
  ) {
    const { terrain: p, weekly: q, angle, zoom } = camera;
    const context = ctx!;
    const { dx, slope, dy, pitch, x0, y0 } = projection(angle, p, weeks.length);
    const scale = node.width / width;
    const selectedCell = cells[selected] ?? cells[0];
    const prevCell = cells[prevSelected] ?? selectedCell;
    const focusAt = (cell: Cells[number]) => {
      const fx =
        x0 + cell.col * pitch + cell.row * dx + (pitch * 0.9 + dx * 0.89) / 2;
      const fy =
        mix(
          y0 + cell.row * dy + cell.col * slope,
          232 - (weeks[cell.col]?.commits ?? 0) * (185 / maxWeek) * 0.5,
          q,
        ) -
        p * (cell.count ? 4 + Math.sqrt(cell.count / max) * 51 : 0.5);
      return [fx, fy] as const;
    };
    const z = Math.max(1, zoom);
    if (z > 1) {
      const [fx0, fy0] = focusAt(prevCell);
      const [fx1, fy1] = focusAt(selectedCell);
      const fx = mix(fx0, fx1, activeMix);
      const fy = mix(fy0, fy1, activeMix);
      const halfW = width / (2 * z);
      const halfH = height / (2 * z);
      const cx = Math.min(width - halfW, Math.max(halfW, fx));
      const cy = Math.min(height - halfH, Math.max(halfH, fy));
      context.setTransform(
        scale * z,
        0,
        0,
        scale * z,
        scale * (width / 2 - cx * z),
        scale * (height / 2 - cy * z),
      );
    } else {
      context.setTransform(scale, 0, 0, scale, 0, 0);
    }
    context.clearRect(-width, -height, width * 3, height * 3);
    // At phone widths the axis labels shrink below a readable size.
    if (node.clientWidth >= 600) {
      context.font =
        "14px " +
        getComputedStyle(document.documentElement).getPropertyValue(
          "--label-font",
        );
      context.fillStyle = ink;
      context.globalAlpha =
        (1 - q) * Math.min(1, Math.max(0, 1 + dx / 5), Math.max(0, pitch / 8));
      for (const row of [1, 3, 5])
        context.fillText(weekday[row], x0 - 43 + row * dx, y0 + row * dy + 13);
      context.globalAlpha = Math.min(1, Math.max(0, (Math.abs(pitch) - 8) / 6));
      for (const cell of labels) {
        const x = x0 + cell.col * pitch + dx * (dy >= 0 ? 6 : 0);
        context.fillText(
          MONTH_SHORT[Number(cell.date.slice(5, 7)) - 1],
          x,
          mix(y0 + Math.max(0, 7 * dy) + 24 + cell.col * slope, 257, q),
        );
      }
    }
    context.globalAlpha = 1;
    hits = [];
    function block(cell: Cells[number], activeWeight: number) {
      const { row, col, count } = cell;
      const week = weeks[col];
      const x = x0 + col * pitch + row * dx;
      const unit = 185 / maxWeek;
      // Dividing each bar by daily count makes the seven tiles meet exactly.
      const barHeight = week.commits ? week.commits * unit : 3;
      const barY =
        232 - barHeight + (week.commits ? stacked[col][row] * unit : 0);
      const y = mix(y0 + row * dy + col * slope, barY, q);
      const intensity = count / max;
      const z = p * (count ? 4 + Math.sqrt(intensity) * 102 : 1);
      const footprint = new Path2D();
      const a = pitch * 0.9,
        b = mix(dy * 0.89, week.commits ? count * unit : 3, q),
        c = dx * 0.89;
      centers[cell.i] = x + (a + c) / 2;
      elevations[cell.i] = y - z + b / 2;
      const level = tone(intensity);
      const baseTop = colors[level];
      const baseSide = dark
        ? colors[Math.max(0, level - 1)]
        : colors[Math.min(4, level + 1)];

      function traceRoundedPoly(
        target: Path2D,
        points: number[],
        radius: number,
      ) {
        const count = points.length / 2;
        if (count < 3) return;
        const corner = (i: number, j: number) => {
          const ax = points[((i + count) % count) * 2];
          const ay = points[((i + count) % count) * 2 + 1];
          const bx = points[((j + count) % count) * 2];
          const by = points[((j + count) % count) * 2 + 1];
          const len = Math.hypot(bx - ax, by - ay);
          const t = len > 0.001 ? Math.min(0.28, radius / len) : 0;
          return [ax + (bx - ax) * t, ay + (by - ay) * t] as const;
        };
        const [sx, sy] = corner(0, 1);
        target.moveTo(sx, sy);
        for (let i = 1; i <= count; i++) {
          const vx = points[(i % count) * 2];
          const vy = points[(i % count) * 2 + 1];
          const [ix, iy] = corner(i, i - 1);
          const [ox, oy] = corner(i, i + 1);
          target.lineTo(ix, iy);
          target.quadraticCurveTo(vx, vy, ox, oy);
        }
        target.closePath();
      }
      function buildFacePath(...points: number[]) {
        const path = new Path2D();
        if (p === 0 && q === 0) {
          path.roundRect(
            x,
            y,
            a,
            b,
            Math.max(1.5, Math.min(a, Math.abs(b)) * 0.28),
          );
        } else {
          const radius = Math.min(
            3.5,
            Math.max(1.2, Math.min(Math.abs(a), Math.abs(b)) * 0.26),
          );
          traceRoundedPoly(path, points, radius);
        }
        return path;
      }
      function fillFace(fill: string, ...points: number[]) {
        const path = buildFacePath(...points);
        context.fillStyle = fill;
        context.fill(path);
        footprint.addPath(path);
        return path;
      }

      const sideX = dx < 0 ? a : 0,
        sideOff = dx < 0 ? slope : 0;
      const frontX = x + (dy >= 0 ? c : 0),
        frontY = y + (dy >= 0 ? b : 0);

      if (z) {
        fillFace(
          baseSide,
          x + sideX,
          y - z + sideOff,
          x + sideX + c,
          y + b - z + sideOff,
          x + sideX + c,
          y + b + sideOff,
          x + sideX,
          y + sideOff,
        );
        fillFace(
          baseTop,
          frontX,
          frontY - z,
          frontX + a,
          frontY + slope - z,
          frontX + a,
          frontY + slope,
          frontX,
          frontY,
        );
        context.fillStyle = dark
          ? "rgba(0, 0, 0, 0.34)"
          : "rgba(17, 17, 19, 0.22)";
        context.fill(footprint);
      }

      const cap = fillFace(
        baseTop,
        x,
        y - z,
        x + a,
        y + slope - z,
        x + a + c,
        y + b + slope - z,
        x + c,
        y + b - z,
      );

      // Cross-fade the active bar highlight cleanly so switching bars stays fluid.
      if (activeWeight > 0.005) {
        context.save();
        context.globalAlpha = activeWeight;
        if (z) {
          const sideHighlight = buildFacePath(
            x + sideX,
            y - z + sideOff,
            x + sideX + c,
            y + b - z + sideOff,
            x + sideX + c,
            y + b + sideOff,
            x + sideX,
            y + sideOff,
          );
          context.fillStyle = accentSide;
          context.fill(sideHighlight);
          const frontHighlight = buildFacePath(
            frontX,
            frontY - z,
            frontX + a,
            frontY + slope - z,
            frontX + a,
            frontY + slope,
            frontX,
            frontY,
          );
          context.fillStyle = accentSide;
          context.fill(frontHighlight);
        }
        context.fillStyle = accent;
        context.fill(cap);
        context.lineWidth = 1.25;
        context.strokeStyle = accentStroke;
        context.stroke(cap);
        context.restore();
      }

      if (q) {
        const weekAlpha =
          col === selectedCell.col
            ? activeMix
            : col === prevCell.col && prevCell.col !== selectedCell.col
              ? 1 - activeMix
              : 0;
        context.globalAlpha = q;
        context.fillStyle = colors[tone(week.commits / maxWeek)];
        context.fill(cap);
        if (weekAlpha > 0.005) {
          context.globalAlpha = q * weekAlpha;
          context.fillStyle = accent;
          context.fill(cap);
        }
        context.globalAlpha = 1;
      }
      hits.push({ shape: footprint, i: cell.i });
    }

    const weightFor = (cell: Cells[number]) => {
      if (cell.i === selected) return activeMix;
      if (cell.i === prevSelected && prevSelected !== selected)
        return 1 - activeMix;
      return 0;
    };

    if (q < 1) {
      for (const cell of orders[(dy < 0 ? 2 : 0) + (slope < 0 ? 1 : 0)]) {
        if (cell.i !== selected) block(cell, weightFor(cell));
      }
      block(selectedCell, activeMix);
    }
    // A single continuous silhouette removes raster seams at the end of the fold.
    if (q > 0.9) {
      context.globalAlpha = (q - 0.9) * 10;
      for (const cell of cells) {
        const { col } = cell;
        const week = weeks[col];
        const x = x0 + col * pitch;
        centers[cell.i] = x + pitch / 2;
        elevations[cell.i] = 232 - (92 * week.commits) / maxWeek;
        if (cell.date !== week.days.find((d) => d.date)?.date) continue;
        const h = Math.max(3, (185 * week.commits) / maxWeek);
        const shape = new Path2D();
        shape.roundRect(x, 232 - h, pitch - 2, h, [4, 4, 1.5, 1.5]);
        context.fillStyle = colors[tone(week.commits / maxWeek)];
        context.fill(shape);
        const colAlpha =
          col === selectedCell.col
            ? activeMix
            : col === prevCell.col && prevCell.col !== selectedCell.col
              ? 1 - activeMix
              : 0;
        if (colAlpha > 0.005) {
          context.save();
          context.globalAlpha = (q - 0.9) * 10 * colAlpha;
          context.fillStyle = accent;
          context.fill(shape);
          context.restore();
        }
        hits.push({ shape, i: cell.i });
      }
      context.globalAlpha = 1;
    }

    if (paletteBlend < 1 && snapshot && snapshot.width > 0) {
      context.save();
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.globalAlpha = 1 - paletteBlend;
      context.drawImage(snapshot, 0, 0);
      context.restore();
    }
  }
  return {
    palette,
    captureSnapshot,
    setPaletteBlend,
    draw,
    centers,
    elevations,
    hit(x: number, y: number) {
      for (let j = hits.length - 1; j >= 0; j--)
        if (ctx.isPointInPath(hits[j].shape, x, y)) return hits[j].i;
    },
  };
}
