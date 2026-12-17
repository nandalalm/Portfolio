"use client";

import { useEffect, useRef } from "react";
import { STARS, TIMELAPSE_MS } from "./stars";

/**
 * Stars during the day/night time-lapse:
 *
 *  - night → day: like hours of night sped up, the sky turns and the stars
 *    drift sideways on gentle arcs, each with a short fading tail, then fade
 *    as the sky brightens
 *  - day → night: no streaks; the stars come out one by one as dusk falls
 *
 * It reads the banner's --day (the same value driving the sky, moon and sun),
 * so the streaks stay in step with the rest of the time-lapse. While it runs
 * the banner gets data-timelapse, which hides the static stars.
 */

const SWEEP = (26 * Math.PI) / 180;
// The pivot sits far above the banner, a little left of centre, so the stars
// drift mostly sideways along gentle arcs instead of whirling round a point.
const POLE = { x: 0.4, y: -3.4 }; // fractions of the banner's size
// Each streak shows only the most recent stretch of its path, like a short comet tail
const TRAIL = (7 * Math.PI) / 180;
const SEGMENTS = 10;
const FADE_OUT_MS = 700;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export default function StarTrails() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const banner = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !banner || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    let theme = root.dataset.theme;
    let raf = 0;

    const run = (toDay: boolean) => {
      cancelAnimationFrame(raf);
      const w = banner.clientWidth;
      const h = banner.clientHeight;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";

      const cx = POLE.x * w;
      const cy = POLE.y * h;
      const stars = STARS.map((s, i) => {
        const dx = (s.x / 100) * w - cx;
        const dy = (s.y / 100) * h - cy;
        // at dusk each star comes out at its own moment (seeded by its position)
        const appear = 0.1 + ((s.x * 7.3 + s.y * 13.1 + i * 3.7) % 100) / 100 * 0.6;
        return { r: Math.hypot(dx, dy), phi: Math.atan2(dy, dx), size: s.big ? Math.max(1.5, 2.6 * Math.min(1, w / 920)) : Math.max(1, 1.8 * Math.min(1, w / 920)), x: (s.x / 100) * w, y: (s.y / 100) * h, appear };
      });

      banner.dataset.timelapse = "";
      const start = performance.now();

      const frame = (now: number) => {
        const elapsed = now - start;
        const day = parseFloat(getComputedStyle(banner).getPropertyValue("--day")) || 0;
        ctx.clearRect(0, 0, w, h);

        if (!toDay) {
          // dusk: stars come out one by one, in place
          const night = 1 - day;
          for (const s of stars) {
            const a = clamp((night - s.appear) / 0.18);
            if (a <= 0) continue;
            ctx.fillStyle = `rgba(244, 236, 210, ${a})`;
            ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
          }
        }

        const angle = day * SWEEP;
        const visible = 1 - clamp((day - 0.2) / 0.45);
        const trail = elapsed > TIMELAPSE_MS ? clamp(1 - (elapsed - TIMELAPSE_MS) / FADE_OUT_MS) : 1;

        if (toDay && visible > 0.01) {
          for (const s of stars) {
            // the tail: only the latest stretch, fading towards its end; faint for small stars
            if (trail > 0 && angle > 0) {
              const from = Math.max(0, angle - TRAIL);
              const weight = s.size > 2 ? 0.8 : 0.35;
              ctx.lineWidth = s.size * 0.7;
              for (let k = 0; k < SEGMENTS; k++) {
                const a0 = from + ((angle - from) * k) / SEGMENTS;
                const a1 = from + ((angle - from) * (k + 1)) / SEGMENTS;
                const alpha = visible * trail * weight * ((k + 1) / SEGMENTS) ** 1.6;
                ctx.strokeStyle = `rgba(244, 236, 210, ${alpha})`;
                ctx.beginPath();
                ctx.arc(cx, cy, s.r, s.phi + Math.min(a0, a1), s.phi + Math.max(a0, a1));
                ctx.stroke();
              }
            }
            // the star itself
            const x = cx + s.r * Math.cos(s.phi + angle);
            const y = cy + s.r * Math.sin(s.phi + angle);
            ctx.fillStyle = `rgba(244, 236, 210, ${visible})`;
            ctx.fillRect(x - s.size / 2, y - s.size / 2, s.size, s.size);
          }
        }

        if (elapsed < TIMELAPSE_MS + (toDay ? FADE_OUT_MS : 0)) {
          raf = requestAnimationFrame(frame);
        } else {
          ctx.clearRect(0, 0, w, h);
          delete banner.dataset.timelapse;
        }
      };
      raf = requestAnimationFrame(frame);
    };

    const mo = new MutationObserver(() => {
      if (root.dataset.theme === theme) return;
      theme = root.dataset.theme;
      run(theme === "light");
    });
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      mo.disconnect();
      cancelAnimationFrame(raf);
      delete banner.dataset.timelapse;
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />;
}
