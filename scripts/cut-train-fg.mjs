/**
 * Cuts the things that stand in front of the railway (station posts, bench,
 * sign, waiting room, crossing post, fence, bushes) out of the street art, so
 * a train can be drawn *behind* them: train → this cut-out on top.
 *
 *   node scripts/cut-train-fg.mjs [--debug]
 *
 * A pixel counts as foreground when it is warm (wood, rails, lights) or dark
 * (posts, housings). A few things are forced in by hand: the slate-blue
 * waiting-room roof, the grey station sign and the thin poles.
 * --debug also writes a magenta-backed preview next to each output.
 */
import sharp from "sharp";

const REGION = { left: 1290, top: 436, width: 1983 - 1290, height: 120 };

const jobs = [
  {
    src: "public/images/street-night.webp",
    out: "public/images/street-fg-night.webp",
    force: [
      [1774, 440, 1983 - 1774, 24], // waiting-room roof
      [1658, 474, 22, 27], // station sign
      [1470, 436, 7, 108], // thin pole
      [1492, 436, 6, 108], // signal pole
    ],
  },
  {
    src: "assets-src/banner-day-aligned.webp", // from align-day.mjs
    out: "public/images/street-fg-day-v2.webp",
    // colours from the original day picture, but which pixels count as foreground
    // is decided on its green-sky twin (same drawing), where the rules were tuned
    maskFrom: "assets-src/street-day-green-aligned.webp",
    force: [
      [1766, 441, 1983 - 1766, 24],
      [1655, 476, 22, 27],
      [1472, 437, 7, 109],
      [1492, 437, 6, 109],
    ],
  },
];

const debug = process.argv.includes("--debug");

for (const job of jobs) {
  const { data, info } = await sharp(job.src).extract(REGION).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const ref = job.maskFrom ? await sharp(job.maskFrom).extract(REGION).removeAlpha().raw().toBuffer() : null;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const k = (y * width + x) * 3;
      const [r, g, b] = ref ? [ref[k], ref[k + 1], ref[k + 2]] : [data[i], data[i + 1], data[i + 2]];
      const ax = x + REGION.left;
      const ay = y + REGION.top;
      const forced = job.force.some(([fx, fy, fw, fh]) => ax >= fx && ax < fx + fw && ay >= fy && ay < fy + fh);
      const warm = r - b > 6 && !(r > 165 && b > 150); // wood, rails, lit windows; not pink clouds
      const dark = r + g + b < 110 && b - r < 30; // posts, lamp housings, shadows
      // left of the signal post only the fence line counts: the rest is distant scenery
      const inScene = ax >= 1500 || ay >= 538;
      const isSky = g - Math.max(r, b) > 35; // the green sky in the twin
      data[i + 3] = !isSky && (forced || (inScene && (warm || dark))) ? 255 : 0;
    }
  }
  const img = sharp(data, { raw: { width, height, channels: 4 } });
  await img.clone().webp({ lossless: true }).toFile(job.out);
  if (debug) {
    await sharp({ create: { width, height, channels: 4, background: "#ff00ff" } })
      .composite([{ input: await img.clone().png().toBuffer() }])
      .resize({ width: width * 2, kernel: "nearest" })
      .png()
      .toFile(job.out.replace(".webp", ".debug.png"));
  }
  console.log("wrote", job.out);
}
