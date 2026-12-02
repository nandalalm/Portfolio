import * as simpleIcons from "simple-icons";
import type { SimpleIcon } from "simple-icons";

type P = { className?: string };

/** Small line icons for the interface (24×24, stroked) */
function Line({ d, className }: { d: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className ?? "size-4"}
    >
      <path d={d} />
    </svg>
  );
}

export const ArrowUpRight = (p: P) => <Line {...p} d="M7 17 17 7M8 7h9v9" />;
export const Mail = (p: P) => <Line {...p} d="M3 6h18v12H3zM3 7l9 6 9-6" />;
export const FileText = (p: P) => <Line {...p} d="M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6" />;
export const MapPin = (p: P) => (
  <Line {...p} d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21zM12 12.2a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
);
export const Copy = (p: P) => <Line {...p} d="M9 9h11v11H9zM5 15H4V4h11v1" />;
export const Check = (p: P) => <Line {...p} d="m5 12.5 4.5 4.5L19 7.5" />;
export const Sun = (p: P) => (
  <Line
    {...p}
    d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
  />
);
export const Moon = (p: P) => <Line {...p} d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />;

export function GitHub({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className ?? "size-4"}>
      <path d={simpleIcons.siGithub.path} />
    </svg>
  );
}

/** Simple Icons no longer ships the LinkedIn mark, so this is a plain "in" glyph */
export function LinkedIn({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className ?? "size-4"}>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3zM9.5 9.75h3.8v1.6c.6-1 1.9-1.9 3.7-1.9 3.6 0 4.5 2.3 4.5 5.4v5.9h-4v-5.2c0-1.4-.1-3-1.9-3s-2.1 1.4-2.1 2.9v5.3h-4z" />
    </svg>
  );
}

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
