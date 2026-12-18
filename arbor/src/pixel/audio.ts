/**
 * Sacred Kabbalistic C-Lydian Crystal Singing Bowls & Celestial Choir (100% Web Audio API)
 * Distinct from Thema Caeleste (D Dorian) and Arcana Maiora (A Minor Harp)
 */

export class ArborSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbIn: GainNode | null = null;
  private bowlTimer: number | null = null;
  private started = false;
  private stepIdx = 0;
  public enabled = true;

  // C Lydian luminous singing-bowl frequencies (C4, D4, E4, F#4, G4, A4, B4, C5, D5, E5)
  private readonly lydianScale = [
    261.63, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25,
  ];

  // Slow contemplative sequence
  private readonly bowlSequence = [0, 4, 2, 3, 6, 4, 7, 5, 2, 0];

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
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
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

    // Lush cathedral stereo-like feedback delay network
    const reverbIn = ctx.createGain();
    reverbIn.gain.setValueAtTime(0.55, now);

    const d1 = ctx.createDelay(1.5);
    d1.delayTime.setValueAtTime(0.47, now);
    const d2 = ctx.createDelay(1.5);
    d2.delayTime.setValueAtTime(0.73, now);

    const fb = ctx.createGain();
    fb.gain.setValueAtTime(0.44, now);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1600, now);

    reverbIn.connect(d1);
    reverbIn.connect(d2);
    d1.connect(lp);
    d2.connect(lp);
    lp.connect(fb).connect(d1);
    lp.connect(master);
    this.reverbIn = reverbIn;

    // Celestial C2 + G2 + E3 warm choir drone
    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.036, now);
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(260, now);
    droneFilter.connect(droneGain).connect(master);

    [65.41, 98.0, 164.81].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime(i === 2 ? 4 : -3, now);
      osc.connect(droneFilter);
      osc.start(now);
    });

    this.scheduleNextBowl();
  }

  private scheduleNextBowl() {
    if (this.bowlTimer !== null) window.clearTimeout(this.bowlTimer);
    if (!this.enabled) return;

    const noteIdx = this.bowlSequence[this.stepIdx % this.bowlSequence.length];
    this.playCrystalBowl(this.lydianScale[noteIdx], 0.055, 4.8);
    this.stepIdx++;

    const nextMs = 2400 + ((this.stepIdx * 510) % 1600);
    this.bowlTimer = window.setTimeout(() => this.scheduleNextBowl(), nextMs);
  }

  public playCrystalBowl(freq: number, peak = 0.055, dur = 3.2) {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running' || !this.masterGain || !this.reverbIn || !this.enabled) {
      return;
    }
    const now = ctx.currentTime;

    // Pure glass bowl fundamental + slight beating twin
    [freq, freq * 1.003].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak * (idx === 0 ? 1 : 0.45), now + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      gain.connect(this.reverbIn!);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    });

    // Shimmering crystal singing-bowl overtone (2.756x)
    const over = ctx.createOscillator();
    const overGain = ctx.createGain();
    over.type = 'sine';
    over.frequency.setValueAtTime(freq * 2.756, now);
    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.linearRampToValueAtTime(peak * 0.14, now + 0.08);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.55);
    over.connect(overGain).connect(this.reverbIn);
    over.start(now);
    over.stop(now + dur * 0.6);
  }

  public playSephirahTone(id: number) {
    // Kether (1) is highest crystal note, Malkuth (10) is deepest resonant root
    const idx = Math.max(0, Math.min(9, 10 - id));
    this.playCrystalBowl(this.lydianScale[idx], 0.065, 2.6);
  }

  public playZoomImpact(id: number) {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // Deep resonant sub-bass temple thump
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(118, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.65);
    subGain.gain.setValueAtTime(0.22, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    sub.connect(subGain).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.75);

    // Ascending Lydian crystal triad shimmer
    const rootIdx = Math.max(0, Math.min(7, 10 - id));
    [0, 2, 4].forEach((off, i) => {
      const f = this.lydianScale[(rootIdx + off) % this.lydianScale.length];
      window.setTimeout(() => this.playCrystalBowl(f, 0.055, 2.8), i * 55);
    });
  }

  public playPathChime(pathId: number) {
    const idx = pathId % this.lydianScale.length;
    this.playCrystalBowl(this.lydianScale[idx] * 1.5, 0.04, 1.5);
  }

  public playTick(freq = 392, duration = 0.06) {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(ctx.destination);
    if (this.reverbIn) gain.connect(this.reverbIn);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      const ctx = this.ensureCtx();
      if (ctx) {
        if (!this.started) {
          this.startSoundscape();
        } else if (this.masterGain) {
          this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
          this.masterGain.gain.exponentialRampToValueAtTime(0.36, ctx.currentTime + 0.5);
          this.scheduleNextBowl();
        }
        this.playTick(523.25, 0.08);
      }
    } else {
      if (this.bowlTimer !== null) {
        window.clearTimeout(this.bowlTimer);
        this.bowlTimer = null;
      }
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.35);
      }
    }
    return this.enabled;
  }
}
