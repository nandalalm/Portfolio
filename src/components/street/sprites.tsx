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

/** Draws a sprite as SVG rects, merging runs of the same colour on a row. */
export function Sprite({ rows, palette, px, x = 0, y = 0 }: { rows: string[]; palette: Palette; px: number; x?: number; y?: number }) {
  const rects: React.ReactElement[] = [];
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
      rects.push(<rect key={`${r}-${c}`} x={x + c * px} y={y + r * px} width={(end - c) * px + 0.4} height={px + 0.4} fill={fill} />);
      c = end;
    }
  });
  return <>{rects}</>;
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

/** Sitting, facing the viewer, tail curled round to the right. Two tail frames for a flick. */
const SIT_TOP = [
  ".K.....K.....",
  "KpK...KpK....",
  "KooKKKooK....",
  "KoooooooK....",
  "KoEoooEoK....",
  "KooonoooK....",
  ".KoowwoK.....",
];
const SIT_TOP_HAPPY = [
  ".K.....K.....",
  "KpK...KpK....",
  "KooKKKooK....",
  "KoooooooK....",
  "KoKoooKoK....",
  "KooonoooK....",
  ".KoowwoK.....",
];
const SIT_BOTTOM_A = [
  ".KowwwoK..K..",
  "KoswwwsoK.KoK",
  "KoowwwooK.KoK",
  "KoowwwooKKoK.",
  "KooooooooooK.",
  ".KKKKKKKKKK..",
];
const SIT_BOTTOM_B = [
  ".KowwwoK.....",
  "KoswwwsoK....",
  "KoowwwooK..K.",
  "KoowwwooK.KoK",
  "KooooooooooK.",
  ".KKKKKKKKKK..",
];
export const CAT_SIT_A = [...SIT_TOP, ...SIT_BOTTOM_A];
export const CAT_SIT_B = [...SIT_TOP, ...SIT_BOTTOM_B];
export const CAT_SIT_HAPPY = [...SIT_TOP_HAPPY, ...SIT_BOTTOM_A];

/** Curled up asleep, tail wrapped round the front */
export const CAT_SLEEP = [
  "..K.K..........",
  ".KpKpK.........",
  ".KoooKKKKKKK...",
  "KoKoKooosoooKK.",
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
  E: "#2a1a14",
  c: "#e98aa0", // cardigan
  w: "#f7f2ea", // blouse
  b: "#7a4a2a", // purse strap
  B: "#a8643a", // purse
  k: "#2f3b66", // skirt
  d: "#5a3a2a", // shoes
  r: "#d8433b", // the can she bought
  // her bicycle (a city bike with a front basket)
  f: "#8fd3c0", // frame
  o: "#26262e", // tyres
  p: "#b9bec8", // spokes
  x: "#7f8590", // hubs
  H: "#3b3b45", // handlebar
  q: "#5a4034", // saddle
  n: "#55555f", // crank and pedal
  T: "#c7ccd4", // basket wire
  m: "#9aa1ad", // basket mesh
  S: "#cf9c78", // her far leg, in shadow behind the bike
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
// torso: purse on a shoulder strap at her back hip; the front arm swings
const TORSO_ARM_FWD = [
  "...cbwc...",
  "..ccbwcc..",
  "..cbccccc.",
  ".BBBcccs..",
  ".BBBccc...",
  ".BBBccc...",
  "...kkkkk..",
  "..kkkkkk..",
  "..kkkkkkk.",
];
const TORSO_ARM_DOWN = [
  "...cbwc...",
  "..ccbwcc..",
  "..cbcccc..",
  ".BBBcccc..",
  ".BBBcccs..",
  ".BBBccc...",
  "...kkkkk..",
  "..kkkkkk..",
  "..kkkkkkk.",
];
// arm stretched out to press the machine's button
const TORSO_REACH = [
  "...cbwc...",
  "..ccbwcc..",
  "..cbccccss",
  ".BBBccc...",
  ".BBBccc...",
  ".BBBccc...",
  "...kkkkk..",
  "..kkkkkk..",
  "..kkkkkkk.",
];
const withCan = (torso: string[], row: number) =>
  torso.map((r, i) => (i === row ? r.slice(0, 8) + "rr" : r));
const LEGS_STRIDE = ["...s...s..", "...s...s..", "..s.....s.", "..s.....s.", ".dd.....dd"];
const LEGS_TOGETHER = ["....s.s...", "....s.s...", "....s.s...", "....s.s...", "...dd.dd.."];
const woman = (name: string, torso: string[], legs: string[]) => outline(rows(name, [...WOMAN_HEAD, ...torso, ...legs]));
export const WOMAN_WALK_A = woman("woman a", TORSO_ARM_FWD, LEGS_STRIDE);
export const WOMAN_WALK_B = woman("woman b", TORSO_ARM_DOWN, LEGS_TOGETHER);
export const WOMAN_CAN_A = woman("woman can a", withCan(TORSO_ARM_FWD, 3), LEGS_STRIDE);
export const WOMAN_CAN_B = woman("woman can b", withCan(TORSO_ARM_DOWN, 4), LEGS_TOGETHER);
export const WOMAN_REACH = woman("woman reach", TORSO_REACH, LEGS_TOGETHER);
/** The same, a button lower: swapped with the one above while she picks a drink */
export const WOMAN_REACH_LOW = woman(
  "woman reach low",
  TORSO_REACH.map((r, i) => (i === 2 ? "..cbcccc.." : i === 3 ? ".BBBccccss" : r)),
  LEGS_TOGETHER,
);
// both arms busy elsewhere: no arm hanging at her side
const TORSO_ARM_UP = [
  "...cbwcc..",
  "..ccbwcc..",
  "..cbcccc..",
  ".BBBcccc..",
  ".BBBcccc..",
  ".BBBccc...",
  "...kkkkk..",
  "..kkkkkk..",
  "..kkkkkkk.",
];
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
/** A sip from the can she just bought */
export const WOMAN_SIP = armUp([[8, 6]], [[8, 4, "r"], [9, 4, "r"], [8, 5, "r"], [9, 5, "r"], [8, 7, "c"]]);
/** Crouching to take the can out of the tray */
export const WOMAN_BEND = outline(
  rows("woman bend", [
    "......hhhh..",
    ".....hhhhhh.",
    ".....hhhhhs.",
    ".....hhhsss.",
    ".....hhhsEs.",
    "....cchhsss.",
    "...cbcccc...",
    "..cbccccccs.",
    ".BBBccccc.s.",
    ".BBBcccc..s.",
    ".BBBkkkk....",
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
const ring = (g: Grid, cx: number, cy: number, r: number, c: string) => {
  for (let y = 0; y < g.length; y++)
    for (let x = 0; x < g[0].length; x++) if (Math.abs(Math.hypot(x - cx, y - cy) - r) < 0.6) put(g, x, y, c);
};
const stamp = (g: Grid, rows: string[], x: number, y: number) =>
  rows.forEach((row, r) => [...row].forEach((c, i) => c !== "." && put(g, x + i, y + r, c)));
const asRows = (g: Grid) => g.map((r) => r.join(""));

const BIKE_W = 28;
const BIKE_H = 15;
/** The bike alone, facing right; the spokes alternate between frames so the wheels seem to turn */
function drawBike(g: Grid, top: number, frame: 0 | 1, left = 0) {
  const hubs: [number, number][] = [
    [left + 5, top + 10],
    [left + 22, top + 10],
  ];
  for (const [cx, cy] of hubs) {
    const d = frame ? 3 : 4;
    if (frame) {
      line(g, cx - d, cy - d, cx + d, cy + d, "p");
      line(g, cx - d, cy + d, cx + d, cy - d, "p");
    } else {
      line(g, cx - d, cy, cx + d, cy, "p");
      line(g, cx, cy - d, cx, cy + d, "p");
    }
    ring(g, cx, cy, 4.5, "o");
    put(g, cx, cy, "x");
  }
  const L = (x0: number, y0: number, x1: number, y1: number, c: string) =>
    line(g, left + x0, top + y0, left + x1, top + y1, c);
  L(5, 10, 12, 11, "f"); // chainstay
  L(12, 11, 10, 3, "f"); // seat tube
  L(10, 4, 5, 10, "f"); // seat stay
  L(12, 11, 16, 8, "f"); // low step-through tube
  L(16, 8, 19, 5, "f");
  L(19, 5, 20, 3, "f"); // head tube
  L(20, 4, 22, 10, "f"); // fork
  L(20, 3, 19, 1, "H"); // stem
  L(17, 1, 19, 1, "H"); // handlebar
  L(8, 2, 11, 2, "q"); // saddle
  if (frame) L(12, 11, 11, 9, "n");
  else L(12, 11, 13, 13, "n");
  // front basket
  for (let y = 1; y <= 5; y++)
    for (let x = 21; x <= 26; x++) put(g, left + x, top + y, y === 1 || y === 5 || x === 21 || x === 26 ? "T" : "m");
}

const RIDER_TOP = 13; // rows of girl above the bike
const HIP: [number, number] = [10, RIDER_TOP + 1];
const CRANK: [number, number] = [12, RIDER_TOP + 11];
const THIGH = 5;
const SHIN = 6;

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

/** The girl alone (outlined), riding with the pedals at a given angle, or stopped with a foot down */
function girlOnBike(pedal: number | "stop", flutter: 0 | 1 = 0): Grid {
  const g = blank(BIKE_W, RIDER_TOP + BIKE_H);
  const leg = (foot: [number, number], c: string) => {
    const k = knee(foot);
    for (const dx of [0, 1]) {
      line(g, HIP[0] + dx, HIP[1], k[0] + dx, k[1], c);
      line(g, k[0] + dx, k[1], foot[0] + dx, foot[1], c);
    }
    put(g, foot[0], foot[1] + 1, "d");
    put(g, foot[0] + 1, foot[1] + 1, "d");
  };
  if (pedal === "stop") {
    // one foot down on the road
    line(g, 9, RIDER_TOP + 2, 7, RIDER_TOP + 13, "s");
    line(g, 10, RIDER_TOP + 2, 8, RIDER_TOP + 13, "s");
    put(g, 6, RIDER_TOP + 14, "d");
    put(g, 7, RIDER_TOP + 14, "d");
  } else {
    // far leg first (in shadow), then the near one, on opposite pedals
    const near: [number, number] = [
      Math.round(CRANK[0] + 2 * Math.cos(pedal)),
      Math.round(CRANK[1] + 2 * Math.sin(pedal)),
    ];
    const far: [number, number] = [
      Math.round(CRANK[0] - 2 * Math.cos(pedal)),
      Math.round(CRANK[1] - 2 * Math.sin(pedal)),
    ];
    leg(far, "S");
    leg(near, "s");
  }
  stamp(g, WOMAN_HEAD, 6, 0);
  stamp(g, ["...cbwwc..", "..ccbwwcc.", "..cbccccc.", ".BBBccccc."], 6, 8);
  stamp(g, [".BBBkkkk.", "..kkkkkkk"], 6, 12);
  // riding: the back of her hair and the hem of her skirt lift in the wind
  if (pedal !== "stop") {
    if (flutter) {
      put(g, 7, 4, "h");
      put(g, 7, 5, "h");
      put(g, 7, 13, "k");
    } else {
      put(g, 7, 3, "h");
      put(g, 7, 4, "h");
    }
  }
  line(g, 14, 10, 17, 13, "c"); // arm to the handlebar
  put(g, 18, 14, "s");
  return outline(asRows(g)).map((r) => [...r]);
}

/** Bike under the girl: the bike isn't outlined (thin tyres); she is */
function rider(pedal: number | "stop", frame: 0 | 1): string[] {
  const girl = girlOnBike(pedal, frame);
  const g = blank(girl[0].length, girl.length);
  drawBike(g, RIDER_TOP + 1, frame, 1);
  girl.forEach((row, y) => row.forEach((c, x) => c !== "." && put(g, x, y, c)));
  return asRows(g);
}
const Q = Math.PI / 2;
/** Pedalling: the cranks go round in four steps; the spokes alternate with them */
export const RIDE_FRAMES = [0, 1, 2, 3].map((n) => rider(n * Q, (n % 2) as 0 | 1));
export const RIDE_STOP = rider("stop", 0);
/** The bike on its stand, for when she gets off */
export const BIKE_PARKED = (() => {
  const g = blank(BIKE_W + 2, RIDER_TOP + BIKE_H + 2);
  drawBike(g, RIDER_TOP + 1, 0, 1);
  return asRows(g);
})();
/** Where the basket sits in the bike sprites (columns from the left, rows from the bottom) */
export const BASKET = { col: 23, rowFromBottom: 15 };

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
  P: "#bfe3ff", // phone screen
  Q: "#ffffff", // the screen as he scrolls
  W: "#f4f4f4", // earphones
  b: "#6d4a2e", // school bag
  m: "#b5705a", // mouth
};
const STU_W = 16;
const stu = (r: string[]) => r.map((row) => row.padEnd(STU_W, "."));
/** Earphones in, the wire running down to his pocket */
const STU_HEAD = ["...hhhh", "..hhhhhh", "..hhssss", "..hsEsEs", "..Wssss", "..Wsmms", "...Wss"];
const STU_LEGS = [".gggggggggg", ".gggggggggg", ".......gg.gg", ".......gg.gg", ".......gg.gg", "......ddd.ddd"];
const STU_BODY = [".uuuuuuuu", ".uuuuuuuu", ".uuuuuuuu", ".uuuuuuuu"];
/** Sitting, looking down at his phone */
const STU_BASE = stu([...STU_HEAD, "..uWuuuu", ".uuuWuuussP", ...STU_BODY, ...STU_LEGS]);
export const STUDENT_FRAMES = frames("student", {
  base: STU_BASE,
  // nodding along to his music, and tapping a foot
  nod: bow(STU_BASE, 7),
  tap: swapRows(STU_BASE, { 17: ".......gg.gdd", 18: "......ddd" }),
  // a flick of the thumb: scrolling
  thumb: paint(STU_BASE, [
    [9, 7, "s"],
    [10, 8, "Q"],
  ]),
  // phone away, ready to stand up for the train
  pocket: swapRows(STU_BASE, { 8: ".uuuWuuuu" }),
  // leaning forward to look down the line for the train
  look: stu([
    "",
    "....hhhhh",
    "...hhhhhhh",
    "...hhhssss",
    "...hWsssEs",
    "...hhsssss",
    "....hhsss",
    "..uuuuu",
    ".uuuuuuuu",
    ".uuuuuuuus",
    ".uuuuuuuuss",
    ".uuuuuuuu.P",
    ".uuuuuuuu",
    ...STU_LEGS,
  ]),
  // a yawn and a stretch, arms over his head
  stretch: stu([
    ".s......s",
    ".u.hhhh.u",
    ".uhhhhhhu",
    ".uhhssssu",
    ".uhsEsEsu",
    ".uWssss.u",
    ".u.sEEs.u",
    ".u..ss..u",
    "..uuuuuu",
    ".uuuuuuuu",
    ...STU_BODY,
    ...STU_LEGS,
  ]),
  // looking up and waving (two frames, swapped back and forth)
  waveA: stu([
    "...hhhh",
    "..hhhhhh",
    "..hhssss",
    "..hsEsEs.s",
    "..Wssss..s",
    "..Wsmms..u",
    "...Wss...u",
    "..uWuuuuu",
    ".uuuWuuuu",
    ...STU_BODY,
    ...STU_LEGS,
  ]),
  waveB: stu([
    "...hhhh",
    "..hhhhhh",
    "..hhssss..s",
    "..hsEsEs..s",
    "..Wssss..u",
    "..Wsmms..u",
    "...Wss...u",
    "..uWuuuuu",
    ".uuuWuuuu",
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
