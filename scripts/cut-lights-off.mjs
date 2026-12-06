/**
 * Makes a "lights off" layer from the night street: every lit window, the shop
 * front (with the light it throws on the pavement), the paper lantern and the
 * street lamp bulbs, darkened in place. Everything else is transparent.
 *
 *   node scripts/cut-lights-off.mjs
 *
 * The banner shows one region of this layer at a time (clipped to its box) to
 * switch that light off, so the window frames and lattice stay visible.
 * The boxes here are the same ones StreetLife.tsx uses (LIGHTS).
 */
import sharp from "sharp";
import { LIGHT_BOXES } from "../src/components/street/lights.mjs";

const SRC = "public/images/street-night.webp";
const OUT = "public/images/street-lights-off.webp";

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const out = Buffer.alloc(width * height * 4);

for (const [bx, by, bw, bh] of LIGHT_BOXES) {
  for (let y = by; y < by + bh; y++) {
    for (let x = bx; x < bx + bw; x++) {
      const i = (y * width + x) * 4;
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      // how "lit" the pixel is: bright and warm → fully darkened, frames barely touched
      const lum = 0.3 * r + 0.55 * g + 0.15 * b;
      const clamp = (v) => Math.min(1, Math.max(0, v));
      // warm light, or near-white bulb light
      const lit = Math.max(clamp((lum - 70) / 110) * clamp((r - b) / 80), clamp((lum - 175) / 50));
      const k = 1 - lit * 0.86;
      // what's left drifts towards the night's blue
      out[i] = Math.round(r * k * (1 - lit * 0.35));
      out[i + 1] = Math.round(g * k * (1 - lit * 0.2));
      out[i + 2] = Math.round(Math.min(255, b * k + lit * 34));
      out[i + 3] = 255;
    }
  }
}

await sharp(out, { raw: { width, height, channels: 4 } }).webp({ quality: 90, alphaQuality: 100 }).toFile(OUT);
console.log("wrote", OUT);
