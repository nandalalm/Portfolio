import Image from "next/image";
import BannerGame from "./BannerGame";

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
 * The street images go through Next's image optimiser, so phones get a
 * ~640px version instead of the 1983px original. The day street (only needed
 * once someone switches theme) loads at low priority.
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

/** Fixed star positions (a seeded scatter, so server and client agree) */
const stars = (() => {
  let s = 7;
  const rand = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: 46 }, () => ({
    x: rand() * 100,
    y: rand() * 40,
    big: rand() > 0.82,
    twinkle: rand() > 0.6,
    delay: rand() * 4,
  }));
})();

const MOON_CRATERS = new Set(["3-3", "4-3", "3-4", "7-5", "8-5", "7-6", "5-8", "4-9", "5-9", "9-8"]);

export default function Banner() {
  return (
    <div className="banner relative aspect-[1983/793] overflow-hidden rounded-2xl border border-line" data-panel="keep">
      <div className="banner-sky absolute inset-0" />

      <div className="banner-stars absolute inset-0" aria-hidden="true">
        {stars.map((st, i) => (
          <span
            key={i}
            className={`absolute bg-[#f4ecd2] ${st.big ? "size-[3px]" : "size-[2px]"} ${st.twinkle ? "twinkle" : ""}`}
            style={{ left: `${st.x}%`, top: `${st.y}%`, animationDelay: `${st.delay}s` }}
          />
        ))}
      </div>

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
        src="/images/street-night.webp"
        alt="Pixel-art Japanese countryside street at night"
        fill
        preload
        fetchPriority="high"
        sizes="(min-width: 48rem) 45.5rem, 100vw"
        className="banner-street-night object-cover"
      />
      <Image
        src="/images/street-day.webp"
        alt=""
        fill
        loading="eager"
        fetchPriority="low"
        sizes="(min-width: 48rem) 45.5rem, 100vw"
        className="banner-street-day object-cover"
      />

      <BannerGame />
    </div>
  );
}
