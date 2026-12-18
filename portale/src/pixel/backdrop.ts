/**
 * Prismatic Chrome-Shifting Bayer 4x4 Cosmic Sanctuary Backdrop for OBSERVATORIUM ARCANUM
 * Smoothly shifts across all 5 Realm Chromas on hover, with chromatic aurora & eclipse arch
 */

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [59, 245, 176];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export class PortalBackdrop {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private w = 320;
  private h = 180;
  private stars: Array<{ x: number; y: number; p: number; s: number; b: number; hue: number }> = [];
  private comets: Array<{ x: number; y: number; vx: number; vy: number; life: number; max: number }> = [];
  private rafId = 0;
  private startTime = performance.now();
  private mouseX = 0.5;
  private mouseY = 0.5;
  private currentTint: [number, number, number] = [59, 245, 176];
  private targetTint: [number, number, number] = [59, 245, 176];
  private pulseEnergy = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.stars = Array.from({ length: 140 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.9,
      p: Math.random() * Math.PI * 2,
      s: 0.7 + Math.random() * 2.4,
      b: 0.35 + Math.random() * 0.65,
      hue: Math.floor(Math.random() * 3),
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
    for (let i = 0; i < 4; i++) {
      this.comets.push({
        x: Math.random() * this.w * 0.6,
        y: Math.random() * this.h * 0.35,
        vx: 1.5 + Math.random() * 1.4,
        vy: 0.4 + Math.random() * 0.5,
        life: 0,
        max: 42 + Math.random() * 28,
      });
    }
  }

  private loop = (now: number) => {
    const t = (now - this.startTime) * 0.001;
    for (let i = 0; i < 3; i++) {
      this.currentTint[i] += (this.targetTint[i] - this.currentTint[i]) * 0.06;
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
    const ox = (this.mouseX - 0.5) * 24;
    const oy = (this.mouseY - 0.5) * 14;
    const cx = w * 0.44 + ox;
    const cy = h * 0.46 + oy;
    const maxD = Math.hypot(w * 0.6, h * 0.6);

    // 1. Vibrant Chromic Bayer 4x4 Nebula + Dual Prismatic Aurora Curtains
    for (let y = 0; y < h; y++) {
      const bRow = BAYER_4X4[y & 3];
      const yf = y / h;
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const dist = Math.hypot(x - cx, y - cy) / maxD;
        const auroraA =
          Math.sin(x * 0.055 + t * 0.65 + Math.sin(y * 0.04 - t * 0.35)) *
          Math.max(0, 1 - Math.abs(yf - 0.32) * 2.4);
        const auroraB =
          Math.cos(x * 0.038 - t * 0.48 + Math.sin(y * 0.05 + t * 0.25)) *
          Math.max(0, 1 - Math.abs(yf - 0.66) * 2.4);
        const radial = Math.max(0, 1 - dist * 1.12);
        const shock =
          this.pulseEnergy > 0.02
            ? Math.exp(-Math.pow((dist - (1 - this.pulseEnergy) * 0.95) * 11, 2)) *
              this.pulseEnergy *
              0.85
            : 0;

        const intensity = Math.min(
          1,
          radial * 0.34 + Math.max(0, auroraA) * 0.28 + Math.max(0, auroraB) * 0.18 + shock
        );
        const thresh = (bRow[x & 3] + 0.5) / 16;

        if (intensity > thresh * 0.54) {
          const mix = shock > 0.1 ? 0.65 : 0.34;
          // Subtle prismatic chrome shift across X
          const prism = Math.sin(x * 0.04 + t * 0.9) * 18;
          data[idx] = Math.min(255, Math.max(0, Math.round(9 + tr * mix + prism)));
          data[idx + 1] = Math.min(255, Math.max(0, Math.round(10 + tg * mix)));
          data[idx + 2] = Math.min(255, Math.max(0, Math.round(14 + tb * mix - prism)));
        } else if (intensity > thresh * 0.24) {
          data[idx] = 12;
          data[idx + 1] = 15;
          data[idx + 2] = 20;
        } else {
          data[idx] = 5;
          data[idx + 1] = 6;
          data[idx + 2] = 9;
        }
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // 2. Crisp chromatic stars
    for (const s of this.stars) {
      const sx = Math.floor((s.x * w + ox * 0.35 + w) % w);
      const sy = Math.floor((s.y * h + oy * 0.25 + h) % h);
      const a = s.b * (0.4 + 0.6 * Math.sin(t * s.s + s.p));
      if (a < 0.25) continue;
      ctx.fillStyle =
        s.hue === 0
          ? `rgba(232, 184, 75, ${a.toFixed(2)})`
          : s.hue === 1
            ? `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, ${a.toFixed(2)})`
            : `rgba(235, 240, 245, ${a.toFixed(2)})`;
      ctx.fillRect(sx, sy, 1, 1);
    }

    // 3. Chromatic Comets
    if (Math.random() < 0.012 && this.comets.length < 4) {
      this.comets.push({
        x: Math.random() * w * 0.65,
        y: Math.random() * h * 0.28,
        vx: 1.4 + Math.random() * 1.1,
        vy: 0.45 + Math.random() * 0.45,
        life: 0,
        max: 42 + Math.random() * 25,
      });
    }
    for (let i = this.comets.length - 1; i >= 0; i--) {
      const c = this.comets[i];
      c.x += c.vx;
      c.y += c.vy;
      c.life++;
      const fade = 1 - c.life / c.max;
      if (fade <= 0) {
        this.comets.splice(i, 1);
        continue;
      }
      for (let k = 0; k < 7; k++) {
        const px = Math.floor(c.x - c.vx * k * 1.3);
        const py = Math.floor(c.y - c.vy * k * 1.3);
        const a = fade * (1 - k / 7);
        ctx.fillStyle =
          k === 0
            ? `rgba(255, 250, 235, ${a.toFixed(2)})`
            : `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, ${(a * 0.8).toFixed(2)})`;
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }
}
