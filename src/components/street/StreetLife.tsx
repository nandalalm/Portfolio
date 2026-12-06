"use client";

import { useEffect, useRef, useState } from "react";
import {
  CAN,
  CAT_PALETTE,
  CAT_SIT_A,
  CAT_SIT_B,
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
  BIKE_PARKED,
  RIDE_FRAMES,
  RIDE_STOP,
  Sprite,
  WOMAN_BEND,
  WOMAN_CAN_A,
  WOMAN_CAN_B,
  WOMAN_PALETTE,
  WOMAN_REACH,
  WOMAN_REACH_LOW,
  WOMAN_SIP,
  WOMAN_WALK_A,
  WOMAN_WALK_B,
  WOMAN_WAVE_A,
  WOMAN_WAVE_B,
  ZED,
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
 *  - Switching theme plays a time-lapse: lights flicker fast, the cat and the
 *    moths race, crows come or go (star trails: StarTrails.tsx).
 *  - A lazy ginger cat walks in, stops for a nap, walks on, stops to sit,
 *    then wanders off (next visit: sit first, then nap); click it to pet it.
 *  - Day only: now and then a girl cycles by along the edge of the road,
 *    ringing her bell, parks just past the vending machine, walks back to its
 *    side, picks a drink, bends for the can, has a sip, puts it in her
 *    basket and rides off. Her visits fall while the cat is out of the
 *    picture, so the two never cross. Click her: riding, she rings her bell;
 *    walking, she stops to wave.
 *    Someone always waits on the station bench: a student nodding along to
 *    his earphones (scrolling, looking down the line, stretching), or an old
 *    man in glasses with his paper and a cup of tea (page turns, sips, dozing
 *    off, his pocket watch). Click them: the student waves, the old man nods
 *    (or wakes with a start, or raises his cup). They stand up as the train
 *    pulls in and board it; a while later the other one takes the bench.
 *  - Click the vending machine for a drink.
 *  - Optional sound (off by default): day background or crickets, crossing bell,
 *    train horn and rumble, vending machine, cat, crows, the girl's bell and
 *    can, the student's phone and earphones, the old man's paper, a lamp's hum when
 *    clicked; silent during the day/night time-lapse.
 *  - Click a lamp: it flickers with a hum, and its moths scatter.
 *
 * The day and night pictures were drawn separately, so anything tied to the
 * art has a night and a day position, cross-faded with --day like the street.
 * Everything pauses off screen; nothing runs with reduced motion.
 */

const W = 1983;
const H = 793;

/* ---------- train ---------- */
const TRAIN_TOP = 446;
const TRAIN_LEN = 470;
const TRAIN_IN = 2000; // front x before arriving (off the right edge)
const TRAIN_STOP = 1562; // front x while stopped at the platform
const TRAIN_OUT = 1236 - TRAIN_LEN - 20; // front x once the tail is behind the trees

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
  [1306, 560],
  [W, 560],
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

/* ---------- people (day only) ---------- */
const WOMAN_PX = 3.6;
const ROAD = 648; // where her wheels touch the road, just in front of the pavement
// She parks just past the vending machine and the pole beside it, where the
// profile photo doesn't cover her bike, then walks back to the machine
const BIKE_RIDE = { start: -140, stop: 690, end: 2130, speed: 110 };
// on foot: from beside her parked bike back to the machine's right-hand side
// (so the can dropping into the tray stays in view), then a step closer to
// bend for it
const ON_FOOT = { fromX: 650, toX: 584, bendX: 562, pavement: 606, speed: 70 };
const CAT_CYCLE = 90000; // ms, see .cat-path in globals.css
const CAT_DELAY = 2000;
const CAT_GONE = 0.72; // from here to the end of its cycle the cat is out of the picture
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

/* ---------- vending machine ---------- */
const VEND = { x: 471, y: 457, w: 84, h: 143 };
const VEND_SCREEN = { x: 479, y: 466, w: 71, h: 66 };
const VEND_SLOT = { x: 481, y: 565, w: 48, h: 16 };
const CAN_COLOURS = ["#d8433b", "#2f7fd1", "#3aa65a", "#e7a22b", "#f2f2f2"];

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = window.setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("aborted", "AbortError"));
    });
  });
/** Show or hide the girl (on her bike, or on foot); while hidden she can't be clicked */
const showGirl = (el: SVGGElement, on: boolean) => {
  el.style.opacity = on ? "1" : "0";
  if (on) delete el.dataset.out;
  else el.dataset.out = "";
};
/** A pause that can't be cancelled, for short reactions to a click */
const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
const rand = (min: number, max: number) => min + Math.random() * (max - min);
const isNight = () => document.documentElement.dataset.theme !== "light";

function Train() {
  const windows = [96, 138, 180, 222, 264, 306, 348];
  const doors = [50, 388];
  return (
    <>
      <g className="train-body" shapeRendering="crispEdges">
        {/* roof and roof units */}
        <rect x={118} y={-8} width={56} height={9} fill="#8f929c" />
        <rect x={296} y={-8} width={56} height={9} fill="#8f929c" />
        <rect x={436} y={-5} width={8} height={6} fill="#5a5c64" />
        <rect x={10} y={0} width={TRAIN_LEN - 14} height={9} fill="#a3a6ae" />
        {/* body with a rounded cab at the front */}
        <rect
          x={0}
          y={8}
          width={TRAIN_LEN}
          height={78}
          rx={14}
          fill="#efe7d2"
        />
        <rect x={40} y={8} width={TRAIN_LEN - 40} height={78} fill="#efe7d2" />
        <rect x={4} y={16} width={30} height={30} rx={6} fill="#33405a" />
        <rect x={0} y={58} width={TRAIN_LEN} height={9} fill="#3d8a77" />
        <rect x={0} y={70} width={TRAIN_LEN} height={3} fill="#3d8a77" />
        {doors.map((d) => (
          <g key={d}>
            <rect x={d} y={16} width={30} height={68} fill="#e3d9c0" />
            <rect x={d + 7} y={22} width={16} height={24} fill="#33405a" />
            <rect x={d + 14} y={16} width={2} height={68} fill="#c9bea4" />
          </g>
        ))}
        {windows.map((wx) => (
          <rect key={wx} x={wx} y={20} width={30} height={24} fill="#33405a" />
        ))}
        {windows.map((wx) => (
          <rect
            key={`r${wx}`}
            x={wx + 3}
            y={22}
            width={6}
            height={3}
            fill="#6b7895"
          />
        ))}
        <rect x={0} y={84} width={TRAIN_LEN} height={8} fill="#4a4c55" />
        <rect x={40} y={92} width={70} height={8} fill="#24252c" />
        <rect x={TRAIN_LEN - 110} y={92} width={70} height={8} fill="#24252c" />
        <rect x={3} y={64} width={8} height={7} fill="#fff1bf" />
        {/* the front door, opened for a passenger */}
        <rect className="door-gap" x={50} y={16} width={30} height={68} fill="#20242f" opacity={0} />
      </g>
      {/* lit inside at night, and the headlight beam */}
      <g className="night-only">
        <circle cx={0} cy={68} r={46} fill="url(#warm-glow)" />
        <rect
          x={4}
          y={16}
          width={30}
          height={30}
          rx={6}
          fill="#ffe2a0"
          opacity={0.55}
        />
        {windows.map((wx) => (
          <rect key={wx} x={wx} y={20} width={30} height={24} fill="#ffd98a" />
        ))}
        {doors.map((d) => (
          <rect
            key={d}
            x={d + 7}
            y={22}
            width={16}
            height={24}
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
  const onBench = useRef<Sitter | null>("student");
  const sitterFrameRefs = useRef<Record<Sitter, Record<string, SVGGElement | null>>>({ student: {}, man: {} });
  const sitterStandRefs = useRef<Record<Sitter, SVGGElement | null>>({ student: null, man: null });
  /** A sitter in the middle of something the idle habits mustn't interrupt (a wave, getting up) */
  const sitterBusy = useRef<Record<Sitter, boolean>>({ student: false, man: false });
  /** What the old man is doing right now, for how he reacts to a click */
  const manAct = useRef<"doze" | "sip" | null>(null);
  const steamRef = useRef<SVGGElement>(null);
  const dozeRef = useRef<SVGGElement>(null);
  const girlWaving = useRef(false);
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

  const calm = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const active = () =>
    visible.current && document.visibilityState === "visible";

  // Pause everything while the banner is off screen (and mute)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      if (entry.isIntersecting) delete el.dataset.paused;
      else el.dataset.paused = "";
      sound.current?.setActive(active());
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Sound only plays while this tab is in front, and stops for good when the page goes away
  useEffect(() => {
    const onVisibility = () => sound.current?.setActive(active());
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
  }, []);

  // The train timetable, every 35–50 s
  useEffect(() => {
    if (calm()) return;
    const ctrl = new AbortController();
    const { signal } = ctrl;
    const el = train.current!;

    const move = (from: number, to: number, duration: number, easing: string) =>
      el.animate([{ transform: at(from) }, { transform: at(to) }], {
        duration,
        easing,
        fill: "forwards",
      }).finished;

    const run = async () => {
      await wait(4000, signal);
      for (;;) {
        if (active()) {
          el.style.visibility = "visible";
          flyCrows();
          sound.current?.horn(1);
          sound.current?.rumble(5.8);
          // whoever is waiting on the bench gets ready and stands up as it pulls in…
          const rider = onBench.current;
          const ready = rider ? getReady(rider, signal).catch(() => {}) : null;
          await move(TRAIN_IN, TRAIN_STOP, 6000, "cubic-bezier(0.15, 0.55, 0.35, 1)");
          await ready;
          // …and gets on
          const boarded = rider && onBench.current === rider ? await boardTrain(rider, signal) : false;
          await wait(boarded ? 1500 : 4500, signal);
          setCrossing(true);
          sound.current?.bell(true);
          await wait(2200, signal);
          sound.current?.horn(2);
          sound.current?.rumble(6.5, 0.45);
          await move(TRAIN_STOP, TRAIN_OUT, 7000, "cubic-bezier(0.55, 0, 0.85, 0.55)");
          setCrossing(false);
          sound.current?.bell(false);
          el.style.visibility = "hidden";
          el.getAnimations().forEach((a) => a.cancel());
          // a while later the other one walks onto the platform and takes the bench
          if (boarded && rider) {
            const next: Sitter = rider === "man" ? "student" : "man";
            window.setTimeout(() => void arriveAtBench(next), rand(5000, 12000));
          }
        }
        await wait(rand(35000, 50000), signal);
      }
    };
    run().catch(() => {});
    return () => {
      ctrl.abort();
      el.getAnimations().forEach((a) => a.cancel());

    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the crow helpers only touch refs, so the first render's copies stay correct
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
   * The train is pulling in: the student puts his phone away and stands up;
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
      setFrame("student", "pocket");
      await wait(700, signal);
    } else {
      manAct.current = null;
      sound.current?.rustle();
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

  /** Clicked: the student looks up from his phone and waves (his phone pings) */
  const greetStudent = async () => {
    if (!sitterFree("student")) return;
    sitterBusy.current.student = true;
    sound.current?.ding();
    for (let i = 0; i < 6; i++) {
      setFrame("student", i % 2 ? "waveB" : "waveA");
      await sleep(230);
    }
    setFrame("student", "base");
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
      sound.current?.rustle();
      await show("lower", 450);
      await show("nod", 500);
      await show("lower", 450);
    }
    setFrame("man", "read");
    sitterBusy.current.man = false;
  };

  // The bench sitters' habits while they wait. The student nods along to his
  // music (tapping a foot every other bar), scrolls, and now and then looks
  // down the line or stretches. The old man reads, turning a page now and
  // then; sips his tea; dozes off and jerks awake; checks his pocket watch.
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
      let beat = 0;
      let nextAct = Date.now() + rand(8000, 12000);
      let nextThumb = Date.now() + rand(3000, 5000);
      for (;;) {
        if (!live("student")) {
          beat = 0;
          await pause(400);
          continue;
        }
        // one beat of his music (0.6 s): a nod, and his earphones tick faintly
        sound.current?.earTick(beat % 4 === 0);
        await seq("student", [
          ["nod", 170],
          ["base", 0],
        ]);
        if (Math.floor(beat / 4) % 2 === 1) {
          await seq("student", [
            ["base", 130],
            ["tap", 220],
            ["base", 80],
          ]);
        } else if (Date.now() > nextThumb) {
          await seq("student", [
            ["base", 120],
            ["thumb", 200],
            ["base", 110],
          ]);
          nextThumb = Date.now() + rand(3000, 5000);
        } else await pause(430);
        beat++;
        if (beat % 4 === 0 && Date.now() > nextAct) {
          const look = Math.random() < 0.5;
          await seq("student", [
            [look ? "look" : "stretch", look ? 2200 : 1500],
            ["base", 300],
          ]);
          nextAct = Date.now() + rand(8000, 12000);
        }
      }
    };

    const man = async () => {
      let next = Date.now() + rand(4000, 8000);
      for (;;) {
        await pause(400);
        if (!live("man") || Date.now() < next) continue;
        const r = Math.random();
        if (r < 0.4) {
          // a page turn
          await seq("man", [
            ["lift", 200],
            ["half", 220],
            ["over", 200],
            ["read", 0],
          ]);
        } else if (r < 0.7) {
          manAct.current = "sip";
          await seq("man", [
            ["lower", 400],
            ["sip", 1700],
            ["lower", 350],
          ]);
          if (manAct.current === "sip") manAct.current = null;
          f("man", "read");
        } else if (r < 0.85) {
          manAct.current = "doze";
          await seq("man", [
            ["lower", 500],
            ["doze", rand(4500, 6500)],
          ]);
          // still asleep (nobody woke him): he jerks awake by himself
          if (manAct.current === "doze") {
            manAct.current = null;
            if (sitterFree("man")) {
              jolt();
              await seq("man", [
                ["startle", 500],
                ["read", 0],
              ]);
            }
          }
        } else {
          await seq("man", [
            ["lower", 350],
            ["watch", 1700],
            ["lower", 350],
            ["read", 0],
          ]);
        }
        next = Date.now() + rand(5000, 10000);
      }
    };

    student().catch(() => {});
    man().catch(() => {});
    return () => ctrl.abort();
  }, []);

  // Now and then (by day) a girl cycles by and buys a drink. Two ways, taking
  // turns: a foot down from the saddle, or getting off for it. She only comes
  // while the cat is out of the picture, so they never cross.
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
    const catPhase = () => {
      const an = document.getAnimations().find((a) => (a as CSSAnimation).animationName === "cat-path");
      const t = Number(an?.currentTime ?? 0) - CAT_DELAY;
      return t < 0 ? -1 : (t % CAT_CYCLE) / CAT_CYCLE;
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
    const run = async () => {
      await wait(6000, signal);
      for (;;) {
        const phase = catPhase();
        if (person && active() && !isNight() && phase >= CAT_GONE && phase < CAT_GONE + 0.04 && Math.random() < 0.8) {
          showGirl(el, true);
          delete el.dataset.can;
          delete person.dataset.can;
          el.dataset.pose = "ride";
          // a ring of her bell as she comes into view
          window.setTimeout(() => sound.current?.bikeBell(), 1300);
          await ride(BIKE_RIDE.start, BIKE_RIDE.stop);
          await pose("stop", 450);
          // gets off past the machine, then walks back to its right-hand side
          const bikeSide: [number, number] = [ON_FOOT.fromX, ROAD];
          const machine: [number, number] = [ON_FOOT.toX, ON_FOOT.pavement];
          const tray: [number, number] = [ON_FOOT.bendX, ON_FOOT.pavement];
          person.getAnimations().forEach((a) => a.cancel());
          person.style.transform = `translate(${bikeSide[0]}px, ${bikeSide[1]}px)`;
          person.dataset.pose = "stand";
          el.dataset.pose = "off";
          showGirl(person, true);
          await act("stand", 350);
          await step(bikeSide, machine, -1);
          // picks a drink, her hand moving along the buttons, then presses
          for (const name of ["reach", "reach-low", "reach", "reach-low", "reach"]) await act(name, 320);
          buyDrink(true);
          await act("stand", 1500);
          // a step closer to the tray, bends for the can
          await step(machine, tray, -1);
          await act("bend", 650);
          canRef.current?.getAnimations().forEach((a) => a.cancel());
          person.dataset.can = "";
          await act("stand-can", 350);
          // opens it for a sip
          sound.current?.canOpen();
          await act("sip", 1300);
          await act("stand-can", 300);
          // back to the bike, can in hand, then into the basket
          await step(tray, bikeSide);
          await act("stand-can", 300);
          el.dataset.can = "";
          el.dataset.pose = "stop";
          showGirl(person, false);
          person.getAnimations().forEach((a) => a.cancel());
          await wait(400, signal);
          el.dataset.pose = "ride";
          sound.current?.bikeBell();
          await ride(BIKE_RIDE.stop, BIKE_RIDE.end);
          showGirl(el, false);
          el.getAnimations().forEach((a) => a.cancel());
          await wait(20000, signal);
        }
        await wait(1000, signal);
      }
    };
    run().catch(() => {});
    return () => {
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

  // At night the crows are gone
  useEffect(() => {
    if (!isNight()) return;
    crowRefs.current.forEach((c, i) => {
      if (!c) return;
      c.animate([{ opacity: 0 }], { duration: 0, fill: "forwards" });
      c.style.pointerEvents = "none";
      crowState.current[i] = "away";
    });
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
  const poke = (i: number) => {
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
      "cat-path": 14,
      "cat-walk": 14,
      "cat-stop-1": 14,
      "cat-stop-2": 14,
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
    const race = (on: boolean) => {
      for (const an of document.getAnimations()) {
        const name = (an as CSSAnimation).animationName;
        if (name && RACE[name]) an.playbackRate = on ? RACE[name] : 1;
      }
    };

    const timeLapse = (toNight: boolean) => {
      clearInterval(flicker);
      clearTimeout(end);
      race(true);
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
        if (toNight) flyAway(i, i * 250, false, false, true);
        else flyIn(i, TIMELAPSE_MS * 0.55 + i * 650);
      });
      if (toNight) sound.current?.wings(0.08);
      else window.setTimeout(() => sound.current?.caw(undefined, 0.045, true), TIMELAPSE_MS * 0.55 + 2200);
      end = window.setTimeout(() => {
        clearInterval(flicker);
        race(false);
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

  // Petting ends after a moment
  useEffect(() => {
    if (!pet) return;
    const t = window.setTimeout(() => setPet(0), 2600);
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

  useEffect(() => () => sound.current?.close(), []);

  const toggleSound = async () => {
    if (soundOn) {
      sound.current?.close();
      sound.current = null;
      setSoundOn(false);
      return;
    }
    const { StreetSound } = await import("./sound");
    const s = new StreetSound();
    s.setNight(isNight());
    s.setActive(active());
    s.startAmbient();
    if (crossing) s.bell(true);
    sound.current = s;
    setSoundOn(true);
  };

  const buyDrink = (byPassenger = false) => {
    if (vending.current && !byPassenger) return;
    vending.current = true;
    setCanColour(CAN_COLOURS[Math.floor(Math.random() * CAN_COLOURS.length)]);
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
    window.setTimeout(() => (vending.current = false), 3200);
  };

  const onKey = (fn: () => void) => (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fn();
    }
  };
  /** Clicked: riding, the girl rings her bell; walking, she stops to wave */
  const greetGirl = async () => {
    if (isNight()) return;
    const bike = woman.current;
    const person = walker.current;
    if (bike && bike.dataset.out === undefined && bike.dataset.pose === "ride") {
      sound.current?.bikeBell();
      setRing((n) => n + 1);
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
    moving.forEach((a) => a.play());
    girlWaving.current = false;
  };
  const petCat = () => {
    setPet((n) => n + 1);
    sound.current?.cat();
  };

  return (
    <>
      <svg
        ref={root}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="street-life pointer-events-none absolute inset-0 size-full"
        data-crossing={crossing ? "" : undefined}
        data-pet={pet ? "" : undefined}
        data-cat-order="nap-first"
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
              <circle
                className="moth moth-a"
                r={2.6}
                fill="#fff4cf"
                style={{ animationDelay: `${-i * 0.7}s` }}
              />
              <circle
                className="moth moth-b"
                r={2.2}
                fill="#fff4cf"
                style={{ animationDelay: `${-i * 1.1}s` }}
              />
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
          <g
            ref={train}
            className="train"
            style={{ transform: at(TRAIN_IN), visibility: "hidden" }}
          >
            <Train />
          </g>
        </g>
        <image
          href="/images/street-fg-night.webp"
          x={1290}
          y={436}
          width={693}
          height={120}
          className="night-only"
        />
        <image
          href="/images/street-fg-day-v2.webp"
          x={1290}
          y={436}
          width={693}
          height={120}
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
            <g ref={canRef} style={{ opacity: 0 }}>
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

        {/* ---- cat ---- */}
        <g
          className="cat-path"
          onAnimationIteration={(e) => {
            if (e.target !== e.currentTarget || e.animationName !== "cat-path") return;
            const el = root.current;
            // next visit swaps the order: sit first, then nap (or the other way)
            if (el) el.dataset.catOrder = el.dataset.catOrder === "sit-first" ? "nap-first" : "sit-first";
          }}
        >
          <g
            className="cat"
            role="button"
            tabIndex={0}
            aria-label="Pet the cat"
            onClick={petCat}
            onKeyDown={onKey(petCat)}
            onMouseDown={(e) => e.preventDefault()}
          >
            <rect
              x={-12}
              y={CAT_FEET - 64}
              width={96}
              height={70}
              fill="transparent"
              pointerEvents="all"
            />
            <g className="cat-walk">
              <Sprite
                rows={CAT_WALK_BODY}
                palette={CAT_PALETTE}
                px={CAT_PX}
                y={CAT_FEET - 10 * CAT_PX}
              />
              <g className="cat-legs-a">
                <Sprite
                  rows={CAT_WALK_LEGS_A}
                  palette={CAT_PALETTE}
                  px={CAT_PX}
                  y={CAT_FEET - 2 * CAT_PX}
                />
              </g>
              <g className="cat-legs-b">
                <Sprite
                  rows={CAT_WALK_LEGS_B}
                  palette={CAT_PALETTE}
                  px={CAT_PX}
                  y={CAT_FEET - 2 * CAT_PX}
                />
              </g>
            </g>
            {/* two stops each visit: one a sit, the other a nap */}
            {[1, 2].map((stop) => (
              <g key={stop} className={`cat-stop cat-stop-${stop}`}>
                <g className="cat-pose-sit">
                  <g className="cat-tail-a">
                    <Sprite rows={CAT_SIT_A} palette={CAT_PALETTE} px={CAT_PX} x={10} y={CAT_FEET - CAT_SIT_A.length * CAT_PX} />
                  </g>
                  <g className="cat-tail-b">
                    <Sprite rows={CAT_SIT_B} palette={CAT_PALETTE} px={CAT_PX} x={10} y={CAT_FEET - CAT_SIT_B.length * CAT_PX} />
                  </g>
                </g>
                <g className="cat-pose-sleep">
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
              </g>
            ))}
            <g className="cat-happy">
              <Sprite
                rows={CAT_SIT_HAPPY}
                palette={CAT_PALETTE}
                px={CAT_PX}
                x={10}
                y={CAT_FEET - CAT_SIT_HAPPY.length * CAT_PX}
              />
            </g>
            {pet > 0 && (
              <g key={pet} className="cat-heart">
                <Sprite
                  rows={HEART}
                  palette={{ h: "#ff6f91" }}
                  px={3}
                  x={22}
                  y={CAT_FEET - CAT_SIT_A.length * CAT_PX - 26}
                />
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
                data-pose={who === "student" ? "sit" : "away"}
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
                ["stop", RIDE_STOP],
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
                <line x1={20} y1={-62} x2={24} y2={-70} />
                <line x1={26} y1={-58} x2={34} y2={-62} />
                <line x1={14} y1={-64} x2={14} y2={-73} />
              </g>
            )}
            <rect
              className="hit"
              x={-56}
              y={-110}
              width={112}
              height={112}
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
                y={-BASKET.rowFromBottom * WOMAN_PX - 6}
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
                ["sip", WOMAN_SIP],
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
        className="street-sound absolute right-2.5 top-2.5 z-30 grid size-8 place-items-center rounded-full border border-white/15 bg-black/35 text-white/85 backdrop-blur-sm transition-colors hover:bg-black/55 hover:text-white"
      >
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
