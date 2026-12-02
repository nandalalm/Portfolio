"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "./icons";

type Theme = "dark" | "light";

// The theme lives on <html data-theme>, set before paint by the script in the layout
const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    /* private mode: the choice just isn't remembered */
  }
  listeners.forEach((cb) => cb());
}

/**
 * Day / night switch. The new theme spreads out from the button in a circle
 * (View Transitions API), while the banner plays its time-lapse underneath.
 * Browsers without view transitions, and reduced motion, just switch.
 */
export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => "dark" as Theme);
  const next = theme === "dark" ? "light" : "dark";

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduced) {
      setTheme(next);
      return;
    }
    // Circle grows from the button to the farthest corner of the screen
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const root = document.documentElement.style;
    root.setProperty("--vt-x", `${x}px`);
    root.setProperty("--vt-y", `${y}px`);
    root.setProperty("--vt-r", `${radius}px`);
    document.startViewTransition(() => flushSync(() => setTheme(next)));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${next === "light" ? "day" : "night"} mode`}
      className="grid size-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-ink"
    >
      {theme === "dark" ? <Moon className="size-[1.05rem]" /> : <Sun className="size-[1.05rem]" />}
    </button>
  );
}
