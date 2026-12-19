"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "./icons";
import { inkWipe } from "./ink-wipe";
import { TIMELAPSE_MS } from "./street/stars";

type Theme = "dark" | "light";

// The theme lives on <html data-theme>, set before paint by the script in the layout
const read = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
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
 * While the theme switches, nothing on the page reacts except the switch itself:
 * html[data-switching] turns pointer events off in CSS (taps, clicks, scratching,
 * hovers), and clicks made from the keyboard (Enter on a focused link) are
 * stopped here. Scrolling still works. Returns the function that lifts it.
 */
function blockPage(toggle: HTMLElement) {
  const root = document.documentElement;
  root.dataset.switching = "";
  const stop = (ev: Event) => {
    if (toggle.contains(ev.target as Node)) return;
    // keys: only the ones that press things (Enter, Space); arrows, Tab and Page Down still move about
    if (ev instanceof KeyboardEvent && ev.key !== "Enter" && ev.key !== " ") return;
    ev.preventDefault();
    ev.stopPropagation();
  };
  window.addEventListener("click", stop, true);
  window.addEventListener("keydown", stop, true);
  return () => {
    delete root.dataset.switching;
    window.removeEventListener("click", stop, true);
    window.removeEventListener("keydown", stop, true);
  };
}

/**
 * Day / night switch. The new theme spreads out from the button like ink
 * (View Transitions API, ink-wipe.ts), while the banner plays its time-lapse underneath.
 * Browsers without view transitions, and reduced motion, just switch.
 *
 * While the time-lapse plays (about 3 s):
 *  - the sun and moon icons turn into each other, in step with the sky
 *  - a thin line traces once round the button's own border, then fades
 *  - further clicks are ignored (so the sky, stars and crows never end up
 *    half-way); an extra click shows a small note under the button instead
 */
export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);
  const next = theme === "dark" ? "light" : "dark";
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState("");
  const hintTimer = useRef(0);
  const target = useRef<Theme>(theme); // the theme being switched to

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (lock.current) {
      setHint(target.current === "light" ? "Sun rising…" : "Night falling…");
      clearTimeout(hintTimer.current);
      hintTimer.current = window.setTimeout(() => setHint(""), 1400);
      return;
    }
    target.current = next;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // unlocked once the time-lapse has played and the page transition has finished;
    // until then the rest of the page can't be clicked (scrolling still works)
    const release = (transition?: Promise<unknown>) => {
      lock.current = true;
      setBusy(true);
      const unblock = blockPage(e.currentTarget);
      const timer = new Promise((r) => window.setTimeout(r, TIMELAPSE_MS + 150));
      Promise.all([timer, transition?.catch(() => {})]).then(() => {
        lock.current = false;
        unblock();
        setBusy(false);
        setHint("");
      });
    };
    if (!document.startViewTransition || reduced) {
      if (!reduced) release();
      setTheme(next);
      return;
    }
    // The ink spreads from the button to the farthest corner of the screen
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const root = document.documentElement.style;
    root.setProperty("--vt-x", `${x}px`);
    root.setProperty("--vt-y", `${y}px`);
    root.setProperty("--vt-r", `${radius}px`);
    const transition = document.startViewTransition(() => flushSync(() => setTheme(next)));
    // a skipped transition isn't an error (and without the ink, the plain circle in globals.css plays)
    transition.ready.then(() => inkWipe(x, y)).catch(() => {});
    release(transition.finished);
  };

  const icon = (which: Theme) => {
    const on = theme === which;
    // the one leaving turns away and shrinks; the one arriving turns in from the other side
    const away = which === "dark" ? "rotate(120deg) scale(0.5)" : "rotate(-120deg) scale(0.5)";
    const Icon = which === "dark" ? Moon : Sun;
    return (
      <span className="theme-icon" style={{ opacity: on ? 1 : 0, transform: on ? "none" : away }} aria-hidden="true">
        <Icon className="size-[1.05rem]" />
      </span>
    );
  };

  return (
    <span className="relative inline-grid">
      <button
        type="button"
        onClick={toggle}
        data-click-sound
        data-theme-toggle
        aria-label={`Switch to ${next === "light" ? "day" : "night"} mode`}
        aria-disabled={busy || undefined}
        className="relative grid size-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-ink"
      >
        {/* progress traced along the button's own border */}
        <svg viewBox="0 0 36 36" className={`theme-trace ${busy ? "tracing" : ""}`} aria-hidden="true">
          <circle cx="18" cy="18" r="17.5" pathLength={100} />
        </svg>
        {icon("dark")}
        {icon("light")}
      </button>
      <span role="status" className={`theme-hint ${hint ? "show" : ""}`}>
        {hint}
      </span>
    </span>
  );
}
