/**
 * Cuts the flat green sky out of the banner foregrounds, so the sky, sun and
 * moon can be drawn behind them in code.
 *
 *   node scripts/key-sky.mjs
 *
 * Reads assets-src/street-night-green.webp and writes the night street
 * with a transparent sky.
 *
 * Only the night picture is keyed: by day the banner shows the original day
 * picture whole (public/images/banner-day.webp), sky and clouds included.
 */
import sharp from "sharp";

const jobs = [["assets-src/street-night-green.webp", "public/images/street-night.webp"]];

for (const [src, out] of jobs) {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let cut = 0;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    // How much greener than the other two channels this pixel is
    const spill = g - Math.max(r, b);
    if (spill > 110) {
      data[i + 3] = 0; // pure sky
      cut++;
    } else if (spill > 35) {
      // Edge pixel mixed with sky: fade it out and pull the green back
      const a = 1 - (spill - 35) / 75;
      data[i + 3] = Math.round(255 * a);
      data[i + 1] = Math.max(r, b);
    } else if (spill > 4) {
      // Faint green fringe on an opaque pixel: neutralise it
      data[i + 1] = Math.max(r, b);
    }
  }
  await sharp(data, { raw: info }).webp({ quality: 92, alphaQuality: 100, effort: 6 }).toFile(out);
  console.log(`${out}: ${((cut / (info.width * info.height)) * 100).toFixed(1)}% sky removed`);
}
