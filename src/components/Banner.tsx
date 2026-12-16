import Image from "next/image";
// imported (not given as paths) so Next makes a tiny blurred preview of each, shown at once
import daySky from "../../public/images/day-sky-v2.webp";
import dayStreet from "../../public/images/day-street-v2.webp";
import nightStreet from "../../public/images/street-night.webp";
import StarTrails from "./street/StarTrails";
import StreetLife from "./street/StreetLifeLazy";
import { STARS } from "./street/stars";

/**
 * The street banner, built from layers so day and night can play as a short
 * time-lapse when the theme changes:
 *
 *   sky gradient → stars → moon / sun (with glow) → street at night → street by day
 *
 * The street images have a transparent sky, so the moon and sun set and rise
 * behind the mountains. Everything is driven by one CSS number, --day
 * (0 = night, 1 = day), which transitions when <html data-theme> changes.
 * See the .banner rules in globals.css.
 *
 * By day the original day picture is split in two (scripts/split-day.mjs):
 * its sky and clouds go behind the sun, its mountains and street in front,
 * so the sun rises from behind the mountains to where the painted one was.
 *
 * The street images go through Next's image optimiser, so phones get a
 * ~640px version instead of the 1983px original. Day is the default, so the
 * day layers load first; the night street (needed once someone switches theme,
 * or for visitors who picked night) loads at low priority. Each shows a tiny
 * blurred preview straight away, which sharpens as the picture arrives, and the
 * characters stay hidden until the street under them is in (StreetLife.tsx), so
 * a slow connection never shows them over an empty sky.
 */

/** A pixel circle as SVG rects. `shade` marks pixels drawn darker (moon craters, sun rim). */
function PixelDisc({
  r,
  fill,
  shade,
  isShade,
}: {
  r: number;
  fill: string;
  shade: string;
  isShade: (x: number, y: number) => boolean;
}) {
  const size = r * 2;
  const rects: React.ReactElement[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x + 0.5 - r;
      const dy = y + 0.5 - r;
      if (dx * dx + dy * dy > r * r) continue;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={isShade(x, y) ? shade : fill} />);
    }
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" aria-hidden="true" className="size-full">
      {rects}
    </svg>
  );
}

const MOON_CRATERS = new Set(["3-3", "4-3", "3-4", "7-5", "8-5", "7-6", "5-8", "4-9", "5-9", "9-8"]);

export default function Banner() {
  return (
    <div className="banner relative aspect-[1983/793] overflow-hidden rounded-2xl border border-line" data-sheet="the street" data-sheet-kind="image">
      <div className="banner-sky absolute inset-0" />

      <div className="banner-stars absolute inset-0" aria-hidden="true">
        {STARS.map((st, i) => (
          <span
            key={i}
            className={`twinkle absolute bg-[#f4ecd2] ${st.big ? "size-[clamp(1.5px,0.33cqw,3px)]" : "size-[clamp(1px,0.22cqw,2px)]"}`}
            style={{ left: `${st.x}%`, top: `${st.y}%`, animationDelay: `-${st.delay}s`, ["--tw" as string]: `${st.speed}s` }}
          />
        ))}
      </div>
      <StarTrails />

      {/* by day: the sky and clouds of the day picture (its painted sun removed), behind the sun */}
      <Image
        src={daySky}
        alt=""
        fill
        preload
        fetchPriority="high"
        placeholder="blur"
        sizes="(min-width: 48rem) 55rem, 100vw"
        className="banner-sky-day object-cover"
      />

      <div className="banner-moon absolute" aria-hidden="true">
        <div className="banner-glow banner-glow-moon" />
        <PixelDisc r={6} fill="#f3ebc4" shade="#d6cb9b" isShade={(x, y) => MOON_CRATERS.has(`${x}-${y}`)} />
      </div>

      <div className="banner-sun absolute" aria-hidden="true">
        <div className="banner-glow banner-glow-sun" />
        <PixelDisc
          r={7}
          fill="#ffe08a"
          shade="#ffb85c"
          isShade={(x, y) => (x + 0.5 - 7) ** 2 + (y + 0.5 - 7) ** 2 > 30}
        />
      </div>

      <Image
        src={nightStreet}
        alt="Pixel-art Japanese countryside street at night"
        fill
        loading="eager"
        fetchPriority="low"
        placeholder="blur"
        sizes="(min-width: 48rem) 55rem, 100vw"
        className="banner-street-night object-cover"
      />
      <Image
        src={dayStreet}
        alt=""
        fill
        preload
        fetchPriority="high"
        placeholder="blur"
        sizes="(min-width: 48rem) 55rem, 100vw"
        className="banner-street-day object-cover"
      />

      <StreetLife />
    </div>
  );
}
