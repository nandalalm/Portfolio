import * as simpleIcons from "simple-icons";
import type { SimpleIcon } from "simple-icons";

/*
 * Technology logos from Simple Icons. Server components only: importing this
 * from a client component would ship all ~3,000 logos to the browser.
 */

const bySlug = new Map<string, SimpleIcon>(
  Object.values(simpleIcons)
    .filter((v): v is SimpleIcon => typeof v === "object" && v !== null && "slug" in v)
    .map((v) => [v.slug, v]),
);

/**
 * A technology logo from Simple Icons. Rendered on the server, so only the
 * paths that are used end up in the HTML. Exposes the brand colour as --brand.
 */
export function TechIcon({ slug, className }: { slug: string; className?: string }) {
  const icon = bySlug.get(slug);
  if (!icon) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className ?? "size-4"}
      style={{ "--brand": `#${icon.hex}` } as React.CSSProperties}
    >
      <path d={icon.path} />
    </svg>
  );
}

/** Plain icons for things without a logo: an API, a server, retrieval (RAG) */
const PLAIN: Record<string, React.ReactNode> = {
  api: <path d="M8 4c-2 0-3 1-3 3v2c0 1.2-.8 2-2 2v2c1.2 0 2 .8 2 2v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1.2.8 2 2 2v2c-1.2 0-2 .8-2 2v2c0 2-1 3-3 3" />,
  server: (
    <>
      <rect x="3" y="4" width="18" height="7" rx="1.5" />
      <rect x="3" y="13" width="18" height="7" rx="1.5" />
      <path d="M7 7.5h.01M7 16.5h.01" />
    </>
  ),
  rag: (
    <>
      <path d="M13 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21H11M13 3l5 5M13 3v5h5M8 12h6M8 15.5h2.5" />
      <circle cx="16.5" cy="16.5" r="2.75" />
      <path d="M18.5 18.5L21 21" />
    </>
  ),
};

/**
 * A logo in its brand colour all the time (not only on hover). Logos that are
 * black or nearly so take the text colour instead, so they show at night too.
 * Things without a logo get a plain line icon.
 */
export function BrandIcon({ slug, className }: { slug: string; className?: string }) {
  const plain = PLAIN[slug];
  if (plain)
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`${className ?? "size-4"} text-ink/70`}
      >
        {plain}
      </svg>
    );
  const icon = bySlug.get(slug);
  if (!icon) return null;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(icon.hex.slice(i, i + 2), 16) / 255);
  const dark = 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.2;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={`${className ?? "size-4"}${dark ? " text-ink" : " brand-logo"}`}
      style={dark ? undefined : { color: `#${icon.hex}` }}
    >
      <path d={icon.path} />
    </svg>
  );
}
