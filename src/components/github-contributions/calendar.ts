import type { ContributionDay } from "./types";
export function calendarCells(days: ContributionDay[]) {
  if (!days.length) return [];
  const start = Date.parse(days[0].date);
  const offset = new Date(start).getUTCDay();
  return days.map(({ date, count }, i) => {
    const slot = (Date.parse(date) - start) / 86400000 + offset;
    return { date, count, i, row: slot % 7, col: Math.floor(slot / 7) };
  });
}

export function calendarWeeks(days: ContributionDay[]) {
  const weeks: ContributionDay[][] = [];
  for (const { date, count, row, col } of calendarCells(days)) {
    weeks[col] ??= Array.from({ length: 7 }, () => ({ date: "", count: 0 }));
    weeks[col][row] = { date, count };
  }
  return weeks.filter(Boolean);
}
