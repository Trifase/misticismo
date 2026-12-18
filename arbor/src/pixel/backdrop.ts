/**
 * Full-bleed Bayer 4x4 Ordered-Dithered Pixel Art Cosmic Sanctuary Backdrop
 * Tailored for ARBOR VITAE (Observatorium Arcanum)
 */

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

interface Star {
  x: number;
  y: number;
  phase: number;
  speed: number;
  bright: number;
  gold: boolean;
}

interface Ember {
  x: number;
  y: number;
  vy: number;
  phase: number;
  gold: boolean;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [232, 184, 75];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export class ArborBackdrop {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private pixelSize = 4;
  private w = 320;
  private h = 180;
  private stars: Star[] = [];
  private constellations: Array<[number, number]> = [];
  private embers: Ember[] = [];
  private rafId = 0;
  private startTime = performance.now();
  private mouseX = 0.5;
  private mouseY = 0.5;
  private currentTint: [number, number, number] = [232, 184, 75];
  private targetTint: [number, number, number] = [232, 184, 75];
  private pulseEnergy = 0;
  private reducedMotion = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.initScene();
    this.resize();
    window.addEventListener('resize', this.resize);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    this.loop(performance.now());
  }

  private initScene() {
    this.stars = Array.from({ length: 115 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.88,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 2.0,
      bright: 0.35 + Math.random() * 0.65,
      gold: Math.random() < 0.38,
    }));

    this.constellations = [];
    for (let i = 0; i < this.stars.length; i++) {
      if (this.stars[i].bright < 0.7) continue;
      for (let j = i + 1; j < this.stars.length; j++) {
        if (this.stars[j].bright < 0.7) continue;
        const d = Math.hypot(this.stars[i].x - this.stars[j].x, this.stars[i].y - this.stars[j].y);
        if (d > 0.04 && d < 0.13 && this.constellations.length < 24) {
          this.constellations.push([i, j]);
        }
      }
    }

    this.embers = Array.from({ length: 38 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vy: 0.0006 + Math.random() * 0.0014,
      phase: Math.random() * Math.PI * 2,
      gold: Math.random() < 0.55,
    }));
  }

  private resize = () => {
    this.w = Math.max(160, Math.ceil(window.innerWidth / this.pixelSize));
    this.h = Math.max(120, Math.ceil(window.innerHeight / this.pixelSize));
    this.canvas.width = this.w;
    this.canvas.height = this.h;
  };

  private onPointerMove = (e: PointerEvent) => {
    this.mouseX = e.clientX / Math.max(1, window.innerWidth);
    this.mouseY = e.clientY / Math.max(1, window.innerHeight);
  };

  public setChromaHex(hex: string) {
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
    this.pulseEnergy *= 0.93;
    this.render(t);
    if (!this.reducedMotion) {
      this.rafId = requestAnimationFrame(this.loop);
    }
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
    const cx = w * 0.38 + ox;
    const cy = h * 0.48 + oy;
    const maxDist = Math.hypot(w * 0.62, h * 0.62);

    for (let y = 0; y < h; y++) {
      const bRow = BAYER_4X4[y & 3];
      const yFrac = y / h;
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const dist = Math.hypot(x - cx, y - cy) / maxDist;

        // Vertical Kabbalistic pillar light curtains
        const pillarWave =
          Math.sin(x * 0.05 + t * 0.35 + Math.sin(y * 0.025 - t * 0.2)) *
          Math.max(0, 1 - Math.abs(yFrac - 0.45) * 2.1);
        const radialGlow = Math.max(0, 1 - dist * 1.15);
        const shock =
          this.pulseEnergy > 0.02
            ? Math.exp(-Math.pow((dist - (1 - this.pulseEnergy) * 0.9) * 12, 2)) *
              this.pulseEnergy *
              0.7
            : 0;

        const intensity = Math.min(1, radialGlow * 0.34 + Math.max(0, pillarWave) * 0.2 + shock);
        const threshold = (bRow[x & 3] + 0.5) / 16;

        if (intensity > threshold * 0.56) {
          const mix = shock > 0.12 ? 0.55 : 0.24;
          data[idx] = Math.round(8 + tr * mix);
          data[idx + 1] = Math.round(11 + tg * mix);
          data[idx + 2] = Math.round(14 + tb * mix);
        } else if (intensity > threshold * 0.26) {
          data[idx] = 12;
          data[idx + 1] = 16;
          data[idx + 2] = 20;
        } else {
          data[idx] = 6;
          data[idx + 1] = 7;
          data[idx + 2] = 9;
        }
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Constellation lines
    ctx.strokeStyle = `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, 0.14)`;
    ctx.lineWidth = 1;
    for (const [i, j] of this.constellations) {
      const a = this.stars[i];
      const b = this.stars[j];
      const ax = Math.floor((a.x * w + ox * 0.3 + w) % w);
      const ay = Math.floor((a.y * h + oy * 0.25 + h) % h);
      const bx = Math.floor((b.x * w + ox * 0.3 + w) % w);
      const by = Math.floor((b.y * h + oy * 0.25 + h) % h);
      if (Math.hypot(ax - bx, ay - by) < w * 0.2) {
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }
    }

    // Crisp pixel stars
    for (const s of this.stars) {
      const sx = Math.floor((s.x * w + ox * 0.3 + w) % w);
      const sy = Math.floor((s.y * h + oy * 0.25 + h) % h);
      const twinkle = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
      const alpha = s.bright * (0.35 + 0.65 * twinkle);
      if (alpha < 0.25) continue;

      ctx.fillStyle = s.gold
        ? `rgba(232, 184, 75, ${alpha.toFixed(2)})`
        : `rgba(232, 227, 215, ${alpha.toFixed(2)})`;
      ctx.fillRect(sx, sy, 1, 1);
    }

    // Rising golden/chroma sparks
    for (const em of this.embers) {
      em.y -= em.vy;
      if (em.y < 0.08) {
        em.y = 0.98;
        em.x = Math.random();
      }
      const ex = Math.floor((em.x * w + Math.sin(t * 1.4 + em.phase) * 3 + w) % w);
      const ey = Math.floor(em.y * h);
      const a = 0.24 + 0.42 * Math.sin(t * 2.2 + em.phase);
      ctx.fillStyle = em.gold
        ? `rgba(232, 184, 75, ${Math.max(0.1, a).toFixed(2)})`
        : `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, ${Math.max(0.1, a).toFixed(2)})`;
      ctx.fillRect(ex, ey, 1, 1);
    }

    // Flanking stone monoliths at far left & right
    const groundY = h - 4;
    ctx.fillStyle = '#080a0c';
    ctx.fillRect(0, groundY, w, 4);
    const pillars = [0.03, 0.08, 0.92, 0.97];
    pillars.forEach((xf, idx) => {
      const pw = 6 + (idx % 2) * 3;
      const ph = 24 + (idx % 2) * 14;
      const mx = Math.floor(xf * w - pw / 2 + ox * 0.35);
      const my = groundY - ph;
      ctx.fillStyle = '#0b0e11';
      ctx.fillRect(mx, my, pw, ph);
      ctx.fillStyle = '#1b2529';
      ctx.fillRect(mx, my, pw, 1);
      ctx.fillStyle = `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, 0.45)`;
      ctx.fillRect(mx + Math.floor(pw / 2), my + 5, 1, 4);
      ctx.fillRect(mx + Math.floor(pw / 2), my + 12, 1, 2);
    });
  }

  public destroy() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.onPointerMove);
  }
}
