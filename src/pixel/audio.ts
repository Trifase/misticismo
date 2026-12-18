/**
 * Procedural Web Audio Deep Mystical Cyber-Temple Soundtrack & Ritual Synth
 * - Warm sub-bass temple bed (D1/A1)
 * - Generative slow mystical melody in D Dorian / Phrygian with ethereal FM bells,
 *   warm triangle-pad voices, and a stereo-like feedback echo delay line.
 * - Enabled by default; unlocks seamlessly on the first user gesture.
 */

export class RitualSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private melodyTimer: number | null = null;
  private started = false;
  private stepIdx = 0;
  public enabled = true;

  // Sacred mystical scale in D (D3, Eb3/E3, F3, G3, A3, Bb3/B3, C4, D4, E4, F4, A4)
  private readonly phrases: number[][] = [
    [293.66, 329.63, 349.23, 440.0, 392.0, 349.23, 329.63, 293.66],
    [220.0, 293.66, 349.23, 523.25, 440.0, 392.0, 329.63, 261.63],
    [293.66, 311.13, 349.23, 440.0, 587.33, 523.25, 440.0, 349.23],
    [196.0, 293.66, 329.63, 440.0, 493.88, 440.0, 349.23, 293.66],
  ];
  private readonly bassRoots = [73.42, 65.41, 58.27, 55.0]; // D2, C2, Bb1, A1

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

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.42, ctx.currentTime + 2.0);
    master.connect(ctx.destination);
    this.masterGain = master;

    // Mystical temple echo/reverb-like feedback delay bus
    const delay = ctx.createDelay(1.2);
    delay.delayTime.setValueAtTime(0.54, ctx.currentTime);
    const feedback = ctx.createGain();
    feedback.gain.setValueAtTime(0.46, ctx.currentTime);
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.setValueAtTime(1450, ctx.currentTime);

    delay.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(delay);
    delayFilter.connect(master);
    this.delayNode = delay;

    // Subtle deep obsidian temple bed (D2 + A2)
    const bedGain = ctx.createGain();
    bedGain.gain.setValueAtTime(0.036, ctx.currentTime);
    const bedFilter = ctx.createBiquadFilter();
    bedFilter.type = 'lowpass';
    bedFilter.frequency.setValueAtTime(190, ctx.currentTime);
    bedFilter.connect(bedGain).connect(master);

    [73.42, 110.0].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      osc.connect(bedFilter);
      osc.start();
    });

    // Launch slow generative mystical melody loop
    this.scheduleNextMelodyNote();
  }

  private scheduleNextMelodyNote() {
    if (this.melodyTimer !== null) window.clearTimeout(this.melodyTimer);
    if (!this.enabled) return;

    this.playMysticNote();
    // Organic breathing rhythm: 1.7s to 2.9s between mystical notes
    const nextDelayMs = 1750 + ((this.stepIdx * 430) % 1150);
    this.melodyTimer = window.setTimeout(() => {
      this.scheduleNextMelodyNote();
    }, nextDelayMs);
  }

  private playMysticNote() {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || !this.masterGain || !this.delayNode || !this.enabled) {
      return;
    }

    const now = ctx.currentTime;
    const phraseIdx = Math.floor(this.stepIdx / 8) % this.phrases.length;
    const noteInPhrase = this.stepIdx % 8;
    const freq = this.phrases[phraseIdx][noteInPhrase];

    // 1. Primary mystical bell-pad voice (FM-tinted sine + soft triangle)
    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(0.075, now + 0.18);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 3.0);

    const carrier = ctx.createOscillator();
    carrier.type = 'triangle';
    carrier.frequency.setValueAtTime(freq, now);

    // Gentle FM shimmer modulator
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * 2.0, now);
    modGain.gain.setValueAtTime(freq * 0.12, now);
    modGain.gain.exponentialRampToValueAtTime(0.5, now + 1.8);
    mod.connect(modGain).connect(carrier.frequency);

    carrier.connect(filter);
    filter.connect(voiceGain);
    voiceGain.connect(this.masterGain);
    voiceGain.connect(this.delayNode);

    carrier.start(now);
    mod.start(now);
    carrier.stop(now + 3.5);
    mod.stop(now + 3.5);

    // 2. Deep harmonic bass swell on phrase downbeats
    if (noteInPhrase === 0 || noteInPhrase === 4) {
      const rootFreq = this.bassRoots[phraseIdx];
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(rootFreq, now);
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.linearRampToValueAtTime(0.11, now + 0.45);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);
      bassOsc.connect(bassGain).connect(this.masterGain);
      bassOsc.start(now);
      bassOsc.stop(now + 4.3);
    }

    // 3. Occasional ethereal high crystal harmonic octave on peak notes
    if (noteInPhrase === 3 || noteInPhrase === 6) {
      const chime = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(freq * 2, now + 0.14);
      chimeGain.gain.setValueAtTime(0.0001, now + 0.14);
      chimeGain.gain.linearRampToValueAtTime(0.028, now + 0.22);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      chime.connect(chimeGain);
      chimeGain.connect(this.delayNode);
      chime.start(now + 0.14);
      chime.stop(now + 2.5);
    }

    this.stepIdx++;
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
          this.masterGain.gain.exponentialRampToValueAtTime(0.42, ctx.currentTime + 0.5);
          this.scheduleNextMelodyNote();
        }
        this.playTick(587.33, 0.09);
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

  public playTick(freq = 440, duration = 0.055) {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.15, now + duration);
    gain.gain.setValueAtTime(0.048, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (this.delayNode) gain.connect(this.delayNode);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playZoomChime() {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    [293.66, 440, 587.33].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.045);
      gain.gain.setValueAtTime(0.045, now + i * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      if (this.delayNode) gain.connect(this.delayNode);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.58);
    });
  }

  public playInvocation() {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(46, now + 1.0);
    subGain.gain.setValueAtTime(0.18, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
    sub.connect(subGain).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 1.08);

    // Mystical D Dorian ascending invocation arpeggio
    const notes = [293.66, 349.23, 440.0, 523.25, 587.33, 659.25, 880.0];
    notes.forEach((freq, i) => {
      const start = now + 0.04 + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.042, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      if (this.delayNode) gain.connect(this.delayNode);
      osc.start(start);
      osc.stop(start + 0.68);
    });
  }
}
