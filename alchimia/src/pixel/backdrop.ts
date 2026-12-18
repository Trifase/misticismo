/**
 * Deep Alchemical Cinnabar / Crimson Athanor Ember Bayer 4x4 Backdrop for ARS ALCHEMICA
 * Distinct warm volcanic crimson-copper palette (#e84a3c / #b83227 / #e8964b)
 */

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [232, 74, 60];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export class AlchemicaBackdrop {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private w = 320;
  private h = 180;
  private embers: Array<{ x: number; y: number; vy: number; p: number; gold: boolean }> = [];
  private rafId = 0;
  private startTime = performance.now();
  private mouseX = 0.5;
  private mouseY = 0.5;
  private currentTint: [number, number, number] = [232, 74, 60];
  private targetTint: [number, number, number] = [232, 74, 60];
  private pulseEnergy = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.embers = Array.from({ length: 58 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vy: 0.0009 + Math.random() * 0.0022,
      p: Math.random() * Math.PI * 2,
      gold: Math.random() < 0.45,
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
    const ox = (this.mouseX - 0.5) * 16;
    const oy = (this.mouseY - 0.5) * 10;
    const cx = w * 0.42 + ox;
    const cy = h * 0.65 + oy;
    const maxD = Math.hypot(w * 0.64, h * 0.64);

    // 1. Warm Athanor Furnace Crimson-Ember Bayer 4x4 Glow
    for (let y = 0; y < h; y++) {
      const bRow = BAYER_4X4[y & 3];
      const yf = y / h;
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const dist = Math.hypot(x - cx, y - cy) / maxD;
        const heatWave =
          Math.sin(y * 0.06 - t * 1.1 + Math.sin(x * 0.04)) * Math.max(0, yf - 0.25) * 0.25;
        const radial = Math.max(0, 1 - dist * 1.15);
        const shock =
          this.pulseEnergy > 0.02
            ? Math.exp(-Math.pow((dist - (1 - this.pulseEnergy) * 0.9) * 11, 2)) * this.pulseEnergy * 0.8
            : 0;
        const intensity = Math.min(1, radial * 0.42 + Math.max(0, heatWave) + shock);
        const thresh = (bRow[x & 3] + 0.5) / 16;

        if (intensity > thresh * 0.54) {
          const mix = shock > 0.1 ? 0.58 : 0.28;
          data[idx] = Math.round(18 + tr * mix);
          data[idx + 1] = Math.round(8 + tg * mix);
          data[idx + 2] = Math.round(9 + tb * mix);
        } else if (intensity > thresh * 0.25) {
          data[idx] = 20;
          data[idx + 1] = 10;
          data[idx + 2] = 11;
        } else {
          data[idx] = 10;
          data[idx + 1] = 5;
          data[idx + 2] = 6;
        }
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // 2. Gothic Alchemical Vault Arch Silhouette
    ctx.save();
    ctx.strokeStyle = `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, 0.16)`;
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.arc(Math.floor(w * 0.5 + ox * 0.2), Math.floor(h * 0.55), Math.floor(Math.min(w, h) * 0.44), Math.PI, 0);
    ctx.stroke();
    ctx.restore();

    // 3. Rising Athanor Furnace Embers
    for (const em of this.embers) {
      em.y -= em.vy;
      if (em.y < 0.04) {
        em.y = 0.98;
        em.x = Math.random();
      }
      const ex = Math.floor((em.x * w + Math.sin(t * 2.2 + em.p) * 3.5 + w) % w);
      const ey = Math.floor(em.y * h);
      const a = 0.35 + 0.55 * Math.sin(t * 3 + em.p);
      ctx.fillStyle = em.gold
        ? `rgba(232, 184, 75, ${Math.max(0.15, a).toFixed(2)})`
        : `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, ${Math.max(0.15, a).toFixed(2)})`;
      ctx.fillRect(ex, ey, 1, 1);
    }
  }
}
