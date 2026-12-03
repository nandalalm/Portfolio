/**
 * "Last train": a tiny runner played on the street banner.
 *
 * You run along the road toward the station on the right; the last train
 * leaves in 20 seconds. Jump (Space, ↑, W, click or tap) over cats, crates
 * and cones. Three hits and you miss it. Drawn at a fixed 300×120 logical
 * resolution and scaled up with crisp pixels, so it matches the banner art.
 *
 * Loaded on demand when someone presses Play (see BannerGame.tsx).
 */

export const W = 300;
export const H = 120;

const GROUND = 104; // feet line, on the road
const START_X = 10;
const FINISH_X = 246; // the station
const TIME_LIMIT = 20;
const SPEED = 19; // logical px per second
// ~0.9s in the air, about 0.8s of it above crate height (crossing a crate takes ~0.63s)
const GRAVITY = 260;
const JUMP_V = -120;

export type Status = "ready" | "running" | "won" | "lost";
export type HudState = { status: Status; timeLeft: number; hearts: number; time: number; reason?: "time" | "hits" };

/* ------------------------------------------------------------------ */
/* Sprites: one character per pixel, "." is transparent                 */
/* ------------------------------------------------------------------ */

const PALETTE: Record<string, string> = {
  H: "#1b1512", // hair
  S: "#c98a5c", // skin
  K: "#17171f", // hoodie
  W: "#ece8e0", // tee
  P: "#2b3047", // trousers
  B: "#e9e9ee", // shoes
  C: "#121214", // cat
  Y: "#ffd25c", // cat eyes
  R: "#8a5a2b", // crate
  r: "#5e3b1a", // crate dark
  O: "#f0782a", // cone
  o: "#fafafa", // cone stripe
  G: "#2a3150", // bin bag
  g: "#3d4670", // bin bag light
};

const sprite = (rows: string[]) => rows;

const RUN = [
  sprite([
    "..HHHH...",
    ".HHHHHH..",
    ".HSSSS...",
    "..SSSS...",
    "..KWWK...",
    ".KKWWKK..",
    "SKKWWKKS.",
    "..KWWK...",
    "..KKKK...",
    "..PP.PP..",
    ".PP...PP.",
    ".P.....P.",
    "BB.....BB",
  ]),
  sprite([
    "..HHHH...",
    ".HHHHHH..",
    ".HSSSS...",
    "..SSSS...",
    "..KWWK...",
    ".KKWWKK..",
    ".KKWWKKS.",
    ".SKWWK...",
    "..KKKK...",
    "...PPP...",
    "...PP....",
    "...PP....",
    "...BB....",
  ]),
];
const JUMP = sprite([
  "..HHHH...",
  ".HHHHHH..",
  ".HSSSS...",
  "..SSSS..S",
  "..KWWK.K.",
  ".KKWWKK..",
  "SKKWWKK..",
  "..KWWK...",
  "..KKKK...",
  "..PP.PP..",
  "..PP..PP.",
  ".BB....BB",
  ".........",
]);

const OBSTACLES = {
  cat: sprite(["C.C......", "CCC......", "CYC.....C", "CCCCCCCC.", ".CCCCCCC.", ".C.C..C.C"]),
  crate: sprite([
    "RRRRRRRRR",
    "RrRRRRRrR",
    "RRrRRRrRR",
    "RRRrRrRRR",
    "RRRRrRRRR",
    "RRRrRrRRR",
    "RRrRRRrRR",
    "RrRRRRRrR",
    "RRRRRRRRR",
  ]),
  cone: sprite(["..O..", "..O..", ".OOO.", ".ooo.", ".OOO.", "OoooO", "OOOOO"]),
  bag: sprite(["..g..", ".GGG.", "GgGGG", "GGGgG", "GGGGG", ".GGG."]),
};
type Kind = keyof typeof OBSTACLES;

function draw(ctx: CanvasRenderingContext2D, rows: string[], x: number, y: number, flash = false) {
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j];
    for (let i = 0; i < row.length; i++) {
      const c = row[i];
      if (c === ".") continue;
      ctx.fillStyle = flash ? "#ffffff" : PALETTE[c];
      ctx.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1);
    }
  }
}

/* ------------------------------------------------------------------ */

type Obstacle = { kind: Kind; x: number; vx: number; w: number; h: number };

export class LastTrain {
  private ctx: CanvasRenderingContext2D;
  private raf = 0;
  private last = 0;
  private status: Status = "ready";
  private x = START_X;
  private y = GROUND;
  private vy = 0;
  private hearts = 3;
  private timeLeft = TIME_LIMIT;
  private elapsed = 0;
  private stun = 0;
  private invuln = 0;
  private frame = 0;
  private obstacles: Obstacle[] = [];
  private trainX = 232;
  private boarded = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private onHud: (h: HudState) => void,
  ) {
    canvas.width = W;
    canvas.height = H;
    this.ctx = canvas.getContext("2d")!;
    this.reset();
  }

  /** Fresh run: obstacles scattered along the road, at least a jump apart */
  reset() {
    this.status = "ready";
    this.x = START_X;
    this.y = GROUND;
    this.vy = 0;
    this.hearts = 3;
    this.timeLeft = TIME_LIMIT;
    this.elapsed = 0;
    this.stun = 0;
    this.invuln = 0;
    this.trainX = 232;
    this.boarded = 0;
    const kinds: Kind[] = ["cat", "crate", "cone", "bag"];
    this.obstacles = [];
    let x = 48 + Math.random() * 12;
    while (x < FINISH_X - 18) {
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      const rows = OBSTACLES[kind];
      // Cats wander toward you; everything else stays put
      this.obstacles.push({ kind, x, vx: kind === "cat" ? -6 - Math.random() * 6 : 0, w: rows[0].length, h: rows.length });
      x += 30 + Math.random() * 22;
    }
    this.render();
    this.emit();
  }

  start() {
    if (this.status === "running") return;
    if (this.status !== "ready") this.reset();
    this.status = "running";
    this.last = performance.now();
    this.loop();
    this.emit();
  }

  jump() {
    if (this.status === "ready") return this.start();
    if (this.status !== "running" || this.stun > 0) return;
    if (this.y >= GROUND) this.vy = JUMP_V;
  }

  pause() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  resume() {
    if (this.raf || (this.status !== "running" && !this.departing())) return;
    this.last = performance.now();
    this.loop();
  }

  destroy() {
    this.pause();
  }

  private departing() {
    return this.status !== "running" && this.trainX < W + 10;
  }

  private emit(reason?: "time" | "hits") {
    this.onHud({
      status: this.status,
      timeLeft: Math.max(0, this.timeLeft),
      hearts: this.hearts,
      time: this.elapsed,
      reason,
    });
  }

  private loop = () => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.update(dt);
    this.render();
    if (this.status === "running" || this.departing()) this.raf = requestAnimationFrame(this.loop);
    else this.raf = 0;
  };

  private update(dt: number) {
    this.frame += dt;

    if (this.status !== "running") {
      // Train pulls out once the run is over (with or without you on board)
      if (this.status === "won") this.boarded = Math.min(1, this.boarded + dt * 2);
      if (this.status === "lost" || this.boarded >= 1) this.trainX += dt * (40 + (this.trainX - 232) * 1.6);
      return;
    }

    this.elapsed += dt;
    this.timeLeft -= dt;
    let hudDirty = Math.floor(this.timeLeft * 10) !== Math.floor((this.timeLeft + dt) * 10);

    // Run (unless stumbling), jump physics
    if (this.stun > 0) this.stun -= dt;
    else this.x += SPEED * dt;
    this.vy += GRAVITY * dt;
    this.y = Math.min(GROUND, this.y + this.vy * dt);
    if (this.y >= GROUND) this.vy = 0;
    if (this.invuln > 0) this.invuln -= dt;

    // Obstacles and hits (small inset so near misses feel fair)
    const px = this.x + 2;
    const pw = 5;
    const pTop = this.y - 12;
    for (const o of this.obstacles) {
      o.x += o.vx * dt;
      if (o.kind === "cat" && o.x < -12) o.x = W + 4;
      const oTop = GROUND - o.h + 1;
      const hit = px < o.x + o.w - 1 && px + pw > o.x + 1 && this.y > oTop + 1 && pTop < GROUND;
      if (hit && this.invuln <= 0) {
        this.hearts--;
        this.invuln = 1.2;
        this.stun = 0.45;
        this.x = Math.max(START_X, this.x - 6);
        hudDirty = true;
      }
    }

    if (this.x >= FINISH_X) {
      this.status = "won";
      this.emit();
      return;
    }
    if (this.hearts <= 0 || this.timeLeft <= 0) {
      this.status = "lost";
      this.emit(this.hearts <= 0 ? "hits" : "time");
      return;
    }
    if (hudDirty) this.emit();
  }

  private render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);

    this.drawTrain(ctx);

    for (const o of this.obstacles) draw(ctx, OBSTACLES[o.kind], o.x, GROUND - o.h + 1);

    // The runner: blinks while invulnerable, steps into the train on a win
    if (this.status === "won" && this.boarded >= 1) return;
    const blink = this.status === "running" && this.invuln > 0 && Math.floor(this.invuln * 10) % 2 === 0;
    if (blink) return;
    ctx.globalAlpha = this.status === "won" ? 1 - this.boarded : 1;
    const rows = this.y < GROUND ? JUMP : this.status === "running" && this.stun <= 0 ? RUN[Math.floor(this.frame * 9) % 2] : RUN[1];
    draw(ctx, rows, this.x, this.y - rows.length + 1);
    ctx.globalAlpha = 1;
  }

  /** A two-car local train waiting at the platform, pulling out at the end */
  private drawTrain(ctx: CanvasRenderingContext2D) {
    const x = Math.round(this.trainX);
    const y = 66;
    for (let car = 0; car < 2; car++) {
      const cx = x + car * 38;
      if (cx > W) break;
      ctx.fillStyle = "#e9e3d2";
      ctx.fillRect(cx, y, 36, 12);
      ctx.fillStyle = "#b8392f";
      ctx.fillRect(cx, y + 8, 36, 2);
      ctx.fillStyle = "#2a3a5e";
      for (let w = 0; w < 4; w++) ctx.fillRect(cx + 3 + w * 8, y + 2, 5, 4);
      ctx.fillStyle = "#ffd98a"; // lit windows
      for (let w = 0; w < 4; w++) ctx.fillRect(cx + 4 + w * 8, y + 3, 3, 2);
      ctx.fillStyle = "#222";
      ctx.fillRect(cx + 4, y + 12, 4, 2);
      ctx.fillRect(cx + 28, y + 12, 4, 2);
    }
  }
}
