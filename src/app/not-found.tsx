import type { Metadata } from "next";
import Link from "next/link";
import { CAT_PALETTE, CAT_SLEEP, Sprite, ZED } from "@/components/street/sprites";
import { site } from "@/lib/content";

export const metadata: Metadata = {
  title: `Page not found · ${site.name}`,
};

const PX = 4; // one sprite pixel, as on the street banner (StreetLife.tsx: CAT_PX)
const GROUND = 146;
/** The cat and its z's are drawn at banner size, then scaled down together */
const CAT_SCALE = 0.5;

/**
 * The street's ginger cat, asleep under a lamp post: nobody's home at this address.
 * Drawn just as the banner draws it when it sleeps: the same sprite, breathing
 * (.cat-breathe), with three small z's rising from its head one after another (.zed).
 * The lamp stands about eight cats tall, as a street lamp does next to a real cat.
 */
function SleepingCat() {
  const catH = CAT_SLEEP.length * PX * CAT_SCALE;
  const catX = 104;
  return (
    <svg viewBox="0 0 200 150" className="nf-scene h-auto w-60 sm:w-72" aria-hidden="true" shapeRendering="crispEdges">
      <defs>
        <radialGradient id="nf-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.3" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* the lamp's beam and its pool of light on the ground, where the cat sleeps */}
      <path d={`M74 21 L86 21 L136 ${GROUND} L44 ${GROUND} Z`} fill="var(--accent)" opacity={0.08} />
      <ellipse cx={92} cy={GROUND} rx={48} ry={5} fill="url(#nf-glow)" />

      {/* lamp post */}
      <g className="text-muted" fill="currentColor">
        <rect x={40} y={12} width={3} height={GROUND - 12} />
        <rect x={36} y={GROUND - 4} width={11} height={4} />
        <rect x={40} y={10} width={36} height={3} />
        <rect x={71} y={13} width={18} height={5} />
      </g>
      <rect x={74} y={18} width={12} height={3} fill="var(--accent)" />

      {/* ground */}
      <rect x={8} y={GROUND} width={184} height={2} className="text-line-strong" fill="currentColor" />

      {/* the cat (head on the left) and its z's, in banner units */}
      <g transform={`translate(${catX} ${GROUND - catH}) scale(${CAT_SCALE})`}>
        <g className="cat-breathe">
          <Sprite rows={CAT_SLEEP} palette={CAT_PALETTE} px={PX} />
        </g>
        {[0, 1, 2].map((n) => (
          <g key={n} className={n === 0 ? "zed zed-first" : "zed"} style={{ animationDelay: `${n * 1.2}s` }}>
            <Sprite rows={ZED} palette={{ z: "var(--muted)" }} px={1.6} x={10} y={-8} />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Any address the site doesn't have, or a project that no longer exists */
export default function NotFound() {
  return (
    <>
      <main className="column flex min-h-[calc(100svh-9rem)] flex-col items-center justify-center py-16 text-center">
        <div data-sheet="not-found" className="flex flex-col items-center">
          <SleepingCat />
          <p className="mt-6 font-pixel text-6xl leading-none text-accent sm:text-7xl">404</p>
          <h1 className="mt-4 text-xl font-semibold sm:text-2xl">This street doesn&apos;t go anywhere.</h1>
          <p className="mt-2 max-w-sm text-muted">The page you&apos;re looking for moved, or never existed. Even the cat gave up and fell asleep.</p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <Link
              href="/"
              className="inline-flex h-9 items-center rounded-full bg-ink px-4 text-sm font-medium text-bg transition-opacity hover:opacity-85"
            >
              Back home
            </Link>
            <Link
              href="/work"
              className="inline-flex h-9 items-center rounded-full border border-line px-4 text-sm text-ink transition-colors hover:border-line-strong hover:bg-surface"
            >
              Projects
            </Link>
            <Link
              href="/playground"
              className="inline-flex h-9 items-center rounded-full border border-line px-4 text-sm text-ink transition-colors hover:border-line-strong hover:bg-surface"
            >
              Playground
            </Link>
          </div>
        </div>
      </main>
      <footer className="column border-t border-line py-8 text-xs text-muted">
        <p>© 2026 {site.name}. Built with Next.js.</p>
      </footer>
    </>
  );
}
