import Image from "next/image";
import Link from "next/link";
import { projects, type Project } from "@/lib/content";
import { GitHub, Globe } from "../icons";
import SectionTitle from "./SectionTitle";


/** How many projects the home page shows; the rest are on /work */
const ON_HOME = 4;

/** The home page's projects: the first few, and a link to all of them */
export default function Projects() {
  return (
    <section aria-labelledby="projects" className="column mt-10">
      <SectionTitle id="projects">Projects</SectionTitle>
      <ProjectGrid items={projects.slice(0, ON_HOME)} />
      {projects.length > ON_HOME && (
        <div className="mt-6 flex justify-center">
          <Link
            href="/work"
            className="inline-flex h-9 items-center gap-2 rounded-full border border-line px-4 text-sm text-ink transition-colors hover:border-line-strong hover:bg-surface"
          >
            See all projects <span aria-hidden="true">→</span>
          </Link>
        </div>
      )}
    </section>
  );
}

/**
 * The technologies a card shows on one row: up to three, and only as many as
 * fit (by length, about 24 characters in all); the rest go into "+n"
 */
const MAX_CHIPS = 3;
const ROW_CHARS = 24;
function chipsFor(stack: string[]) {
  const shown: string[] = [];
  let used = 0;
  for (const s of stack) {
    if (shown.length === MAX_CHIPS || (shown.length > 0 && used + s.length > ROW_CHARS)) break;
    shown.push(s);
    used += s.length;
  }
  return { shown, rest: stack.slice(shown.length) };
}
const icon = "grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink";

/**
 * Compact project cards: the screenshot, the name (and its badge), a line or
 * two about it, then the main technologies and links to the live site and code
 */
export function ProjectGrid({ items }: { items: Project[] }) {
  return (
    <ul className="mt-6 grid gap-4 sm:grid-cols-2">
      {items.map((p) => (
        <li
          key={p.id}
          data-sheet="work"
          className="glass-in group/card relative flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-line-strong"
        >
          {/* The whole card opens the case study: the name's link stretches over it (one tab stop);
              the live-site and code icons sit above it */}
          <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-surface-2">
            {p.image && (
              <Image
                src={p.image}
                alt={`Screenshot of ${p.name}`}
                fill
                sizes="(min-width: 48rem) 27rem, 100vw"
                className="object-cover object-top transition-transform duration-500 group-hover/card:scale-[1.03]"
              />
            )}
          </div>
          <div className="flex flex-1 flex-col p-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-semibold">
                <Link
                  href={`/work/${p.id}`}
                  className="transition-colors after:absolute after:inset-0 after:content-[''] group-hover/card:text-accent"
                >
                  {p.name}
                </Link>
              </h3>
              {p.badge && (
                <span className="rounded border border-line px-1.5 py-0.5 font-pixel text-[0.6875rem] uppercase tracking-wider text-accent">
                  {p.badge}
                </span>
              )}
            </div>
            {/* a few lines about it (the full story is in the case study) */}
            <p className="mb-4 mt-1.5 line-clamp-3 text-sm leading-relaxed text-muted">{p.description}</p>
            <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-3">
              <ul className="relative z-10 flex min-w-0 flex-nowrap gap-1.5 overflow-hidden" aria-label="Built with">
                {chipsFor(p.stack).shown.map((s) => (
                  <li key={s} className="shrink-0 whitespace-nowrap rounded border border-line px-1.5 py-0.5 font-mono text-[0.6875rem] text-muted">
                    {s}
                  </li>
                ))}
                {chipsFor(p.stack).rest.length > 0 && (
                  <li
                    className="shrink-0 rounded border border-line px-1.5 py-0.5 font-mono text-[0.6875rem] text-muted"
                    title={chipsFor(p.stack).rest.join(", ")}
                  >
                    +{chipsFor(p.stack).rest.length}
                  </li>
                )}
              </ul>
              <div className="relative z-10 flex shrink-0 items-center">
                {p.live && (
                  <a href={p.live} target="_blank" rel="noreferrer" className={icon} aria-label={`${p.name}: live site`}>
                    <Globe className="size-[1.125rem]" />
                  </a>
                )}
                {p.repo && (
                  <a href={p.repo} target="_blank" rel="noreferrer" className={icon} aria-label={`${p.name} on GitHub`}>
                    <GitHub className="size-[1.125rem]" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
