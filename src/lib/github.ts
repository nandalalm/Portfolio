import { cacheLife } from "next/cache";

export type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };
export type Contributions = {
  /** weeks[column][weekday], Sunday first, like GitHub's own graph; null where the week is partial */
  weeks: (Day | null)[][];
  total: number;
};

/**
 * A year of public contributions, read from GitHub's own contribution graph
 * (the HTML fragment behind the profile page). No token needed. Cached and
 * refreshed hourly, so the page stays static and visitors never wait on GitHub.
 * Returns null if GitHub can't be reached or the markup changes, and the
 * section is simply left out.
 */
export async function getContributions(user: string): Promise<Contributions | null> {
  "use cache";
  cacheLife("hours");

  try {
    const res = await fetch(`https://github.com/users/${encodeURIComponent(user)}/contributions`, {
      headers: { "User-Agent": "portfolio-contribution-graph" },
    });
    if (!res.ok) return null;
    const html = await res.text();

    // Exact counts live in tooltips keyed by the cell id
    const counts = new Map<string, number>();
    for (const m of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)</g)) {
      const n = m[2].trim().match(/^(\d[\d,]*) contribution/);
      counts.set(m[1], n ? Number(n[1].replace(/,/g, "")) : 0);
    }

    // Cells: id "contribution-day-component-{weekday}-{week}"
    const weeks: (Day | null)[][] = [];
    for (const m of html.matchAll(/<td\b[^>]*>/g)) {
      const tag = m[0];
      const date = tag.match(/data-date="([^"]+)"/)?.[1];
      const id = tag.match(/id="contribution-day-component-(\d+)-(\d+)"/);
      const level = tag.match(/data-level="(\d)"/)?.[1];
      if (!date || !id || level === undefined) continue;
      const day = Number(id[1]);
      const week = Number(id[2]);
      weeks[week] ??= Array<Day | null>(7).fill(null);
      weeks[week][day] = {
        date,
        count: counts.get(`contribution-day-component-${day}-${week}`) ?? 0,
        level: Math.min(4, Number(level)) as Day["level"],
      };
    }

    const filled = weeks.filter(Boolean);
    if (filled.length < 10) return null; // markup changed: better to show nothing than nonsense
    const total = filled.flat().reduce((s, d) => s + (d?.count ?? 0), 0);
    return { weeks: filled, total };
  } catch {
    return null;
  }
}
