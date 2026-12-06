/**
 * Lines the day picture up with the night one. They were drawn separately and
 * the day one came out very slightly smaller (0.27% narrower, 0.55% shorter),
 * so houses, poles and the station sat a few pixels off when the banner
 * switched between them, and against the overlays (lamps, windows, train),
 * which follow the night picture.
 *
 *   node scripts/align-day.mjs      then split-day.mjs and cut-train-fg.mjs
 *
 * Writes assets-src/banner-day-aligned.webp and
 * assets-src/street-day-green-aligned.webp (its green-sky twin, warped the same
 * way); the originals are left as they are.
 *
 * The numbers were found by matching the two pictures' edges: the night pixel
 * at (x, y) shows the same spot as the day pixel at (SX·x + TX, SY·y + TY).
 */
import sharp from "sharp";

const FIT = { SX: 0.9973, SY: 0.9945, TX: -0.75, TY: 1 };

const jobs = [
  ["public/images/banner-day.webp", "assets-src/banner-day-aligned.webp"],
  ["assets-src/street-day-green.webp", "assets-src/street-day-green-aligned.webp"],
];

for (const [src, out] of jobs) {
  const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const dst = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      // bilinear sample of the day picture at the matching spot
      const X = Math.min(W - 1.001, Math.max(0, FIT.SX * x + FIT.TX));
      const Y = Math.min(H - 1.001, Math.max(0, FIT.SY * y + FIT.TY));
      const x0 = X | 0;
      const y0 = Y | 0;
      const fx = X - x0;
      const fy = Y - y0;
      const i = y0 * W + x0;
      for (let c = 0; c < 3; c++) {
        const v = (o) => data[o * 3 + c];
        dst[(y * W + x) * 3 + c] = Math.round(
          v(i) * (1 - fx) * (1 - fy) + v(i + 1) * fx * (1 - fy) + v(i + W) * (1 - fx) * fy + v(i + W + 1) * fx * fy,
        );
      }
    }
  }
  await sharp(dst, { raw: { width: W, height: H, channels: 3 } }).webp({ lossless: true }).toFile(out);
  console.log("wrote", out);
}
