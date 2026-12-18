/**
 * Cosmic Prismatic Space-Temple Soundscape for OBSERVATORIUM ARCANUM (100% Web Audio API)
 * - G Minor / Dorian deep resonant synth-choir fifths + slow cosmic sub-pulse
 * - Distinct chromatic hover chime per Pentacle vertex + massive Portal Warp boom!
 */

export class PortalSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private echoIn: GainNode | null = null;
  private pulseTimer: number | null = null;
  private started = false;
  private stepIdx = 0;
  public enabled = true;

  // G Minor / Dorian luminous celestial chords
  private readonly chords: number[][] = [
    [196.0, 293.66, 349.23, 466.16], // Gm7
    [155.56, 233.08, 293.66, 392.0], // EbMaj7
    [174.61, 261.63, 329.63, 440.0], // F6
    [146.83, 220.0, 293.66, 349.23], // Dm7
  ];

  // Vertex signature frequencies (one per realm)
  private readonly vertexFreqs = [392.0, 440.0, 466.16, 523.25, 587.33];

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

    const echoIn = ctx.createGain();
    echoIn.gain.setValueAtTime(0.55, now);
    const delay = ctx.createDelay(1.4);
    delay.delayTime.setValueAtTime(0.62, now);
    const fb = ctx.createGain();
    fb.gain.setValueAtTime(0.46, now);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1500, now);

    echoIn.connect(delay).connect(lp);
    lp.connect(fb).connect(delay);
    lp.connect(master);
    this.echoIn = echoIn;

    // Deep cosmic G1 + D2 temple drone
    const droneG = ctx.createGain();
    droneG.gain.setValueAtTime(0.04, now);
    const droneLP = ctx.createBiquadFilter();
    droneLP.type = 'lowpass';
    droneLP.frequency.setValueAtTime(180, now);
    droneLP.connect(droneG).connect(master);
    [49.0, 73.42].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.connect(droneLP);
      osc.start(now);
    });

    this.scheduleNextChord();
  }

  private scheduleNextChord() {
    if (this.pulseTimer !== null) window.clearTimeout(this.pulseTimer);
    if (!this.enabled) return;

    const ctx = this.ctx;
    if (ctx && ctx.state === 'running' && this.masterGain && this.echoIn) {
      const now = ctx.currentTime;
      const chord = this.chords[this.stepIdx % this.chords.length];
      chord.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const lp = ctx.createBiquadFilter();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f, now);
        osc.detune.setValueAtTime((idx - 1.5) * 5, now);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(900, now);
        lp.frequency.exponentialRampToValueAtTime(340, now + 4.8);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.022, now + 1.4);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 5.4);
        osc.connect(lp).connect(g);
        g.connect(this.masterGain!);
        g.connect(this.echoIn!);
        osc.start(now);
        osc.stop(now + 5.5);
      });
    }

    this.stepIdx++;
    this.pulseTimer = window.setTimeout(() => this.scheduleNextChord(), 4800);
  }

  public playVertexHover(idx: number) {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const f = this.vertexFreqs[idx % this.vertexFreqs.length];
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(f * 1.12, now + 0.09);
    g.gain.setValueAtTime(0.045, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(g).connect(ctx.destination);
    if (this.echoIn) g.connect(this.echoIn);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playPortalWarp() {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // Massive sub-bass warp drop
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.85);
    sg.gain.setValueAtTime(0.24, now);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    sub.connect(sg).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.95);

    // Prismatic ascending warp arpeggio
    [196.0, 293.66, 392.0, 466.16, 587.33, 783.99].forEach((f, i) => {
      const t0 = now + i * 0.045;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.048, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.7);
      osc.connect(g).connect(ctx.destination);
      if (this.echoIn) g.connect(this.echoIn);
      osc.start(t0);
      osc.stop(t0 + 0.75);
    });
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
          this.scheduleNextChord();
        }
      }
    } else {
      if (this.pulseTimer !== null) {
        window.clearTimeout(this.pulseTimer);
        this.pulseTimer = null;
      }
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.35);
      }
    }
    return this.enabled;
  }
}
