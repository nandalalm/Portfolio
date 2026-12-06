/**
 * Street sounds. Most are synthesised with Web Audio: crickets at night, the
 * crossing bell, the train's horn and rumble, crows, and the hum of a lamp you
 * click. The daytime background, the vending machine (coin, then the can's
 * thud) and the cat use recordings from public/sounds. Created only when
 * someone turns sound on, so nothing loads or plays by default.
 */
const SAMPLES = {
  day: "/sounds/day-ambient.mp3",
  coin: "/sounds/coin.mp3",
  thud: "/sounds/thud.mp3",
  catA: "/sounds/cat-a.mp3",
  catB: "/sounds/cat-b.mp3",
  catC: "/sounds/cat-c.mp3",
} as const;
const VOLUME = 0.55;
/** The day recording is very quiet (peaks around -40 dB), so it's boosted */
const DAY_GAIN = 10;

export class StreetSound {
  private ctx = new AudioContext();
  private master = this.ctx.createGain();
  private ambient = this.ctx.createGain();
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

  constructor() {
    this.master.gain.value = VOLUME;
    // fetch the recordings now, so the first click plays without a delay
    Object.values(SAMPLES).forEach((url) => void this.sample(url));
    this.master.connect(this.ctx.destination);
    this.ambient.connect(this.master);
    this.dayGain.gain.value = 0;
    this.dayGain.connect(this.ambient);
    // two seconds of white noise, reused by every noisy sound
    this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  /** Resume after a user gesture; suspend when the banner is off screen. */
  setActive(active: boolean) {
    if (active) void this.ctx.resume();
    else void this.ctx.suspend();
  }

  /** Sounds made while paused would pile up and all play on resume, so skip them. */
  private get running() {
    return this.ctx.state === "running";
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
    if (!this.running) return;
    const buf = await this.sample(url);
    if (!buf || !this.running) return;
    const src = this.ctx.createBufferSource();
    const g = this.ctx.createGain();
    src.buffer = buf;
    g.gain.value = vol;
    src.connect(g).connect(this.master);
    src.start(this.ctx.currentTime + delay);
  }

  /** Silence everything for a while (the day/night time-lapse), then fade back in */
  hush(ms: number) {
    const g = this.master.gain;
    const t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + 0.15);
    g.setValueAtTime(0, t + ms / 1000);
    g.linearRampToValueAtTime(VOLUME, t + ms / 1000 + 0.6);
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
      if (!this.running) return;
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
        o.connect(g).connect(this.master);
        o.start(t);
        o.stop(t + 0.35);
      }
    };
    strike();
    this.bellTimer = window.setInterval(strike, 450);
  }

  /** The train's horn: once as it pulls in, twice ("honk-honk") as it leaves */
  horn(times = 1) {
    if (!this.running) return;
    const start = this.ctx.currentTime;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1400;
    lp.connect(this.master);
    const len = times > 1 ? 0.32 : 0.6;
    for (let n = 0; n < times; n++) {
      const t = start + n * (len + 0.16);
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
    if (!this.running) return;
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
    src.connect(lp).connect(g).connect(this.master);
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
  private burst(at: number, dur: number, vol: number, type: BiquadFilterType, freq: number, q = 1, out: AudioNode = this.master) {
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

  /** A bright bell tone that rings on for a moment */
  private chime(at: number, freq: number, vol: number, ring: number) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + ring);
    o.connect(g).connect(this.master);
    o.start(at);
    o.stop(at + ring + 0.02);
  }

  /** The girl's bicycle bell: "ring-ring" */
  bikeBell() {
    if (!this.running) return;
    const t = this.ctx.currentTime;
    for (const at of [t, t + 0.17]) {
      this.chime(at, 2350, 0.05, 0.5);
      this.chime(at, 3540, 0.022, 0.35);
      this.chime(at, 5150, 0.01, 0.2);
    }
  }

  /** Opening a can: a click, then a short hiss */
  canOpen() {
    if (!this.running) return;
    const t = this.ctx.currentTime;
    this.burst(t, 0.02, 0.25, "highpass", 3000);
    this.burst(t + 0.015, 0.4, 0.09, "bandpass", 5200, 0.7);
  }

  /** The student's phone: two soft notes, like a message arriving */
  ding() {
    if (!this.running) return;
    const t = this.ctx.currentTime;
    this.chime(t, 1319, 0.05, 0.25);
    this.chime(t + 0.12, 1760, 0.05, 0.45);
  }

  /** The old man lowering his newspaper: a few dry rustles */
  rustle() {
    if (!this.running) return;
    const t = this.ctx.currentTime;
    for (const at of [0, 0.08, 0.17, 0.27]) this.burst(t + at, 0.05 + Math.random() * 0.04, 0.07, "bandpass", 2200 + Math.random() * 1500, 0.8);
  }

  /** Music leaking from the student's earphones: a faint, tinny tick on each beat */
  earTick(accent: boolean) {
    if (!this.running) return;
    const t = this.ctx.currentTime;
    this.burst(t, 0.03, accent ? 0.03 : 0.018, "highpass", 7500, 1, this.ambient);
    if (accent) this.burst(t, 0.07, 0.03, "bandpass", 1100, 4, this.ambient);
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
    if (!this.running) return;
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
    f.connect(g).connect(this.master);
    o.start(t);
    o2.start(t);
    o.stop(t + 0.8);
    o2.stop(t + 0.8);
  }

  /** A crow you clicked: wing beats and a hoarse caw */
  crow() {
    if (!this.running) return;
    this.wings();
    this.caw(this.ctx.currentTime + 0.12, 0.09);
  }

  /** Crows taking off on their own (the train): just soft wing beats */
  wings(vol = 0.14) {
    if (!this.running) return;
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
      src.connect(lp).connect(g).connect(this.master);
      src.start(at, Math.random());
      src.stop(at + 0.12);
      at += 0.13 - n * 0.006;
    }
  }

  /** One caw; quiet and muffled when distant (the crows coming in at sunrise) */
  caw(at = this.ctx.currentTime, vol = 0.09, distant = false) {
    if (!this.running) return;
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
    o.connect(band).connect(g).connect(this.master);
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
    o.connect(g).connect(this.master);
    o.start(at);
    o.stop(at + 0.18);
  }

  close() {
    clearInterval(this.bellTimer);
    clearTimeout(this.ambientTimer);
    void this.ctx.close();
  }
}
