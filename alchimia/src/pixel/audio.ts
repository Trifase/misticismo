/**
 * E Phrygian Dominant Glass Armonica & Athanor Furnace Hearth Audio Engine (100% Web Audio API)
 * Distinct from Thema (D Dorian), Arcana (A Minor Harp), Arbor (C Lydian Bowls), and I Ching (D Pentatonic Guqin)
 */

export class AlchemicaSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private echoIn: GainNode | null = null;
  private noteTimer: number | null = null;
  private started = false;
  private stepIdx = 0;
  public enabled = true;

  // E Phrygian Dominant (E4, F4, G#4, A4, B4, C5, D5, E5) — hypnotic Hermetic/Arabic alchemy scale
  private readonly phrygianDom = [
    329.63, 349.23, 415.3, 440.0, 493.88, 523.25, 587.33, 659.25,
  ];
  private readonly motif = [0, 2, 3, 2, 1, 0, 4, 5, 4, 2, 1, 0];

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
    master.gain.exponentialRampToValueAtTime(0.36, now + 2.4);
    master.connect(ctx.destination);
    this.masterGain = master;

    // Warm alembic cavern echo
    const echoIn = ctx.createGain();
    echoIn.gain.setValueAtTime(0.54, now);
    const delay = ctx.createDelay(1.4);
    delay.delayTime.setValueAtTime(0.58, now);
    const fb = ctx.createGain();
    fb.gain.setValueAtTime(0.45, now);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1250, now);

    echoIn.connect(delay).connect(lp);
    lp.connect(fb).connect(delay);
    lp.connect(master);
    this.echoIn = echoIn;

    // 1. Warm Athanor Furnace Hearth Rumble (E1 + B1 lowpass)
    const hearthGain = ctx.createGain();
    hearthGain.gain.setValueAtTime(0.045, now);
    const hearthLP = ctx.createBiquadFilter();
    hearthLP.type = 'lowpass';
    hearthLP.frequency.setValueAtTime(150, now);
    hearthLP.connect(hearthGain).connect(master);

    [41.2, 82.41, 123.47].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 1 ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.connect(hearthLP);
      osc.start(now);
    });

    this.scheduleNextGlassTone();
  }

  private scheduleNextGlassTone() {
    if (this.noteTimer !== null) window.clearTimeout(this.noteTimer);
    if (!this.enabled) return;

    const idx = this.motif[this.stepIdx % this.motif.length];
    this.playGlassArmonica(this.phrygianDom[idx], 0.048, 3.8);
    this.stepIdx++;

    const nextMs = 1950 + ((this.stepIdx * 470) % 1450);
    this.noteTimer = window.setTimeout(() => this.scheduleNextGlassTone(), nextMs);
  }

  /** Eerie singing glass-armonica tone (slow swell + shimmering glass harmonic) */
  public playGlassArmonica(freq: number, peak = 0.05, dur = 3.4) {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running' || !this.masterGain || !this.echoIn || !this.enabled) return;
    const now = ctx.currentTime;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.55);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    // Subtle tremolo LFO like wet fingers circling crystal glass
    const lfo = ctx.createOscillator();
    const lfoG = ctx.createGain();
    lfo.frequency.setValueAtTime(4.2, now);
    lfoG.gain.setValueAtTime(freq * 0.004, now);
    lfo.connect(lfoG).connect(osc.frequency);

    const over = ctx.createOscillator();
    const oGain = ctx.createGain();
    over.type = 'sine';
    over.frequency.setValueAtTime(freq * 3.0, now);
    oGain.gain.setValueAtTime(0.08, now);
    over.connect(oGain).connect(gain);

    osc.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.echoIn);

    osc.start(now);
    over.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.05);
    over.stop(now + dur + 0.05);
    lfo.stop(now + dur + 0.05);
  }

  /** Deep Bronze Philosopher's Gong + Ascending Glass Chord on Artifact Zoom / Transmutation */
  public playTransmuteGong(stageIdx = 0) {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // Deep bronze sub-gong
    const gong = ctx.createOscillator();
    const gGain = ctx.createGain();
    gong.type = 'triangle';
    gong.frequency.setValueAtTime(110 + stageIdx * 12, now);
    gong.frequency.exponentialRampToValueAtTime(52, now + 1.1);
    gGain.gain.setValueAtTime(0.22, now);
    gGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
    gong.connect(gGain).connect(ctx.destination);
    if (this.echoIn) gGain.connect(this.echoIn);
    gong.start(now);
    gong.stop(now + 1.25);

    [0, 2, 4, 7].forEach((n, i) => {
      const f = this.phrygianDom[(n + stageIdx) % this.phrygianDom.length];
      window.setTimeout(() => this.playGlassArmonica(f, 0.045, 2.2), i * 65);
    });
  }

  public playBubbleTick(freq = 520) {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.78, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.075);
    g.gain.setValueAtTime(0.036, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      const ctx = this.ensureCtx();
      if (ctx) {
        if (!this.started) this.startSoundscape();
        else if (this.masterGain) {
          this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
          this.masterGain.gain.exponentialRampToValueAtTime(0.36, ctx.currentTime + 0.5);
          this.scheduleNextGlassTone();
        }
      }
    } else {
      if (this.noteTimer !== null) {
        window.clearTimeout(this.noteTimer);
        this.noteTimer = null;
      }
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.35);
      }
    }
    return this.enabled;
  }
}
