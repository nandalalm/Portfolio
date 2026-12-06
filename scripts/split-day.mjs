/**
 * Splits the original day picture into two layers, so the animated sun can
 * rise between them (from behind the mountains) instead of the day picture
 * simply fading in over it:
 *
 *   public/images/day-sky-v2.webp     the sky and clouds, with the painted sun removed
 *   public/images/day-street-v2.webp  mountains, houses and street; transparent sky
 *
 *   node scripts/split-day.mjs      (after align-day.mjs)
 *
 * Colours come from assets-src/banner-day-aligned.webp, the day picture lined
 * up with the night one. Which pixels are sky is read from its green-sky twin
 * (assets-src/street-day-green-aligned.webp, the same drawing with a flat green
 * sky), so the edges are clean and carry no green.
 */
import sharp from "sharp";

const SRC = "assets-src/banner-day-aligned.webp"; // from align-day.mjs
const TWIN = "assets-src/street-day-green-aligned.webp";
const SUN = { x: 1734, y: 293, r: 70 }; // the painted sun and its glow

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const twin = await sharp(TWIN).removeAlpha().raw().toBuffer();
const { width, height } = info;

// how much of each pixel is sky, from the twin's green
const skyness = new Float32Array(width * height);
for (let i = 0; i < width * height; i++) {
  const r = twin[i * 3];
  const g = twin[i * 3 + 1];
  const b = twin[i * 3 + 2];
  const spill = g - Math.max(r, b);
  skyness[i] = spill > 110 ? 1 : spill > 35 ? (spill - 35) / 75 : 0;
}

// street layer: original colours, sky made transparent
const street = Buffer.from(data);
for (let i = 0; i < width * height; i++) street[i * 4 + 3] = Math.round(255 * (1 - skyness[i]));
await sharp(street, { raw: info }).webp({ quality: 92, alphaQuality: 100, effort: 6 }).toFile("public/images/day-street-v2.webp");

// sky layer: paint the sun out with the sky colour found just outside it on
// the same row, feathered at the edge
const sky = Buffer.from(data);
const sample = (x, y) => {
  const i = (y * width + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
};
const avg = (y, x0, x1) => {
  const acc = [0, 0, 0];
  for (let x = x0; x <= x1; x++) sample(x, y).forEach((v, k) => (acc[k] += v));
  return acc.map((v) => v / (x1 - x0 + 1));
};
// the sky colour level at the sun's centre: rows whose surroundings are much
// darker than this are hills, not sky, and are left alone
const centreSky = (() => {
  const c = avg(SUN.y, SUN.x + SUN.r + 4, Math.min(width - 1, SUN.x + SUN.r + 14));
  return 0.3 * c[0] + 0.55 * c[1] + 0.15 * c[2];
})();
for (let y = SUN.y - SUN.r; y <= SUN.y + 24; y++) {
  let left = avg(y, SUN.x - SUN.r - 14, SUN.x - SUN.r - 4);
  let right = avg(y, SUN.x + SUN.r + 4, Math.min(width - 1, SUN.x + SUN.r + 14));
  // low rows can land on a mountain slope on one side: use the sky side only
  const L = (c) => 0.3 * c[0] + 0.55 * c[1] + 0.15 * c[2];
  if (L(left) < L(right) - 15) left = right;
  else if (L(right) < L(left) - 15) right = left;
  if (L(left) < centreSky - 25) continue;
  for (let x = SUN.x - SUN.r; x <= SUN.x + SUN.r; x++) {
    const d = Math.hypot(x - SUN.x, y - SUN.y);
    if (d > SUN.r) continue;
    const t = (x - (SUN.x - SUN.r)) / (2 * SUN.r);
    const fill = left.map((v, k) => v + (right[k] - v) * t);
    const i = (y * width + x) * 4;
    // only replace what is brighter than the sky around it (the sun and its
    // glow); hills or clouds in front of it stay as they are
    const lum = (c) => 0.3 * c[0] + 0.55 * c[1] + 0.15 * c[2];
    const here = [data[i], data[i + 1], data[i + 2]];
    const bright = Math.min(1, Math.max(0, (lum(here) - lum(fill) + 2) / 22));
    const rim = 1 - Math.min(1, Math.max(0, (d - (SUN.r - 10)) / 10)); // feather the rim
    const w = bright * rim;
    for (let k = 0; k < 3; k++) sky[i + k] = Math.round(here[k] * (1 - w) + fill[k] * w);
  }
}
await sharp(sky, { raw: info }).webp({ quality: 88, effort: 6 }).toFile("public/images/day-sky-v2.webp");
console.log("wrote public/images/day-street-v2.webp and public/images/day-sky-v2.webp");
