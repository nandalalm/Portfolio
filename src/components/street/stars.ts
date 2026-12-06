/** Fixed star positions (a seeded scatter, so server and client agree), in % of the banner */
export const STARS = (() => {
  let s = 7;
  const rand = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  return Array.from({ length: 46 }, () => ({
    x: rand() * 100,
    y: rand() * 40,
    big: rand() > 0.82,
    speed: 2 + rand() * 3.5,
    delay: rand() * 5,
  }));
})();

/** Length of the day/night time-lapse; matches the --day transition in globals.css */
export const TIMELAPSE_MS = 3000;
