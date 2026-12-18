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
    dark = false;
  function palette() {
    const css = getComputedStyle(node);
    colors = Array.from({ length: 5 }, (_, i) =>
      css.getPropertyValue("--heat-" + i).trim(),
    );
    ink = css.color;
    dark = document.documentElement.dataset.theme === "dark";
    accent = dark ? "#ffb487" : "#e45d26";
  }
  palette();
  let hits: Hit[] = [];
  const centers: number[] = [];
  const elevations: number[] = [];
  function draw(camera: Camera, selected: number) {
    const { terrain: p, weekly: q, angle } = camera;
    const context = ctx!;
    const { dx, slope, dy, pitch, x0, y0 } = projection(angle, p, weeks.length);
    const scale = node.width / width;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, width, height);
    context.font =
      "14px " +
      getComputedStyle(document.documentElement).getPropertyValue("--mono");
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
    context.globalAlpha = 1;
    hits = [];
    const selectedCell = cells[selected] ?? cells[0];
    function block(cell: Cells[number], highlight: boolean) {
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
      const active = highlight || (q === 1 && col === selectedCell.col);
      const top = active ? accent : colors[tone(intensity)];
      function face(fill: string, ...points: number[]) {
        const path = new Path2D();
        path.moveTo(points[0], points[1]);
        for (let j = 2; j < points.length; j += 2)
          path.lineTo(points[j], points[j + 1]);
        path.closePath();
        context.fillStyle = fill;
        context.fill(path);
        footprint.addPath(path);
        return path;
      }
      if (z) {
        const side = dx < 0 ? a : 0,
          offset = dx < 0 ? slope : 0;
        face(
          active ? "#963e16" : colors[Math.min(4, tone(intensity) + 1)],
          x + side,
          y - z + offset,
          x + side + c,
          y + b - z + offset,
          x + side + c,
          y + b + offset,
          x + side,
          y + offset,
        );
        const frontX = x + (dy >= 0 ? c : 0),
          frontY = y + (dy >= 0 ? b : 0);
        face(
          top,
          frontX,
          frontY - z,
          frontX + a,
          frontY + slope - z,
          frontX + a,
          frontY + slope,
          frontX,
          frontY,
        );
        context.fillStyle = dark ? "#0004" : "#091a1440";
        context.fill(footprint);
      }
      const cap = face(
        top,
        x,
        y - z,
        x + a,
        y + slope - z,
        x + a + c,
        y + b + slope - z,
        x + c,
        y + b - z,
      );
      if (q) {
        context.globalAlpha = q;
        context.fillStyle =
          col === selectedCell.col
            ? accent
            : colors[tone(week.commits / maxWeek)];
        context.fill(cap);
        context.globalAlpha = 1;
      }
      if (highlight && q < 1) {
        context.strokeStyle = ink;
        context.lineWidth = 1.6;
        context.stroke(footprint);
      }
      hits.push({ shape: footprint, i: cell.i });
    }
    if (q < 1) {
      for (const cell of orders[(dy < 0 ? 2 : 0) + (slope < 0 ? 1 : 0)])
        block(cell, false);
      block(selectedCell, true);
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
        shape.rect(x, 232 - h, pitch - 2, h);
        context.fillStyle =
          col === selectedCell.col
            ? accent
            : colors[tone(week.commits / maxWeek)];
        context.fill(shape);
        if (col === selectedCell.col) {
          context.strokeStyle = ink;
          context.lineWidth = 1.6;
          context.stroke(shape);
        }
        hits.push({ shape, i: cell.i });
      }
      context.globalAlpha = 1;
    }
  }
  return {
    palette,
    draw,
    centers,
    elevations,
    hit(x: number, y: number) {
      for (let j = hits.length - 1; j >= 0; j--)
        if (ctx.isPointInPath(hits[j].shape, x, y)) return hits[j].i;
    },
  };
}
