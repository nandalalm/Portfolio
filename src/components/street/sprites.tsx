/**
 * Pixel sprites for the banner street, as text rows: one character per pixel,
 * "." is empty. Colours come from a palette per sprite.
 */

type Palette = Record<string, string>;

/**
 * Adds a 1-pixel outline ("K") round a sprite, so small figures read against
 * the busy street. The sprite grows by one pixel on every side.
 */
export function outline(rows: string[], ch = "K"): string[] {
  const h = rows.length + 2;
  const w = Math.max(...rows.map((r) => r.length)) + 2;
  const at = (x: number, y: number) => {
    const c = rows[y - 1]?.[x - 1];
    return c && c !== "." ? c : null;
  };
  return Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => {
      const c = at(x, y);
      if (c) return c;
      return at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ? ch : ".";
    }).join(""),
  );
}

/** Rounds to 2 decimals, to keep the path data short */
const n2 = (v: number) => Math.round(v * 100) / 100;

/**
 * Draws a sprite as one SVG path per colour. Runs of the same colour on a row
 * become one rectangle in that colour's path, so a whole figure is a handful
 * of elements instead of hundreds (the banner has dozens of sprites and frames).
 */
export function Sprite({ rows, palette, px, x = 0, y = 0 }: { rows: string[]; palette: Palette; px: number; x?: number; y?: number }) {
  const paths = new Map<string, string>(); // fill -> path data, in order of first use
  const h = n2(px + 0.4);
  rows.forEach((row, r) => {
    let c = 0;
    while (c < row.length) {
      const fill = palette[row[c]];
      if (!fill) {
        c++;
        continue;
      }
      let end = c + 1;
      while (row[end] === row[c]) end++;
      const w = n2((end - c) * px + 0.4);
      paths.set(fill, (paths.get(fill) ?? "") + `M${n2(x + c * px)} ${n2(y + r * px)}h${w}v${h}h-${w}z`);
      c = end;
    }
  });
  return (
    <>
      {[...paths].map(([fill, d]) => (
        <path key={fill} d={d} fill={fill} />
      ))}
    </>
  );
}

/* ---------- ginger cat ---------- */

export const CAT_PALETTE: Palette = {
  K: "#2a170e", // outline
  o: "#e8913c", // ginger
  s: "#b9611d", // stripes
  w: "#fbe0b6", // chest / muzzle
  p: "#f4a3a3", // inner ear
  n: "#ef7f8a", // nose
  E: "#3a2a14", // eyes (day)
};

/** Side view, facing right. The body is shared; the legs swap between two frames. */
export const CAT_WALK_BODY = [
  "............K..K..",
  "...........KpKKpK.",
  ".K.........KooooK.",
  "KoK........KoEoowK",
  "KoK.KKKKKKKoooonK.",
  ".KoKoosoosoooooK..",
  "..KoosoosoooooK...",
  "..KoowwwwwwwooK...",
];
// Legs stay under the body (columns 2–14), stepping between two positions
export const CAT_WALK_LEGS_A = ["..KoK.....KoK.....", "..KK......KK......"];
export const CAT_WALK_LEGS_B = ["....KoK.....KoK...", "....KK......KK...."];

/** Sitting, facing the viewer: a small head on a slender body, tail straight up behind */
export const CAT_SIT_A = [
  ".K..K.......",
  "KpKKpK......",
  "KooooK......",
  "KEooEK......",
  "KoonoK...K..",
  ".KwwK...KoK.",
  ".KowoK..KoK.",
  "KoowooK.KoK.",
  "KoswsoK.KoK.",
  "KoowooKKoK..",
  "KoooooooK...",
  ".KKKKKKK....",
];
/** The same with the tip of the tail flicked over (swapped in now and then) */
export const CAT_SIT_B = [
  ".K..K.......",
  "KpKKpK......",
  "KooooK......",
  "KEooEK....K.",
  "KoonoK...KoK",
  ".KwwK...KoK.",
  ".KowoK..KoK.",
  "KoowooK.KoK.",
  "KoswsoK.KoK.",
  "KoowooKKoK..",
  "KoooooooK...",
  ".KKKKKKK....",
];
/** Sitting down (and getting up): side-on, head up, chest upright, front leg straight, haunch down; as tall as the sit */
export const CAT_HALF_SIT = [
  ".......K..K..",
  "......KpKKpK.",
  "......KooooK.",
  "......KoEoowK",
  "......KoooonK",
  "....KKoowwKK.",
  "...KosoowK...",
  "..KossoowK...",
  ".KossooowK...",
  ".KoosooKoK...",
  "KoooooooKoK..",
  ".KKKKKKK.K...",
];
/** Petted: eyes squeezed shut */
export const CAT_SIT_HAPPY = CAT_SIT_A.map((r, i) => (i === 3 ? "KKooKK......" : r));

/**
 * Getting ready to sleep, in two steps, with the same slim body as the walk:
 * a crouch (legs folded short, just the paws showing)…
 */
export const CAT_CROUCH = [
  "............K..K..",
  "...........KpKKpK.",
  ".K.........KooooK.",
  "KoK........KoEoowK",
  "KoK.KKKKKKKoooonK.",
  ".KoKoosoosoooooK..",
  "..KoosoosoooooK...",
  "..KoowwwwwwwooK...",
  "...KK......KK.....",
];
/** …then a loaf on the pavement, legs tucked under and the front paws peeking out */
export const CAT_LOAF = [
  "............K..K..",
  "...........KpKKpK.",
  ".K.........KooooK.",
  "KoK........KoEoowK",
  "KoK.KKKKKKKoooonK.",
  ".KoKoosoosoooooK..",
  "..KoosoosoooooK...",
  "..KoowwwwwwwwwwK..",
  "...KKKKKKKKKKKK...",
];

/** Curled up asleep, tail wrapped round the front */
export const CAT_SLEEP = [
  "..K.K..........",
  ".KpKpK.........",
  ".KoooKKKKKKK...",
  "KososooosoooKK.", // eyes shut: two darker lids
  "KooooooosooooK.",
  "KowoooooooooooK",
  ".KsssssooooooK.",
  "..KKKKKKKKKKK..",
];
/** A little pixel "z" that floats up from the sleeping cat */
export const ZED = ["zzzz", "..z.", ".z..", "zzzz"];

export const HEART = [".hh.hh.", "hhhhhhh", "hhhhhhh", ".hhhhh.", "..hhh..", "...h..."];

/* ---------- crow ---------- */

export const CROW_PALETTE: Palette = { k: "#17161d", b: "#34323f", e: "#8d8a98", y: "#4a4656" };
/** Perched upright: head up, beak forward, tail angled down behind the wire, feet on it */
export const CROW_PERCHED = [
  "....kkk..",
  "...kkekyy",
  "...kkkk..",
  "..kkkkk..",
  ".kkkkkkk.",
  ".kkkbkkk.",
  ".kkbbkkk.",
  "..kkkkk..",
  ".kk.y.y..",
  "kk..y.y..",
];
export const CROW_FLY_UP = ["k.......k", "kk.....kk", ".kkk.kkk.", "..kkkkeyy", "...kkk...", "..kk....."];
export const CROW_FLY_DOWN = ["....kk...", "..kkkkeyy", ".kkkkkkk.", "kk.kkk.kk", "k..kk...k", ".kk......"];

/* ---------- people (day only) ---------- */

/** Checks every row of a sprite has the same width (catches typos in the pixel art) */
function rows(name: string, r: string[]): string[] {
  const w = r[0].length;
  r.forEach((row, i) => {
    if (row.length !== w) throw new Error(`sprite ${name}: row ${i} is ${row.length} wide, expected ${w}`);
  });
  return r;
}

export const WOMAN_PALETTE: Palette = {
  K: "#241a1c",
  h: "#3a2420", // hair
  s: "#f0c39b", // skin
  S: "#c08c68", // her far leg and hand, in shadow
  E: "#2a1a14",
  c: "#e98aa0", // cardigan
  C: "#c86f86", // her far arm, in shadow
  k: "#2f3b66", // skirt
  d: "#5a3a2a", // shoes
  D: "#3f2a1f", // her far shoe
  r: "#d8433b", // the can she bought
  // her bicycle (a small city bike with a front basket)
  f: "#8fd3c0", // frame
  o: "#26262e", // tyres
  p: "#b9bec8", // spokes
  x: "#7f8590", // hubs
  H: "#3b3b45", // handlebar
  q: "#5a4034", // saddle
  T: "#c7ccd4", // basket wire
  m: "#9aa1ad", // basket mesh
};
const WOMAN_HEAD = [
  "...hhhh...",
  "..hhhhhh..",
  "..hhhhhs..",
  "..hhhsss..",
  "..hhhsEs..",
  "..hhhsss..",
  "..hhh.s...",
  "....ss....",
];
const SKIRT = ["...kkkkk..", "..kkkkkk..", "..kkkkkkk."];
// torso (a plain cardigan) and skirt; the front arm swings as she walks
const TORSO_ARM_FWD = ["...cccc...", "..cccccc..", "..ccccccc.", "..cccccs..", "..ccccc...", "..ccccc...", ...SKIRT];
const TORSO_ARM_DOWN = ["...cccc...", "..cccccc..", "..cccccc..", "..cccccc..", "..cccccs..", "..ccccc...", ...SKIRT];
// arm stretched out to press the machine's button
const TORSO_REACH = ["...cccc...", "..cccccc..", "..ccccccss", "..ccccc...", "..ccccc...", "..ccccc...", ...SKIRT];
const withCan = (torso: string[], row: number) =>
  torso.map((r, i) => (i === row ? r.slice(0, 8) + "rr" : r));
const LEGS_STRIDE = ["...s...s..", "...s...s..", "..s.....s.", "..s.....s.", ".dd.....dd"];
const LEGS_TOGETHER = ["....s.s...", "....s.s...", "....s.s...", "....s.s...", "...dd.dd.."];
// standing at her bike: the far leg (shaded) just behind the near one, so the
// bike doesn't show through between them
const LEGS_CLOSED = ["....sS....", "....sS....", "....sS....", "....sS....", "...ddDd..."];
const woman = (name: string, torso: string[], legs: string[]) => outline(rows(name, [...WOMAN_HEAD, ...torso, ...legs]));
export const WOMAN_WALK_A = woman("woman a", TORSO_ARM_FWD, LEGS_STRIDE);
export const WOMAN_WALK_B = woman("woman b", TORSO_ARM_DOWN, LEGS_TOGETHER);
export const WOMAN_CAN_A = woman("woman can a", withCan(TORSO_ARM_FWD, 3), LEGS_STRIDE);
export const WOMAN_CAN_B = woman("woman can b", withCan(TORSO_ARM_DOWN, 4), LEGS_TOGETHER);
export const WOMAN_REACH = woman("woman reach", TORSO_REACH, LEGS_TOGETHER);
/** The same, a button lower: swapped with the one above while she picks a drink */
export const WOMAN_REACH_LOW = woman(
  "woman reach low",
  TORSO_REACH.map((r, i) => (i === 2 ? "..cccccc.." : i === 3 ? "..ccccccss" : r)),
  LEGS_TOGETHER,
);
// her arm raised: no arm hanging at her side
const TORSO_ARM_UP = ["...ccccc..", "..cccccc..", "..cccccc..", "..cccccc..", "..cccccc..", "..ccccc...", ...SKIRT];
const armUp = (hand: [number, number][], extra: [number, number, string][] = []) =>
  outline(
    rows("woman arm up", [
      ...WOMAN_HEAD.map((r, y) =>
        [...r.padEnd(11, ".")]
          .map((c, x) => (hand.some(([hx, hy]) => hx === x && hy === y) ? "s" : extra.find(([ex, ey]) => ex === x && ey === y)?.[2] ?? c))
          .join(""),
      ),
      ...TORSO_ARM_UP.map((r) => r.padEnd(11, ".")),
      ...LEGS_TOGETHER.map((r) => r.padEnd(11, ".")),
    ]),
  );
/** Waving: the hand goes up, then tips outwards */
export const WOMAN_WAVE_A = armUp([[9, 2], [9, 3]], [[9, 4, "c"], [8, 5, "c"], [8, 6, "c"], [8, 7, "c"]]);
export const WOMAN_WAVE_B = armUp([[10, 1], [10, 2]], [[10, 3, "c"], [9, 4, "c"], [9, 5, "c"], [8, 6, "c"], [8, 7, "c"]]);
/** Crouching to take the can out of the tray */
export const WOMAN_BEND = outline(
  rows("woman bend", [
    "......hhhh..",
    ".....hhhhhh.",
    ".....hhhhhs.",
    ".....hhhsss.",
    ".....hhhsEs.",
    "....cchhsss.",
    "...ccccc....",
    "..ccccccccs.",
    "..ccccccc.s.",
    "..cccccc..s.",
    "..cckkkk....",
    "..kkkkkkk...",
    "..kkkkkkk...",
    "...ss.ss....",
    "...ss..ss...",
    "..dd...dd...",
  ]),
);

/* ---------- the bicycle and the girl riding it ---------- */

type Grid = string[][];
const blank = (w: number, h: number): Grid => Array.from({ length: h }, () => Array(w).fill("."));
const put = (g: Grid, x: number, y: number, c: string) => {
  if (y >= 0 && y < g.length && x >= 0 && x < g[0].length) g[y][x] = c;
};
/** A pixel line (Bresenham) */
const line = (g: Grid, x0: number, y0: number, x1: number, y1: number, c: string) => {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    put(g, x0, y0, c);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
};
const stamp = (g: Grid, rows: string[], x: number, y: number) =>
  rows.forEach((row, r) => [...row].forEach((c, i) => c !== "." && put(g, x + i, y + r, c)));
const asRows = (g: Grid) => g.map((r) => r.join(""));

/*
 * A small bike, sized to her: the saddle sits at her hip height, so on it
 * she keeps the same head, torso, skirt and one-pixel legs as when she walks.
 * Every frame below is the same 26×26 grid with the bike in the same place.
 */
const BIKE_W = 26;
const BIKE_H = 26;
const GROUND = BIKE_H - 1;
const HUB_Y = GROUND - 3;
const SADDLE_Y = GROUND - 8;
const CRANK: [number, number] = [11, GROUND - 3];
const WHEEL = ["..ooo..", ".o...o.", "o..p..o", "o.pxp.o", "o..p..o", ".o...o.", "..ooo.."];
function drawBike(g: Grid) {
  for (const hub of [5, 19]) stamp(g, WHEEL, hub - 3, HUB_Y - 3);
  line(g, 5, HUB_Y, CRANK[0], CRANK[1], "f"); // chainstay
  line(g, CRANK[0], CRANK[1], 9, SADDLE_Y + 1, "f"); // seat tube
  line(g, 9, SADDLE_Y + 2, 5, HUB_Y, "f"); // seat stay
  line(g, CRANK[0], CRANK[1], 15, GROUND - 5, "f"); // low step-through tube
  line(g, 15, GROUND - 5, 17, SADDLE_Y + 1, "f");
  line(g, 17, SADDLE_Y + 1, 19, HUB_Y, "f"); // fork
  line(g, 17, SADDLE_Y, 17, SADDLE_Y - 1, "H"); // stem
  line(g, 15, SADDLE_Y - 1, 17, SADDLE_Y - 1, "H"); // handlebar
  line(g, 7, SADDLE_Y, 10, SADDLE_Y, "q"); // saddle
  // front basket
  for (let y = SADDLE_Y - 2; y <= SADDLE_Y + 1; y++)
    for (let x = 18; x <= 22; x++) put(g, x, y, y === SADDLE_Y - 2 || y === SADDLE_Y + 1 || x === 18 || x === 22 ? "T" : "m");
}
/** The bike with her drawn over it (she's outlined, the bike isn't, so the tyres stay thin) */
function onBike(girl: Grid) {
  const g = blank(BIKE_W, BIKE_H);
  drawBike(g);
  outline(asRows(girl)).forEach((row, y) => [...row].forEach((c, x) => c !== "." && put(g, x - 1, y - 1, c)));
  return asRows(g);
}

const HIP: [number, number] = [9, SADDLE_Y - 1];
const THIGH = 3;
const SHIN = 5;
/** Knee position for a foot on a pedal: two-bone leg, knee bent forwards */
function knee(foot: [number, number]): [number, number] {
  const [hx, hy] = HIP;
  const [fx, fy] = foot;
  const d = Math.min(Math.hypot(fx - hx, fy - hy), THIGH + SHIN - 0.01);
  const a = (THIGH * THIGH - SHIN * SHIN + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, THIGH * THIGH - a * a));
  const ux = (fx - hx) / d;
  const uy = (fy - hy) / d;
  const px = hx + a * ux;
  const py = hy + a * uy;
  // of the two solutions, the one further forward (bigger x)
  const k1: [number, number] = [px + h * uy, py - h * ux];
  const k2: [number, number] = [px - h * uy, py + h * ux];
  return (k1[0] > k2[0] ? k1 : k2).map(Math.round) as [number, number];
}
const pedalAt = (a: number): [number, number] => [Math.round(CRANK[0] + 2 * Math.cos(a)), Math.round(CRANK[1] + 2 * Math.sin(a))];
/** A one-pixel leg from her hip to a foot on a pedal */
const leg = (g: Grid, foot: [number, number], c: string) => {
  const k = knee(foot);
  line(g, HIP[0], HIP[1], k[0], k[1], c);
  line(g, k[0], k[1], foot[0], foot[1], c);
  put(g, foot[0], foot[1], "d");
  put(g, foot[0] + 1, foot[1], "d");
};

/** Sitting on the saddle, both hands on the bars (the far arm in shadow, just behind the near one) */
function seated(legs: (g: Grid) => void) {
  const g = blank(BIKE_W, BIKE_H);
  const top = HIP[1] - 2 - 6 - WOMAN_HEAD.length;
  legs(g);
  line(g, 10, top + 9, 14, top + 13, "C");
  put(g, 15, top + 13, "S");
  stamp(g, WOMAN_HEAD, 4, top);
  stamp(g, TORSO_ARM_UP.slice(0, 6), 4, top + 8);
  stamp(g, ["..kkkkkk..", "..kkkkkkk.", "...kkkkkk."], 4, top + 14); // skirt over the saddle and her lap
  line(g, 11, top + 10, 14, top + 13, "c");
  put(g, 15, top + 14, "s");
  return onBike(g);
}
/** Standing at the bike, both hands on the bars; her whole body is drawn over it */
function standing(legs: string[]) {
  const g = blank(BIKE_W, BIKE_H);
  const x = 3;
  const top = GROUND - 21;
  line(g, x + 6, top + 10, 14, SADDLE_Y - 1, "C");
  put(g, 15, SADDLE_Y - 1, "S");
  stamp(g, WOMAN_HEAD, x, top);
  stamp(g, TORSO_ARM_UP.slice(0, 6), x, top + 8);
  stamp(g, SKIRT, x, top + 14);
  stamp(g, legs, x, top + 17);
  line(g, x + 7, top + 10, 14, SADDLE_Y - 1, "c");
  put(g, 15, SADDLE_Y - 1, "s");
  return onBike(g);
}

/** Pedalling: the cranks go round in four steps, far leg in shadow on the opposite pedal */
export const RIDE_FRAMES = [0, 1, 2, 3].map((n) =>
  seated((g) => {
    const a = (n * Math.PI) / 2;
    leg(g, pedalAt(a + Math.PI), "S");
    leg(g, pedalAt(a), "s");
  }),
);
/** Getting off (and, in reverse, back on): a foot down while still seated… */
export const RIDE_FOOT_DOWN = seated((g) => {
  leg(g, pedalAt(0), "S");
  line(g, HIP[0] - 1, HIP[1], HIP[0] - 3, GROUND - 1, "s");
  put(g, HIP[0] - 4, GROUND, "d");
  put(g, HIP[0] - 3, GROUND, "d");
});
/** …up off the saddle, lifting her far leg back over the low frame… */
export const RIDE_LEG_OVER = standing(["....s.....", "....s.SS..", "....s...D.", "....s.....", "...dd....."]);
/** …then standing beside it, hands still on the bars */
export const RIDE_BESIDE = standing(LEGS_CLOSED);
/** The bike on its stand, for when she walks off */
export const BIKE_PARKED = (() => {
  const g = blank(BIKE_W, BIKE_H);
  drawBike(g);
  return asRows(g);
})();
/** Where her can goes in the basket (columns from the left, rows from the bottom) */
export const BASKET = { col: 19, rowFromBottom: BIKE_H - (SADDLE_Y - 3) };
/** Standing beside the bike, she's this many pixels left of its middle (where she starts walking from) */
export const BESIDE_OFFSET = -5;

/* ---------- the people who wait on the station bench and catch the train ---------- */

/** A copy of a sprite with some pixels changed: each change is [column, row, character] */
const paint = (base: string[], pixels: [number, number, string][]) => {
  const g = base.map((r) => [...r]);
  pixels.forEach(([x, y, c]) => {
    if (g[y] && x < g[y].length) g[y][x] = c;
  });
  return g.map((r) => r.join(""));
};
const swapRows = (base: string[], changes: Record<number, string>) =>
  base.map((r, i) => (changes[i] ?? r).padEnd(r.length, "."));
/** The head bowed one pixel: everything above the neck moves down, the neck row goes */
const bow = (base: string[], headRows: number) => [
  ".".repeat(base[0].length),
  ...base.slice(0, headRows - 1),
  ...base.slice(headRows),
];
const frames = <T extends string>(name: string, f: Record<T, string[]>) =>
  Object.fromEntries(Object.entries(f).map(([k, v]) => [k, outline(rows(`${name} ${k}`, v as string[]))])) as Record<T, string[]>;

export const OLD_MAN_PALETTE: Palette = {
  K: "#211d1a",
  g: "#dcd8d0", // grey hair
  s: "#e8bb92",
  E: "#3a2a1e",
  G: "#5a4a3c", // glasses frames
  L: "#d3e2e8", // lenses
  j: "#8a9563", // jacket
  t: "#55566a", // trousers
  d: "#2e2620", // shoes
  N: "#f3efe4", // newspaper
  n: "#9b958a", // print
  F: "#d6d0c2", // the fold
  m: "#b06a52", // mouth
  c: "#b8473a", // tea cup (a thermos lid)
  C: "#e3d8c6", // its rim
  O: "#e2b23c", // pocket watch
};
const MAN_W = 20;
const man = (r: string[]) => r.map((row) => row.padEnd(MAN_W, "."));
/** Sitting on the bench, a little turned towards us, with glasses */
const MAN_HEAD = ["...gggg", "..gggggg", "..gsssss", "..GLGGLG", "..sssss", "...smms", "....ss"];
const MAN_LEGS = [".tttttttttt", ".tttttttttt", ".......tt.tt", ".......tt.tt", ".......tt.tt", "......ddd.ddd"];
/** The paper held up at the chest */
const MAN_READING = man([
  ...MAN_HEAD.slice(0, 5),
  "...smms..NNN.NNN",
  "....ss..NNNNFNNNN",
  "..jjjjjsNnnNFNnnN",
  ".jjjjjjjNNNNFNNNN",
  ".jjjjjjjNnnNFNnnN",
  ".jjjjjjjNNNNFNNNN",
  ".jjjjjjjNnnNFNnnN",
  ".jjjjjjj.NNNFNNN",
  ...MAN_LEGS,
]);
/** The paper folded on his lap, hands on it */
const MAN_PAPER_DOWN = man([
  ...MAN_HEAD,
  "..jjjjjj",
  ".jjjjjjjj",
  ".jjjjjjjj",
  ".jjjjjjjj",
  ".jjjjjjjss",
  ".jjjNNNNNNN",
  ...MAN_LEGS,
]);
/** His tea cup, standing on the bench beside him */
const withCup = (r: string[]) =>
  paint(r, [
    [18, 12, "C"],
    [19, 12, "C"],
    [18, 13, "c"],
    [19, 13, "c"],
    [18, 14, "c"],
    [19, 14, "c"],
  ]);
const MAN_SIP_BODY = ["..jjjjjjs", ".jjjjjjjj", ".jjjjjjjj", ".jjjjjjjj", ".jjjjjjjj", ".jjjNNNNNNN"];
export const OLD_MAN_FRAMES = frames("man", {
  read: withCup(MAN_READING),
  // a page turn: the corner lifts, the page stands up, falls over
  lift: withCup(swapRows(MAN_READING, { 4: "..sssss.......NN", 5: "...smms..NNN.NNN" })),
  half: withCup(swapRows(MAN_READING, { 3: "..GLGGLG....N", 4: "..sssss.....N", 5: "...smms..NNNNNNN" })),
  over: withCup(swapRows(MAN_READING, { 4: "..sssss..NN", 5: "...smms..NNNNNNN" })),
  // paper lowered to his lap (clicked, or getting ready for the train), and a slow nod
  lower: withCup(MAN_PAPER_DOWN),
  nod: withCup(bow(MAN_PAPER_DOWN, 7)),
  // dozing: head bowed, eyes shut; woken with a start, glasses slipped down his nose
  doze: withCup(bow(swapRows(MAN_PAPER_DOWN, { 3: "..GGGGGG" }), 7)),
  startle: withCup(swapRows(MAN_READING, { 3: "..sEssEs", 4: "..GsGGsG" })),
  // a sip of tea, and the cup raised to whoever clicked him
  sip: man([...MAN_HEAD.slice(0, 5), "...smmsCC", "....ss.cc", ...MAN_SIP_BODY, ...MAN_LEGS]),
  cheers: man([
    ...MAN_HEAD.slice(0, 3),
    "..GLGGLG.CC",
    "..sssss..cc",
    "...smms..s",
    "....ss..j",
    "..jjjjjjj",
    ...MAN_SIP_BODY.slice(1),
    ...MAN_LEGS,
  ]),
  // a look at his pocket watch
  watch: withCup(
    bow(
      paint(MAN_PAPER_DOWN, [
        [8, 9, "s"],
        [9, 9, "O"],
        [9, 10, "O"],
        [8, 10, "s"],
      ]),
      7,
    ),
  ),
});
export type OldManFrame = keyof typeof OLD_MAN_FRAMES;
/** Steam over the cup (drawn on its own so it can drift) */
export const STEAM = ["v.", ".v", "v."];
/** Where the cup's steam starts, in the sitting frames' pixels (after the outline) */
export const CUP = { col: 19, row: 10 };

const OLD_MAN_STAND = [
  "..ggg...",
  ".gggggg.",
  ".gssss..",
  ".gsGLG..",
  "..ssss..",
  "...ss...",
  "..jjjj..",
  ".jjjjjj.",
  ".jjjjjjN",
  ".jjjjjjN",
  ".jjjjjs.",
  ".jjjjj..",
  "..tttt..",
  "..tttt..",
];
const MAN_LEGS_STRIDE = ["..t..t..", "..t..t..", ".t....t.", ".t....t.", ".dd...dd"];
const MAN_LEGS_TOGETHER = ["...tt...", "...tt...", "...tt...", "...tt...", "..dddd.."];
export const OLD_MAN_WALK_A = outline(rows("man walk a", [...OLD_MAN_STAND, ...MAN_LEGS_STRIDE]));
export const OLD_MAN_WALK_B = outline(rows("man walk b", [...OLD_MAN_STAND, ...MAN_LEGS_TOGETHER]));
/** Just stood up, a hand on the small of his back */
export const OLD_MAN_RISE = outline(rows("man rise", paint([...OLD_MAN_STAND, ...MAN_LEGS_TOGETHER], [[0, 10, "s"]])));

export const STUDENT_PALETTE: Palette = {
  K: "#15151c",
  h: "#1c1a22", // black hair
  s: "#f1c9a0",
  E: "#221a16",
  u: "#2f3a5a", // school uniform
  g: "#3f4250", // trousers
  d: "#20202a",
  R: "#f6f3ec", // rice
  N: "#1f2b26", // nori
  p: "#f2a0a0", // pink cheeks
  b: "#6d4a2e", // school bag
  m: "#b5705a", // mouth
};
const STU_W = 16;
const stu = (r: string[]) => r.map((row) => row.padEnd(STU_W, "."));
const STU_HEAD = ["...hhhh", "..hhhhhh", "..hhssss", "..hsEsEs", "..hsssss", "...smmss", "....ss"];
const STU_LEGS = [".gggggggggg", ".gggggggggg", ".......gg.gg", ".......gg.gg", ".......gg.gg", "......ddd.ddd"];
const STU_BODY = [".uuuuuuuu", ".uuuuuuuu", ".uuuuuuuu", ".uuuuuuuu"];
/** Sitting with his hands together at his chest */
const STU_BASE = stu([...STU_HEAD, "..uuuuuu", ".uuuuuuuss", ...STU_BODY, ...STU_LEGS]);
/** An onigiri, getting smaller bite by bite (rice R, nori N) */
const ONIGIRI: Record<number, string[]> = {
  3: [".RR.", "RRRR", "NNNN"],
  2: ["....", ".RRR", "NNNN"],
  1: ["....", "...R", "..NN"],
};
const stampOn = (base: string[], sprite: string[], x: number, y: number) =>
  paint(
    base,
    sprite.flatMap((row, r) => [...row].flatMap((c, i): [number, number, string][] => (c === "." ? [] : [[x + i, y + r, c]]))),
  );
/** Held at his chest, with a chewing (open) or closed mouth */
const holding = (n: number, mouth = "...smmss") => {
  const b = swapRows(STU_BASE, { 5: mouth });
  return n ? stampOn(b, ONIGIRI[n], 9, 6) : b;
};
/** Raised to his mouth for a bite */
const biting = (n: number) => stampOn(paint(swapRows(STU_BASE, { 7: "..uuuuuus", 8: ".uuuuuuuu" }), [[8, 7, "s"]]), ONIGIRI[n], 6, 4);
export const STUDENT_FRAMES = frames("student", {
  // empty-handed (between onigiri, and getting up for the train)
  base: STU_BASE,
  hold3: holding(3),
  bite3: biting(3),
  chew2: holding(2, "...sEmss"),
  hold2: holding(2),
  bite2: biting(2),
  chew1: holding(1, "...sEmss"),
  hold1: holding(1),
  bite1: biting(1),
  chew0: holding(0, "...sEmss"),
  // all gone: eyes squeezed shut, pink cheeks, a big smile
  happy: swapRows(STU_BASE, { 3: "..hshshs", 4: "..hpsssp", 5: "...smmms" }),
  // a yawn and a stretch, arms over his head
  stretch: stu([
    ".s......s",
    ".u.hhhh.u",
    ".uhhhhhhu",
    ".uhhssssu",
    ".uhsEsEsu",
    ".uhsssssu",
    ".u.sEEssu",
    ".u..ss..u",
    "..uuuuuu",
    ".uuuuuuuu",
    ...STU_BODY,
    ...STU_LEGS,
  ]),
  // looking up with his mouth full and waving (two frames, swapped back and forth)
  waveA: stu([
    "...hhhh",
    "..hhhhhh",
    "..hhssss",
    "..hsEsEs.s",
    "..hpsssp.s",
    "...ssmss.u",
    "....ss...u",
    "..uuuuuuu",
    ".uuuuuuuu",
    ...STU_BODY,
    ...STU_LEGS,
  ]),
  waveB: stu([
    "...hhhh",
    "..hhhhhh",
    "..hhssss..s",
    "..hsEsEs..s",
    "..hpsssp.u",
    "...ssmss.u",
    "....ss...u",
    "..uuuuuuu",
    ".uuuuuuuu",
    ...STU_BODY,
    ...STU_LEGS,
  ]),
});
export type StudentFrame = keyof typeof STUDENT_FRAMES;
const STUDENT_STAND = [
  "..hhh...",
  ".hhhhhh.",
  ".hhsss..",
  ".hssEs..",
  "..ssss..",
  "...ss...",
  "..uuuu..",
  "buuuuuu.",
  "buuuuuu.",
  "buuuuus.",
  ".uuuuu..",
  ".uuuuu..",
  "..gggg..",
  "..gggg..",
];
const STU_LEGS_STRIDE = ["..g..g..", "..g..g..", ".g....g.", ".g....g.", ".dd...dd"];
const STU_LEGS_TOGETHER = ["...gg...", "...gg...", "...gg...", "...gg...", "..dddd.."];
export const STUDENT_WALK_A = outline(rows("student walk a", [...STUDENT_STAND, ...STU_LEGS_STRIDE]));
export const STUDENT_WALK_B = outline(rows("student walk b", [...STUDENT_STAND, ...STU_LEGS_TOGETHER]));

/* ---------- drink can ---------- */

export const CAN = ["sss", "rrr", "rwr", "rrr", "sss"];

/* ---------- night: the office worker off the last train ---------- */

export const WORKER_PALETTE: Palette = {
  K: "#1a1820",
  h: "#22202a", // hair
  s: "#e8bd96",
  E: "#2a1a14",
  u: "#343a4e", // suit
  v: "#2b3042", // his near sleeve, a shade darker
  w: "#e9e7e2", // shirt
  t: "#8e3030", // tie
  g: "#2a2f40", // trousers
  G: "#20253a", // the far leg, in shadow
  d: "#151318", // shoes
  B: "#6a4428", // briefcase
  b: "#4a2e1a", // its handle
  c: "#b0823e", // the coffee can
  C: "#e7cf9a", // its rim
};
// a grown man, facing right: about 85% of the vending machine's height
const WK_HEAD = [
  "....hhhh....",
  "...hhhhhhh..",
  "..hhhhhhhh..",
  "..hhhhsss...",
  "..hhhssEs...",
  "...hssssss..",
  "....sssss...",
  ".....sss....",
];
const WK_JACKET = [
  "....uwwtu...",
  "...uuwwtuu..",
  "...uuuwtuuu.",
  "...uuuutuuu.",
  "...uuuuuuuu.",
  "...uuuuuuuu.",
  "...uuuuuuu..",
  "...uuuuuuu..",
  "...uuuuuuu..",
  "...uuuuuuu..",
];
const WK_TORSO = [...WK_JACKET, "...ggggggg.."];
const WK_H = 31;
const WK_W = 14;
const WK_HIP = WK_HEAD.length + WK_TORSO.length;
/** One standing or walking pose: legs as lines from the hip to each foot (the far one shaded), the near arm, a prop */
function workerPose({
  near = [8, 0],
  far = [4, 0],
  arm = [9, 19],
  reach = false,
  coffee = false,
}: { near?: [number, number]; far?: [number, number]; arm?: [number, number]; reach?: boolean; coffee?: boolean }) {
  const g = blank(WK_W, WK_H);
  const ground = WK_H - 1;
  const leg = ([fx, bend]: [number, number], c: string) => {
    const knee: [number, number] = [Math.round((6 + fx) / 2 + bend), Math.round((WK_HIP + ground - 1) / 2)];
    for (const dx of [0, 1]) {
      line(g, 6 + dx, WK_HIP, knee[0] + dx, knee[1], c);
      line(g, knee[0] + dx, knee[1], fx + dx, ground - 1, c);
    }
    put(g, fx, ground, "d");
    put(g, fx + 1, ground, "d");
    put(g, fx + 2, ground, "d");
  };
  leg(far, "G");
  stamp(g, WK_HEAD, 0, 0);
  stamp(g, WK_TORSO, 0, WK_HEAD.length);
  leg(near, "g");
  const shoulder: [number, number] = [7, WK_HEAD.length + 2];
  if (reach) {
    line(g, shoulder[0], shoulder[1], 12, shoulder[1] + 2, "v");
    put(g, 13, shoulder[1] + 2, "s");
    return outline(asRows(g));
  }
  line(g, shoulder[0], shoulder[1], arm[0], arm[1], "v");
  const hand: [number, number] = [arm[0], arm[1] + 1];
  put(g, hand[0], hand[1], "s");
  if (coffee) {
    put(g, hand[0] + 1, hand[1] - 1, "C");
    put(g, hand[0] + 1, hand[1], "c");
    put(g, hand[0] + 1, hand[1] + 1, "c");
  } else {
    // the briefcase, hanging from his hand
    for (let y = 0; y < 3; y++) for (let x = -2; x < 2; x++) put(g, hand[0] + x, hand[1] + 1 + y, y === 0 && x === -1 ? "b" : "B");
  }
  return outline(asRows(g));
}
// a four-step walk: legs apart, passing, apart the other way, passing; the arm swings against the legs
const STEPS: { near: [number, number]; far: [number, number]; arm: [number, number] }[] = [
  { near: [10, 1], far: [2, 1], arm: [6, 18] },
  { near: [7, 0], far: [5, 0], arm: [8, 19] },
  { near: [2, 1], far: [10, 1], arm: [10, 18] },
  { near: [5, 0], far: [7, 0], arm: [8, 19] },
];
export const WORKER_STAND = workerPose({});
export const WORKER_WALK = STEPS.map((step) => workerPose(step));
export const WORKER_REACH = workerPose({ reach: true });
/** Walking (and standing) with the hot coffee in his hand */
export const WORKER_COFFEE = workerPose({ coffee: true, arm: [10, 18] });
export const WORKER_COFFEE_WALK = STEPS.map((step) => workerPose({ ...step, coffee: true, arm: [10, 18] }));
/** Where the coffee can is in the coffee poses (for its steam), in pixels after the outline */
export const WORKER_CAN = { col: 12, row: 19 };
/** Bending at the knees for the can in the tray */
export const WORKER_BEND = (() => {
  const g = blank(WK_W + 2, WK_H);
  const ground = WK_H - 1;
  stamp(g, WK_HEAD, 3, 7);
  stamp(g, WK_JACKET.slice(0, 8), 1, 16);
  for (const dx of [0, 1]) {
    line(g, 4 + dx, 23, 9 + dx, 27, "G");
    line(g, 9 + dx, 27, 6 + dx, ground - 1, "G");
    line(g, 5 + dx, 23, 10 + dx, 27, "g");
    line(g, 10 + dx, 27, 8 + dx, ground - 1, "g");
  }
  for (let x = 6; x <= 10; x++) put(g, x, ground, "d");
  line(g, 9, 18, 13, 26, "v");
  put(g, 14, 27, "s");
  for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) put(g, x, 22 + y, y === 0 && x === 1 ? "b" : "B");
  return outline(asRows(g));
})();

/* ---------- night: the owl on the wire ---------- */

export const OWL_PALETTE: Palette = { K: "#1d150e", b: "#7b5a3a", B: "#5b4029", c: "#d8c39e", Y: "#f3cc4f", n: "#e19b3a", f: "#c58a3a" };
export const OWL = [
  ".K......K.",
  ".KbK..KbK.",
  "KbbbbbbbbK",
  "KbYYbbYYbK",
  "KbYKbbKYbK",
  "KbbbnnbbbK",
  "KBbcccbbBK",
  "KBcbcbcbBK",
  ".KBcccbBK.",
  "..KBccBK..",
  "...fKKf...",
];
/** Eyes shut for a blink */
export const OWL_BLINK = OWL.map((r, i) => (i === 3 ? "KbbbbbbbbK" : i === 4 ? "KbKKbbKKbK" : r));
/** Hooting: beak open, chest puffed */
export const OWL_HOOT = [
  ".K......K.",
  ".KbK..KbK.",
  "KbbbbbbbbK",
  "KbYYbbYYbK",
  "KbYKbbKYbK",
  "KbbbnnbbbK",
  "KBbcKKcbBK",
  "KBcccccbBK",
  "KBcbcbcbBK",
  ".KBcccbBK.",
  "...fKKf...",
];
/** In flight: wings up, then down (four columns of wing either side of its body) */
const owlWings = (left: string[]) => {
  const l = left.map((r) => r.padEnd(4, "."));
  return OWL.map((row, i) => l[i] + row + [...l[i]].reverse().join(""));
};
export const OWL_FLY_UP = owlWings(["K...", "KBK.", ".KBK", ".KBB", "..KB", "...K", "", "", "", "", ""]);
export const OWL_FLY_DOWN = owlWings(["", "", "", "", "", "...K", "..KB", ".KBB", ".KBK", "KBK.", "K..."]);
/**
 * Its head turned to our left, or to our right (the body stays facing us): the
 * face swings round to that side, eyes closer together, ear tufts following
 */
const OWL_HEAD_LEFT = ["K......K..", "KbK..KbK..", "KbbbbbbbbK", "KYYbYYbbbK", "KYKbKYbbbK", "KbnnbbbbbK"];
const mirrorRow = (r: string) => [...r].reverse().join("");
export const OWL_LOOK_L = [...OWL_HEAD_LEFT, ...OWL.slice(6)];
export const OWL_LOOK_R = [...OWL_HEAD_LEFT.map(mirrorRow), ...OWL.slice(6)];
/** Head swivelled right round: the back of its head */
export const OWL_TURN = OWL.map((r, i) => (i === 3 ? "KbbBbbBbbK" : i === 4 ? "KbbbBBbbbK" : i === 5 ? "KbbbbbbbbK" : r));

/* ---------- night: the office worker's scooter (from the user's own artwork) ---------- */

/** Its colours, as drawn */
export const SCOOTER_PALETTE: Palette = {
  W: "#f7f6f2",
  a: "#242122",
  b: "#f7d929",
  c: "#761b18",
  d: "#e77d7e",
  e: "#c92f2f",
  f: "#373736",
  g: "#e4dddc",
  h: "#b2b2b0",
  i: "#a82321",
  j: "#525152",
};
/**
 * The scooter, facing left (the way he rides), in three frames: only the wheel
 * hubs change, a darker mark stepping round them, so the wheels turn
 */
export const SCOOTER_FRAMES: string[][] = [
  [
    "...........a......................",
    "..........a.......................",
    ".......aaaaa......................",
    "......abcdeea.....................",
    "......abcdefaa....................",
    ".......aaaeeffa...................",
    ".........accaa....................",
    "........adea....aaaaaaaaaaaa......",
    "........adea...aWWWWWWWWWWWWa.....",
    ".......adea....agggggggggggga.....",
    "......acdea....ahhhhhhhhhhhiia....",
    ".....adcdea.....aadeeeeeeeeiiiaa..",
    ".....aecdea.......adeeccccceiiiba.",
    "..aaaccceeia......adecdddddcciia..",
    ".addeeiiceia......adcdeeeeeiiciia.",
    "adeeeeeieceea.....adcdeeeeeeeicia.",
    "aacccceeeiceiaaaaadicdeeccccieicia",
    "..ajffceiiceiiddddicdeeeeeeeeiicia",
    ".ajfjhaciieaaaaaaaicdeeeeeeeiiicia",
    ".ajhjjhfcaa.......aaaccccccccaaa..",
    ".ajfhjffa............ajajhfaa.....",
    "..ajjafa..............ajjfaa......",
    "...aaaa................aaaa.......",
  ],
  [
    "...........a......................",
    "..........a.......................",
    ".......aaaaa......................",
    "......abcdeea.....................",
    "......abcdefaa....................",
    ".......aaaeeffa...................",
    ".........accaa....................",
    "........adea....aaaaaaaaaaaa......",
    "........adea...aWWWWWWWWWWWWa.....",
    ".......adea....agggggggggggga.....",
    "......acdea....ahhhhhhhhhhhiia....",
    ".....adcdea.....aadeeeeeeeeiiiaa..",
    ".....aecdea.......adeeccccceiiiba.",
    "..aaaccceeia......adecdddddcciia..",
    ".addeeiiceia......adcdeeeeeiiciia.",
    "adeeeeeieceea.....adcdeeeeeeeicia.",
    "aacccceeeiceiaaaaadicdeeccccieicia",
    "..ajffceiiceiiddddicdeeeeeeeeiicia",
    ".ajfhjaciieaaaaaaaicdeeeeeeeiiicia",
    ".ajhjjhfcaa.......aaaccccccccaaa..",
    ".ajfjhffa............ajahjfaa.....",
    "..ajjafa..............ajjfaa......",
    "...aaaa................aaaa.......",
  ],
  [
    "...........a......................",
    "..........a.......................",
    ".......aaaaa......................",
    "......abcdeea.....................",
    "......abcdefaa....................",
    ".......aaaeeffa...................",
    ".........accaa....................",
    "........adea....aaaaaaaaaaaa......",
    "........adea...aWWWWWWWWWWWWa.....",
    ".......adea....agggggggggggga.....",
    "......acdea....ahhhhhhhhhhhiia....",
    ".....adcdea.....aadeeeeeeeeiiiaa..",
    ".....aecdea.......adeeccccceiiiba.",
    "..aaaccceeia......adecdddddcciia..",
    ".addeeiiceia......adcdeeeeeiiciia.",
    "adeeeeeieceea.....adcdeeeeeeeicia.",
    "aacccceeeiceiaaaaadicdeeccccieicia",
    "..ajffceiiceiiddddicdeeeeeeeeiicia",
    ".ajfhhaciieaaaaaaaicdeeeeeeeiiicia",
    ".ajjjjjfcaa.......aaaccccccccaaa..",
    ".ajfhhffa............ajajhfaa.....",
    "..ajjafa..............ajjfaa......",
    "...aaaa................aaaa.......",
  ],
];

/**
 * The office worker riding it, facing left: the same head and suit as on foot,
 * seated, a hand forward on the grip, feet on the floorboard (or the near foot
 * down on the road to stop). Laid over the scooter.
 */
const flipRows = (r: string[]) => r.map((x) => [...x].reverse().join(""));
function scooterRider(footDown: boolean): string[] {
  const g = blank(WK_W, 32);
  stamp(g, flipRows(WK_HEAD), 0, 0);
  stamp(g, flipRows(WK_JACKET.slice(0, 9)), 0, WK_HEAD.length);
  line(g, 4, 11, 0, 13, "v"); // arm forward to the grip
  put(g, 0, 14, "s");
  line(g, 6, 17, 2, 17, "g"); // thigh along the seat
  line(g, 7, 17, 3, 17, "g");
  if (footDown) {
    // the shin angled a little forward, the shoe flat on the road
    line(g, 2, 18, 1, 28, "g");
    line(g, 3, 18, 2, 28, "g");
    put(g, 0, 29, "d");
    put(g, 1, 29, "d");
    put(g, 2, 29, "d");
  } else {
    line(g, 2, 18, 2, 24, "g");
    line(g, 3, 18, 3, 24, "g");
    put(g, 1, 25, "d");
    put(g, 2, 25, "d");
    put(g, 3, 25, "d");
  }
  return outline(asRows(g));
}
export const SCOOTER_RIDER = scooterRider(false);
export const SCOOTER_RIDER_STOP = scooterRider(true);
