import { useState, useEffect, useMemo } from "react";
import fallbackContributions from "@/data/contributionsFallback.json";
import type { ContributionDay, WeekData } from "./types";
import { calendarWeeks } from "./calendar";
import { MONTH_SHORT } from "./constants";
import {
  parseUTC,
  formatRangeShort,
  formatRangeLong,
  rotationForWeek,
} from "./utils";

interface UseContributionDataProps {
  endpoint?: string;
  initialData?: ContributionDay[];
  initialTotal?: number;
}

export function useContributionData({
  endpoint = "/api/github/contributions",
  initialData,
  initialTotal,
}: UseContributionDataProps) {
  const [source, setSource] = useState(
    initialData?.length ? "provided" : "snapshot",
  );
  const [contributions, setContributions] = useState<ContributionDay[]>(() => {
    if (initialData && initialData.length > 0) return initialData;
    return (fallbackContributions.contributions || []) as ContributionDay[];
  });

  const [totalCount, setTotalCount] = useState<number>(() => {
    if (initialTotal !== undefined) return initialTotal;
    return fallbackContributions.totalContributions || 0;
  });

  useEffect(() => {
    if (initialData && initialData.length > 0) {
      setSource("provided");
      setContributions(initialData);
      setTotalCount(
        initialTotal ?? initialData.reduce((acc, c) => acc + c.count, 0),
      );
      return;
    }

    let current = true;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    async function loadData() {
      try {
        const res = await fetch(endpoint, { signal: controller.signal });
        if (!res.ok) return;
        const json = await res.json();
        if (json.contributions?.length > 0) {
          if (!current) return;
          const days: ContributionDay[] = json.contributions;
          setTotalCount(
            json.totalContributions ??
              days.reduce((sum, d) => sum + d.count, 0),
          );
          setContributions(days);
          setSource(json.source === "scraping" ? "public" : "github");
        }
      } catch {
      } finally {
        clearTimeout(timeoutId);
      }
    }

    loadData();

    return () => {
      current = false;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [endpoint, initialData, initialTotal]);

  const weeksData = useMemo<WeekData[]>(() => {
    const calendar = calendarWeeks(contributions);
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const weeks: WeekData[] = [];
    let maxWeeklyCommits = 1;

    for (let w = 0; w < calendar.length; w++) {
      const weekDays = calendar[w];
      const commits = weekDays.reduce((acc, d) => acc + d.count, 0);
      if (commits > maxWeeklyCommits) maxWeeklyCommits = commits;

      const firstDate = weekDays.find((d) => d.date)?.date ?? "";
      const lastDate =
        [...weekDays].reverse().find((d) => d.date)?.date ?? firstDate;

      const start = firstDate ? parseUTC(firstDate) : null;
      const end = lastDate ? parseUTC(lastDate) : null;
      if (end) end.setHours(23, 59, 59, 999);

      weeks.push({
        weekNumber: w + 1,
        rangeShort: firstDate
          ? formatRangeShort(firstDate, lastDate)
          : `Week ${w + 1}`,
        rangeLong: firstDate
          ? formatRangeLong(firstDate, lastDate)
          : `Week ${w + 1}`,
        commits,
        activeDays: weekDays.filter((d) => d.count > 0).length,
        maxDayCount: Math.max(0, ...weekDays.map((d) => d.count)),
        isFuture: Boolean(start && start > today),
        isCurrent: Boolean(start && end && today >= start && today <= end),
        heat: commits,
        rotation: rotationForWeek(w + 1),
        days: weekDays,
      });
    }

    return weeks.map((week) => ({
      ...week,
      heat: Math.round((week.commits / maxWeeklyCommits) * 100),
    }));
  }, [contributions]);

  const monthLabels = useMemo(() => {
    const calendar = weeksData;
    const labels: { name: string; col: number }[] = [];
    let lastMonth = -1;

    for (let w = 0; w < calendar.length; w++) {
      const day = calendar[w].days.find((d) => d.date);
      const d = day?.date ? parseUTC(day.date) : null;
      if (!d) continue;
      const month = d.getUTCMonth();
      if (month !== lastMonth) {
        labels.push({ name: MONTH_SHORT[month], col: w });
        lastMonth = month;
      }
    }

    return labels.filter((label, idx, arr) => {
      if (idx === 0) {
        const next = arr[1];
        if (next && next.col - label.col < 3) return false;
      }
      return true;
    });
  }, [weeksData]);

  return {
    contributions,
    source,
    totalCount,
    weeksData,
    monthLabels,
  };
}
