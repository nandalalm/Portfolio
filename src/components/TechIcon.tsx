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
