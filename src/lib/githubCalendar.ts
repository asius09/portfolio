// GitHub publishes weekday rows. Match each cell to its exact count by ID,
// then sort by date. data-level is a color bin, never a contribution count.
export function parseGithubCalendar(html: string) {
  const counts = new Map<string, number>();
  for (const [, id, value] of html.matchAll(
    /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions?\b/gi,
  )) {
    counts.set(
      id,
      value.toLowerCase() === "no" ? 0 : Number(value.replaceAll(",", "")),
    );
  }
  const days = new Map<string, number>();
  for (const [tag] of html.matchAll(
    /<td\b[^>]*\bdata-date="\d{4}-\d{2}-\d{2}"[^>]*>/g,
  )) {
    const date = tag.match(/data-date="([^"]+)"/)![1];
    const explicit = tag.match(/data-count="(\d+)"/)?.[1];
    const count =
      explicit === undefined
        ? counts.get(tag.match(/\bid="([^"]+)"/)?.[1] ?? "")
        : Number(explicit);
    if (count === undefined) throw new Error("Missing GitHub day count");
    days.set(date, count);
  }
  if (!days.size) throw new Error("Missing GitHub calendar");
  return Array.from(days, ([date, count]) => ({ date, count })).sort((a, b) =>
    a.date.localeCompare(b.date),
  );
}
