/**
 * East Asian D-Pentatonic Guqin / Guzheng & Ancient Bronze Coin Audio Engine (100% Web Audio API)
 * Distinct from Thema (D Dorian), Arcana (A Minor Harp), and Arbor (C Lydian Bowls)
 */

export class OraculumSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private echoIn: GainNode | null = null;
  private melodyTimer: number | null = null;
  private started = false;
  private stepIdx = 0;
  public enabled = true;

  // D Major Pentatonic (D3, E3, F#3, A3, B3, D4, E4, F#4, A4, B4, D5)
  private readonly pentatonic = [
    146.83, 164.81, 185.0, 220.0, 246.94, 293.66, 329.63, 369.99, 440.0, 493.88, 587.33,
  ];
  private readonly phrase = [5, 7, 8, 6, 5, 3, 4, 5, 8, 9, 8, 7, 5, 3, 2, 0];

  constructor() {
    const unlock = () => {
      if (!this.enabled) return;
      this.ensureCtx();
      this.startSoundscape();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  private ensureCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  private startSoundscape() {
    if (this.started || !this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.started = true;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.38, now + 2.2);
    master.connect(ctx.destination);
    this.masterGain = master;

    // Mountain valley echo bus
    const echoIn = ctx.createGain();
    echoIn.gain.setValueAtTime(0.5, now);
    const delay = ctx.createDelay(1.2);
    delay.delayTime.setValueAtTime(0.46, now);
    const fb = ctx.createGain();
    fb.gain.setValueAtTime(0.42, now);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1400, now);

    echoIn.connect(delay).connect(lp);
    lp.connect(fb).connect(delay);
    lp.connect(master);
    this.echoIn = echoIn;

    // Quiet meditative mountain drone (D2 + A2)
    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.028, now);
    const droneLP = ctx.createBiquadFilter();
    droneLP.type = 'lowpass';
    droneLP.frequency.setValueAtTime(200, now);
    droneLP.connect(droneGain).connect(master);
    [73.42, 110.0].forEach((f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.connect(droneLP);
      osc.start(now);
    });

    this.scheduleNextPluck();
  }

  private scheduleNextPluck() {
    if (this.melodyTimer !== null) window.clearTimeout(this.melodyTimer);
    if (!this.enabled) return;

    const noteIdx = this.phrase[this.stepIdx % this.phrase.length];
    const bend = this.stepIdx % 4 === 2; // Authentic Guqin silk-string pitch slide
    this.playGuqinPluck(this.pentatonic[noteIdx], 0.062, bend);
    this.stepIdx++;

    const delays = [1450, 1200, 1800, 2300, 1300, 1650, 2100, 2600];
    this.melodyTimer = window.setTimeout(
      () => this.scheduleNextPluck(),
      delays[this.stepIdx % delays.length]
    );
  }

  public playGuqinPluck(freq: number, peak = 0.065, slide = false) {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running' || !this.masterGain || !this.echoIn || !this.enabled) return;
    const now = ctx.currentTime;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + 1.8);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    if (slide) {
      osc.frequency.setValueAtTime(freq * 0.94, now);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.24);
    } else {
      osc.frequency.setValueAtTime(freq, now);
    }

    const harm = ctx.createOscillator();
    harm.type = 'sine';
    harm.frequency.setValueAtTime(freq * 2, now);
    const hGain = ctx.createGain();
    hGain.gain.setValueAtTime(0.32, now);
    hGain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

    osc.connect(filter);
    harm.connect(hGain).connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.echoIn);

    osc.start(now);
    harm.start(now);
    osc.stop(now + 3.3);
    harm.stop(now + 3.3);
  }

  /** Realistic triple ancient bronze coin clink + sub-impact */
  public playCoinCast(lineValue: number) {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // 3 staggered metallic bronze coin pings
    [0, 0.07, 0.145].forEach((offset, i) => {
      const t0 = now + offset;
      const base = 1850 + i * 310 + (lineValue % 3) * 140;
      [base, base * 1.41, base * 2.18].forEach((f, j) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t0);
        g.gain.setValueAtTime(0.032 / (j + 1), t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42 - j * 0.08);
        osc.connect(g).connect(ctx.destination);
        if (this.echoIn) g.connect(this.echoIn);
        osc.start(t0);
        osc.stop(t0 + 0.45);
      });
    });

    // Subtle deep drum thud for OOMPHF
    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(110, now);
    thud.frequency.exponentialRampToValueAtTime(48, now + 0.28);
    tg.gain.setValueAtTime(0.16, now);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    thud.connect(tg).connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.35);
  }

  /** Deep temple bronze bell + pentatonic flourish on Hexagram reveal */
  public playHexagramReveal() {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const bell = ctx.createOscillator();
    const bg = ctx.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(146.83, now);
    bg.gain.setValueAtTime(0.18, now);
    bg.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    bell.connect(bg).connect(ctx.destination);
    if (this.echoIn) bg.connect(this.echoIn);
    bell.start(now);
    bell.stop(now + 2.5);

    [5, 6, 8, 10].forEach((idx, i) => {
      window.setTimeout(() => this.playGuqinPluck(this.pentatonic[idx], 0.055, i === 3), i * 85);
    });
  }

  public playTick(freq = 440, dur = 0.05) {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.03, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      const ctx = this.ensureCtx();
      if (ctx) {
        if (!this.started) this.startSoundscape();
        else if (this.masterGain) {
          this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
          this.masterGain.gain.exponentialRampToValueAtTime(0.38, ctx.currentTime + 0.5);
          this.scheduleNextPluck();
        }
      }
    } else {
      if (this.melodyTimer !== null) {
        window.clearTimeout(this.melodyTimer);
        this.melodyTimer = null;
      }
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.35);
      }
    }
    return this.enabled;
  }
}
