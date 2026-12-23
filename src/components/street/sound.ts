/**
 * Street sounds. Most are synthesised with Web Audio: crickets at night, the
 * crossing bell, the train's horn and rumble, crows, and the hum of a lamp you
 * click. The daytime background, the vending machine (coin, then the can's
 * thud), the cat, the old man's newspaper, the girl's bike bell and the
 * student eating use
 * recordings from public/sounds. Created only when someone turns sound on, so
 * nothing loads or plays by default.
 */
const SAMPLES = {
  day: "/sounds/day-ambient.mp3",
  coin: "/sounds/coin.mp3",
  thud: "/sounds/thud.mp3",
  catA: "/sounds/cat-a.mp3",
  catB: "/sounds/cat-b.mp3",
  catC: "/sounds/cat-c.mp3",
  paper: "/sounds/paper-flip.mp3",
  bell: "/sounds/bike-bell.mp3",
  eat: "/sounds/eating.mp3",
} as const;
const VOLUME = 0.55;
/** The day recording is very quiet (peaks around -40 dB), so it's boosted */
const DAY_GAIN = 10;

export class StreetSound {
  private ctx = new AudioContext();
  private master = this.ctx.createGain();
  private ambient = this.ctx.createGain();
  /**
   * Everything that isn't background (trains, the can, the engine, the owl…)
   * goes out through here; a day/night switch swaps it for a new one, so
   * whatever the old round had playing or lined up is cut off for good
   */
  private fx = this.ctx.createGain();
  /** The daytime loop runs all along once started, faded out at night */
  private dayGain = this.ctx.createGain();
  private dayLoop = false;
  private ambientOn = false;
  private noise: AudioBuffer;
  private bellTimer = 0;
  private ambientTimer = 0;
  private night = true;
  private samples = new Map<string, Promise<AudioBuffer | null>>();
  private catBag: string[] = [];
  private lastCat = "";
  private paperUntil = 0;

  constructor() {
    this.master.gain.value = VOLUME;
    // fetch the recordings now, so the first click plays without a delay
    Object.values(SAMPLES).forEach((url) => void this.sample(url));
    this.master.connect(this.ctx.destination);
    this.ambient.connect(this.master);
    this.fx.connect(this.master);
    this.dayGain.gain.value = 0;
    this.dayGain.connect(this.ambient);
    // two seconds of white noise, reused by every noisy sound
    this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  /** Resume after a user gesture; suspend when the banner is off screen. */
  setActive(active: boolean) {
    // already shut down (the page was left): nothing to pause or wake
    if (this.ctx.state === "closed") return;
    if (this.ctx.state === "running") this.unlocked = true;
    this.wanted = active;
    if (!active) {
      this.ctx.suspend().catch(() => {});
      return;
    }
    // A hush (the time-lapse) is timed on the audio clock, which stood still
    // while suspended: if it should have ended by now, end it, so the street is
    // heard straight away when it scrolls back into view
    if (this.hushUntil && performance.now() > this.hushUntil && !this.held) {
      this.hushUntil = 0;
      const g = this.master.gain;
      const t = this.ctx.currentTime;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(VOLUME, t + 0.3);
    }
    this.ctx.resume().catch(() => {});
  }
  /** When the current hush ends, in page time (0: none) */
  private hushUntil = 0;
  /** Held silent (while a day/night switch fast-forwards the street) */
  private held = false;

  /** Should be heard now (the banner is in view, the tab in front) */
  private wanted = false;
  /** The browser has let it play before, so waking it up again always works */
  private unlocked = false;

  /**
   * Sounds made while paused would pile up and all play on resume, so skip them.
   * Waking up takes a moment, though: a sound made then (the train's horn just as
   * the street scrolls back into view) is kept, and starts once it's awake.
   */
  private get running() {
    const { state } = this.ctx;
    return this.wanted && (state === "running" || (this.unlocked && state === "suspended"));
  }
  /** Running, and not held silent by a day/night switch */
  private get audible() {
    return this.running && !this.held;
  }

  private sample(url: string) {
    let p = this.samples.get(url);
    if (!p) {
      p = fetch(url)
        .then((r) => r.arrayBuffer())
        .then((b) => this.ctx.decodeAudioData(b))
        .catch(() => null);
      this.samples.set(url, p);
    }
    return p;
  }

  private async play(url: string, vol = 1, delay = 0) {
    if (!this.audible) return;
    const buf = await this.sample(url);
    if (!buf || !this.audible) return;
    const src = this.ctx.createBufferSource();
    const g = this.ctx.createGain();
    src.buffer = buf;
    g.gain.value = vol;
    src.connect(g).connect(this.fx);
    src.start(this.ctx.currentTime + delay);
  }

  /** Silence everything for a while (the day/night time-lapse), then fade back in */
  hush(ms: number) {
    this.hushUntil = performance.now() + ms;
    if (this.held) return; // already silent, until release()
    const g = this.master.gain;
    const t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + 0.15);
    g.setValueAtTime(0, t + ms / 1000);
    g.linearRampToValueAtTime(VOLUME, t + ms / 1000 + 0.6);
  }

  /** Silent until release(): nothing from the round being fast-forwarded is heard */
  hold() {
    this.held = true;
    // cut off whatever the old round has playing or lined up (an engine, a can…)
    this.fx.disconnect();
    this.fx = this.ctx.createGain();
    this.fx.connect(this.master);
    const g = this.master.gain;
    const t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + 0.15);
  }

  /** The new mode's round is starting: its sounds fade back in */
  release() {
    if (!this.held) return;
    this.held = false;
    this.hushUntil = 0;
    const g = this.master.gain;
    const t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(VOLUME, t + 0.6);
  }

  setNight(night: boolean) {
    this.night = night;
    if (this.ambientOn) void this.syncDay();
  }

  /** Crickets at night (synthesised); by day, the recorded background on a loop */
  startAmbient() {
    clearTimeout(this.ambientTimer);
    this.ambientOn = true;
    void this.syncDay();
    const loop = () => {
      if (this.running && this.night) this.crickets();
      this.ambientTimer = window.setTimeout(loop, 900 + Math.random() * 500);
    };
    loop();
  }

  /** Fade the day loop in or out to match the theme, starting it the first time */
  private async syncDay() {
    const g = this.dayGain.gain;
    const t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(this.night ? 0 : DAY_GAIN, t + 1.5);
    if (this.night || this.dayLoop) return;
    this.dayLoop = true;
    const buf = await this.sample(SAMPLES.day);
    if (!buf || this.ctx.state === "closed") return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(this.dayGain);
    src.start();
  }

  /** Three quick chirps, sometimes answered by a second cricket. */
  private crickets() {
    const t = this.ctx.currentTime;
    const chirp = (at: number, freq: number, vol: number) => {
      for (let i = 0; i < 3; i++) {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.frequency.value = freq;
        const s = at + i * 0.055;
        g.gain.setValueAtTime(0, s);
        g.gain.linearRampToValueAtTime(vol, s + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, s + 0.04);
        o.connect(g).connect(this.ambient);
        o.start(s);
        o.stop(s + 0.05);
      }
    };
    chirp(t, 4600, 0.025);
    if (Math.random() < 0.5) chirp(t + 0.35 + Math.random() * 0.2, 5100, 0.015);
  }

  /** The crossing bell: a bright double-tone strike, repeated until stopped. */
  bell(on: boolean) {
    clearInterval(this.bellTimer);
    if (!on) return;
    const strike = () => {
      if (!this.audible) return;
      const t = this.ctx.currentTime;
      for (const [freq, vol] of [
        [740, 0.07],
        [1860, 0.03],
      ]) {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "triangle";
        o.frequency.value = freq;
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
        o.connect(g).connect(this.fx);
        o.start(t);
        o.stop(t + 0.35);
      }
    };
    strike();
    this.bellTimer = window.setInterval(strike, 450);
  }

  /** The train's horn: one long blast as it pulls in, the same blast twice as it leaves */
  horn(times = 1) {
    if (!this.audible) return;
    const start = this.ctx.currentTime;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1400;
    lp.connect(this.fx);
    const len = 0.6;
    for (let n = 0; n < times; n++) {
      const t = start + n * (len + 0.4);
      for (const freq of [349, 440]) {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "sawtooth";
        o.frequency.value = freq;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.045, t + 0.04);
        g.gain.setValueAtTime(0.045, t + len - 0.1);
        g.gain.linearRampToValueAtTime(0, t + len);
        o.connect(g).connect(lp);
        o.start(t);
        o.stop(t + len + 0.05);
      }
    }
  }

  /** Low rumble plus the "ta-tan, ta-tan" of the rail joints, for `seconds`. */
  rumble(seconds: number, beatEvery = 0.55) {
    if (!this.audible) return;
    const t = this.ctx.currentTime;
    // the day sounds or crickets quieten while the train goes by
    this.duck(seconds * 1000 - 1200, 0.4, 1);
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 160;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.35, t + 1.2);
    g.gain.setValueAtTime(0.35, t + seconds - 1.5);
    g.gain.linearRampToValueAtTime(0, t + seconds);
    src.connect(lp).connect(g).connect(this.fx);
    src.start(t);
    src.stop(t + seconds);
    for (let at = 0.6; at < seconds - 0.8; at += beatEvery * 2) {
      this.thud(t + at, 0.05);
      this.thud(t + at + 0.14, 0.04);
    }
  }

  /** Vending machine: the coin goes in, then the can thuds into the tray */
  vend() {
    void this.play(SAMPLES.coin, 0.9);
    void this.play(SAMPLES.thud, 1, 0.55);
  }

  /** A short burst of the shared noise through a filter (rustles, hisses, ticks) */
  private burst(at: number, dur: number, vol: number, type: BiquadFilterType, freq: number, q = 1, out: AudioNode = this.fx) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(f).connect(g).connect(out);
    src.start(at, Math.random());
    src.stop(at + dur + 0.02);
  }

  /** The girl's bicycle bell: "ring-ring" */
  bikeBell() {
    void this.play(SAMPLES.bell, 0.35);
  }

  /**
   * The scooter's engine for `seconds`: a two-stroke "putt-putt" with a little
   * whine under it, fading in, and fading out over the last `fadeOut` seconds
   * (as it brakes, say). The background dips so it's heard.
   */
  putter(seconds: number, fadeOut = Math.min(0.7, seconds / 3)) {
    if (!this.audible) return;
    const t = this.ctx.currentTime;
    const end = t + seconds;
    const bus = this.ctx.createGain();
    bus.connect(this.fx);
    const fade = Math.min(0.7, seconds / 3);
    bus.gain.setValueAtTime(0, t);
    bus.gain.linearRampToValueAtTime(1, t + fade);
    bus.gain.setValueAtTime(1, end - fadeOut);
    bus.gain.linearRampToValueAtTime(0, end);
    for (let at = 0; at < seconds; at += 0.075) this.burst(t + at, 0.045, 0.2, "bandpass", 620, 1.4, bus);
    const o = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(95, t);
    o.frequency.linearRampToValueAtTime(120, end - fadeOut);
    o.frequency.linearRampToValueAtTime(85, end); // the revs dropping as it fades
    lp.type = "lowpass";
    lp.frequency.value = 900;
    g.gain.value = 0.03;
    o.connect(lp).connect(g).connect(bus);
    o.start(t);
    o.stop(end + 0.05);
    this.duck(seconds * 1000, 0.35, 0.3);
  }

  /** The scooter's horn: a short, light "meep-meep" */
  scooterHorn() {
    if (!this.audible) return;
    this.duck(900, 0.3);
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1800;
    lp.connect(this.fx);
    const t0 = this.ctx.currentTime;
    for (const at of [0, 0.21]) {
      const t = t0 + at;
      for (const freq of [466, 554]) {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "square";
        o.frequency.value = freq;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.035, t + 0.015);
        g.gain.setValueAtTime(0.035, t + 0.12);
        g.gain.linearRampToValueAtTime(0, t + 0.14);
        o.connect(g).connect(lp);
        o.start(t);
        o.stop(t + 0.16);
      }
    }
  }

  /** The owl: two soft, low "hoo"s */
  hoot() {
    if (!this.audible) return;
    this.duck(1200, 0.3);
    const t = this.ctx.currentTime;
    for (const [at, len, f] of [
      [0, 0.32, 392],
      [0.42, 0.55, 370],
    ]) {
      const o = this.ctx.createOscillator();
      const vib = this.ctx.createOscillator();
      const vibDepth = this.ctx.createGain();
      const g = this.ctx.createGain();
      const lp = this.ctx.createBiquadFilter();
      o.type = "sine";
      o.frequency.setValueAtTime(f, t + at);
      o.frequency.linearRampToValueAtTime(f * 0.94, t + at + len);
      vib.frequency.value = 6;
      vibDepth.gain.value = 4;
      vib.connect(vibDepth).connect(o.frequency);
      lp.type = "lowpass";
      lp.frequency.value = 900;
      g.gain.setValueAtTime(0, t + at);
      g.gain.linearRampToValueAtTime(0.08, t + at + 0.06);
      g.gain.setValueAtTime(0.08, t + at + len - 0.12);
      g.gain.linearRampToValueAtTime(0, t + at + len);
      o.connect(lp).connect(g).connect(this.fx);
      o.start(t + at);
      vib.start(t + at);
      o.stop(t + at + len + 0.02);
      vib.stop(t + at + len + 0.02);
    }
  }

  /** The student biting into his onigiri (a recording) */
  bite() {
    void this.play(SAMPLES.eat, 0.5);
  }

  /**
   * The old man's newspaper (a page turn, or the paper lowered or folded): a
   * recording, played to the end before it can play again
   */
  paper() {
    const now = this.ctx.currentTime;
    if (!this.audible || now < this.paperUntil) return;
    this.paperUntil = now + 1.3;
    void this.play(SAMPLES.paper, 3);
  }

  /**
   * Petting the cat: the three sounds in a shuffled order. Each plays once
   * before any repeats, and the same one never plays twice in a row.
   */
  cat() {
    if (!this.catBag.length) {
      const all: string[] = [SAMPLES.catA, SAMPLES.catB, SAMPLES.catC];
      do this.catBag = [...all].sort(() => Math.random() - 0.5);
      while (this.catBag[this.catBag.length - 1] === this.lastCat);
    }
    const sound = this.catBag.pop()!;
    this.lastCat = sound;
    this.duck(1800);
    void this.play(sound, 1.8);
  }

  /** Lower the background (day sounds, crickets) for a while so a sound stands out */
  private duck(ms: number, level = 0.25, fade = 0.12) {
    const g = this.ambient.gain;
    const t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(level, t + fade);
    g.setValueAtTime(level, t + ms / 1000);
    g.linearRampToValueAtTime(1, t + ms / 1000 + 0.8);
  }

  /** Clicking a lamp: a low mains hum that dips and comes back */
  lampHum() {
    if (!this.audible) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = "sawtooth";
    o.frequency.value = 100;
    o2.type = "sine";
    o2.frequency.value = 200;
    f.type = "lowpass";
    f.frequency.value = 700;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.08);
    g.gain.linearRampToValueAtTime(0.03, t + 0.25);
    g.gain.linearRampToValueAtTime(0.15, t + 0.42);
    g.gain.linearRampToValueAtTime(0, t + 0.75);
    o.connect(f);
    o2.connect(f);
    f.connect(g).connect(this.fx);
    o.start(t);
    o2.start(t);
    o.stop(t + 0.8);
    o2.stop(t + 0.8);
  }

  /** A crow you clicked: wing beats and a hoarse caw */
  crow() {
    if (!this.audible) return;
    this.wings();
    this.caw(this.ctx.currentTime + 0.12, 0.09);
  }

  /** Crows taking off on their own (the train): just soft wing beats */
  wings(vol = 0.14) {
    if (!this.audible) return;
    let at = this.ctx.currentTime;
    for (let n = 0; n < 7; n++) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noise;
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 700;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(vol * (1 - n / 9), at + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.11);
      src.connect(lp).connect(g).connect(this.fx);
      src.start(at, Math.random());
      src.stop(at + 0.12);
      at += 0.13 - n * 0.006;
    }
  }

  /** One caw; quiet and muffled when distant (the crows coming in at sunrise) */
  caw(at = this.ctx.currentTime, vol = 0.09, distant = false) {
    if (!this.audible) return;
    const o = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoDepth = this.ctx.createGain();
    const band = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(560, at);
    o.frequency.exponentialRampToValueAtTime(430, at + 0.3);
    lfo.frequency.value = 55;
    lfoDepth.gain.value = 30;
    lfo.connect(lfoDepth).connect(o.frequency);
    band.type = "bandpass";
    band.frequency.value = distant ? 900 : 1250;
    band.Q.value = 2.5;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.03);
    g.gain.setValueAtTime(vol, at + 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.33);
    o.connect(band).connect(g).connect(this.fx);
    o.start(at);
    lfo.start(at);
    o.stop(at + 0.35);
    lfo.stop(at + 0.35);
  }


  private thud(at: number, vol: number) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.frequency.setValueAtTime(170, at);
    o.frequency.exponentialRampToValueAtTime(55, at + 0.12);
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
    o.connect(g).connect(this.fx);
    o.start(at);
    o.stop(at + 0.18);
  }

  /** Shut down for good (safe to call more than once) */
  close() {
    clearInterval(this.bellTimer);
    clearTimeout(this.ambientTimer);
    if (this.ctx.state !== "closed") this.ctx.close().catch(() => {});
  }
}
