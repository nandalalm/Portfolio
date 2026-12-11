import { getContributions, type Day } from "@/lib/github";
import { site } from "@/lib/content";
import { ArrowUpRight } from "../icons";
import SectionTitle from "./SectionTitle";

const LEVEL = ["bg-surface-2", "bg-accent/25", "bg-accent/50", "bg-accent/75", "bg-accent"] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const label = (d: Day) => {
  const when = new Date(`${d.date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return `${d.count === 0 ? "No" : d.count} contribution${d.count === 1 ? "" : "s"} on ${when}`;
};

/** Live GitHub contribution graph, in the site's lantern colour. Hidden if GitHub can't be read. */
export default async function GitHubActivity() {
  const data = await getContributions(site.githubUser);
  if (!data) return null;

  // Month label above the first week that starts a new month
  const months = data.weeks.map((week, i) => {
    const first = week.find(Boolean);
    if (!first) return "";
    const m = Number(first.date.slice(5, 7)) - 1;
    const prev = data.weeks[i - 1]?.find(Boolean);
    return i === 0 || (prev && Number(prev.date.slice(5, 7)) - 1 !== m) ? MONTHS[m] : "";
  });
  // A sliver of a month at the start has no room for its label
  for (let i = 0; i < months.length; i++) {
    if (!months[i]) continue;
    const next = months.findIndex((m, j) => j > i && m);
    if (next !== -1 && next - i < 3) months[i] = "";
  }

  return (
    <section aria-labelledby="github" className="column mt-10">
      <SectionTitle id="github">GitHub activity</SectionTitle>
      <div data-sheet="activity" className="glass-in mt-5 rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm">
            <span className="font-semibold">{data.total.toLocaleString("en-IN")}</span>{" "}
            <span className="text-muted">contributions in the last year</span>
          </p>
          <a
            href={site.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-mono text-xs text-muted transition-colors hover:text-ink"
          >
            @{site.githubUser}
            <ArrowUpRight className="size-3.5" />
          </a>
        </div>

        {/* Squares stretch to fill the card; below ~9px they stop shrinking and the graph
            scrolls instead (rtl wrapper, so phones start at the latest weeks) */}
        <div className="mt-4 overflow-x-auto pb-1 [direction:rtl]" aria-hidden="true">
          {/* Month labels on one row, then the days: the grid fills each week's column top to
              bottom (Sunday to Saturday), so the squares need no positions of their own */}
          <div
            className="grid gap-[3px] [direction:ltr]"
            style={{
              gridTemplateColumns: `repeat(${data.weeks.length}, minmax(0, 1fr))`,
              minWidth: `calc(${data.weeks.length} * (0.5625rem + 3px))`,
            }}
          >
            {months.map((m, i) => (
              <span key={`m${i}`} className="h-4 overflow-visible whitespace-nowrap text-[0.625rem] leading-none text-muted">
                {m}
              </span>
            ))}
            <div className="gh-days col-span-full grid grid-flow-col grid-cols-subgrid grid-rows-7 gap-[3px]">
              {data.weeks.flatMap((week, w) =>
                Array.from({ length: 7 }, (_, day) => {
                  const d = week[day];
                  return <span key={`${w}-${day}`} title={d ? label(d) : undefined} className={d ? LEVEL[d.level] : undefined} />;
                }),
              )}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-end gap-1.5 text-[0.6875rem] text-muted" aria-hidden="true">
          Less
          {LEVEL.map((c) => (
            <span key={c} className={`size-[0.6875rem] rounded-[2px] ${c}`} />
          ))}
          More
        </div>
      </div>
    </section>
  );
}
