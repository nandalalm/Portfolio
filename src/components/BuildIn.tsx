"use client";

import { useEffect } from "react";

const DRAW = 480; // ms for a panel border to ink in
const STAGGER = 110; // ms between panels

/**
 * First-visit build-in, like a manga page being inked: each [data-panel] on
 * screen gets its border drawn in ink with a flash of halftone tone, then its
 * content fades in. Runs once per session (the pre-paint script in the layout
 * adds html.intro), never with reduced motion. Panels below the fold just show.
 */
export default function BuildIn() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("intro")) return;

    const panels = [...document.querySelectorAll<HTMLElement>("[data-panel]")];
    const onScreen = panels.filter((p) => {
      const r = p.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight && r.width > 0;
    });
    panels.filter((p) => !onScreen.includes(p)).forEach((p) => p.classList.add("filled"));

    const timers: ReturnType<typeof setTimeout>[] = [];
    const overlays: HTMLElement[] = [];

    onScreen.forEach((panel, i) => {
      const { width: w, height: h } = panel.getBoundingClientRect();
      const radius = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 0;
      const ink = document.createElement("div");
      ink.className = "panel-ink";
      ink.setAttribute("aria-hidden", "true");
      ink.style.setProperty("--delay", `${i * STAGGER}ms`);
      ink.innerHTML = `<div class="panel-tone"></div><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="${radius}" pathLength="1"/></svg>`;
      if (getComputedStyle(panel).position === "static") panel.style.position = "relative";
      panel.appendChild(ink);
      overlays.push(ink);

      timers.push(setTimeout(() => panel.classList.add("filled"), i * STAGGER + DRAW));
      timers.push(setTimeout(() => ink.classList.add("done"), i * STAGGER + DRAW + 120));
    });

    const total = onScreen.length * STAGGER + DRAW + 600;
    timers.push(
      setTimeout(() => {
        overlays.forEach((o) => o.remove());
        root.classList.remove("intro");
      }, total),
    );

    return () => {
      timers.forEach(clearTimeout);
      overlays.forEach((o) => o.remove());
      root.classList.remove("intro");
      panels.forEach((p) => p.classList.add("filled"));
    };
  }, []);

  return null;
}
