import { expect, test } from "vitest";
import {
  calendarCells,
  calendarWeeks,
} from "../src/components/github-contributions/calendar";
import { parseGithubCalendar } from "../src/lib/githubCalendar";

test("public calendar joins tooltip counts to dates independently of weekday row order", () => {
  const html = `<td data-date="2026-01-11" data-level="0" id="b"></td>
 <td data-level="3" id="a" data-date="2026-01-04"></td>
 <tool-tip for="a">28 contributions on January 4th.</tool-tip>
 <tool-tip for="b">No contributions on January 11th.</tool-tip>`;
  expect(parseGithubCalendar(html)).toEqual([
    { date: "2026-01-04", count: 28 },
    { date: "2026-01-11", count: 0 },
  ]);
  expect(() =>
    parseGithubCalendar('<td data-level="4" data-date="2026-01-04"></td>'),
  ).toThrow();
});
test("calendar retains partial weeks and every daily count across the year", () => {
  const days = Array.from({ length: 370 }, (_, i) => ({
    date: new Date(Date.UTC(2025, 11, 14 + i)).toISOString().slice(0, 10),
    count: i,
  }));
  const weeks = calendarWeeks(days);
  expect(weeks).toHaveLength(53);
  expect(weeks.flat().filter((d) => d.date)).toEqual(days);
  expect(calendarCells(days).at(-1)).toMatchObject({ row: 5, col: 52 });
  expect(calendarWeeks(days.slice(5))[0][5]).toEqual(days[5]);
});

test("terrain completes a turn without collapsing its ground plane or clipping peaks", async () => {
  const { projection, nearestTurn, width, height } = await import(
    "../src/components/github-contributions/terrainCamera"
  );
  expect(nearestTurn(15, 350)).toBe(375);
  expect(nearestTurn(345, 10)).toBe(-15);
  for (let angle = 0; angle < 360; angle += 5) {
    const { pitch, dy, dx, slope, x0, y0 } = projection(angle, 1, 53);
    expect(pitch * dy - dx * slope).toBeGreaterThan(0);
    const next = projection(angle + 360, 1, 53);
    expect(next.pitch).toBeCloseTo(pitch);
    expect(next.dx).toBeCloseTo(dx);
    for (const col of [0, 53])
      for (const row of [0, 7]) {
        const x = x0 + col * pitch + row * dx,
          y = y0 + col * slope + row * dy;
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(width);
        expect(y - 106).toBeGreaterThan(0);
        expect(y + 24).toBeLessThan(height);
      }
  }
});

test("pinching preserves the touched map position and clamps both zoom limits", async () => {
  const { pinchAnchor, contactPair } = await import(
    "../src/components/github-contributions/terrainCamera"
  );
  const pair = (x, d) =>
    contactPair(
      { clientX: x - d, clientY: 100 },
      { clientX: x + d, clientY: 100 },
    );
  const scale = pinchAnchor(
    pair(130, 40),
    { left: -70, top: 50, width: 800, height: 200 },
    1,
  );
  expect(scale(pair(160, 80))).toEqual({
    u: 0.25,
    v: 0.25,
    x: 160,
    y: 100,
    zoom: 2,
  });
  expect(scale(pair(160, 200)).zoom).toBe(2.5);
  expect(scale(pair(160, 0)).zoom).toBe(1);
});
