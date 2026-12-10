"use client";

import { useEffect } from "react";

/**
 * Small sounds for the page itself: a light wooden tick on links (the nav,
 * the name, every other link) and on anything marked data-click-sound (the
 * day/night button), a much softer tick on hovering anything marked
 * data-hover-sound (the tech chips), and a soft bubble pop on right-click.
 *
 * They follow the street's sound button: they only play once the visitor has
 * turned sound on there (saved as "street-sound" = "on"; it starts muted).
 * With reduced motion the street and its button are hidden, so these stay off
 * as well. Each sound is
 * synthesised, and a click or right-click is itself the gesture browsers ask
 * for before a page may play sound.
 */
let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

const allowed = () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return localStorage.getItem("street-sound") === "on";
  } catch {
    return false;
  }
};

function audio() {
  if (!ctx) {
    ctx = new AudioContext();
    noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  ctx.resume().catch(() => {});
  return ctx;
}

function tone(type: OscillatorType, from: number, to: number, dur: number, vol: number, attack: number) {
  const c = audio();
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur * 0.6);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function click(freq: number, q: number, dur: number, vol: number) {
  const c = audio();
  const t = c.currentTime;
  const s = c.createBufferSource();
  const f = c.createBiquadFilter();
  const g = c.createGain();
  s.buffer = noise;
  f.type = "bandpass";
  f.frequency.value = freq;
  f.Q.value = q;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(c.destination);
  s.start(t, Math.random() * 0.3);
  s.stop(t + dur + 0.02);
}

/** A light, sharp wooden tick */
const tick = () => {
  tone("triangle", 1350, 1100, 0.03, 0.13, 0.001);
  click(4200, 2.4, 0.006, 0.13);
};
/** Hovering a tech chip: the same tick, much quieter and a touch higher */
const hoverTick = () => {
  tone("triangle", 1650, 1400, 0.025, 0.045, 0.001);
  click(5000, 2.4, 0.005, 0.045);
};
/** A soft bubble pop */
const pop = () => tone("sine", 320, 1100, 0.08, 0.35, 0.003);

export default function UiSounds() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || !allowed()) return;
      const target = e.target as Element | null;
      if (target?.closest("a[href], [data-click-sound]")) tick();
    };
    const onContextMenu = () => {
      if (allowed()) pop();
    };
    // moving onto a [data-hover-sound] chip (once per chip, and never more than one tick every 70 ms,
    // so sweeping across a row stays a soft patter)
    let lastChip: Element | null = null;
    let lastAt = 0;
    const onOver = (e: MouseEvent) => {
      const chip = (e.target as Element | null)?.closest("[data-hover-sound]") ?? null;
      if (chip === lastChip) return;
      lastChip = chip;
      if (!chip || !allowed() || e.timeStamp - lastAt < 70) return;
      lastAt = e.timeStamp;
      hoverTick();
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("contextmenu", onContextMenu, true);
    document.addEventListener("mouseover", onOver, { passive: true });
    return () => {
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("contextmenu", onContextMenu, true);
    };
  }, []);
  return null;
}
