/**
 * Cuts the things that stand in front of the railway out of the street art,
 * so the train can be drawn *behind* them: train → this cut-out on top.
 *
 *   node scripts/cut-train-fg.mjs
 *
 * Three layers make up the cut-out:
 *  1. a colour rule as the base: warm pixels (wood, lit windows) and dark ones
 *     (posts, housings) count as foreground;
 *  2. the cream platform railing, kept by its own colour (the rule above skips
 *     light pixels, so the pink clouds stay out);
 *  3. solid shapes drawn by hand for the main pieces (the waiting room, sign,
 *     bench, posts, crossing signal, barrier), so their edges are clean.
 * Then lone specks are dropped and pinholes filled. The railing along the
 * level crossing stays behind the train, so its wheels show there.
 */
import sharp from "sharp";

// down to 590: below the platform the crossing's posts stand in front of the train's wheels
const REGION = { left: 1290, top: 436, width: 1983 - 1290, height: 154 };

// solid pieces, in the street art's own coordinates (x, y, width, height)
const RECTS = [
  [1773, 468, 1983 - 1773, 82], // the waiting room
  [1650, 436, 16, 112], // roof post, left
  [1688, 436, 12, 112], // roof post, right of the sign
  [1649, 474, 21, 25], // station sign
  [1709, 512, 79, 34], // bench
  [1553, 544, 1983 - 1553, 10], // platform edge
  [1600, 554, 1983 - 1600, 36], // platform face
  [1470, 436, 7, 154], // thin pole
  [1490, 436, 7, 154], // pole by the barrier
  [1522, 436, 14, 154], // crossing signal pole
  [1507, 481, 46, 25], // the signal's arrow box
  [1400, 544, 116, 8], // barrier arm
  [1539, 536, 12, 54], // short post
  [1572, 532, 27, 58], // striped block
  [1322, 537, 12, 53], // fence post
];
const CIRCLES = [
  [1508, 457, 13], // crossing lamps
  [1556, 457, 13],
];
// the waiting room's roof, sloping down to the left
const ROOF = [
  [1764, 470],
  [1833, 452],
  [1983, 452],
  [1983, 470],
];
// the railing along the level crossing: behind the train
const CROSSING_RAILING = { x0: 1290, x1: 1560, y0: 550, y1: 588 };

const jobs = [
  { src: "public/images/street-night.webp", out: "public/images/street-fg-night.webp" },
  {
    // colours from the day picture; which pixels count as foreground is decided
    // on its green-sky twin (the same drawing), where the rules were tuned
    src: "assets-src/banner-day-aligned.webp",
    maskFrom: "assets-src/street-day-green-aligned.webp",
    out: "public/images/street-fg-day-v2.webp",
  },
];

const inPoly = (x, y, p) => {
  let inside = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i];
    const [xj, yj] = p[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

for (const job of jobs) {
  const { data, info } = await sharp(job.src).extract(REGION).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const ref = job.maskFrom ? await sharp(job.maskFrom).extract(REGION).removeAlpha().raw().toBuffer() : null;
  const rgb = (x, y) => {
    const i = y * w + x;
    return ref ? [ref[i * 3], ref[i * 3 + 1], ref[i * 3 + 2]] : [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
  };
  const A = new Uint8Array(w * h); // 1: in front of the train
  const at = (ax, ay) => (ay - REGION.top) * w + ax - REGION.left;

  // 1. the colour rule
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [r, g, b] = rgb(x, y);
      const ax = x + REGION.left;
      const ay = y + REGION.top;
      const warm = r - b > 6 && !(r > 165 && b > 150); // wood, rails, lit windows; not pink clouds
      const dark = r + g + b < 110 && b - r < 30; // posts, lamp housings, shadows
      // left of the signal post only the fence line counts: the rest is distant scenery
      const inScene = ax >= 1500 || ay >= 538;
      const isSky = ref && g - Math.max(r, b) > 35; // the green sky in the twin
      if (!isSky && inScene && (warm || dark)) A[y * w + x] = 1;
    }
  const R = CROSSING_RAILING;
  for (let y = R.y0; y < R.y1; y++) for (let x = R.x0; x < R.x1; x++) A[at(x, y)] = 0;

  // 2. the cream platform railing
  for (let y = 505; y < 548; y++)
    for (let x = 1553; x < 1773; x++) {
      const [r, g, b] = rgb(x - REGION.left, y - REGION.top);
      if (r > 165 && g > 140 && r - b > 20) A[at(x, y)] = 1;
    }

  // 3. the solid pieces
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const ax = x + REGION.left;
      const ay = y + REGION.top;
      if (
        RECTS.some(([rx, ry, rw, rh]) => ax >= rx && ax < rx + rw && ay >= ry && ay < ry + rh) ||
        CIRCLES.some(([cx, cy, r]) => Math.hypot(ax - cx, ay - cy) <= r) ||
        inPoly(ax, ay, ROOF)
      )
        A[y * w + x] = 1;
    }

  // clean up: small patches of one value inside the other are flipped
  const flipSmall = (val, maxSize) => {
    const seen = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      if (seen[i] || A[i] !== val) continue;
      const stack = [i];
      const patch = [];
      let touchesEdge = false;
      seen[i] = 1;
      while (stack.length) {
        const k = stack.pop();
        patch.push(k);
        const x = k % w;
        const y = (k / w) | 0;
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) touchesEdge = true;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const n = ny * w + nx;
          if (!seen[n] && A[n] === val) {
            seen[n] = 1;
            stack.push(n);
          }
        }
      }
      // holes are only filled when enclosed; specks are dropped anywhere
      if (patch.length <= maxSize && (val === 1 || !touchesEdge)) patch.forEach((k) => (A[k] = 1 - val));
    }
  };
  flipSmall(1, 8); // lone specks of lake and bushes
  flipSmall(0, 14); // pinholes in posts and railings

  for (let i = 0; i < w * h; i++) data[i * 4 + 3] = A[i] ? 255 : 0;
  await sharp(data, { raw: { width: w, height: h, channels: 4 } }).webp({ lossless: true }).toFile(job.out);
  console.log("wrote", job.out);
}
