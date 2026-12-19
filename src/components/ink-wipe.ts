/**
 * The edge of the day/night wipe (ThemeToggle.tsx): the new theme spreads from
 * the button like a blot of ink.
 *
 * What makes it read as ink, and not as a cut-out shape:
 *  - its edge is lobes of very different sizes, wide shallow swells next to small
 *    knobs, close together, so there are only thin creases between them
 *  - the edge keeps changing: tiny ripples at first, then lobes swell, sink back and
 *    are overtaken by their neighbours as it grows, each in its own time
 *  - it spatters: drops fly out of it, land ahead, and are swallowed when it reaches
 *    them, with a little neck as they touch
 *
 * Each frame, that shape is measured on a coarse grid (how far each point is from
 * the ink), its outline is traced, and the new theme is clipped to it.
 */
export const INK_MS = 1700;

const TURN = Math.PI * 2;
const GOLDEN = 0.618034;
/** The share of the time spent getting up to speed */
const SOFT = 0.08;
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);
const rand = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * For a square of the grid, which of its sides the outline goes in and out by
 * (0 top, 1 right, 2 bottom, 3 left), by which of its corners are inked
 * (1 top left, 2 top right, 4 bottom right, 8 bottom left)
 */
const SIDES = [[], [3, 0], [0, 1], [3, 1], [1, 2], [3, 0, 1, 2], [0, 2], [3, 2], [2, 3], [2, 0], [0, 1, 2, 3], [2, 1], [1, 3], [1, 0], [0, 3], []];

/** Makes up one splat from (x, y) over the whole screen; returns its clip-path at a time from 0 to 1 */
export function inkBlot(x: number, y: number, width: number, height: number) {
  const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
  /** The usual width of a lobe once the blot is large */
  const size = Math.min(160, Math.max(72, radius * 0.096));
  const cell = Math.min(8, Math.max(4.5, size / 18));
  const EDGE = 3; // squares off screen all round, so the outline closes out of sight
  const cols = Math.ceil(width / cell) + EDGE * 2;
  const rows = Math.ceil(height / cell) + EDGE * 2;
  const px = (i: number) => (i - EDGE) * cell;

  // the blot is never quite round: how far each direction bulges (-1 to 1)
  const lean = [rand(0, TURN), rand(0, TURN)];
  const bulge = (a: number) => 0.6 * Math.sin(2 * a + lean[0]) + 0.4 * Math.sin(5 * a + lean[1]);
  const far = new Float32Array(cols * rows);
  const uneven = new Float32Array(cols * rows);
  for (let i = 0; i < far.length; i++) {
    const [dx, dy] = [px(i % cols) - x, px((i / cols) | 0) - y];
    far[i] = Math.hypot(dx, dy);
    uneven[i] = bulge(Math.atan2(dy, dx));
  }

  /** How far the blot has spread: one steady speed, after a soft start */
  const spread = (t: number) => ((radius + size) * (t < SOFT ? (t * t) / (2 * SOFT) : t - SOFT / 2)) / (1 - SOFT / 2);

  // the lobes. Each lands a golden-ratio turn on from the last, give or take, so
  // they cover the rim without lining up
  const start = Math.random();
  const lobes = Array.from({ length: Math.ceil((TURN * (radius + size)) / (size * 0.5)) }, (_, i) => {
    const angle = (start + i * GOLDEN + rand(-0.004, 0.004)) * TURN;
    const kind = Math.random();
    // in lobe widths: how round (its radius) and how far it stands out of the rim
    const r = kind < 0.3 ? rand(0.11, 0.2) : kind < 0.72 ? rand(0.26, 0.45) : rand(0.55, 0.85);
    return {
      cos: Math.cos(angle),
      sin: Math.sin(angle),
      bulge: bulge(angle),
      r,
      out: r * (kind < 0.3 ? rand(0.9, 1.7) : kind < 0.72 ? rand(0.65, 1.2) : rand(0.5, 0.85)),
      // it swells and sinks as the blot grows, in its own time
      pace: TURN / (size * rand(6, 12)),
      phase: rand(0, TURN),
    };
  });

  // the spatter: each drop leaves the rim when the ink is still some way off, and lands
  const drops = Array.from({ length: Math.round((width * height) / (size * 0.8) ** 2) + 12 }, (_, i) => {
    const near = i < 12; // some round the button, thrown out by the first splash
    const angle = rand(0, TURN);
    const d = size * rand(0.9, 2.6);
    const [dx, dy] = near ? [Math.cos(angle) * d, Math.sin(angle) * d] : [rand(0, width) - x, rand(0, height) - y];
    const far = Math.hypot(dx, dy) || 1;
    const leaves = Math.max(0, far - size * rand(0.6, 2.9));
    let t0 = 0;
    while (spread(t0) < leaves && t0 < 1) t0 += 0.005;
    const kind = Math.random();
    return {
      cos: dx / far,
      sin: dy / far,
      far,
      t0: near ? rand(0, 0.03) : t0,
      flight: rand(0.12, 0.24),
      r: size * (kind < 0.25 ? rand(0.02, 0.05) : kind < 0.75 ? rand(0.06, 0.11) : rand(0.12, 0.18)),
    };
  });

  const gap = new Float32Array(cols * rows); // from each point to the ink; inside it, below 0
  /** Melts a round-ended stroke into the shape: from (ax, ay) to (bx, by), `ra` thick at one end and `rb` at the other */
  const add = (ax: number, ay: number, ra: number, bx: number, by: number, rb: number, melt: number) => {
    const pad = Math.max(ra, rb) + melt + cell;
    const c0 = Math.max(1, Math.floor((Math.min(ax, bx) - pad) / cell) + EDGE);
    const c1 = Math.min(cols - 2, Math.ceil((Math.max(ax, bx) + pad) / cell) + EDGE);
    const r0 = Math.max(1, Math.floor((Math.min(ay, by) - pad) / cell) + EDGE);
    const r1 = Math.min(rows - 2, Math.ceil((Math.max(ay, by) + pad) / cell) + EDGE);
    const [vx, vy] = [bx - ax, by - ay];
    const len2 = vx * vx + vy * vy || 1;
    for (let r = r0; r <= r1; r++)
      for (let c = c0; c <= c1; c++) {
        const [qx, qy] = [px(c) - ax, px(r) - ay];
        const h = clamp((qx * vx + qy * vy) / len2);
        const d = Math.hypot(qx - vx * h, qy - vy * h) - (ra + (rb - ra) * h);
        const i = r * cols + c;
        const near = Math.max(0, melt - Math.abs(gap[i] - d)) / melt;
        gap[i] = Math.min(gap[i], d) - (near * near * melt) / 4;
      }
  };

  return (t: number) => {
    const front = spread(t);
    // the lobes start as ripples and get larger with the blot, but only up to a point
    const wide = size * (0.2 + 0.8 * smooth(clamp(front / (size * 4))));
    const lopsided = Math.min(size * 0.35, front * 0.07);
    for (let r = 0, i = 0; r < rows; r++)
      for (let c = 0; c < cols; c++, i++)
        gap[i] = r && c && r < rows - 1 && c < cols - 1 ? far[i] - front - lopsided * uneven[i] : size;

    const room = (TURN * front) / (wide * 0.56); // how many lobes fit round it now
    const crease = Math.min(size * 0.085, wide * 0.16); // how softly they meet
    for (let i = 0; i < room && i < lobes.length; i++) {
      const b = lobes[i];
      const rim = front + lopsided * b.bulge;
      const swell = smooth(clamp((room - i) / 18)) * (0.85 + 0.15 * Math.sin(front * b.pace + b.phase));
      const r = Math.min(b.r * wide, rim * 0.6) * (0.55 + 0.45 * swell);
      const at = rim - r + b.out * wide * swell;
      const [bx, by] = [x + b.cos * at, y + b.sin * at];
      if (r < 1 || bx < -r - cell || by < -r - cell || bx > width + r + cell || by > height + r + cell) continue;
      add(bx, by, r, bx, by, r, crease);
    }

    let specks = "";
    for (const d of drops) {
      if (t < d.t0) continue;
      // out of the rim fast, slowing as it lands
      const flown = clamp((t - d.t0) / d.flight);
      const from = Math.min(spread(d.t0), d.far);
      const at = from + (d.far - from) * (1 - (1 - flown) ** 3);
      const r = d.r * (0.6 + 0.4 * flown);
      if (at + r < front - size) continue;
      const [dx, dy] = [x + d.cos * at, y + d.sin * at];
      // drawn as true circles, as the grid is too coarse for a round drop, and added to
      // the shape as well (all but the specks), so they reach out to the ink with a neck
      specks += `M${(dx - r).toFixed(1)} ${dy.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
      if (r < cell * 0.9) continue;
      const tail = r > cell * 2 ? r * 1.8 * (1 - flown) ** 2 : 0; // the larger ones are drawn out in flight
      add(dx - d.cos * tail, dy - d.sin * tail, r * 0.6, dx, dy, r * 0.9, size * 0.13);
    }

    // trace it: every square the edge crosses gives a piece of line between two of its sides
    const next = new Map<number, number>();
    for (let r = 0; r < rows - 1; r++)
      for (let c = 0; c < cols - 1; c++) {
        const i = r * cols + c;
        const kind = +(gap[i] < 0) | (+(gap[i + 1] < 0) << 1) | (+(gap[i + cols + 1] < 0) << 2) | (+(gap[i + cols] < 0) << 3);
        if (kind === 0 || kind === 15) continue;
        // a side's number: its first corner, doubled, and one more if it runs down
        const side = [i * 2, i * 2 + 3, (i + cols) * 2, i * 2 + 1];
        const s = SIDES[kind];
        for (let k = 0; k < s.length; k += 2) next.set(side[s[k]], side[s[k + 1]]);
      }
    const point = (side: number): [number, number] => {
      const i = side >> 1;
      const j = side & 1 ? i + cols : i + 1;
      const k = (gap[i] / (gap[i] - gap[j])) * cell;
      return [px(i % cols) + (side & 1 ? 0 : k), px((i / cols) | 0) + (side & 1 ? k : 0)];
    };
    // …and the pieces join up into closed outlines, their corners rounded off
    let d = "";
    for (const first of next.keys()) {
      const loop: [number, number][] = [];
      for (let k: number | undefined = first; k !== undefined && next.has(k); ) {
        loop.push(point(k));
        const to: number = next.get(k)!;
        next.delete(k);
        k = to;
      }
      loop.forEach((p, i) => {
        const q = loop[(i + 1) % loop.length];
        const mid = `${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`;
        d += i ? `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid}` : `M${mid}`;
      });
      d += "Z";
    }
    return `path("${d + specks || "M0 0Z"}")`;
  };
}

/** Plays it over the page's view transition (once that's ready) */
export function inkWipe(x: number, y: number) {
  const blot = inkBlot(x, y, window.innerWidth, window.innerHeight);
  const shape = (t: number) => {
    const clipPath = blot(t);
    return [{ clipPath }, { clipPath }];
  };
  const wipe = document.documentElement.animate(shape(0), {
    duration: INK_MS,
    fill: "both",
    pseudoElement: "::view-transition-new(root)",
  });
  const draw = () => {
    if (wipe.playState === "finished" || wipe.playState === "idle") return;
    (wipe.effect as KeyframeEffect).setKeyframes(shape(clamp(Number(wipe.currentTime ?? 0) / INK_MS)));
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
