"use client";

import { useSyncExternalStore } from "react";

/**
 * Full / compact view. Compact is a one-glance résumé: no banner or photo,
 * no About, short experience, projects as a list, stack as plain text.
 * Lives on <html data-view>, set before paint (also from ?view=compact).
 */
const read = () => document.documentElement.dataset.view === "compact";
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

function setCompact(on: boolean) {
  const root = document.documentElement;
  if (on) root.dataset.view = "compact";
  else delete root.dataset.view;
  try {
    localStorage.setItem("view", on ? "compact" : "full");
  } catch {
    /* not remembered in private mode */
  }
  listeners.forEach((cb) => cb());
}

export default function ViewToggle() {
  const compact = useSyncExternalStore(subscribe, read, () => false);
  return (
    <button
      type="button"
      aria-pressed={compact}
      onClick={() => {
        setCompact(!compact);
        window.scrollTo({ top: 0 });
      }}
      title={compact ? "Full view" : "Compact view"}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs text-muted transition-colors hover:border-line-strong hover:text-ink aria-pressed:border-accent aria-pressed:text-ink"
    >
      <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path d={compact ? "M4 5h16v6H4zM4 15h16v4H4z" : "M4 6h16M4 12h16M4 18h16"} />
      </svg>
      <span>{compact ? "Full" : "Compact"}</span>
    </button>
  );
}
