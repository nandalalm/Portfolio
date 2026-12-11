/**
 * Small interface icons. Safe to use from client components: this file must
 * never import simple-icons (the whole library would ship to the browser).
 * Technology logos live in TechIcon.tsx, which only renders on the server.
 */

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
export const Globe = (p: P) => (
  <Line {...p} d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z" />
);
export const RotateCcw = (p: P) => <Line {...p} d="M3 12a9 9 0 1 0 2.6-6.4L3 8M3 3v5h5" />;
export const MenuIcon = (p: P) => <Line {...p} d="M4 7h16M4 12h16M4 17h16" />;
export const Close = (p: P) => <Line {...p} d="M6 6l12 12M18 6 6 18" />;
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

/** GitHub mark (path from Simple Icons, CC0) */
export function GitHub({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className ?? "size-4"}>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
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
