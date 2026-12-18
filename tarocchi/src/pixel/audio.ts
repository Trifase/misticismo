/**
 * Nocturnal Marseille Tarot Sanctuary Soundscape (100% Web Audio API)
 * - Dark candlelit A Harmonic Minor / Aeolian atmosphere
 * - Breathing velvet cathedral organ pad (A2 + E3 + C3 with slow LFO filter)
 * - Plucked nocturnal harp / medieval lute arpeggios through dual-tap echo
 * - Subtle ancient sanctuary wind breath
 * - Tactile card-slide & symbol discovery SFX
 */

export class RitualSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private echoIn: GainNode | null = null;
  private melodyTimer: number | null = null;
  private started = false;
  private stepIdx = 0;
  public enabled = true;

  // Haunting A Harmonic Minor / Aeolian harp arpeggios
  private readonly arpeggios: number[][] = [
    [220.0, 261.63, 329.63, 349.23, 329.63, 261.63, 246.94, 207.65], // Am -> E7
    [174.61, 220.0, 261.63, 329.63, 349.23, 329.63, 261.63, 220.0],  // Fmaj7
    [146.83, 220.0, 293.66, 349.23, 329.63, 293.66, 261.63, 246.94], // Dm -> B
    [164.81, 207.65, 246.94, 329.63, 415.3, 329.63, 246.94, 220.0],  // E7 -> Am
  ];

  // Slow cello-like bass pedal roots (A1, F1, D2, E1)
  private readonly celloRoots = [55.0, 43.65, 73.42, 41.2];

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
    master.gain.exponentialRampToValueAtTime(0.38, now + 2.4);
    master.connect(ctx.destination);
    this.masterGain = master;

    // Dual-tap lush cathedral echo bus (380ms + 620ms)
    const echoIn = ctx.createGain();
    echoIn.gain.setValueAtTime(0.6, now);

    const delayA = ctx.createDelay(1.2);
    delayA.delayTime.setValueAtTime(0.38, now);
    const delayB = ctx.createDelay(1.2);
    delayB.delayTime.setValueAtTime(0.62, now);

    const fbA = ctx.createGain();
    fbA.gain.setValueAtTime(0.38, now);
    const fbB = ctx.createGain();
    fbB.gain.setValueAtTime(0.42, now);

    const echoLP = ctx.createBiquadFilter();
    echoLP.type = 'lowpass';
    echoLP.frequency.setValueAtTime(1150, now);

    echoIn.connect(delayA);
    echoIn.connect(delayB);
    delayA.connect(echoLP);
    delayB.connect(echoLP);
    echoLP.connect(fbA).connect(delayB);
    echoLP.connect(fbB).connect(delayA);
    echoLP.connect(master);
    this.echoIn = echoIn;

    // 1. Breathing Velvet Cathedral Pad (A2, C3, E3) with slow LFO filter
    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.042, now);

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(310, now);
    padFilter.Q.setValueAtTime(1.4, now);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.085, now); // ~12s breath cycle
    lfoGain.gain.setValueAtTime(115, now);
    lfo.connect(lfoGain).connect(padFilter.frequency);
    lfo.start(now);

    padFilter.connect(padGain).connect(master);

    [
      { f: 110.0, type: 'sawtooth' as OscillatorType, detune: -5 },
      { f: 110.0, type: 'triangle' as OscillatorType, detune: 6 },
      { f: 164.81, type: 'sine' as OscillatorType, detune: -3 },
      { f: 130.81, type: 'triangle' as OscillatorType, detune: 4 },
    ].forEach((voice) => {
      const osc = ctx.createOscillator();
      osc.type = voice.type;
      osc.frequency.setValueAtTime(voice.f, now);
      osc.detune.setValueAtTime(voice.detune, now);
      osc.connect(padFilter);
      osc.start(now);
    });

    // 2. Subtle Sanctuary Wind Breath (filtered soft noise)
    const bufLen = ctx.sampleRate * 3;
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      ch[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = ch[i];
    }
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuf;
    windSrc.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(420, now);
    windFilter.Q.setValueAtTime(2.5, now);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.028, now);

    windSrc.connect(windFilter).connect(windGain).connect(master);
    windSrc.start(now);

    // 3. Launch nocturnal harp arpeggio loop
    this.scheduleNextHarpNote();
  }

  private scheduleNextHarpNote() {
    if (this.melodyTimer !== null) window.clearTimeout(this.melodyTimer);
    if (!this.enabled) return;

    this.playHarpNote();
    // Unhurried, candlelit harp pulse: 1.05s to 1.85s
    const patternMs = [1150, 1050, 1300, 1750, 1100, 1250, 1400, 2100];
    const nextDelayMs = patternMs[this.stepIdx % patternMs.length];
    this.melodyTimer = window.setTimeout(() => {
      this.scheduleNextHarpNote();
    }, nextDelayMs);
  }

  private playHarpNote() {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || !this.masterGain || !this.echoIn || !this.enabled) {
      return;
    }

    const now = ctx.currentTime;
    const barIdx = Math.floor(this.stepIdx / 8) % this.arpeggios.length;
    const noteIdx = this.stepIdx % 8;
    const freq = this.arpeggios[barIdx][noteIdx];

    // Plucked harp / medieval lute voice: warm filtered saw + pure sine body
    const pluckGain = ctx.createGain();
    pluckGain.gain.setValueAtTime(0.0001, now);
    pluckGain.gain.linearRampToValueAtTime(0.068, now + 0.018);
    pluckGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

    const pluckFilter = ctx.createBiquadFilter();
    pluckFilter.type = 'lowpass';
    pluckFilter.frequency.setValueAtTime(2100, now);
    pluckFilter.frequency.exponentialRampToValueAtTime(340, now + 1.4);

    const stringOsc = ctx.createOscillator();
    stringOsc.type = 'sawtooth';
    stringOsc.frequency.setValueAtTime(freq, now);

    const bodyOsc = ctx.createOscillator();
    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(freq, now);

    stringOsc.connect(pluckFilter);
    bodyOsc.connect(pluckFilter);
    pluckFilter.connect(pluckGain);
    pluckGain.connect(this.masterGain);
    pluckGain.connect(this.echoIn);

    stringOsc.start(now);
    bodyOsc.start(now);
    stringOsc.stop(now + 2.7);
    bodyOsc.stop(now + 2.7);

    // Slow bowed cello swell on bar downbeat
    if (noteIdx === 0) {
      const root = this.celloRoots[barIdx];
      const celloOsc = ctx.createOscillator();
      const celloFilter = ctx.createBiquadFilter();
      const celloGain = ctx.createGain();

      celloOsc.type = 'sawtooth';
      celloOsc.frequency.setValueAtTime(root, now);
      celloFilter.type = 'lowpass';
      celloFilter.frequency.setValueAtTime(165, now);

      celloGain.gain.setValueAtTime(0.0001, now);
      celloGain.gain.linearRampToValueAtTime(0.11, now + 1.2);
      celloGain.gain.exponentialRampToValueAtTime(0.0001, now + 6.5);

      celloOsc.connect(celloFilter).connect(celloGain).connect(this.masterGain);
      celloOsc.start(now);
      celloOsc.stop(now + 6.6);
    }

    // Delicate high octave harmonic ghost on beat 3 or 7
    if (noteIdx === 3 || noteIdx === 7) {
      const ghost = ctx.createOscillator();
      const gGain = ctx.createGain();
      ghost.type = 'sine';
      ghost.frequency.setValueAtTime(freq * 2, now + 0.09);
      gGain.gain.setValueAtTime(0.0001, now + 0.09);
      gGain.gain.linearRampToValueAtTime(0.022, now + 0.14);
      gGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
      ghost.connect(gGain).connect(this.echoIn);
      ghost.start(now + 0.09);
      ghost.stop(now + 2.2);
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
          this.masterGain.gain.exponentialRampToValueAtTime(0.38, ctx.currentTime + 0.5);
          this.scheduleNextHarpNote();
        }
        this.playTick(440, 0.08);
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

  public playTick(freq = 329.63, duration = 0.06) {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + duration);
    gain.gain.setValueAtTime(0.036, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (this.echoIn) gain.connect(this.echoIn);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSymbolPing(index: number) {
    const scale = [329.63, 349.23, 415.3, 440.0, 523.25, 659.25];
    const freq = scale[index % scale.length];
    this.playTick(freq, 0.09);
  }

  public playZoomChime() {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    // Lush A-minor 9th nocturnal harp sweep
    [220.0, 261.63, 329.63, 493.88, 659.25].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.05);
      gain.gain.setValueAtTime(0.04, now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.05 + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      if (this.echoIn) gain.connect(this.echoIn);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.95);
    });
  }

  public playInvocation() {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const gong = ctx.createOscillator();
    const gongGain = ctx.createGain();
    gong.type = 'sine';
    gong.frequency.setValueAtTime(110, now);
    gong.frequency.exponentialRampToValueAtTime(55, now + 1.2);
    gongGain.gain.setValueAtTime(0.16, now);
    gongGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
    gong.connect(gongGain).connect(ctx.destination);
    gong.start(now);
    gong.stop(now + 1.35);

    const notes = [220.0, 261.63, 329.63, 415.3, 440.0, 523.25, 659.25];
    notes.forEach((freq, i) => {
      const start = now + 0.04 + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.036, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      if (this.echoIn) gain.connect(this.echoIn);
      osc.start(start);
      osc.stop(start + 0.9);
    });
  }
}
