"use client";

import { useEffect, useRef, useState } from "react";
import {
  CAN,
  CAT_PALETTE,
  CAT_SIT_A,
  CAT_SIT_B,
  CAT_CROUCH,
  CAT_HALF_SIT,
  CAT_LOAF,
  CAT_SIT_HAPPY,
  CAT_SLEEP,
  CAT_WALK_BODY,
  CAT_WALK_LEGS_A,
  CAT_WALK_LEGS_B,
  CROW_FLY_DOWN,
  CROW_FLY_UP,
  CROW_PALETTE,
  CROW_PERCHED,
  HEART,
  CUP,
  OLD_MAN_FRAMES,
  OLD_MAN_PALETTE,
  OLD_MAN_RISE,
  OLD_MAN_WALK_A,
  OLD_MAN_WALK_B,
  STEAM,
  STUDENT_FRAMES,
  STUDENT_PALETTE,
  STUDENT_WALK_A,
  STUDENT_WALK_B,
  BASKET,
  BESIDE_OFFSET,
  BIKE_PARKED,
  RIDE_FRAMES,
  RIDE_BESIDE,
  RIDE_FOOT_DOWN,
  RIDE_LEG_OVER,
  Sprite,
  WOMAN_BEND,
  WOMAN_CAN_A,
  WOMAN_CAN_B,
  WOMAN_PALETTE,
  WOMAN_REACH,
  WOMAN_REACH_LOW,
  WOMAN_WALK_A,
  WOMAN_WALK_B,
  WOMAN_WAVE_A,
  WOMAN_WAVE_B,
  ZED,
  OWL,
  OWL_BLINK,
  OWL_FLY_DOWN,
  OWL_FLY_UP,
  OWL_HOOT,
  OWL_LOOK_L,
  OWL_LOOK_R,
  OWL_PALETTE,
  OWL_TURN,
  SCOOTER_FRAMES,
  SCOOTER_PALETTE,
  SCOOTER_RIDER,
  SCOOTER_RIDER_STOP,
  WORKER_BEND,
  WORKER_CAN,
  WORKER_COFFEE,
  WORKER_COFFEE_WALK,
  WORKER_PALETTE,
  WORKER_REACH,
  WORKER_STAND,
  WORKER_WALK,
} from "./sprites";
import type { StreetSound } from "./sound";
import { LAMP_BOXES, WINDOW_BOXES } from "./lights.mjs";
import { TIMELAPSE_MS } from "./stars";

/**
 * Life on the banner street, drawn in the street art's own coordinates
 * (viewBox = the 1983×793 picture, which fills the banner exactly).
 *
 *  - A one-car local train pulls into the little station, waits, sounds its
 *    horn and leaves past the crossing. It runs *behind* the station: the
 *    posts, bench, sign and waiting room are cut out of the art
 *    (scripts/cut-train-fg.mjs) and drawn over it.
 *  - Night: the lantern breathes, the lamps dip in random "power
 *    fluctuations", every window switches on and off now and then (a baked
 *    lights-off layer, scripts/cut-lights-off.mjs), moths circle the lamps,
 *    fireflies drift over the bushes.
 *  - Day: crows sit on the power line. They fly off when the train comes or
 *    when clicked, and come back a while later; they leave at nightfall and
 *    fly in after sunrise.
 *  - Switching theme plays a time-lapse: lights flicker fast, the moths race,
 *    crows come or go (star trails: StarTrails.tsx).
 *  - Everything waits for the first-load intro, then a story plays on a loop
 *    (the effect below "The street's story"): the old man waits on the bench
 *    while a ginger cat strolls in and sits past the vending machine; the
 *    train comes for him; as soon as it leaves a girl cycles in (by day), and
 *    the cat walks on and sits again; she buys a red can, and just before she
 *    gets back on her bike the cat settles down to sleep; once she has ridden
 *    off the cat wanders away and the student takes the bench; the train
 *    comes for him, then the old man returns and it starts again.
 *  - At night the story changes: the last train brings an office worker home;
 *    he leaves the platform to the right, rides back in on his scooter (its
 *    headlight lighting the road), stops for a hot coffee from the vending
 *    machine and rides off under the lamps, while the cat naps. An owl sits on the wire (blinks, soft
 *    hoots; click it and it swivels its head), and a shooting star crosses the
 *    sky now and then.
 *  - The bench sitters have habits while they wait: the student eats onigiri
 *    (a bite every few seconds, now and then a stretch); the old man, in
 *    glasses, reads (page turns), sips his tea, dozes off, checks his pocket
 *    watch. They stand up as the train pulls in and board it.
 *  - Click: the cat to pet it; the girl (riding, she rings her bell; walking,
 *    she waves); the student (waves with his mouth full); the old man (nods,
 *    or wakes with a start, or raises his cup); the vending machine for a
 *    drink; a crow to scare it off.
 *  - Sound (muted until the visitor turns it on): day background or crickets,
 *    crossing bell, train horn and rumble, vending machine, cat, crows, the
 *    girl's bell, the old man's paper, the student eating, a lamp's hum when
 *    clicked; silent during the day/night time-lapse.
 *  - Click a lamp: it flickers with a hum, and its moths scatter.
 *
 * The day and night pictures were drawn separately, so anything tied to the
 * art has a night and a day position, cross-faded with --day like the street.
 * Everything pauses off screen, mid-step if need be, and carries on from there
 * with its sounds; nothing runs with reduced motion.
 */

const W = 1983;
const H = 793;

/* ---------- train ---------- */
const TRAIN_TOP = 466; // the body hangs below the platform edge, the wheels sit on the rails below
const TRAIN_LEN = 470;
const TRAIN_IN = 2000; // front x before arriving (off the right edge)
const TRAIN_STOP = 1562; // front x while stopped at the platform
const TRAIN_OUT = 1236 - TRAIN_LEN - 20; // front x once the tail is behind the trees

/** Where the platform starts: left of it, the level crossing (no platform in front of the track) */
const CROSSING_END = 1600;
/** The rails, at the level crossing, under the train */
const RAIL_Y = 583;

/**
 * Where the train can be seen: right of the trees and bushes by the crossing.
 * The left edge follows their outline (measured from the art), so the train
 * slides behind the foliage instead of being cut by a straight line.
 */
const TRAIN_VISIBLE = [
  [1262, 430],
  [1258, 448],
  [1246, 454],
  [1242, 466],
  [1246, 476],
  [1254, 482],
  [1290, 488],
  [1302, 494],
  [1306, 500],
  [1306, 512],
  [1294, 518],
  [1294, 530],
  [1298, 536],
  [1306, 544],
  // below the platform, only over the level crossing: further right the
  // platform hides the train's wheels
  [1306, 590],
  [CROSSING_END, 590],
  [CROSSING_END, 556],
  [W, 556],
  [W, 430],
]
  .map(([x, y]) => `${x},${y}`)
  .join(" ");
const at = (x: number) => `translate(${x}px, ${TRAIN_TOP}px)`;

/* ---------- lamps (night art) ---------- */
// The first four (shop lantern + three street lamps) dip together in random
// "power fluctuations"; the station lights stay steady.
const LAMPS = [
  { x: 260, y: 452, r: 110 }, // shop lantern
  { x: 612, y: 250, r: 85 },
  { x: 1216, y: 320, r: 85 },
  { x: 1929, y: 322, r: 85 },
  { x: 1733, y: 448, r: 70 },
  { x: 1866, y: 448, r: 70 },
];
const FLUCTUATING = LAMP_BOXES.length;

/** One box of the baked "lights off" layer (scripts/cut-lights-off.mjs), hidden until animated */
function LightOff({
  box,
  refFn,
}: {
  box: number[];
  refFn: (el: SVGSVGElement | null) => void;
}) {
  const [x, y, w, h] = box;
  return (
    <svg
      ref={refFn}
      x={x}
      y={y}
      width={w}
      height={h}
      viewBox={`${x} ${y} ${w} ${h}`}
      className="light-off"
      overflow="hidden"
    >
      <image
        href="/images/street-lights-off.webp"
        x={0}
        y={0}
        width={W}
        height={H}
      />
    </svg>
  );
}

/* ---------- crossing lamps (the two pictures differ slightly) ---------- */
const XING = {
  night: [
    { x: 1508, y: 457, r: 10 },
    { x: 1556, y: 457, r: 11 },
  ],
  day: [
    { x: 1503, y: 457, r: 9 },
    { x: 1549, y: 456, r: 10 },
  ],
};

/* ---------- crows on the lower power line ---------- */
const lowerWire = (x: number) => 115 + (x - 660) * 0.177;
const upperWire = (x: number) => 89 + (x - 660) * 0.194;
const CROW_PX = 2.5;
const CROWS = [
  { x: 812, y: lowerWire(824), slope: 0.177 },
  { x: 900, y: upperWire(912), slope: 0.194 },
  { x: 1034, y: lowerWire(1046), slope: 0.177 },
].map((c) => ({ ...c, y: c.y - CROW_PERCHED.length * CROW_PX + 1 }));
const CROW_MIN_SIT = 7000; // a crow that just landed stays at least this long (ms)
const CROW_ROAM = 34; // how far a crow hops along the wire from its spot

/* ---------- moths and fireflies ---------- */
const MOTH_LAMPS = LAMPS.slice(0, FLUCTUATING);
/**
 * Two to four moths round each lamp (the same on every visit: a seeded
 * random), each on one of the two flight paths with its own size, speed,
 * timing and orbit width, so no two lamps look alike
 */
const MOTHS = (() => {
  let seed = 7;
  const r = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  return MOTH_LAMPS.map(() =>
    Array.from({ length: 2 + Math.floor(r() * 3) }, (_, k) => ({
      path: k % 2 ? "moth-b" : "moth-a",
      size: 1.8 + r() * 1,
      duration: 2 + r() * 1.6,
      delay: -r() * 4,
      spread: 0.75 + r() * 0.5,
    })),
  );
})();
const FIREFLIES = (() => {
  let s = 11;
  const rand = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const areas = [
    [860, 450, 260, 90],
    [40, 450, 170, 70],
    [1170, 480, 120, 60],
    [560, 515, 80, 45],
  ];
  return Array.from({ length: 14 }, (_, i) => {
    const [ax, ay, aw, ah] = areas[i % areas.length];
    return {
      x: ax + rand() * aw,
      y: ay + rand() * ah,
      drift: 8 + rand() * 7,
      blink: 2.2 + rand() * 2.4,
      delay: -rand() * 10,
    };
  });
})();

/* ---------- cat ---------- */
const CAT_PX = 4;
const CAT_FEET = 606;
const CAT_SPEED = 55; // px per second: an unhurried stroll
const CAT_LEGS = 2.5 * CAT_PX; // walking legs: two pixels tall, drawn a little longer
const CAT_START = -120; // off the left edge
const CAT_SIT = 610; // its first stop, just past the vending machine
const CAT_NAP = 840; // a little further on, past where the girl parks her bike
/** By day it walks on past the machine to the foot of the tall pole by the fence, and sleeps there */
const CAT_DAY_NAP = 1120;
const CAT_END = 2080; // off the right edge

/* ---------- people (day only) ---------- */
const WOMAN_PX = 3.6;
const ROAD = 648; // where her wheels touch the road, just in front of the pavement
// She parks just past the vending machine and the pole beside it, where the
// profile photo doesn't cover her bike, then walks back to the machine
const BIKE_RIDE = { start: -140, stop: 690, end: 2130, speed: 110 };
// on foot: from beside her parked bike back to the machine's right-hand side
// (so the can dropping into the tray stays in view), then over to the tray
// to bend for it
const ON_FOOT = { toX: 584, bendX: 530, pavement: 606, speed: 70 };
const PLATFORM = 548; // feet of someone standing on the platform
const PLATFORM_PX = 3.2;
const BENCH = { x: 1716, feet: 537 }; // where a sitter's sprite starts, and their feet
const DOOR_X = 1627; // the train's front door once it has stopped
const PLATFORM_SPEED = 45; // px per second, an unhurried walk
const pose = (x: number, y: number, flip = 1) => `translate(${x}px, ${y}px) scale(${flip}, 1)`;
type Sitter = "student" | "man";
/**
 * Each sitter has a set of sitting frames (nodding, sipping, waving…); only
 * one shows at a time. `rest` is the frame they sit in between actions, and
 * `stand` the one they stand up into when the train comes.
 */
const SITTERS: Record<
  Sitter,
  {
    frames: Record<string, string[]>;
    rest: string;
    bodyCols: number;
    walkA: string[];
    walkB: string[];
    stand: string[];
    palette: Record<string, string>;
  }
> = {
  student: {
    frames: STUDENT_FRAMES,
    rest: "base",
    bodyCols: 16,
    walkA: STUDENT_WALK_A,
    walkB: STUDENT_WALK_B,
    stand: STUDENT_WALK_B,
    palette: STUDENT_PALETTE,
  },
  man: {
    frames: OLD_MAN_FRAMES,
    rest: "read",
    bodyCols: 19, // without the tea cup beside him
    walkA: OLD_MAN_WALK_A,
    walkB: OLD_MAN_WALK_B,
    stand: OLD_MAN_RISE,
    palette: OLD_MAN_PALETTE,
  },
};
/** The middle of the bench seat, where a sitter stands up from */
const benchCentre = (who: Sitter) => BENCH.x + (SITTERS[who].bodyCols * PLATFORM_PX) / 2;
/** Top of a sitting frame, so every frame's feet rest on the platform */
const sitTop = (rows: string[]) => BENCH.feet - rows.length * PLATFORM_PX;

/* ---------- night ---------- */
const WORKER_PX = 3.3;
const WORKER_SPEED = 48; // px per second: a tired walk home
const COFFEE = "#9a6a32";
// his scooter: the user's artwork, a touch smaller per pixel than him so it's to scale
const SCOOTER_PX = 3.0;
const SCOOTER_W = SCOOTER_FRAMES[0][0].length * SCOOTER_PX;
const SCOOTER_H = SCOOTER_FRAMES[0].length * SCOOTER_PX;
const SCOOTER_SPEED = 150; // px per second
const SCOOTER_STOP = 700; // where he parks, just past the vending machine
// him on it: where his rider sprite sits on the scooter's own grid
const RIDER_X = 36;
const RIDER_Y = -35.4;
// the headlight, on the scooter's grid
const LAMP = { x: 7.5 * SCOOTER_PX, y: 3.5 * SCOOTER_PX };
const OWL_PX = 3.6;
const OWL_X = 940;
const OWL_Y = 115 + (OWL_X + 18 - 660) * 0.177 - 10 * OWL_PX - 1; // feet on the lower wire

/* ---------- vending machine ---------- */
const VEND = { x: 471, y: 457, w: 84, h: 143 };
const VEND_SCREEN = { x: 479, y: 466, w: 71, h: 66 };
const VEND_SLOT = { x: 481, y: 565, w: 48, h: 16 };
const CAN_RED = "#d8433b";
const CAN_COLOURS = [CAN_RED, "#2f7fd1", "#3aa65a", "#e7a22b", "#f2f2f2"];

/**
 * How fast the street's story runs: 1 normally; while a day/night switch is
 * fast-forwarding the round in progress, FAST (its waits and its animations alike)
 */
const clock = {
  rate: 1,
  switching: false,
  /** Off screen (or in a background tab): waits stand still, like the animations and the sound */
  frozen: false,
};
const FAST = 8;
/** Winding up what's left of a round out of sight, once the time-lapse is over */
const SKIP = 60;
/** How far into the time-lapse the fast-forward starts easing back to normal speed (and the birds leave) */
const EASE_FROM = 0.75;
/** How long an unfinished round takes to fade away, and the new one to fade in (ms; as in globals.css) */
const FADE_OUT_MS = 1200;
const FADE_IN_MS = 1000;
/** A pause in the story, `ms` long at normal speed (shorter while it runs fast) */
const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    // already stopped (say, while waiting for the intro): stop here too, or two
    // copies of a routine end up driving the same train or person
    if (signal.aborted) return reject(new DOMException("aborted", "AbortError"));
    let left = ms;
    let last = performance.now();
    let t = 0;
    const tick = () => {
      const now = performance.now();
      if (!clock.frozen) left -= (now - last) * clock.rate;
      last = now;
      if (left <= 0) {
        signal.removeEventListener("abort", stop);
        resolve();
      } else t = window.setTimeout(tick, Math.min(left / clock.rate, 100));
    };
    const stop = () => {
      clearTimeout(t);
      reject(new DOMException("aborted", "AbortError"));
    };
    t = window.setTimeout(tick, Math.min(ms, 100));
    signal.addEventListener("abort", stop, { once: true });
  });
/** Show or hide the girl (on her bike, or on foot); while hidden she can't be clicked */
const showGirl = (el: SVGGElement, on: boolean) => {
  el.style.opacity = on ? "1" : "0";
  if (on) delete el.dataset.out;
  else el.dataset.out = "";
};
/** Two clicks on the same thing closer together than this (ms) count as one */
const CLICK_GAP = 350;
/**
 * Resolves once the first-load intro is over (intro-script.ts), so the street
 * comes to life in full colour, not while the page is still being sketched.
 * Straight away when there's no intro; after 9 s whatever happens.
 */
const afterIntro = () =>
  new Promise<void>((resolve) => {
    if ((window as Window & { __introDone?: boolean }).__introDone !== false) return resolve();
    window.addEventListener("introend", () => resolve(), { once: true });
    window.setTimeout(resolve, 9000);
  });
/** A pause that can't be cancelled, for short reactions to a click */
const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
const rand = (min: number, max: number) => min + Math.random() * (max - min);
const isNight = () => document.documentElement.dataset.theme !== "light";

/** How much taller the body is than it first was: it grows upwards, the stripes and wheels stay put */
const TALL = 14;

function Train() {
  const windows = [96, 138, 180, 222, 264, 306, 348];
  const doors = [50, 388];
  return (
    <>
      <g className="train-body" shapeRendering="crispEdges">
        {/* roof and roof units */}
        <rect x={118} y={-8 - TALL} width={56} height={9} fill="#8f929c" />
        <rect x={296} y={-8 - TALL} width={56} height={9} fill="#8f929c" />
        <rect x={436} y={-5 - TALL} width={8} height={6} fill="#5a5c64" />
        <rect x={10} y={-TALL} width={TRAIN_LEN - 14} height={9} fill="#a3a6ae" />
        {/* body with a rounded cab at the front */}
        <rect
          x={0}
          y={8 - TALL}
          width={TRAIN_LEN}
          height={78 + TALL}
          rx={14}
          fill="#efe7d2"
        />
        <rect x={40} y={8 - TALL} width={TRAIN_LEN - 40} height={78 + TALL} fill="#efe7d2" />
        <rect x={4} y={16 - TALL} width={30} height={30 + 8} rx={6} fill="#33405a" />
        <rect x={0} y={58} width={TRAIN_LEN} height={9} fill="#3d8a77" />
        <rect x={0} y={70} width={TRAIN_LEN} height={3} fill="#3d8a77" />
        {doors.map((d) => (
          <g key={d}>
            <rect x={d} y={16 - TALL} width={30} height={68 + TALL} fill="#e3d9c0" />
            <rect x={d + 7} y={22 - TALL} width={16} height={30} fill="#33405a" />
            <rect x={d + 14} y={16 - TALL} width={2} height={68 + TALL} fill="#c9bea4" />
          </g>
        ))}
        {windows.map((wx) => (
          <rect key={wx} x={wx} y={20 - TALL} width={30} height={30} fill="#33405a" />
        ))}
        {windows.map((wx) => (
          <rect
            key={`r${wx}`}
            x={wx + 3}
            y={22 - TALL}
            width={6}
            height={3}
            fill="#6b7895"
          />
        ))}
        <rect x={0} y={84} width={TRAIN_LEN} height={8} fill="#4a4c55" />
        {/* underneath: the underframe, equipment boxes, and two bogies of steel wheels on the rails */}
        <rect x={6} y={92} width={TRAIN_LEN - 12} height={5} fill="#2a2b31" />
        <rect x={150} y={96} width={60} height={9} fill="#3a3c44" />
        <rect x={250} y={96} width={70} height={9} fill="#3a3c44" />
        {[34, TRAIN_LEN - 116].map((b) => (
          <g key={b}>
            {[b + 14, b + 68].map((cx) => (
              <g key={cx}>
                {/* steel wheel: dark tyre, lighter disc, a ring, a bright hub */}
                <circle cx={cx} cy={106} r={11} fill="#1c1d22" />
                <circle cx={cx} cy={106} r={9} fill="#7b7f8a" />
                <circle cx={cx} cy={106} r={6} fill="#4a4d56" />
                <circle cx={cx} cy={106} r={2.5} fill="#d4d7de" />
              </g>
            ))}
            {/* the bogie's side frame across the wheels, with its springs */}
            <rect x={b + 4} y={98} width={74} height={6} fill="#24252c" />
            <rect x={b + 30} y={94} width={22} height={14} fill="#2e3037" />
            <rect x={b + 33} y={96} width={4} height={8} fill="#8a8d96" />
            <rect x={b + 45} y={96} width={4} height={8} fill="#8a8d96" />
          </g>
        ))}
        <rect x={3} y={64} width={8} height={7} fill="#fff1bf" />
        {/* the front door, opened for a passenger */}
        <rect className="door-gap" x={50} y={16 - TALL} width={30} height={68 + TALL} fill="#20242f" opacity={0} />
      </g>
      {/* lit inside at night, and the headlight beam */}
      <g className="night-only">
        <circle cx={0} cy={68} r={46} fill="url(#warm-glow)" />
        <rect
          x={4}
          y={16 - TALL}
          width={30}
          height={30 + 8}
          rx={6}
          fill="#ffe2a0"
          opacity={0.55}
        />
        {windows.map((wx) => (
          <rect key={wx} x={wx} y={20 - TALL} width={30} height={30} fill="#ffd98a" />
        ))}
        {doors.map((d) => (
          <rect
            key={d}
            x={d + 7}
            y={22 - TALL}
            width={16}
            height={30}
            fill="#ffd98a"
          />
        ))}
      </g>
    </>
  );
}

function CrossingLamps({
  set,
  offFill,
}: {
  set: "night" | "day";
  offFill: string;
}) {
  return (
    <g className={set === "night" ? "night-only" : "day-only"}>
      {XING[set].map((l, i) => (
        <g key={i}>
          <circle cx={l.x} cy={l.y} r={l.r} fill={offFill} />
          <g className={`xing-lamp ${i === 0 ? "xing-a" : "xing-b"}`}>
            <circle cx={l.x} cy={l.y} r={l.r * 3.2} fill="url(#red-glow)" />
            <circle cx={l.x} cy={l.y} r={l.r} fill="#ff4a36" />
            <circle cx={l.x} cy={l.y} r={l.r * 0.45} fill="#ffd9a8" />
          </g>
        </g>
      ))}
    </g>
  );
}

export default function StreetLife() {
  const root = useRef<SVGSVGElement>(null);
  const train = useRef<SVGGElement>(null);
  const crowRefs = useRef<(SVGGElement | null)[]>([]);
  const crowBodyRefs = useRef<(SVGGElement | null)[]>([]);
  const crowPose = useRef(CROWS.map(() => ({ dx: 0, flip: 1 })));
  const crowLanded = useRef<number[]>(CROWS.map(() => 0));
  const lampRefs = useRef<(SVGGElement | null)[]>([]);
  const lampOffRefs = useRef<(SVGSVGElement | null)[]>([]);
  const windowRefs = useRef<(SVGSVGElement | null)[]>([]);
  const vendFlash = useRef<SVGRectElement>(null);
  const canRef = useRef<SVGGElement>(null);
  const woman = useRef<SVGGElement>(null);
  const walker = useRef<SVGGElement>(null);
  const sitterRefs = useRef<Record<Sitter, SVGGElement | null>>({ student: null, man: null });
  const sitterWalkRefs = useRef<Record<Sitter, SVGGElement | null>>({ student: null, man: null });
  const onBench = useRef<Sitter | null>("man");
  const sitterFrameRefs = useRef<Record<Sitter, Record<string, SVGGElement | null>>>({ student: {}, man: {} });
  const sitterStandRefs = useRef<Record<Sitter, SVGGElement | null>>({ student: null, man: null });
  /** A sitter in the middle of something the idle habits mustn't interrupt (a wave, getting up) */
  const sitterBusy = useRef<Record<Sitter, boolean>>({ student: false, man: false });
  /** What the old man is doing right now, for how he reacts to a click */
  const manAct = useRef<"doze" | "sip" | null>(null);
  /** The frame the student rests in right now (holding however much onigiri is left), to go back to after a wave */
  const studentRest = useRef("base");
  const steamRef = useRef<SVGGElement>(null);
  const dozeRef = useRef<SVGGElement>(null);
  const girlWaving = useRef(false);
  /** Sends the girl by for one visit (set up by her routine, used by the story) */
  const girlVisit = useRef<((beforeRemount: () => Promise<void>) => Promise<void>) | null>(null);
  const catRef = useRef<SVGGElement>(null);
  const workerRef = useRef<SVGGElement>(null);
  const scooterRef = useRef<SVGGElement>(null);
  const owlRef = useRef<SVGGElement>(null);
  const owlFlyRef = useRef<SVGGElement>(null);
  const starRef = useRef<SVGGElement>(null);
  /** Where the cat is along the pavement (its translateX) */
  const catX = useRef(CAT_START);
  /** The cat's walk, stopped while it's petted */
  const petPaused = useRef<Animation[]>([]);
  /** True while the cat is being petted (it sits, whatever the story had in mind) */
  const petting = useRef(false);
  /** Things clicked a moment ago: another click on the same thing within CLICK_GAP is ignored */
  const cooling = useRef(new Set<string>());
  /** Run a click reaction, unless the same thing was clicked less than `ms` ago */
  const once = (key: string, ms: number, react: () => void) => {
    if (cooling.current.has(key)) return;
    cooling.current.add(key);
    window.setTimeout(() => cooling.current.delete(key), ms);
    react();
  };
  const vendDim = useRef<SVGRectElement>(null);
  const mothRefs = useRef<(SVGGElement | null)[]>([]);
  const sound = useRef<StreetSound | null>(null);
  const visible = useRef(true);
  const vending = useRef(false);
  const windowsOff = useRef(new Set<number>());
  const crowState = useRef<("perched" | "away" | "moving")[]>(
    CROWS.map(() => "perched"),
  );
  const crowTimers = useRef<number[]>([]);

  const [crossing, setCrossing] = useState(false);
  const [pet, setPet] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [canColour, setCanColour] = useState(CAN_COLOURS[0]);
  const [ring, setRing] = useState(0);
  const [soundHint, setSoundHint] = useState(false);

  const calm = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /** Becomes true when the intro is over: until then the street holds still */
  const started = useRef(false);
  const [waiting, setWaiting] = useState(true);
  const active = () =>
    started.current && visible.current && document.visibilityState === "visible";
  /** Movements stopped because the street went off screen, to carry on when it's back */
  const frozenAnims = useRef<Animation[]>([]);
  /**
   * The street came into view or went out of it. Its sound stops with it, so the
   * story must too: were a train or the scooter to run on unseen, its horn and engine
   * would be skipped, and it would be silent on coming back. (Except during a day/night
   * switch: that round is being wound up quickly and silently anyway.)
   */
  const syncActive = () => {
    const frozen = started.current && !active() && !clock.switching;
    if (frozen !== clock.frozen) {
      clock.frozen = frozen;
      if (frozen) {
        frozenAnims.current = (root.current?.getAnimations({ subtree: true }) ?? []).filter(
          (a) => a.playState === "running" && !(a instanceof CSSAnimation || a instanceof CSSTransition),
        );
        frozenAnims.current.forEach((a) => a.pause());
      } else {
        const held = frozenAnims.current;
        frozenAnims.current = [];
        resume(held);
      }
    }
    sound.current?.setActive(active());
  };
  /** Carry on with paused movements (once the street is back in view, if it isn't now) */
  const resume = (anims: Animation[]) => {
    if (clock.frozen) frozenAnims.current.push(...anims);
    else anims.forEach((a) => a.playState === "paused" && a.play());
  };

  // Until the street picture that's showing has loaded (by day the day sky and street,
  // at night the night street), the characters stay hidden: on a slow connection they
  // would otherwise walk about over an empty sky. Then the banner is marked ready.
  useEffect(() => {
    const banner = root.current?.closest<HTMLElement>(".banner");
    if (!banner) return;
    const ready = () => (banner.dataset.ready = "");
    const imgs = [
      ...banner.querySelectorAll<HTMLImageElement>(isNight() ? ".banner-street-night" : ".banner-street-day, .banner-sky-day"),
    ];
    let left = imgs.length;
    const one = () => {
      left--;
      if (left <= 0) ready();
    };
    const offs: (() => void)[] = [];
    for (const img of imgs) {
      if (img.complete && img.naturalWidth) {
        one();
        continue;
      }
      img.addEventListener("load", one, { once: true });
      img.addEventListener("error", one, { once: true });
      offs.push(() => {
        img.removeEventListener("load", one);
        img.removeEventListener("error", one);
      });
    }
    if (!imgs.length) ready();
    // whatever happens, after a while
    const t = window.setTimeout(ready, 15000);
    return () => {
      offs.forEach((off) => off());
      clearTimeout(t);
    };
  }, []);

  // Pause everything while the banner is off screen (and mute)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      if (entry.isIntersecting) delete el.dataset.paused;
      else el.dataset.paused = "";
      syncActive();
    });
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- syncActive only touches refs
  }, []);

  // Sound only plays while this tab is in front, and stops for good when the page goes away
  useEffect(() => {
    const onVisibility = () => syncActive();
    const onLeave = () => {
      sound.current?.close();
      sound.current = null;
      setSoundOn(false);
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onLeave);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onLeave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- syncActive only touches refs
  }, []);

  /*
   * The street's story, played on a loop once the intro is over:
   *
   *   The old man waits on the bench. The cat strolls in and walks on, past
   *   the vending machine, to the foot of the pole by the fence. The train
   *   comes (the crows fly off), the old man boards, it leaves. The cat curls
   *   up asleep, and a second later the girl cycles in. She buys her drink and
   *   rides off past it; once she's out of sight the cat gets up and wanders off, and
   *   the student comes to the bench. The train comes for him; once it has
   *   left, the old man walks back onto the platform and it all starts again.
   *
   * At night the girl stays home: the cat just naps a while on its own.
   */
  useEffect(() => {
    if (calm()) return;
    const ctrl = new AbortController();
    const { signal } = ctrl;
    const el = train.current!;
    const cat = catRef.current;
    if (!cat) return;
    const pause = (ms: number) => wait(ms, signal);
    const whenActive = async () => {
      while (!active()) await pause(300);
    };
    /** Wait for an animation to end (or the story to stop) */
    const done = (an: Animation) =>
      new Promise<void>((resolve, reject) => {
        if (signal.aborted) return reject(new DOMException("aborted", "AbortError"));
        an.finished.then(() => resolve(), () => resolve());
        signal.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
      });

    /* the train */
    const move = (from: number, to: number, duration: number, easing: string) =>
      done(el.animate([{ transform: at(from) }, { transform: at(to) }], { duration, easing, fill: "forwards" }));
    /**
     * One train: in, whoever is on the bench gets on, out. At night nobody
     * boards (`board` false) and `onStop` lets the office worker off instead.
     */
    const runTrain = async ({
      board = true,
      onStop,
      onLeave,
    }: { board?: boolean; onStop?: () => Promise<void>; onLeave?: (ms: number) => void } = {}) => {
      el.style.visibility = "visible";
      flyCrows();
      sound.current?.horn(1);
      sound.current?.rumble(5.8);
      // whoever is waiting on the bench gets ready and stands up as it pulls in…
      const rider = board ? onBench.current : null;
      const ready = rider ? getReady(rider, signal).catch(() => {}) : null;
      await move(TRAIN_IN, TRAIN_STOP, 6000, "cubic-bezier(0.15, 0.55, 0.35, 1)");
      await ready;
      // …and gets on
      const boarded = rider && onBench.current === rider ? await boardTrain(rider, signal) : false;
      if (onStop) await onStop();
      await pause(boarded || onStop ? 1500 : 4500);
      setCrossing(true);
      sound.current?.bell(true);
      await pause(2200);
      sound.current?.horn(2);
      sound.current?.rumble(6.5, 0.45);
      onLeave?.(7000);
      await move(TRAIN_STOP, TRAIN_OUT, 7000, "cubic-bezier(0.55, 0, 0.85, 0.55)");
      setCrossing(false);
      sound.current?.bell(false);
      el.style.visibility = "hidden";
      el.getAnimations().forEach((a) => a.cancel());
    };

    /* the cat */
    const catPose = (name: string) => {
      if (root.current) root.current.dataset.cat = name;
    };
    /** While it's petted the cat stays put: setting off waits until that's over */
    const petted = async () => {
      while (petting.current && !clock.switching) await pause(100);
    };
    const catWalk = async (to: number) => {
      await petted();
      const from = catX.current;
      if (root.current?.dataset.cat === "sit") {
        catPose("half");
        await pause(300);
        await petted(); // clicked just as it got up
      }
      catPose("walk");
      cat.getAnimations().forEach((a) => a.cancel());
      const an = cat.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], {
        duration: (Math.abs(to - from) / CAT_SPEED) * 1000,
        fill: "forwards",
      });
      catX.current = to;
      await done(an);
    };
    /** Sitting down: still side-on with the rump lowered, then facing us */
    const catSit = async () => {
      catPose("half");
      await pause(350);
      catPose("sit");
    };
    /** Walking, then a crouch, a loaf, and curled up asleep */
    const catSleep = async () => {
      for (const an of cat.getAnimations({ subtree: true })) an.playbackRate = clock.rate;
      if (root.current?.dataset.cat === "sit") {
        catPose("half");
        await pause(300);
      }
      catPose("crouch");
      await pause(300);
      catPose("loaf");
      await pause(450);
      catPose("sleep");
    };
    /** Waking: back through the loaf and the crouch onto its paws */
    const catWake = async () => {
      catPose("loaf");
      await pause(450);
      catPose("crouch");
      await pause(300);
    };
    /** Off to the right and out of sight, then back to the start for its next visit */
    const catLeave = async () => {
      await catWalk(CAT_END);
      catPose("away");
      cat.getAnimations().forEach((a) => a.cancel());
      cat.style.transform = `translateX(${CAT_START}px)`;
      catX.current = CAT_START;
    };

    /* the office worker, off the last train */
    const wk = workerRef.current;
    const scooter = scooterRef.current;
    const workerPose = (name: string) => {
      if (wk) wk.dataset.pose = name;
    };
    const workerTo = (from: [number, number], to: [number, number], scale: number, flip = -1) => {
      if (!wk) return Promise.resolve();
      const at = (p: [number, number]) => `translate(${p[0]}px, ${p[1]}px) scale(${flip * scale}, ${scale})`;
      return done(
        wk.animate([{ transform: at(from) }, { transform: at(to) }], {
          duration: (Math.hypot(to[0] - from[0], to[1] - from[1]) / WORKER_SPEED) * 1000,
          fill: "forwards",
        }),
      );
    };
    /** He steps off the train; resolves once he's on the platform (the rest of his way home goes on by itself) */
    let workerHome: Promise<void> = Promise.resolve();
    const workerOff = async () => {
      const door = el.querySelector<SVGRectElement>(".door-gap");
      if (!wk || !door) return;
      const small = 0.6; // further away on the platform, so smaller, like the people there
      door.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: "forwards" });
      await pause(350);
      wk.getAnimations().forEach((a) => a.cancel());
      workerPose("walk");
      delete wk.dataset.out;
      await done(
        wk.animate(
          [
            { transform: `translate(${DOOR_X - 3}px, ${PLATFORM - 7}px) scale(${-small}, ${small})`, opacity: 0 },
            { transform: `translate(${DOOR_X}px, ${PLATFORM}px) scale(${-small}, ${small})`, opacity: 1 },
          ],
          { duration: 650, fill: "forwards" },
        ),
      );
      door.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
      workerHome = (async () => {
        // off along the platform to the right, out through the station…
        await workerTo([DOOR_X, PLATFORM], [W + 40, PLATFORM], small, 1);
        wk.getAnimations().forEach((a) => a.cancel());
        wk.style.opacity = "0";
        await pause(1800);
        // …and back from the right on his scooter, headlight on
        const sc = scooter;
        if (!sc) return;
        const scAt = (x: number) => `translate(${x - SCOOTER_W / 2}px, ${ROAD - SCOOTER_H}px)`;
        const ride = (from: number, to: number, easing: string) => {
          if (isNight()) sound.current?.putter(Math.abs(to - from) / SCOOTER_SPEED);
          return done(
            sc.animate([{ transform: scAt(from) }, { transform: scAt(to) }], {
              duration: (Math.abs(to - from) / SCOOTER_SPEED) * 1000,
              easing,
              fill: "forwards",
            }),
          );
        };
        sc.dataset.pose = "ride";
        sc.style.opacity = "1";
        {
          // rolls in slowly from just past the edge, picks up speed and keeps it,
          // then brakes suddenly and stops; the engine fades out as it brakes
          const from = W + SCOOTER_W / 2;
          const at = (share: number) => scAt(from + (SCOOTER_STOP - from) * share);
          const seconds = (from - SCOOTER_STOP) / SCOOTER_SPEED;
          const BRAKE = 0.09; // the last 9% of the time
          if (isNight()) sound.current?.putter(seconds, seconds * BRAKE);
          await done(
            sc.animate(
              [
                { transform: at(0), easing: "cubic-bezier(0.45, 0, 1, 1)" },
                { transform: at(0.18), offset: 0.3, easing: "linear" },
                { transform: at(0.95), offset: 1 - BRAKE, easing: "cubic-bezier(0, 0, 0.35, 1)" },
                { transform: at(1) },
              ],
              { duration: seconds * 1000, fill: "forwards" },
            ),
          );
        }
        sc.dataset.pose = "stop";
        await pause(500);
        // parks, gets off, and takes a few steps to the vending machine: a hot coffee
        sc.dataset.pose = "park";
        wk.style.opacity = "1";
        workerPose("walk");
        await workerTo([SCOOTER_STOP - 6, ROAD], [ON_FOOT.toX, ON_FOOT.pavement], 1);
        workerPose("reach");
        await pause(700);
        buyDrink(true, COFFEE);
        workerPose("stand");
        await pause(1500);
        workerPose("walk");
        await workerTo([ON_FOOT.toX, ON_FOOT.pavement], [ON_FOOT.bendX, ON_FOOT.pavement], 1);
        workerPose("bend");
        await pause(700);
        canRef.current?.getAnimations().forEach((a) => a.cancel());
        workerPose("coffee-stand");
        await pause(500);
        // back to the scooter, and home under the street lamps
        workerPose("coffee");
        await workerTo([ON_FOOT.bendX, ON_FOOT.pavement], [SCOOTER_STOP - 6, ROAD], 1, 1);
        workerPose("away");
        wk.dataset.out = "";
        wk.getAnimations().forEach((a) => a.cancel());
        wk.style.opacity = "0";
        sc.dataset.pose = "stop";
        await pause(450);
        sc.dataset.pose = "ride";
        await ride(SCOOTER_STOP, -SCOOTER_W, "cubic-bezier(0.5, 0, 0.75, 0.6)");
        sc.dataset.pose = "away";
        sc.style.opacity = "0";
        sc.getAnimations().forEach((a) => a.cancel());
      })().catch(() => {});
    };

    /*
     * Switching day/night: the round in progress plays out fast and silently
     * (everyone in it, the train, the cat, the waits), and the new mode's round
     * starts fresh, at normal speed, once that round and the time-lapse are both over
     */
    const html = document.documentElement;
    let theme = html.dataset.theme;
    let lapseEnd = 0;
    let speeding = 0;
    let skipTimer = 0;
    /** The round has ended and the story is only waiting out the time-lapse */
    let roundOver = false;
    const stage = () => root.current?.dataset;
    const storyEls = () =>
      [el, cat, wk, scooter, canRef.current, vendFlash.current, woman.current, walker.current, sitterRefs.current.man, sitterRefs.current.student].filter(
        (n): n is NonNullable<typeof n> => !!n,
      );
    const setRate = (rate: number) => {
      for (const n of storyEls()) for (const an of n.getAnimations({ subtree: true })) if (an.playbackRate !== rate) an.playbackRate = rate;
    };
    let switchAt = 0;
    let skipping = false;
    const switched = new MutationObserver(() => {
      if (html.dataset.theme === theme) return;
      theme = html.dataset.theme;
      if (!started.current) return;
      switchAt = performance.now();
      lapseEnd = switchAt + TIMELAPSE_MS;
      if (!clock.switching) {
        clock.switching = true;
        syncActive(); // off screen, the old round is let go on to its end
        sound.current?.hold();
        // new animations (the next step of a walk, say) pick up the speed as they
        // start; over the last quarter of the time-lapse it eases back to normal
        speeding = window.setInterval(() => {
          if (!skipping && !roundOver) {
            const p = (performance.now() - switchAt) / TIMELAPSE_MS;
            const k = Math.min(1, Math.max(0, (p - EASE_FROM) / (1 - EASE_FROM)));
            clock.rate = 1 + (FAST - 1) * (1 - k) * (1 - k);
          }
          setRate(clock.rate);
        }, 50);
      }
      if (!skipping) {
        clock.rate = FAST;
        setRate(FAST);
      }
      // the round still going when the time-lapse ends: its people slowly fade
      // away, and what's left of it is wound up out of sight
      clearTimeout(skipTimer);
      skipTimer = window.setTimeout(() => {
        if (!clock.switching || roundOver || skipping) return;
        skipping = true;
        const d = stage();
        if (d) d.skipping = "";
        window.setTimeout(() => {
          if (skipping && !roundOver) clock.rate = SKIP;
        }, FADE_OUT_MS);
      }, TIMELAPSE_MS);
    });
    switched.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
    /** A round is over: if it was being fast-forwarded, wait out the time-lapse and set the stage for a fresh one */
    const fresh = async () => {
      if (!clock.switching) return false;
      roundOver = true;
      while (performance.now() < lapseEnd) await new Promise((r) => window.setTimeout(r, 100));
      if (signal.aborted) throw new DOMException("aborted", "AbortError");
      clearInterval(speeding);
      clock.rate = 1;
      clock.switching = false;
      setRate(1);
      syncActive();
      if (!isNight()) {
        // by day it begins as the page does: the old man on the bench
        if (onBench.current === "student") leaveNow("student");
        if (onBench.current !== "man") seatNow("man");
      }
      // if the last round was faded away, the new one fades in
      const d = stage();
      if (d && skipping) {
        delete d.skipping;
        d.returning = "";
        window.setTimeout(() => {
          const r = stage();
          if (r) delete r.returning;
        }, FADE_IN_MS);
      }
      skipping = false;
      roundOver = false;
      sound.current?.release();
      return true;
    };

    /**
     * Back to the opening scene: everyone out of sight, the old man on the bench.
     * Next only hides this page while a project is open and shows it again later as
     * it was left, but the story starts over; without this, whoever was out on the
     * street would be left standing (or, with their movement gone, in the top corner).
     */
    const openingScene = () => {
      for (const n of storyEls())
        for (const an of n.getAnimations({ subtree: true }))
          if (!(an instanceof CSSAnimation || an instanceof CSSTransition)) an.cancel();
      el.style.visibility = "hidden";
      setCrossing(false);
      catPose("away");
      cat.style.transform = `translateX(${CAT_START}px)`;
      catX.current = CAT_START;
      petPaused.current = [];
      frozenAnims.current = [];
      if (wk) {
        wk.dataset.pose = "away";
        wk.dataset.out = "";
        wk.style.opacity = "0";
      }
      if (scooter) {
        scooter.dataset.pose = "away";
        scooter.style.opacity = "0";
      }
      for (const girl of [woman.current, walker.current]) {
        if (!girl) continue;
        showGirl(girl, false);
        delete girl.dataset.can;
      }
      if (woman.current) woman.current.dataset.pose = "ride";
      manAct.current = null;
      studentRest.current = "base";
      leaveNow("student");
      seatNow("man");
      vending.current = false;
      const d = stage();
      if (d) {
        delete d.skipping;
        delete d.returning;
      }
      // lights that were off come back on
      windowRefs.current.forEach((w) => w?.getAnimations().forEach((a) => a.cancel()));
      windowsOff.current.clear();
    };

    const run = async () => {
      openingScene();
      await afterIntro();
      await pause(400);
      let catGone: Promise<void> = Promise.resolve();
      let first = true;
      for (;;) {
        await whenActive();
        await catGone;
        if (await fresh()) {
          first = true;
          await whenActive(); // scrolled away while the time-lapse played out
        }
        if (isNight()) {
          // NIGHT: the cat strolls in and sits; the last train brings the office
          // worker home; he buys a hot coffee and walks off under the lamps; the
          // cat naps a while, then wanders away
          const catIn = catWalk(CAT_SIT).then(catSit);
          catIn.catch(() => {}); // stopped (say, you opened a project): nothing to report
          await pause(first ? 4600 : rand(5000, 8000));
          first = false;
          await whenActive();
          await runTrain({ board: false, onStop: workerOff });
          await catIn;
          catGone = (async () => {
            await catWalk(CAT_NAP);
            await catSleep();
            await pause(9000);
            await catWake();
            await catLeave();
          })().catch(() => {});
          await workerHome;
          await pause(rand(3000, 6000));
          continue;
        }
        if (onBench.current === "student") {
          // DAY, the student waiting: the train comes for him
          await pause(rand(5000, 8000));
          await whenActive();
          await runTrain();
          continue;
        }
        // DAY: the old man waits (the first time he's there already)
        const manReady = onBench.current === "man" ? Promise.resolve() : arriveAtBench("man");
        // give him a while on the bench before his train (on the first load too)
        const beforeTrain = first ? 6600 : rand(8000, 10000);
        first = false;
        // the cat strolls in and walks on, without stopping, to the foot of the
        // pole by the fence, and curls up asleep there; it sets off a little
        // after him so it settles just before the girl comes
        const catAsleep = (async () => {
          await pause(Math.max(0, beforeTrain - 3500));
          await catWalk(CAT_DAY_NAP);
          await catSleep();
        })();
        catAsleep.catch(() => {});
        await manReady;
        await pause(beforeTrain);
        // the train comes for him
        await whenActive();
        // as the train pulls out, the cat's walk is nudged (a little faster or slower,
        // legs and all) so it is asleep a second before the girl comes into view
        // (she's in view about 0.7 s after the train has gone; settling down takes 0.75 s)
        await runTrain({
          onLeave: (ms) => {
            if (clock.switching) return;
            const walkAn = cat.getAnimations().find((a) => a.playState === "running");
            const t = walkAn?.effect?.getComputedTiming();
            if (!walkAn || !t || typeof t.endTime !== "number" || typeof walkAn.currentTime !== "number") return;
            const left = t.endTime - walkAn.currentTime;
            const want = ms - 300 - 750;
            if (left <= 0 || want <= 0) return;
            const rate = Math.min(1.6, Math.max(0.6, left / want));
            for (const an of cat.getAnimations({ subtree: true })) an.playbackRate = rate;
          },
        });
        if (!isNight() && girlVisit.current) {
          // once it's gone and the cat is asleep, the girl cycles in (in view about a second later)
          await catAsleep;
          await girlVisit.current(async () => {});
          // she's out of sight: the cat gets up and wanders off, the student comes to the bench
          const studentIn = arriveAtBench("student");
          catGone = (async () => {
            await catWake();
            await catLeave();
          })().catch(() => {});
          await studentIn;
        } else {
          // night fell meanwhile (no girl): the student comes; the cat naps a while, then leaves
          const studentIn = arriveAtBench("student");
          catGone = (async () => {
            await catAsleep;
            await pause(9000);
            await catWake();
            await catLeave();
          })().catch(() => {});
          await studentIn;
        }
        // (next round: the train comes for the student, then the old man comes back)
      }
    };
    run().catch(() => {});
    return () => {
      ctrl.abort();
      switched.disconnect();
      clearInterval(speeding);
      clearTimeout(skipTimer);
      clock.rate = 1;
      clock.switching = false;
      openingScene();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the helpers only touch refs
  }, []);

  /* ---------- people ---------- */
  /** Walk a figure's moving group between two points at a given speed */
  const walk = (el: SVGGElement, from: [number, number], to: [number, number], speed: number, flip = 1) =>
    el.animate([{ transform: pose(from[0], from[1], flip) }, { transform: pose(to[0], to[1], flip) }], {
      duration: (Math.abs(to[0] - from[0]) / speed) * 1000,
      fill: "forwards",
    }).finished;

  /** Show one of a sitter's sitting frames (and the old man's steam or z's with it) */
  const setFrame = (who: Sitter, name: string) => {
    const set = sitterFrameRefs.current[who];
    for (const k in set) set[k]?.style.setProperty("display", k === name ? "inline" : "none");
    if (who === "man") {
      steamRef.current?.style.setProperty("display", name === "sip" || name === "cheers" ? "none" : "inline");
      dozeRef.current?.style.setProperty("display", name === "doze" ? "inline" : "none");
    }
  };
  /** Sitting quietly on the bench by day, free for a habit or a click */
  const sitterFree = (who: Sitter) =>
    onBench.current === who &&
    sitterRefs.current[who]?.dataset.pose === "sit" &&
    !sitterBusy.current[who] &&
    !isNight();
  /** The old man's little start when he's woken */
  const jolt = () =>
    sitterRefs.current.man
      ?.querySelector(".pp-sit")
      ?.animate([{ transform: "translateY(-7px)" }, { transform: "none" }], { duration: 280, easing: "ease-out" });

  /** A sitter walks in along the platform from the right and sits down */
  /** Straight onto the bench, sitting (setting the stage for a fresh day) */
  const seatNow = (who: Sitter) => {
    const el = sitterRefs.current[who];
    const mover = sitterWalkRefs.current[who];
    if (!el || !mover) return;
    mover.getAnimations().forEach((a) => a.cancel());
    mover.style.transform = pose(benchCentre(who), PLATFORM, -1);
    setFrame(who, SITTERS[who].rest);
    el.dataset.pose = "sit";
    sitterBusy.current[who] = false;
    onBench.current = who;
  };
  /** Gone from the bench at once */
  const leaveNow = (who: Sitter) => {
    const el = sitterRefs.current[who];
    sitterWalkRefs.current[who]?.getAnimations().forEach((a) => a.cancel());
    if (el) el.dataset.pose = "away";
    sitterBusy.current[who] = false;
    if (onBench.current === who) onBench.current = null;
  };
  const arriveAtBench = async (who: Sitter) => {
    const el = sitterRefs.current[who];
    const mover = sitterWalkRefs.current[who];
    if (!el || !mover || onBench.current) return;
    try {
      el.dataset.pose = "walk";
      await walk(mover, [W + 30, PLATFORM], [benchCentre(who), PLATFORM], PLATFORM_SPEED, -1);
      setFrame(who, SITTERS[who].rest);
      el.dataset.pose = "sit";
      onBench.current = who;
    } catch {
      el.dataset.pose = "away";
    }
  };

  /**
   * The train is pulling in: the student, hands empty, stands up;
   * the old man folds his paper and gets up slowly, a hand on his back.
   */
  const getReady = async (who: Sitter, signal: AbortSignal) => {
    const el = sitterRefs.current[who];
    const mover = sitterWalkRefs.current[who];
    if (!el || !mover) return;
    await wait(who === "student" ? 2600 : 1200, signal);
    while (sitterBusy.current[who]) await wait(150, signal);
    if (onBench.current !== who) return;
    sitterBusy.current[who] = true;
    if (who === "student") {
      studentRest.current = "base";
      setFrame("student", "base");
      await wait(700, signal);
    } else {
      if (manAct.current === "doze") {
        manAct.current = null;
        jolt();
        setFrame("man", "startle");
        await wait(500, signal);
      }
      manAct.current = null;
      setFrame("man", "lower");
      await wait(1300, signal);
    }
    mover.getAnimations().forEach((a) => a.cancel());
    mover.style.transform = pose(benchCentre(who), PLATFORM, -1);
    el.dataset.pose = "stand";
    if (who === "man")
      sitterStandRefs.current.man?.animate([{ transform: "rotate(14deg)" }, { transform: "rotate(0deg)" }], {
        duration: 1500,
        easing: "cubic-bezier(0.3, 0.6, 0.4, 1)",
      });
  };

  /** The sitter (standing by now, or still sitting) walks to the door and gets on. Resolves true once aboard. */
  const boardTrain = async (who: Sitter, signal: AbortSignal) => {
    const el = sitterRefs.current[who];
    const mover = sitterWalkRefs.current[who];
    const door = train.current?.querySelector<SVGRectElement>(".door-gap");
    if (!el || !mover || !door) return false;
    try {
      await wait(el.dataset.pose === "stand" ? 250 : rand(400, 900), signal);
      el.dataset.pose = "walk";
      door.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: "forwards" });
      await walk(mover, [benchCentre(who), PLATFORM], [DOOR_X, PLATFORM], PLATFORM_SPEED, -1);
      // step in
      await mover.animate(
        [
          { transform: pose(DOOR_X, PLATFORM, -1), opacity: 1 },
          { transform: pose(DOOR_X - 3, PLATFORM - 7, -0.96), opacity: 0 },
        ],
        { duration: 650, fill: "forwards" },
      ).finished;
      await wait(400, signal);
      door.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
      return true;
    } catch {
      return false;
    } finally {
      el.dataset.pose = "away";
      mover.getAnimations().forEach((a) => a.cancel());
      onBench.current = null;
      sitterBusy.current[who] = false;
    }
  };

  /** Clicked: the student looks up, cheeks puffed with a mouthful, and waves, then eats on */
  const greetStudent = async () => {
    if (!sitterFree("student")) return;
    sitterBusy.current.student = true;
    for (let i = 0; i < 6; i++) {
      setFrame("student", i % 2 ? "waveB" : "waveA");
      await sleep(230);
    }
    setFrame("student", studentRest.current);
    sitterBusy.current.student = false;
  };

  /**
   * Clicked: the old man lowers his paper and gives a slow nod. Dozing, he
   * wakes with a start first (glasses slipped); with his tea, he raises the cup.
   */
  const greetMan = async () => {
    if (!sitterFree("man")) return;
    sitterBusy.current.man = true;
    const was = manAct.current;
    manAct.current = null;
    const show = async (name: string, ms: number) => {
      setFrame("man", name);
      await sleep(ms);
    };
    if (was === "sip") {
      await show("cheers", 1300);
      await show("sip", 400);
      await show("lower", 300);
    } else {
      if (was === "doze") {
        jolt();
        await show("startle", 750);
      }
      await show("lower", 450);
      await show("nod", 500);
      await show("lower", 450);
    }
    setFrame("man", "read");
    sitterBusy.current.man = false;
  };

  // The bench sitters' habits while they wait. The student eats an onigiri a
  // bite at a time (a happy look when it's gone), and now and then stretches. The old man reads, turning a page now and
  // then, or (the next time round) dozes off until his train comes.
  useEffect(() => {
    if (calm()) return;
    const ctrl = new AbortController();
    const pause = (ms: number) => wait(ms, ctrl.signal);
    const live = (who: Sitter) => sitterFree(who) && active();
    const f = (who: Sitter, name: string) => {
      if (sitterFree(who)) setFrame(who, name);
    };
    const seq = async (who: Sitter, steps: [string, number][]) => {
      for (const [name, ms] of steps) {
        f(who, name);
        await pause(ms);
      }
    };

    const student = async () => {
      let left = 0; // bites left of the onigiri in his hand
      const rest = (name: string) => {
        studentRest.current = name;
        f("student", name);
      };
      for (;;) {
        // off the bench (boarded the train): he comes back empty-handed
        if (onBench.current !== "student") left = 0;
        if (!live("student")) {
          await pause(400);
          continue;
        }
        if (left === 0) {
          // empty-handed for a moment: now and then a stretch, then he takes out another
          await pause(rand(2500, 4500));
          if (!live("student")) continue;
          if (Math.random() < 0.3) {
            await seq("student", [
              ["stretch", 1500],
              ["base", 400],
            ]);
          }
          left = 3;
          rest("hold3");
          continue;
        }
        // a bite every few seconds: up to his mouth, then a few chews
        await pause(rand(2500, 4500));
        if (!live("student")) continue;
        if (!isNight()) sound.current?.bite();
        await seq("student", [[`bite${left}`, 450]]);
        left--;
        const after = left ? `hold${left}` : "base";
        studentRest.current = after;
        for (let i = 0; i < 3; i++)
          await seq("student", [
            [`chew${left}`, 240],
            [after, 240],
          ]);
        // finished: a happy look
        if (left === 0)
          await seq("student", [
            ["happy", 1500],
            ["base", 0],
          ]);
      }
    };

    /**
     * The old man does one thing each time he sits down to wait, in turn: one
     * round he reads, turning a page every few seconds; the next he nods off
     * (and if a click wakes him, he nods off again a little later)
     */
    const man = async () => {
      let reading = false;
      let seated = false;
      let next = 0;
      let wasFree = false;
      for (;;) {
        await pause(200);
        // nothing while the street switches between day and night (he can't be seen)
        if (!live("man") || clock.switching) {
          wasFree = false;
          if (onBench.current !== "man") seated = false;
          continue;
        }
        if (!seated) {
          seated = true;
          reading = !reading;
          next = Date.now() + 1500;
        }
        // just free again (say, a click woke him): a couple of seconds before the next page or nap
        if (!wasFree) {
          wasFree = true;
          next = Math.max(next, Date.now() + 2000);
        }
        if (Date.now() < next) continue;
        if (reading) {
          if (!isNight()) sound.current?.paper();
          await seq("man", [
            ["lift", 200],
            ["half", 220],
            ["over", 200],
            ["read", 0],
          ]);
          next = Date.now() + rand(3000, 4500);
        } else if (manAct.current !== "doze") {
          manAct.current = "doze";
          f("man", "doze");
          next = Date.now() + 3000;
        } else next = Date.now() + 1000;
      }
    };

    student().catch(() => {});
    man().catch(() => {});
    return () => ctrl.abort();
  }, []);

  // By day a girl cycles by and buys a drink: she gets off in steps, walks
  // back to the machine, and gets on again the same way. The story (below)
  // sends her, just after a train has left, and waits until she's out of sight.
  useEffect(() => {
    if (calm()) return;
    const ctrl = new AbortController();
    const { signal } = ctrl;
    const el = woman.current;
    if (!el) return;
    const at = (x: number) => `translate(${x}px, ${ROAD}px)`;
    const ride = (from: number, to: number) =>
      el.animate([{ transform: at(from) }, { transform: at(to) }], {
        duration: (Math.abs(to - from) / BIKE_RIDE.speed) * 1000,
        easing: "linear",
        fill: "forwards",
      }).finished;
    const pose = async (name: string, ms: number) => {
      el.dataset.pose = name;
      await wait(ms, signal);
    };
    const person = walker.current;
    const step = (from: [number, number], to: [number, number], flip = 1) => {
      if (!person) return Promise.resolve();
      person.dataset.pose = person.dataset.can ? "walk-can" : "walk";
      return person
        .animate(
          [
            { transform: `translate(${from[0]}px, ${from[1]}px) scale(${flip}, 1)` },
            { transform: `translate(${to[0]}px, ${to[1]}px) scale(${flip}, 1)` },
          ],
          { duration: (Math.hypot(to[0] - from[0], to[1] - from[1]) / ON_FOOT.speed) * 1000, fill: "forwards" },
        )
        .finished.then(() => undefined);
    };
    const act = async (name: string, ms: number) => {
      if (person) person.dataset.pose = name;
      await wait(ms, signal);
    };
    /** One visit; `beforeRemount` runs just before she gets back on her bike */
    girlVisit.current = async (beforeRemount: () => Promise<void>) => {
      {
        if (person) {
          showGirl(el, true);
          delete el.dataset.can;
          delete person.dataset.can;
          el.dataset.pose = "ride";
          // a ring of her bell as she comes into view
          window.setTimeout(() => !isNight() && sound.current?.bikeBell(), 1300);
          await ride(BIKE_RIDE.start, BIKE_RIDE.stop);
          // gets off in steps: a foot down, up off the saddle with her leg back
          // over the frame, standing beside it; then she walks back to the machine
          await pose("foot", 450);
          await pose("leg-over", 380);
          await pose("beside", 450);
          const bikeSide: [number, number] = [BIKE_RIDE.stop + BESIDE_OFFSET * WOMAN_PX, ROAD];
          const machine: [number, number] = [ON_FOOT.toX, ON_FOOT.pavement];
          const tray: [number, number] = [ON_FOOT.bendX, ON_FOOT.pavement];
          person.getAnimations().forEach((a) => a.cancel());
          person.style.transform = `translate(${bikeSide[0]}px, ${bikeSide[1]}px)`;
          el.dataset.pose = "off";
          const toMachine = step(bikeSide, machine, -1);
          showGirl(person, true);
          await toMachine;
          // picks a drink, her hand moving along the buttons, then presses
          for (const name of ["reach", "reach-low", "reach", "reach-low", "reach"]) await act(name, 320);
          buyDrink(true);
          await act("stand", 1500);
          // over to the tray, bends for the can
          await step(machine, tray, -1);
          await act("bend", 700);
          canRef.current?.getAnimations().forEach((a) => a.cancel());
          person.dataset.can = "";
          await act("stand-can", 400);
          // back to the bike, can in hand: into the basket, and back on the same way
          await step(tray, bikeSide);
          el.dataset.can = "";
          el.dataset.pose = "beside";
          showGirl(person, false);
          person.getAnimations().forEach((a) => a.cancel());
          await pose("beside", 450);
          await beforeRemount();
          await pose("leg-over", 380);
          await pose("foot", 420);
          el.dataset.pose = "ride";
          if (!isNight()) sound.current?.bikeBell();
          await ride(BIKE_RIDE.stop, BIKE_RIDE.end);
          showGirl(el, false);
          el.getAnimations().forEach((a) => a.cancel());
        }
      }
    };
    return () => {
      girlVisit.current = null;
      ctrl.abort();
      el.getAnimations().forEach((a) => a.cancel());
    };
  }, []);

  /* ---------- crows ---------- */
  const scheduleCrowReturn = (i: number, ms = rand(18000, 32000)) => {
    clearTimeout(crowTimers.current[i]);
    crowTimers.current[i] = window.setTimeout(() => {
      if (!isNight()) flyIn(i);
    }, ms);
  };

  const flyAway = (i: number, delay = 0, caw = false, comeBack = true, force = false) => {
    const c = crowRefs.current[i];
    if (!c) return;
    const state = crowState.current[i];
    // normally only a perched crow takes off; at nightfall one that is still flying in turns back too
    if (state === "away" || (state !== "perched" && !force)) return;
    if (state === "moving") c.getAnimations().forEach((an) => an.cancel());
    crowState.current[i] = "moving";
    window.setTimeout(() => {
      c.dataset.flying = "";
      if (caw) sound.current?.crow();
    }, delay);
    const dx = rand(220, 420);
    const anim = c.animate(
      [
        { transform: "translate(0, 0)", opacity: 1 },
        {
          transform: `translate(${dx * 0.35}px, -60px)`,
          opacity: 1,
          offset: 0.4,
        },
        { transform: `translate(${dx}px, -270px)`, opacity: 0 },
      ],
      {
        duration: rand(2300, 3000),
        delay,
        easing: "ease-in",
        fill: "forwards",
      },
    );
    anim.finished
      .then(() => {
        crowState.current[i] = "away";
        c.style.pointerEvents = "none";
        if (comeBack) scheduleCrowReturn(i);
      })
      .catch(() => {});
  };

  const flyIn = (i: number, delay = 0) => {
    const c = crowRefs.current[i];
    // a crow still flying off (say, the theme was switched back quickly) turns round and comes in
    if (!c || crowState.current[i] === "perched") return;
    crowState.current[i] = "moving";
    c.getAnimations().forEach((an) => an.cancel());
    c.dataset.flying = "";
    const anim = c.animate(
      [
        { transform: "translate(-240px, -210px)", opacity: 0 },
        { transform: "translate(-60px, -40px)", opacity: 1, offset: 0.6 },
        { transform: "translate(0, 0)", opacity: 1 },
      ],
      { duration: 3200, delay, easing: "ease-out", fill: "backwards" },
    );
    anim.finished
      .then(() => {
        delete c.dataset.flying;
        c.style.pointerEvents = "";
        crowState.current[i] = "perched";
        crowLanded.current[i] = Date.now();
      })
      .catch(() => {});
  };

  /** The train is coming: crows on the wire take off (not ones that only just landed) */
  const flyCrows = () => {
    if (isNight()) return;
    const now = Date.now();
    let any = false;
    CROWS.forEach((_, i) => {
      if (now - crowLanded.current[i] < CROW_MIN_SIT || crowState.current[i] !== "perched") return;
      flyAway(i, i * 180);
      any = true;
    });
    // taking off on their own: soft wing beats, no caw (a caw is for when you startle one)
    if (any) sound.current?.wings();
  };

  // While perched, each crow does something every 4–8 s: side-hops along the
  // wire (little jumps that always travel), a wing flick, or looks the other way.
  useEffect(() => {
    if (calm()) return;
    const timers: number[] = [];
    const pose = (
      dx: number,
      flip: number,
      slope: number,
      lift = 0,
      tilt = 0,
    ) =>
      `translate(${dx}px, ${dx * slope - lift}px) rotate(${tilt}deg) scaleX(${flip})`;
    CROWS.forEach((crow, i) => {
      const act = () => {
        const body = crowBodyRefs.current[i];
        const p = crowPose.current[i];
        if (
          body &&
          crowState.current[i] === "perched" &&
          active() &&
          !isNight()
        ) {
          const roll = Math.random();
          const c = crowRefs.current[i];
          if (roll < 0.45) {
            // side-hops along the wire, towards or away from a neighbour: one to
            // three little jumps that always travel (if there's no room one way,
            // it goes the other way), never a hop on the spot
            let dir = Math.random() < 0.5 ? -1 : 1;
            if (Math.abs(p.dx + dir * 8) > CROW_ROAM) dir = -dir;
            const frames: Keyframe[] = [{ transform: pose(p.dx, dir, crow.slope), offset: 0 }];
            const steps: number[] = [];
            let x = p.dx;
            for (let h = 0; h < 1 + Math.floor(Math.random() * 3); h++) {
              const nx = x + dir * rand(7, 10);
              if (Math.abs(nx) > CROW_ROAM) break;
              steps.push(nx);
              x = nx;
            }
            if (steps.length) {
              let from = p.dx;
              steps.forEach((nx, h) => {
                const t0 = h / steps.length;
                const t1 = (h + 0.75) / steps.length;
                frames.push({ transform: pose((from + nx) / 2, dir, crow.slope, 6), offset: (t0 + t1) / 2 });
                frames.push({ transform: pose(nx, dir, crow.slope), offset: t1 });
                from = nx;
              });
              frames.push({ transform: pose(x, dir, crow.slope), offset: 1 });
              body.animate(frames, { duration: steps.length * 360, easing: "ease-in-out", fill: "forwards" });
              p.dx = x;
              p.flip = dir;
            }
          } else if (roll < 0.7 && c) {
            // a quick wing flick
            c.dataset.flying = "";
            window.setTimeout(() => {
              if (crowState.current[i] === "perched") delete c.dataset.flying;
            }, 300);
          } else {
            // look the other way
            p.flip = -p.flip;
            body.animate([{ transform: pose(p.dx, p.flip, crow.slope) }], { duration: 0, fill: "forwards" });
          }
        }
        timers[i] = window.setTimeout(act, rand(4000, 8000));
      };
      timers[i] = window.setTimeout(act, rand(2000, 6000));
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  const startle = (i: number) => flyAway(i, 0, true);

  // At night the crows are gone; by day any that were away when the page was
  // hidden (say, while a project was open) fly back in, and the owl is on its wire
  useEffect(() => {
    owlFlyRef.current?.getAnimations().forEach((a) => a.cancel());
    if (owlRef.current) owlRef.current.dataset.frame = "perch";
    if (!isNight()) {
      if (!calm()) CROWS.forEach((_, i) => crowState.current[i] === "away" && scheduleCrowReturn(i, 1500 + i * 650));
      return;
    }
    crowRefs.current.forEach((c, i) => {
      if (!c) return;
      c.animate([{ opacity: 0 }], { duration: 0, fill: "forwards" });
      c.style.pointerEvents = "none";
      crowState.current[i] = "away";
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- on show only; the helpers only touch refs
  }, []);

  useEffect(() => () => crowTimers.current.forEach(clearTimeout), []);

  /** One flicker of a light: street lamps dip 1–3 times, station tubes double-blink */
  const flickLamp = (i: number, strong = false) => {
    const tube = i >= FLUCTUATING;
    const dips = tube ? 2 : strong ? 3 : 1 + Math.floor(Math.random() * 3);
    const glow: Keyframe[] = [{ opacity: 1 }];
    const bulb: Keyframe[] = [{ opacity: 0 }];
    for (let d = 0; d < dips; d++) {
      const depth = tube || strong ? rand(0.75, 0.95) : rand(0.45, 0.75);
      glow.push({ opacity: 1 - depth }, { opacity: 1 });
      bulb.push({ opacity: depth * 0.8 }, { opacity: 0 });
    }
    const timing = { duration: dips * (tube ? 130 : rand(140, 200)), easing: "linear" };
    lampRefs.current[i]?.animate(glow, timing);
    if (!tube) lampOffRefs.current[i]?.animate(bulb, timing);
    return timing.duration;
  };

  /** Clicking a lamp: it hums and flickers, and its moths scatter */
  const poke = (i: number) => once(`lamp-${i}`, CLICK_GAP, () => pokeLamp(i));
  const pokeLamp = (i: number) => {
    sound.current?.lampHum();
    if (!isNight()) return;
    flickLamp(i, true);
    const m = mothRefs.current[i];
    m?.animate(
      [
        { transform: "scale(1)", opacity: 1 },
        { transform: "scale(3.2)", opacity: 0.2, offset: 0.35 },
        { transform: "scale(1)", opacity: 1 },
      ],
      { duration: 1600, easing: "ease-out" },
    );
  };

  /* ---------- the day/night time-lapse ---------- */
  useEffect(() => {
    if (calm()) return;
    const root = document.documentElement;
    let theme = root.dataset.theme;
    let flicker = 0;
    let end = 0;
    // CSS animations that race during the time-lapse, and how much faster
    const RACE: Record<string, number> = {
      legs: 5,
      "tail-a": 5,
      "tail-b": 5,
      "moth-a": 5,
      "moth-b": 5,
      "firefly-drift": 6,
      "firefly-blink": 6,
      twinkle: 6,
      "lantern-breathe": 6,
    };
    /** `k` from 1 (full speed) down to 0 (normal) */
    const race = (k: number) => {
      for (const an of document.getAnimations()) {
        const name = (an as CSSAnimation).animationName;
        if (name && RACE[name]) an.playbackRate = 1 + (RACE[name] - 1) * k;
      }
    };
    let easing = 0;

    const timeLapse = (toNight: boolean) => {
      clearInterval(flicker);
      clearTimeout(end);
      clearInterval(easing);
      race(1);
      const lapseFrom = performance.now();
      easing = window.setInterval(() => {
        const p = (performance.now() - lapseFrom) / TIMELAPSE_MS;
        if (p < EASE_FROM) return;
        const k = Math.min(1, (p - EASE_FROM) / (1 - EASE_FROM));
        race((1 - k) * (1 - k));
      }, 50);
      // hours pass in three seconds: no sounds while it plays
      sound.current?.hush(TIMELAPSE_MS);
      // hours of lights going on and off, sped up
      flicker = window.setInterval(() => {
        for (let n = 0; n < 2; n++) {
          const i = Math.floor(Math.random() * WINDOW_BOXES.length);
          const off = !windowsOff.current.has(i);
          if (off) windowsOff.current.add(i);
          else windowsOff.current.delete(i);
          windowRefs.current[i]?.animate([{ opacity: off ? 1 : 0 }], {
            duration: 0,
            fill: "forwards",
          });
        }
        const l = Math.floor(Math.random() * FLUCTUATING);
        lampRefs.current[l]?.animate(
          [{ opacity: 1 }, { opacity: 0.45 }, { opacity: 1 }],
          { duration: 140 },
        );
      }, 90);
      // crows leave at dusk and come in after sunrise
      CROWS.forEach((_, i) => {
        clearTimeout(crowTimers.current[i]);
        if (toNight) flyAway(i, TIMELAPSE_MS * EASE_FROM + i * 250, false, false, true);
        else flyIn(i, TIMELAPSE_MS * 0.55 + i * 650);
      });
      if (toNight) {
        sound.current?.wings(0.08);
        const owl = owlRef.current;
        if (owl) owl.dataset.frame = "fly";
        owlFlyRef.current?.getAnimations().forEach((a) => a.cancel());
        owlFlyRef.current?.animate(
          [
            { transform: "translate(320px, -140px)", opacity: 0 },
            { transform: "translate(320px, -140px)", opacity: 1, offset: 0.3 },
            { transform: "none", opacity: 1 },
          ],
          { duration: TIMELAPSE_MS + 1500, easing: "ease-out" },
        ).finished.then(
          () => {
            if (owl?.dataset.frame === "fly") owl.dataset.frame = "perch";
          },
          () => {
            if (owl?.dataset.frame === "fly") owl.dataset.frame = "perch";
          },
        );
      }
      else {
        window.setTimeout(() => sound.current?.caw(undefined, 0.045, true), TIMELAPSE_MS * 0.55 + 2200);
        // the owl flaps off as the sky lightens
        const owl = owlRef.current;
        const fly = owlFlyRef.current;
        if (owl && fly) {
          fly.getAnimations().forEach((a) => a.cancel());
          const leaveAt = TIMELAPSE_MS * EASE_FROM;
          window.setTimeout(() => {
            if (!isNight()) owl.dataset.frame = "fly";
          }, leaveAt);
          fly.animate(
            [
              { transform: "none", opacity: 1 },
              { transform: "translate(320px, -140px)", opacity: 0 },
            ],
            { duration: 2200, delay: leaveAt, easing: "ease-in", fill: "forwards" },
          );
        }
      }
      end = window.setTimeout(() => {
        clearInterval(flicker);
        clearInterval(easing);
        race(0);
        // every light back on
        windowRefs.current.forEach((w) =>
          w?.getAnimations().forEach((an) => an.cancel()),
        );
        windowsOff.current.clear();
      }, TIMELAPSE_MS);
    };

    const mo = new MutationObserver(() => {
      if (root.dataset.theme === theme) return;
      theme = root.dataset.theme;
      timeLapse(theme !== "light");
    });
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      mo.disconnect();
      clearInterval(flicker);
      clearInterval(easing);
      clearTimeout(end);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the crow helpers only touch refs, so the first render's copies stay correct
  }, []);

  // Every light takes its turn in a single queue: the shop lantern, the three
  // street lamps, the two station lights and the vending machine. One flickers,
  // and 5 s later the next. Never two at once, and the next one is
  // always far from the last (the two station lights count as one spot).
  // Between flickers they glow with a slow pulse (CSS, .lamp-breathe).
  useEffect(() => {
    if (calm()) return;
    const ctrl = new AbortController();
    const SPOTS = [
      ...LAMPS.map((l, i) => ({ light: i as number | "vend", x: l.x, y: l.y })),
      { light: "vend" as const, x: VEND.x + VEND.w / 2, y: VEND.y + 40 },
    ];
    const FAR = 450; // px in the street art
    let last = SPOTS[0];
    const vendFlicker = () => {
      vendDim.current?.animate(
        [{ opacity: 0 }, { opacity: 0.6 }, { opacity: 0.1 }, { opacity: 0.5 }, { opacity: 0 }],
        { duration: 380, easing: "linear" },
      );
      return 380;
    };
    const run = async () => {
      for (;;) {
        // a flicker every 5 s, start to start
        await wait(5000, ctrl.signal);
        if (!active() || !isNight()) continue;
        const far = SPOTS.filter((s) => Math.hypot(s.x - last.x, s.y - last.y) > FAR);
        const next = far[Math.floor(Math.random() * far.length)] ?? SPOTS[0];
        last = next;
        if (next.light === "vend") vendFlicker();
        else flickLamp(next.light);
      }
    };
    run().catch(() => {});
    return () => ctrl.abort();
  }, []);

  // People moving between rooms. Each house (and the station) has at most one
  // window dark at a time: one goes off, comes back on, then another takes its turn.
  useEffect(() => {
    if (calm()) return;
    const HOUSES = [
      [0, 1, 2], // left of the shop
      [3, 4, 5, 6], // right of the shop
      [7, 8], // station waiting room
    ];
    const timers: number[] = [];
    HOUSES.forEach((house) => {
      let last = -1;
      const cycle = async () => {
        if (active() && isNight()) {
          let i = last;
          while (i === last) i = house[Math.floor(Math.random() * house.length)];
          last = i;
          windowRefs.current[i]?.animate([{ opacity: 1 }], { duration: 120, fill: "forwards" });
          // once a light goes off it stays off for 8 s
          await new Promise((r) => timers.push(window.setTimeout(r, 8000)));
          windowRefs.current[i]?.animate([{ opacity: 0 }], { duration: 120, fill: "forwards" });
        }
        timers.push(window.setTimeout(cycle, rand(5000, 8000)));
      };
      timers.push(window.setTimeout(cycle, rand(1000, 5000)));
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  /** Clicked (at night): the owl flaps its wings and hoots, then swivels its head right round */
  const turnOwl = async () => {
    const o = owlRef.current;
    if (!o || !isNight() || ["turn", "fly", "flap"].includes(o.dataset.frame ?? "")) return;
    o.dataset.frame = "flap";
    sound.current?.hoot();
    await sleep(900);
    o.dataset.frame = "turn";
    await sleep(1000);
    o.dataset.frame = "perch";
  };

  // The owl, by night: a blink now and then, and soft hoots
  useEffect(() => {
    if (calm()) return;
    const timers: number[] = [];
    const frame = (name: string) => {
      const o = owlRef.current;
      if (o && !["turn", "fly", "flap", "look-l", "look-r"].includes(o.dataset.frame ?? "")) o.dataset.frame = name;
    };
    // now and then a look to one side (sometimes on round to the other), then back
    const look = () => {
      const o = owlRef.current;
      if (o && active() && isNight() && o.dataset.frame === "perch") {
        const sides = Math.random() < 0.5 ? ["look-l", "look-r"] : ["look-r", "look-l"];
        const both = Math.random() < 0.5;
        o.dataset.frame = sides[0];
        const first = rand(1200, 2000);
        const still = (name: string) => o.dataset.frame === name;
        if (both) {
          timers.push(window.setTimeout(() => still(sides[0]) && (o.dataset.frame = sides[1]), first));
          timers.push(window.setTimeout(() => still(sides[1]) && (o.dataset.frame = "perch"), first + rand(1000, 1600)));
        } else timers.push(window.setTimeout(() => still(sides[0]) && (o.dataset.frame = "perch"), first));
      }
      timers.push(window.setTimeout(look, rand(7000, 13000)));
    };
    timers.push(window.setTimeout(look, rand(5000, 9000)));
    const blink = () => {
      if (active() && isNight()) {
        frame("blink");
        timers.push(window.setTimeout(() => frame("perch"), 170));
      }
      timers.push(window.setTimeout(blink, rand(3500, 7000)));
    };
    const hoot = () => {
      if (active() && isNight()) {
        sound.current?.hoot();
        frame("hoot");
        timers.push(window.setTimeout(() => frame("perch"), 420));
        timers.push(window.setTimeout(() => frame("hoot"), 560));
        timers.push(window.setTimeout(() => frame("perch"), 1100));
      }
      timers.push(window.setTimeout(hoot, rand(15000, 30000)));
    };
    timers.push(window.setTimeout(blink, 3000), window.setTimeout(hoot, rand(8000, 14000)));
    return () => timers.forEach(clearTimeout);
  }, []);

  // Now and then, by night, a shooting star (the first fairly soon, so it's seen)
  useEffect(() => {
    if (calm()) return;
    let t = 0;
    const shoot = () => {
      const st = starRef.current;
      if (st && active() && isNight()) {
        const x = rand(300, 1400);
        const y = rand(40, 150);
        const at = (dx: number) => `translate(${x + dx}px, ${y + dx * 0.36}px) rotate(20deg)`;
        st.animate(
          [
            { transform: at(0), opacity: 0 },
            { transform: at(60), opacity: 1, offset: 0.2 },
            { transform: at(260), opacity: 0 },
          ],
          { duration: 750, easing: "ease-in" },
        );
      }
      t = window.setTimeout(shoot, rand(60000, 120000));
    };
    t = window.setTimeout(shoot, rand(15000, 30000));
    return () => clearTimeout(t);
  }, []);

  // Petting ends after a moment
  useEffect(() => {
    if (!pet) return;
    const t = window.setTimeout(() => {
      // a walking cat walks on (only a walk the click stopped: replaying a
      // finished one would send the cat back to where it came in)
      resume(petPaused.current);
      petPaused.current = [];
      petting.current = false;
      setPet(0);
    }, 2600);
    return () => clearTimeout(t);
  }, [pet]);

  // Sound follows the theme (the day recording by day, crickets at night)
  useEffect(() => {
    if (!soundOn) return;
    const update = () => sound.current?.setNight(isNight());
    update();
    const mo = new MutationObserver(update);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => mo.disconnect();
  }, [soundOn]);

  // Shut down when the street goes away. Next may only hide the page (say, while
  // a project is open) and show it again later with everything kept, so the
  // shut-down sound is let go, and a new one starts on coming back if it was on
  useEffect(() => {
    if (wantSound.current) void startSound();
    return () => {
      sound.current?.close();
      sound.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- on show and hide only; startSound reads refs
  }, []);

  /** Whether sound should be playing (the button's state); the audio itself may still be waiting for a first click */
  const wantSound = useRef(false);
  const startSound = async () => {
    if (sound.current || !started.current) return;
    const { StreetSound } = await import("./sound");
    // muted again (or already started) while the sound code was loading
    if (!wantSound.current || sound.current) return;
    const s = new StreetSound();
    s.setNight(isNight());
    if (clock.switching) s.hold();
    s.setActive(active());
    s.startAmbient();
    if (crossing) s.bell(true);
    sound.current = s;
  };
  const stopSound = () => {
    sound.current?.close();
    sound.current = null;
  };
  const toggleSound = () => {
    const on = !soundOn;
    wantSound.current = on;
    setSoundOn(on);
    setSoundHint(false);
    try {
      localStorage.setItem("street-sound", on ? "on" : "off");
    } catch {}
    if (on) void startSound();
    else stopSound();
  };

  // Sound starts muted (browsers only allow it after a click anyway). Until the
  // visitor makes a choice, the sound button gently pulses with a "tap for
  // sound" label; someone who turned sound on before gets it back (from their
  // next click on).
  useEffect(() => {
    if (calm()) return;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("street-sound");
    } catch {}
    wantSound.current = saved === "on";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the saved choice is only readable in the browser, after hydration
    setSoundOn(saved === "on");
    setSoundHint(saved === null);
  }, []);
  useEffect(() => {
    if (!soundOn) return;
    const go = () => {
      if (sound.current) sound.current.setActive(active());
      else void startSound();
    };
    const events = ["pointerdown", "keydown", "touchstart"];
    events.forEach((e) => window.addEventListener(e, go, { capture: true }));
    return () => events.forEach((e) => window.removeEventListener(e, go, { capture: true }));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- startSound only touches refs
  }, [soundOn]);

  // The street holds still until the intro is over, then comes to life; the
  // sound tries to start then too (browsers may still hold it until the
  // visitor's first click or key)
  useEffect(() => {
    if (calm()) return;
    let live = true;
    void afterIntro().then(() => {
      if (!live) return;
      started.current = true;
      setWaiting(false);
      if (wantSound.current) void startSound();
      syncActive();
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on load
  }, []);

  const buyDrink = (byPassenger = false, colour?: string) => {
    if (vending.current && !byPassenger) return;
    vending.current = true;
    // hers is always red (a blue or green can would vanish against her bike); his is a coffee
    setCanColour(colour ?? (byPassenger ? CAN_RED : CAN_COLOURS[Math.floor(Math.random() * CAN_COLOURS.length)]));
    vendFlash.current?.animate(
      [{ opacity: 0 }, { opacity: 0.45 }, { opacity: 0 }],
      { duration: 420 },
    );
    sound.current?.vend();
    const can = canRef.current;
    can?.animate(
      [
        { transform: "translateY(-18px)", opacity: 1 },
        {
          transform: "translateY(0)",
          opacity: 1,
          offset: 0.12,
          easing: "ease-out",
        },
        {
          transform: "translateY(-5px)",
          opacity: 1,
          offset: 0.2,
          easing: "ease-in",
        },
        { transform: "translateY(0)", opacity: 1, offset: 0.27 },
        { transform: "translateY(0)", opacity: 1, offset: 0.85 },
        { transform: "translateY(0)", opacity: 0 },
      ],
      { duration: 2600, delay: 520, fill: "backwards" },
    );
    window.setTimeout(() => (vending.current = false), CLICK_GAP);
  };

  const onKey = (fn: () => void) => (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fn();
    }
  };
  /** Clicked: riding, the girl rings her bell; walking, she stops to wave (no sound) */
  const greetGirl = async () => {
    if (isNight()) return;
    const bike = woman.current;
    const person = walker.current;
    if (bike && bike.dataset.out === undefined && bike.dataset.pose === "ride") {
      once("bell", CLICK_GAP, () => {
        sound.current?.bikeBell();
        setRing((n) => n + 1);
      });
      return;
    }
    if (!person || person.dataset.out !== undefined || girlWaving.current) return;
    const was = person.dataset.pose ?? "";
    if (was !== "walk" && was !== "walk-can") return;
    girlWaving.current = true;
    const moving = person.getAnimations();
    moving.forEach((a) => a.pause());
    for (let i = 0; i < 6; i++) {
      person.dataset.pose = i % 2 ? "wave-b" : "wave-a";
      await sleep(220);
    }
    person.dataset.pose = was;
    resume(moving);
    girlWaving.current = false;
  };
  const petCat = () =>
    once("cat", CLICK_GAP, () => {
      // a walking cat stops to be petted
      const walking = catRef.current?.getAnimations().filter((a) => a.playState === "running") ?? [];
      walking.forEach((a) => a.pause());
      petPaused.current.push(...walking);
      petting.current = true;
      setPet((n) => n + 1);
      sound.current?.cat();
    });

  return (
    <>
      <svg
        ref={root}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="street-life pointer-events-none absolute inset-0 size-full"
        data-crossing={crossing ? "" : undefined}
        data-pet={pet ? "" : undefined}
        data-cat="away"
        data-waiting={waiting ? "" : undefined}
      >
        <defs>
          <radialGradient id="warm-glow">
            <stop offset="0" stopColor="#ffdc8a" stopOpacity="0.9" />
            <stop offset="0.3" stopColor="#ffbe5c" stopOpacity="0.42" />
            <stop offset="0.65" stopColor="#ffb04f" stopOpacity="0.12" />
            <stop offset="1" stopColor="#ffb04f" stopOpacity="0" />
          </radialGradient>
          {/* a hot centre on each bulb, so lamps read as bright without blend modes */}
          <radialGradient id="lamp-core">
            <stop offset="0" stopColor="#fff8e2" stopOpacity="0.95" />
            <stop offset="0.45" stopColor="#ffe6a6" stopOpacity="0.6" />
            <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="vend-glow">
            <stop offset="0" stopColor="#cfeaff" stopOpacity="0.32" />
            <stop offset="1" stopColor="#9fd0ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="red-glow">
            <stop offset="0" stopColor="#ff5a3c" stopOpacity="0.6" />
            <stop offset="1" stopColor="#ff5a3c" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="firefly-glow">
            <stop offset="0" stopColor="#e9ff8f" stopOpacity="0.9" />
            <stop offset="0.3" stopColor="#c8ff5a" stopOpacity="0.35" />
            <stop offset="1" stopColor="#c8ff5a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="scooter-beam" x1="1" x2="0" y1="0" y2="0">
            <stop offset="0" stopColor="#fff4c8" stopOpacity="0.45" />
            <stop offset="1" stopColor="#fff4c8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="star-tail" gradientUnits="userSpaceOnUse" x1={-170} x2={0} y1={0} y2={0}>
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="1" stopColor="#fff7dc" stopOpacity="0.95" />
          </linearGradient>
          <clipPath id="train-clip">
            <polygon points={TRAIN_VISIBLE} />
          </clipPath>
          <clipPath id="slot-clip">
            <rect
              x={VEND_SLOT.x}
              y={VEND_SLOT.y}
              width={VEND_SLOT.w}
              height={VEND_SLOT.h}
            />
          </clipPath>
        </defs>

        {/* ---- crows on the wire (day) ---- */}
        <g className="day-only">
          {CROWS.map((c, i) => (
            <g
              key={i}
              ref={(el) => void (crowRefs.current[i] = el)}
              className="crow"
              role="button"
              tabIndex={0}
              aria-label="Startle the crow"
              onClick={() => startle(i)}
              onKeyDown={onKey(() => startle(i))}
              onMouseDown={(e) => e.preventDefault()}
            >
              <g
                ref={(el) => void (crowBodyRefs.current[i] = el)}
                className="crow-body"
              >
                <rect
                  x={c.x - 12}
                  y={c.y - 12}
                  width={42}
                  height={40}
                  fill="transparent"
                  pointerEvents="all"
                />
                <g className="crow-perched">
                  <Sprite
                    rows={CROW_PERCHED}
                    palette={CROW_PALETTE}
                    px={CROW_PX}
                    x={c.x}
                    y={c.y}
                  />
                </g>
                <g className="crow-fly crow-fly-a">
                  <Sprite
                    rows={CROW_FLY_UP}
                    palette={CROW_PALETTE}
                    px={CROW_PX}
                    x={c.x}
                    y={c.y}
                  />
                </g>
                <g className="crow-fly crow-fly-b">
                  <Sprite
                    rows={CROW_FLY_DOWN}
                    palette={CROW_PALETTE}
                    px={CROW_PX}
                    x={c.x}
                    y={c.y}
                  />
                </g>
              </g>
            </g>
          ))}
        </g>

        {/* ---- night: windows, lamps, moths, fireflies ---- */}
        <g className="night-only">
          {WINDOW_BOXES.map((box, i) => (
            <LightOff
              key={i}
              box={box}
              refFn={(el) => void (windowRefs.current[i] = el)}
            />
          ))}
          {LAMP_BOXES.map((box, i) => (
            <LightOff
              key={i}
              box={box}
              refFn={(el) => void (lampOffRefs.current[i] = el)}
            />
          ))}
          {LAMPS.map((l, i) => (
            <g key={i} ref={(el) => void (lampRefs.current[i] = el)}>
              <g
                className={i === 0 ? "lantern-breathe" : "lamp-breathe"}
                style={i === 0 ? undefined : { animationDuration: `${4 + i * 0.7}s`, animationDelay: `${-i * 1.3}s` }}
              >
                <circle cx={l.x} cy={l.y} r={l.r} fill="url(#warm-glow)" />
                {i === 0 ? (
                  <ellipse
                    cx={l.x}
                    cy={l.y + 10}
                    rx={24}
                    ry={34}
                    fill="url(#lamp-core)"
                  />
                ) : (
                  <circle
                    cx={l.x}
                    cy={l.y}
                    r={l.r * 0.26}
                    fill="url(#lamp-core)"
                  />
                )}
              </g>
            </g>
          ))}
          {MOTH_LAMPS.map((l, i) => (
            <g key={i} transform={`translate(${l.x} ${l.y})`}>
              <g ref={(el) => void (mothRefs.current[i] = el)}>
                {MOTHS[i].map((m, k) => (
                  <g key={k} transform={`scale(${m.spread})`}>
                    <circle
                      className={`moth ${m.path}`}
                      r={m.size / m.spread}
                      fill="#fff4cf"
                      style={{ animationDuration: `${m.duration}s`, animationDelay: `${m.delay}s` }}
                    />
                  </g>
                ))}
              </g>
            </g>
          ))}
          {FIREFLIES.map((f, i) => (
            <g key={i} transform={`translate(${f.x} ${f.y})`}>
              <g
                className="firefly"
                style={{
                  animationDuration: `${f.drift}s`,
                  animationDelay: `${f.delay}s`,
                }}
              >
                <circle
                  r={9}
                  fill="url(#firefly-glow)"
                  className="firefly-light"
                  style={{
                    animationDuration: `${f.blink}s`,
                    animationDelay: `${f.delay}s`,
                  }}
                />
              </g>
            </g>
          ))}
        </g>

        {/* ---- the train, behind the station ---- */}
        <g clipPath="url(#train-clip)">
          {/* the track, seen across the level crossing */}
          <rect x={1240} y={RAIL_Y - 2} width={CROSSING_END - 1240} height={6} fill="#3b3438" opacity={0.55} />
          <rect x={1240} y={RAIL_Y - 1} width={CROSSING_END - 1240} height={2} fill="#9a9aa2" />
          <g
            ref={train}
            className="train"
            style={{ transform: at(TRAIN_IN), visibility: "hidden" }}
          >
            <Train />
          </g>
        </g>
        <image
          href="/images/street-fg-night-v2.webp"
          x={1290}
          y={436}
          width={693}
          height={154}
          className="night-only"
        />
        <image
          href="/images/street-fg-day-v3.webp"
          x={1290}
          y={436}
          width={693}
          height={154}
          className="day-only"
        />

        <CrossingLamps set="night" offFill="#3b1222" />
        <CrossingLamps set="day" offFill="#3a1d2a" />

        {/* ---- vending machine ---- */}
        <g
          className="vend"
          role="button"
          tabIndex={0}
          aria-label="Buy a drink from the vending machine"
          onClick={() => buyDrink()}
          onKeyDown={onKey(() => buyDrink())}
          onMouseDown={(e) => e.preventDefault()}
        >
          <rect
            x={VEND.x}
            y={VEND.y}
            width={VEND.w}
            height={VEND.h}
            fill="transparent"
            pointerEvents="all"
          />
          {/* night: the panel's glow, and a dark layer that makes it stutter */}
          <g className="night-only">
            <ellipse cx={VEND.x + VEND.w / 2} cy={VEND_SCREEN.y + 36} rx={75} ry={70} fill="url(#vend-glow)" className="lamp-breathe" style={{ animationDuration: "5.2s" }} />
            <rect ref={vendDim} x={VEND_SCREEN.x} y={VEND_SCREEN.y} width={VEND_SCREEN.w} height={VEND_SCREEN.h} fill="#0b1226" opacity={0} />
          </g>
          <rect
            ref={vendFlash}
            x={VEND_SCREEN.x}
            y={VEND_SCREEN.y}
            width={VEND_SCREEN.w}
            height={VEND_SCREEN.h}
            fill="#f4fbff"
            opacity={0}
          />
          <g clipPath="url(#slot-clip)">
            <g ref={canRef} className="can" style={{ opacity: 0 }}>
              {/* the can lies on its side in the tray */}
              <g
                transform={`translate(${VEND_SLOT.x + 14} ${VEND_SLOT.y + 2}) rotate(-90) translate(-12 0)`}
              >
                <Sprite
                  rows={CAN}
                  palette={{ s: "#c9ced6", r: canColour, w: "#ffffff" }}
                  px={4}
                />
              </g>
            </g>
          </g>
        </g>

        {/* ---- cat (the story moves it, and picks its pose with data-cat) ---- */}
        <g ref={catRef} className="cat-path" style={{ transform: `translateX(${CAT_START}px)` }}>
          <g
            className="cat"
            role="button"
            tabIndex={0}
            aria-label="Pet the cat"
            onClick={petCat}
            onKeyDown={onKey(petCat)}
            onMouseDown={(e) => e.preventDefault()}
          >
            <rect x={-12} y={CAT_FEET - 64} width={96} height={70} fill="transparent" pointerEvents="all" />
            <g className="cat-pose cat-pose-walk">
              <Sprite rows={CAT_WALK_BODY} palette={CAT_PALETTE} px={CAT_PX} y={CAT_FEET - CAT_LEGS - 8 * CAT_PX} />
              {/* the legs, drawn a little taller than the pixel grid (CAT_LEGS) */}
              <g transform={`translate(0 ${CAT_FEET - CAT_LEGS}) scale(1 ${CAT_LEGS / (2 * CAT_PX)})`}>
                <g className="cat-legs-a">
                  <Sprite rows={CAT_WALK_LEGS_A} palette={CAT_PALETTE} px={CAT_PX} />
                </g>
                <g className="cat-legs-b">
                  <Sprite rows={CAT_WALK_LEGS_B} palette={CAT_PALETTE} px={CAT_PX} />
                </g>
              </g>
            </g>
            {/* sitting down or getting up */}
            <g className="cat-pose cat-pose-half">
              <Sprite rows={CAT_HALF_SIT} palette={CAT_PALETTE} px={CAT_PX} x={8} y={CAT_FEET - CAT_HALF_SIT.length * CAT_PX} />
            </g>
            <g className="cat-pose cat-pose-sit">
              <g className="cat-tail-a">
                <Sprite rows={CAT_SIT_A} palette={CAT_PALETTE} px={CAT_PX} x={10} y={CAT_FEET - CAT_SIT_A.length * CAT_PX} />
              </g>
              <g className="cat-tail-b">
                <Sprite rows={CAT_SIT_B} palette={CAT_PALETTE} px={CAT_PX} x={10} y={CAT_FEET - CAT_SIT_B.length * CAT_PX} />
              </g>
            </g>
            {/* lowering itself to sleep (or getting up again): a crouch, then a loaf */}
            <g className="cat-pose cat-pose-crouch">
              <Sprite rows={CAT_CROUCH} palette={CAT_PALETTE} px={CAT_PX} y={CAT_FEET - CAT_CROUCH.length * CAT_PX} />
            </g>
            <g className="cat-pose cat-pose-loaf">
              <Sprite rows={CAT_LOAF} palette={CAT_PALETTE} px={CAT_PX} y={CAT_FEET - CAT_LOAF.length * CAT_PX} />
            </g>
            <g className="cat-pose cat-pose-sleep">
              <g className="cat-breathe">
                <Sprite rows={CAT_SLEEP} palette={CAT_PALETTE} px={CAT_PX} x={4} y={CAT_FEET - CAT_SLEEP.length * CAT_PX} />
              </g>
              {[0, 1, 2].map((n) => (
                // small, thin z's rising one after another from the same spot, evenly spaced so they never overlap
                <g key={n} className="zed" style={{ animationDelay: `${n * 1.2}s` }}>
                  <Sprite rows={ZED} palette={{ z: "#eef1fa" }} px={1.6} x={14} y={CAT_FEET - 40} />
                </g>
              ))}
            </g>
            <g className="cat-happy">
              <Sprite rows={CAT_SIT_HAPPY} palette={CAT_PALETTE} px={CAT_PX} x={10} y={CAT_FEET - CAT_SIT_HAPPY.length * CAT_PX} />
            </g>
            {pet > 0 && (
              <g key={pet} className="cat-heart">
                <Sprite rows={HEART} palette={{ h: "#ff6f91" }} px={3} x={22} y={CAT_FEET - CAT_SIT_A.length * CAT_PX - 26} />
              </g>
            )}
          </g>
        </g>

        {/* ---- click a lamp ---- */}
        {LAMPS.map((l, i) => (
          <circle
            key={i}
            className="lamp-hit"
            cx={l.x}
            cy={l.y}
            r={i === 0 ? 40 : 34}
            fill="transparent"
            pointerEvents="all"
            role="button"
            tabIndex={0}
            aria-label="Flicker the lamp"
            onClick={() => poke(i)}
            onKeyDown={onKey(() => poke(i))}
            onMouseDown={(e) => e.preventDefault()}
          />
        ))}

        {/* ---- night: the office worker home on the last train, the owl on the wire, a shooting star ---- */}
        <g className="night-only">
          <g ref={starRef} style={{ opacity: 0 }}>
            <line x1={-170} y1={0} x2={0} y2={0} stroke="url(#star-tail)" strokeWidth={2.6} strokeLinecap="round" />
            <circle r={2.6} fill="#ffffff" />
          </g>
          <g ref={owlRef} className="owl" data-frame="perch" transform={`translate(${OWL_X} ${OWL_Y})`}>
            <g ref={owlFlyRef}>
              {(
                [
                  ["perch", OWL],
                  ["blink", OWL_BLINK],
                  ["hoot", OWL_HOOT],
                  ["turn", OWL_TURN],
                  ["look-l", OWL_LOOK_L],
                  ["look-r", OWL_LOOK_R],
                  ["fly-up", OWL_FLY_UP],
                  ["fly-down", OWL_FLY_DOWN],
                ] as const
              ).map(([name, rows]) => (
                <g key={name} className={`owl-f owl-f-${name}`}>
                  {/* the wings spread four pixels either side of its body */}
                  <Sprite rows={rows} palette={OWL_PALETTE} px={OWL_PX} x={((OWL[0].length - rows[0].length) * OWL_PX) / 2} />
                </g>
              ))}
              <rect
                className="hit"
                x={-4}
                y={-4}
                width={OWL[0].length * OWL_PX + 8}
                height={OWL.length * OWL_PX + 8}
                fill="transparent"
                pointerEvents="all"
                role="button"
                tabIndex={-1}
                aria-label="Startle the owl"
                onClick={() => void turnOwl()}
                onMouseDown={(e) => e.preventDefault()}
              />
            </g>
          </g>
          <g ref={scooterRef} className="scooter" data-pose="away" style={{ opacity: 0 }}>
            {/* the headlight: a glow on the lamp and a soft beam ahead onto the road */}
            <g className="sc-beam">
              <polygon
                points={`${LAMP.x},${LAMP.y - 2} ${LAMP.x},${LAMP.y + 2} ${LAMP.x - 230},${SCOOTER_H + 6} ${LAMP.x - 230},${SCOOTER_H - 34}`}
                fill="url(#scooter-beam)"
              />
              <circle cx={LAMP.x} cy={LAMP.y} r={9} fill="url(#lamp-core)" />
            </g>
            {SCOOTER_FRAMES.map((rows, i) => (
              <g key={i} className={`sc-f sc-f${i}`}>
                <Sprite rows={rows} palette={SCOOTER_PALETTE} px={SCOOTER_PX} />
              </g>
            ))}
            <g className="sc-rider sc-rider-ride">
              <Sprite rows={SCOOTER_RIDER} palette={WORKER_PALETTE} px={WORKER_PX} x={RIDER_X} y={RIDER_Y} />
            </g>
            <g className="sc-rider sc-rider-stop">
              <Sprite rows={SCOOTER_RIDER_STOP} palette={WORKER_PALETTE} px={WORKER_PX} x={RIDER_X} y={RIDER_Y} />
            </g>
            <rect
              className="hit"
              x={0}
              y={RIDER_Y}
              width={SCOOTER_W}
              height={SCOOTER_H - RIDER_Y}
              fill="transparent"
              pointerEvents="all"
              role="button"
              tabIndex={-1}
              aria-label="Honk the scooter's horn"
              onClick={() => {
                const p = scooterRef.current?.dataset.pose;
                if (p === "ride" || p === "stop") once("scooter", CLICK_GAP, () => sound.current?.scooterHorn());
              }}
              onMouseDown={(e) => e.preventDefault()}
            />
          </g>
          <g ref={workerRef} className="worker" data-pose="away" data-out="" style={{ opacity: 0 }}>
                <g className="wk2 wk2-walk">
                  {WORKER_WALK.map((rows, i) => (
                    <g key={i} className={`step4 step4-${i}`}>
                      <Sprite rows={rows} palette={WORKER_PALETTE} px={WORKER_PX} x={(-rows[0].length * WORKER_PX) / 2} y={-rows.length * WORKER_PX} />
                    </g>
                  ))}
                </g>
                <g className="wk2 wk2-coffee">
                  {WORKER_COFFEE_WALK.map((rows, i) => (
                    <g key={i} className={`step4 step4-${i}`}>
                      <Sprite rows={rows} palette={WORKER_PALETTE} px={WORKER_PX} x={(-rows[0].length * WORKER_PX) / 2} y={-rows.length * WORKER_PX} />
                    </g>
                  ))}
                  {[0, 1].map((n) => (
                    <g key={n} className="steam" style={{ animationDelay: `${n * 1.3}s` }}>
                      <Sprite
                        rows={STEAM}
                        palette={{ v: "#ffffff" }}
                        px={2.2}
                        x={(-WORKER_COFFEE[0].length * WORKER_PX) / 2 + WORKER_CAN.col * WORKER_PX - 1}
                        y={-WORKER_COFFEE.length * WORKER_PX + WORKER_CAN.row * WORKER_PX - 9}
                      />
                    </g>
                  ))}
                </g>
                <g className="wk2 wk2-stand"><Sprite rows={WORKER_STAND} palette={WORKER_PALETTE} px={WORKER_PX} x={(-WORKER_STAND[0].length * WORKER_PX) / 2} y={-WORKER_STAND.length * WORKER_PX} /></g>
                <g className="wk2 wk2-reach"><Sprite rows={WORKER_REACH} palette={WORKER_PALETTE} px={WORKER_PX} x={(-WORKER_REACH[0].length * WORKER_PX) / 2} y={-WORKER_REACH.length * WORKER_PX} /></g>
                <g className="wk2 wk2-bend"><Sprite rows={WORKER_BEND} palette={WORKER_PALETTE} px={WORKER_PX} x={(-WORKER_BEND[0].length * WORKER_PX) / 2} y={-WORKER_BEND.length * WORKER_PX} /></g>
                <g className="wk2 wk2-coffee-stand">
                  <Sprite rows={WORKER_COFFEE} palette={WORKER_PALETTE} px={WORKER_PX} x={(-WORKER_COFFEE[0].length * WORKER_PX) / 2} y={-WORKER_COFFEE.length * WORKER_PX} />
                  {[0, 1].map((n) => (
                    <g key={n} className="steam" style={{ animationDelay: `${n * 1.3}s` }}>
                      <Sprite
                        rows={STEAM}
                        palette={{ v: "#ffffff" }}
                        px={2.2}
                        x={(-WORKER_COFFEE[0].length * WORKER_PX) / 2 + WORKER_CAN.col * WORKER_PX - 1}
                        y={-WORKER_COFFEE.length * WORKER_PX + WORKER_CAN.row * WORKER_PX - 9}
                      />
                    </g>
                  ))}
                </g>
          </g>
        </g>

        {/* ---- people (day only) ---- */}
        <g className="day-only">
          {(["student", "man"] as Sitter[]).map((who) => {
            const p = SITTERS[who];
            const rest = p.frames[p.rest];
            const w = p.walkA[0].length * PLATFORM_PX;
            const h = p.walkA.length * PLATFORM_PX;
            const greet = who === "student" ? greetStudent : greetMan;
            return (
              <g
                key={who}
                ref={(el) => void (sitterRefs.current[who] = el)}
                className={`person person-${who}`}
                data-pose={who === "man" ? "sit" : "away"}
              >
                <g className="pp-sit">
                  {Object.entries(p.frames).map(([name, rows]) => (
                    <g
                      key={name}
                      ref={(el) => void (sitterFrameRefs.current[who][name] = el)}
                      style={{ display: name === p.rest ? "inline" : "none" }}
                    >
                      <Sprite rows={rows} palette={p.palette} px={PLATFORM_PX} x={BENCH.x} y={sitTop(rows)} />
                    </g>
                  ))}
                  {who === "man" && (
                    <>
                      {/* steam off his tea, and z's while he dozes */}
                      <g ref={steamRef}>
                        {[0, 1].map((n) => (
                          <g key={n} className="steam" style={{ animationDelay: `${n * 1.4}s` }}>
                            <Sprite
                              rows={STEAM}
                              palette={{ v: "#ffffff" }}
                              px={PLATFORM_PX * 0.7}
                              x={BENCH.x + CUP.col * PLATFORM_PX + 1}
                              y={sitTop(rest) + CUP.row * PLATFORM_PX}
                            />
                          </g>
                        ))}
                      </g>
                      <g ref={dozeRef} style={{ display: "none" }}>
                        {[0, 1, 2].map((n) => (
                          <g key={n} className="zed" style={{ animationDelay: `${n * 1.2}s` }}>
                            <Sprite rows={ZED} palette={{ z: "#f4f6fb" }} px={1.3} x={BENCH.x + 9 * PLATFORM_PX} y={sitTop(rest) - 2} />
                          </g>
                        ))}
                      </g>
                    </>
                  )}
                  <rect
                    className="hit"
                    x={BENCH.x}
                    y={sitTop(rest)}
                    width={p.bodyCols * PLATFORM_PX}
                    height={rest.length * PLATFORM_PX}
                    fill="transparent"
                    pointerEvents="all"
                    role="button"
                    tabIndex={0}
                    aria-label={who === "student" ? "Say hi to the student" : "Say good evening to the old man"}
                    onClick={() => void greet()}
                    onKeyDown={onKey(() => void greet())}
                    onMouseDown={(e) => e.preventDefault()}
                  />
                </g>
                <g ref={(el) => void (sitterWalkRefs.current[who] = el)} className="pp-walk">
                  <g className="pp-gait">
                    <g className="w-bob">
                      <g className="w-a">
                        <Sprite rows={p.walkA} palette={p.palette} px={PLATFORM_PX} x={-w / 2} y={-h} />
                      </g>
                      <g className="w-b">
                        <Sprite rows={p.walkB} palette={p.palette} px={PLATFORM_PX} x={-w / 2} y={-h} />
                      </g>
                    </g>
                  </g>
                  {/* standing up from the bench as the train pulls in */}
                  <g ref={(el) => void (sitterStandRefs.current[who] = el)} className="pp-stand">
                    <Sprite
                      rows={p.stand}
                      palette={p.palette}
                      px={PLATFORM_PX}
                      x={(-p.stand[0].length * PLATFORM_PX) / 2}
                      y={-p.stand.length * PLATFORM_PX}
                    />
                  </g>
                </g>
              </g>
            );
          })}

          <g
            ref={woman}
            className="girl"
            data-pose="ride"
            data-out=""
            style={{ opacity: 0, transform: `translate(${BIKE_RIDE.start}px, ${ROAD}px)` }}
          >
            {RIDE_FRAMES.map((rows, f) => (
              <g key={f} className={`gp gp-ride pedal-${f}`}>
                <Sprite rows={rows} palette={WOMAN_PALETTE} px={WOMAN_PX} x={(-rows[0].length * WOMAN_PX) / 2} y={-rows.length * WOMAN_PX} />
              </g>
            ))}
            {(
              [
                ["foot", RIDE_FOOT_DOWN],
                ["leg-over", RIDE_LEG_OVER],
                ["beside", RIDE_BESIDE],
                ["off", BIKE_PARKED],
              ] as const
            ).map(([name, rows]) => (
              <g key={name} className={`gp gp-${name}`}>
                <Sprite rows={rows} palette={WOMAN_PALETTE} px={WOMAN_PX} x={(-rows[0].length * WOMAN_PX) / 2} y={-rows.length * WOMAN_PX} />
              </g>
            ))}
            {/* clicked while riding: a ring of the bell, drawn as a few short lines off the handlebar */}
            {ring > 0 && (
              <g key={ring} className="bike-ring" stroke="#fff6d8" strokeWidth={2.2} strokeLinecap="round">
                <line x1={14} y1={-42} x2={17} y2={-49} />
                <line x1={20} y1={-40} x2={27} y2={-44} />
                <line x1={9} y1={-44} x2={9} y2={-52} />
              </g>
            )}
            <rect
              className="hit"
              x={-48}
              y={-96}
              width={96}
              height={98}
              fill="transparent"
              pointerEvents="all"
              role="button"
              tabIndex={-1}
              aria-label="Say hi to the girl on the bicycle"
              onClick={() => void greetGirl()}
              onMouseDown={(e) => e.preventDefault()}
            />
            {/* the can, in the basket once she has it */}
            <g className="bike-can">
              <Sprite
                rows={CAN}
                palette={{ s: "#c9ced6", r: canColour, w: "#ffffff" }}
                px={3}
                x={(-BIKE_PARKED[0].length * WOMAN_PX) / 2 + BASKET.col * WOMAN_PX}
                y={-BASKET.rowFromBottom * WOMAN_PX}
              />
            </g>
          </g>
          {/* her on foot, walking to the machine and back */}
          <g ref={walker} className="walker" data-pose="stand" data-out="" style={{ opacity: 0 }}>
            {(
              [
                ["walk", WOMAN_WALK_A, WOMAN_WALK_B],
                ["walk-can", WOMAN_CAN_A, WOMAN_CAN_B],
              ] as const
            ).map(([name, a, b]) => (
              <g key={name} className={`wk wk-${name}`}>
                <g className="w-bob">
                  <g className="w-a">
                    <Sprite rows={a} palette={WOMAN_PALETTE} px={WOMAN_PX} x={(-a[0].length * WOMAN_PX) / 2} y={-a.length * WOMAN_PX} />
                  </g>
                  <g className="w-b">
                    <Sprite rows={b} palette={WOMAN_PALETTE} px={WOMAN_PX} x={(-b[0].length * WOMAN_PX) / 2} y={-b.length * WOMAN_PX} />
                  </g>
                </g>
              </g>
            ))}
            {(
              [
                ["stand", WOMAN_WALK_B],
                ["stand-can", WOMAN_CAN_B],
                ["reach", WOMAN_REACH],
                ["reach-low", WOMAN_REACH_LOW],
                ["bend", WOMAN_BEND],
                ["wave-a", WOMAN_WAVE_A],
                ["wave-b", WOMAN_WAVE_B],
              ] as const
            ).map(([name, rows]) => (
              <g key={name} className={`wk wk-${name}`}>
                <Sprite rows={rows} palette={WOMAN_PALETTE} px={WOMAN_PX} x={(-rows[0].length * WOMAN_PX) / 2} y={-rows.length * WOMAN_PX} />
              </g>
            ))}
            <rect
              className="hit"
              x={-24}
              y={-92}
              width={48}
              height={94}
              fill="transparent"
              pointerEvents="all"
              role="button"
              tabIndex={-1}
              aria-label="Say hi to the girl"
              onClick={() => void greetGirl()}
              onMouseDown={(e) => e.preventDefault()}
            />
          </g>
        </g>
      </svg>

      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={soundOn}
        aria-label={soundOn ? "Mute street sounds" : "Play street sounds"}
        title={soundOn ? "Mute street sounds" : "Play street sounds"}
        data-hint={soundHint && !waiting ? "" : undefined}
        className="street-sound absolute right-2.5 top-2.5 z-30 grid size-8 place-items-center rounded-full border border-white/15 bg-black/35 text-white/85 backdrop-blur-sm transition-colors hover:bg-black/55 hover:text-white"
      >
        {/* until the visitor decides: a soft pulse and a small label */}
        <span className="street-sound-hint" aria-hidden="true">
          tap for sound
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
          aria-hidden="true"
        >
          <path d="M11 5 6 9H3v6h3l5 4V5z" />
          {soundOn ? (
            <>
              <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              <path d="M18.5 5.5a9 9 0 0 1 0 13" />
            </>
          ) : (
            <path d="m16 9 5 6m0-6-5 6" />
          )}
        </svg>
      </button>
    </>
  );
}
