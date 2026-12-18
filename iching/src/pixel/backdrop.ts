/**
 * Imperial Azure / Ink-Wash Indigo Bayer 4x4 Cosmic Backdrop for ORACULUM MUTATIONUM (I Ching)
 * Distinct cool azure-indigo palette (#4cc9f0 / #1d5b8c) with vermilion Taoist sparks
 */

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [76, 201, 240];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export class IChingBackdrop {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private w = 320;
  private h = 180;
  private stars: Array<{ x: number; y: number; p: number; s: number; b: number; red: boolean }> = [];
  private wisps: Array<{ x: number; y: number; vx: number; vy: number; p: number; red: boolean }> = [];
  private rafId = 0;
  private startTime = performance.now();
  private mouseX = 0.5;
  private mouseY = 0.5;
  private currentTint: [number, number, number] = [76, 201, 240];
  private targetTint: [number, number, number] = [76, 201, 240];
  private pulseEnergy = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.stars = Array.from({ length: 110 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.85,
      p: Math.random() * Math.PI * 2,
      s: 0.5 + Math.random() * 1.8,
      b: 0.35 + Math.random() * 0.65,
      red: Math.random() < 0.16,
    }));
    this.wisps = Array.from({ length: 36 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: 0.0004 + Math.random() * 0.0008,
      vy: -(0.0004 + Math.random() * 0.001),
      p: Math.random() * Math.PI * 2,
      red: Math.random() < 0.28,
    }));
    this.resize();
    window.addEventListener('resize', this.resize);
    window.addEventListener('pointermove', this.onMove, { passive: true });
    this.loop(performance.now());
  }

  private resize = () => {
    this.w = Math.max(160, Math.ceil(window.innerWidth / 4));
    this.h = Math.max(120, Math.ceil(window.innerHeight / 4));
    this.canvas.width = this.w;
    this.canvas.height = this.h;
  };

  private onMove = (e: PointerEvent) => {
    this.mouseX = e.clientX / Math.max(1, window.innerWidth);
    this.mouseY = e.clientY / Math.max(1, window.innerHeight);
  };

  public setChroma(hex: string) {
    this.targetTint = hexToRgb(hex);
  }

  public triggerShockwave() {
    this.pulseEnergy = 1.0;
  }

  private loop = (now: number) => {
    const t = (now - this.startTime) * 0.001;
    for (let i = 0; i < 3; i++) {
      this.currentTint[i] += (this.targetTint[i] - this.currentTint[i]) * 0.05;
    }
    this.pulseEnergy *= 0.92;
    this.render(t);
    this.rafId = requestAnimationFrame(this.loop);
  };

  private render(t: number) {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    const img = ctx.createImageData(w, h);
    const data = img.data;
    const [tr, tg, tb] = this.currentTint;
    const ox = (this.mouseX - 0.5) * 18;
    const oy = (this.mouseY - 0.5) * 10;
    const cx = w * 0.45 + ox;
    const cy = h * 0.44 + oy;
    const maxD = Math.hypot(w * 0.62, h * 0.62);

    // 1. Deep Azure-Indigo Ink-Wash Nebula + Horizontal Mountain Mist Waves (Bayer 4x4)
    for (let y = 0; y < h; y++) {
      const bRow = BAYER_4X4[y & 3];
      const yf = y / h;
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const dist = Math.hypot(x - cx, y - cy) / maxD;
        const mist =
          Math.sin(x * 0.032 - t * 0.3 + Math.sin(y * 0.06)) *
          Math.max(0, 1 - Math.abs(yf - 0.68) * 2.4);
        const radial = Math.max(0, 1 - dist * 1.15);
        const shock =
          this.pulseEnergy > 0.02
            ? Math.exp(-Math.pow((dist - (1 - this.pulseEnergy) * 0.9) * 12, 2)) * this.pulseEnergy * 0.8
            : 0;
        const intensity = Math.min(1, radial * 0.38 + Math.max(0, mist) * 0.25 + shock);
        const thresh = (bRow[x & 3] + 0.5) / 16;

        if (intensity > thresh * 0.54) {
          const mix = shock > 0.1 ? 0.58 : 0.28;
          data[idx] = Math.round(6 + tr * mix);
          data[idx + 1] = Math.round(13 + tg * mix);
          data[idx + 2] = Math.round(22 + tb * mix);
        } else if (intensity > thresh * 0.24) {
          data[idx] = 9;
          data[idx + 1] = 17;
          data[idx + 2] = 28;
        } else {
          data[idx] = 5;
          data[idx + 1] = 8;
          data[idx + 2] = 14;
        }
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // 2. Distant Shan-Shui Ink-Wash Pixel Mountains along horizon
    for (let x = 0; x < w; x++) {
      const ridge1 = Math.floor(
        h * 0.84 -
          Math.abs(Math.sin((x + ox * 0.4) * 0.028)) * 18 -
          Math.sin((x + ox * 0.4) * 0.07) * 6
      );
      ctx.fillStyle = '#09121e';
      ctx.fillRect(x, ridge1, 1, h - ridge1);
      ctx.fillStyle = `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, 0.22)`;
      ctx.fillRect(x, ridge1, 1, 1);
    }

    // 3. Stars
    for (const s of this.stars) {
      const sx = Math.floor((s.x * w + ox * 0.3 + w) % w);
      const sy = Math.floor((s.y * h + oy * 0.2 + h) % h);
      const a = s.b * (0.4 + 0.6 * Math.sin(t * s.s + s.p));
      if (a < 0.25) continue;
      ctx.fillStyle = s.red
        ? `rgba(232, 74, 60, ${a.toFixed(2)})`
        : `rgba(218, 240, 255, ${a.toFixed(2)})`;
      ctx.fillRect(sx, sy, 1, 1);
    }

    // 4. Drifting Azure & Vermilion Ink Sparks
    for (const em of this.wisps) {
      em.x = (em.x + em.vx + 1) % 1;
      em.y += em.vy;
      if (em.y < 0.05) {
        em.y = 0.96;
        em.x = Math.random();
      }
      const ex = Math.floor(em.x * w);
      const ey = Math.floor(em.y * h);
      ctx.fillStyle = em.red
        ? 'rgba(232, 74, 60, 0.55)'
        : `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, 0.5)`;
      ctx.fillRect(ex, ey, 1, 1);
    }
  }
}
