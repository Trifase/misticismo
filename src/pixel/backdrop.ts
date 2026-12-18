import type { ElementType } from '../astro/lore';

/**
 * Full-bleed Bayer 4x4 Ordered-Dithered Pixel Art Cosmic Sanctuary Backdrop:
 * - Dynamic element-tinted Bayer nebula & aurora curtains
 * - Constellation starlines + twinkling cross-glint stars + pixel comets
 * - Distant Colossal Megalithic Eclipse Arch & Levitating Obelisks with vertical energy beams
 * - Rising alchemical pixel embers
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

interface Comet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface Ember {
  x: number;
  y: number;
  vy: number;
  phase: number;
  gold: boolean;
}

interface MonolithPillar {
  xFrac: number;
  w: number;
  h: number;
  runeY: number;
  phase: number;
  floating: boolean;
  beam: boolean;
}

const ELEMENT_TINTS: Record<ElementType, [number, number, number]> = {
  fuoco: [232, 74, 60],
  terra: [232, 184, 75],
  aria: [59, 245, 176],
  acqua: [93, 169, 233],
};

export class MegalithicBackdrop {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private pixelSize = 4;
  private w = 320;
  private h = 180;
  private stars: Star[] = [];
  private constellations: Array<[number, number]> = [];
  private comets: Comet[] = [];
  private embers: Ember[] = [];
  private monoliths: MonolithPillar[] = [];
  private rafId = 0;
  private startTime = performance.now();
  private mouseX = 0.5;
  private mouseY = 0.5;
  private currentTint: [number, number, number] = [59, 245, 176];
  private targetTint: [number, number, number] = [59, 245, 176];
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
    this.stars = Array.from({ length: 120 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.84,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 2.2,
      bright: 0.35 + Math.random() * 0.65,
      gold: Math.random() < 0.3,
    }));

    // Build delicate constellation edges between nearby bright stars
    this.constellations = [];
    for (let i = 0; i < this.stars.length; i++) {
      if (this.stars[i].bright < 0.68) continue;
      for (let j = i + 1; j < this.stars.length; j++) {
        if (this.stars[j].bright < 0.68) continue;
        const d = Math.hypot(this.stars[i].x - this.stars[j].x, this.stars[i].y - this.stars[j].y);
        if (d > 0.04 && d < 0.13 && this.constellations.length < 28) {
          this.constellations.push([i, j]);
        }
      }
    }

    this.embers = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vy: 0.0007 + Math.random() * 0.0014,
      phase: Math.random() * Math.PI * 2,
      gold: Math.random() < 0.5,
    }));

    const positions = [0.03, 0.09, 0.16, 0.23, 0.31, 0.69, 0.77, 0.84, 0.91, 0.96];
    this.monoliths = positions.map((xFrac, idx) => ({
      xFrac,
      w: 6 + (idx % 3) * 3,
      h: 20 + ((idx * 13) % 28),
      runeY: 5 + (idx % 4) * 3,
      phase: idx * 1.15,
      floating: idx === 2 || idx === 4 || idx === 5 || idx === 7,
      beam: idx === 1 || idx === 4 || idx === 5 || idx === 8,
    }));
  }

  private resize = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    this.pixelSize = 4;
    this.w = Math.max(160, Math.ceil(vw / this.pixelSize));
    this.h = Math.max(120, Math.ceil(vh / this.pixelSize));
    this.canvas.width = this.w;
    this.canvas.height = this.h;
  };

  private onPointerMove = (e: PointerEvent) => {
    this.mouseX = e.clientX / Math.max(1, window.innerWidth);
    this.mouseY = e.clientY / Math.max(1, window.innerHeight);
  };

  public setDominantElement(el: ElementType) {
    this.targetTint = ELEMENT_TINTS[el];
  }

  public triggerShockwave() {
    this.pulseEnergy = 1.0;
    for (let i = 0; i < 3; i++) {
      this.comets.push({
        x: Math.random() * this.w * 0.7,
        y: Math.random() * this.h * 0.32,
        vx: 1.4 + Math.random() * 1.2,
        vy: 0.55 + Math.random() * 0.5,
        life: 0,
        maxLife: 45 + Math.random() * 35,
      });
    }
  }

  private loop = (now: number) => {
    const t = (now - this.startTime) * 0.001;
    for (let i = 0; i < 3; i++) {
      this.currentTint[i] += (this.targetTint[i] - this.currentTint[i]) * 0.04;
    }
    this.pulseEnergy *= 0.94;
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
    const ox = (this.mouseX - 0.5) * 16;
    const oy = (this.mouseY - 0.5) * 10;
    const cx = w * 0.5 + ox;
    const cy = h * 0.40 + oy;
    const maxDist = Math.hypot(w * 0.58, h * 0.58);

    // 1. Bayer 4x4 Dithered Cosmic Nebula + Cyber-Aurora Curtains
    for (let y = 0; y < h; y++) {
      const bRow = BAYER_4X4[y & 3];
      const yFrac = y / h;
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.hypot(dx, dy) / maxDist;

        // Flowing vertical aurora waves across upper sky
        const aurora =
          Math.sin(x * 0.045 + t * 0.45 + Math.sin(y * 0.03 - t * 0.25)) *
          Math.max(0, 1 - Math.abs(yFrac - 0.28) * 2.8);
        const wave = Math.sin(x * 0.025 + t * 0.35) * Math.cos(y * 0.03 - t * 0.22) * 0.5 + 0.5;
        const radialGlow = Math.max(0, 1 - dist * 1.18);
        const shockRing =
          this.pulseEnergy > 0.02
            ? Math.exp(-Math.pow((dist - (1 - this.pulseEnergy) * 0.95) * 11, 2)) *
              this.pulseEnergy *
              0.75
            : 0;

        const intensity = Math.min(
          1,
          radialGlow * (0.24 + wave * 0.16) + Math.max(0, aurora) * 0.24 + shockRing
        );
        const threshold = (bRow[x & 3] + 0.5) / 16;

        if (intensity > threshold * 0.58) {
          const mix = shockRing > 0.12 ? 0.6 : 0.26;
          data[idx] = Math.round(9 + tr * mix);
          data[idx + 1] = Math.round(12 + tg * mix);
          data[idx + 2] = Math.round(15 + tb * mix);
        } else if (intensity > threshold * 0.28) {
          data[idx] = 13;
          data[idx + 1] = 17;
          data[idx + 2] = 21;
        } else {
          data[idx] = 6;
          data[idx + 1] = 7;
          data[idx + 2] = 9;
        }
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // 2. Subtle Pixel Constellation Wireframes
    ctx.strokeStyle = `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, 0.16)`;
    ctx.lineWidth = 1;
    for (const [i, j] of this.constellations) {
      const a = this.stars[i];
      const b = this.stars[j];
      const ax = Math.floor((a.x * w + ox * 0.35 + w) % w);
      const ay = Math.floor((a.y * h + oy * 0.25 + h) % h);
      const bx = Math.floor((b.x * w + ox * 0.35 + w) % w);
      const by = Math.floor((b.y * h + oy * 0.25 + h) % h);
      if (Math.hypot(ax - bx, ay - by) < w * 0.2) {
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }
    }

    // 3. Distant Colossal Megalithic Eclipse Halo on Horizon
    const gateX = Math.floor(w * 0.5 + ox * 0.2);
    const gateY = Math.floor(h * 0.88);
    const gateR = Math.floor(Math.min(w, h) * 0.32);
    ctx.save();
    ctx.strokeStyle = `rgba(232, 184, 75, ${(0.12 + 0.06 * Math.sin(t * 0.8)).toFixed(2)})`;
    ctx.setLineDash([2, 4]);
    ctx.beginPath();
    ctx.arc(gateX, gateY, gateR, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 4. Crisp Pixel Stars
    for (const s of this.stars) {
      const sx = Math.floor((s.x * w + ox * 0.35 + w) % w);
      const sy = Math.floor((s.y * h + oy * 0.25 + h) % h);
      const twinkle = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
      const alpha = s.bright * (0.35 + 0.65 * twinkle);
      if (alpha < 0.25) continue;

      ctx.fillStyle = s.gold
        ? `rgba(232, 184, 75, ${alpha.toFixed(2)})`
        : `rgba(228, 223, 211, ${alpha.toFixed(2)})`;
      ctx.fillRect(sx, sy, 1, 1);

      if (alpha > 0.8 && s.bright > 0.7) {
        ctx.fillStyle = s.gold
          ? 'rgba(232, 184, 75, 0.38)'
          : `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, 0.42)`;
        ctx.fillRect(sx - 1, sy, 1, 1);
        ctx.fillRect(sx + 1, sy, 1, 1);
        ctx.fillRect(sx, sy - 1, 1, 1);
        ctx.fillRect(sx, sy + 1, 1, 1);
      }
    }

    // 5. Pixel Comets
    if (!this.reducedMotion && Math.random() < 0.008 && this.comets.length < 3) {
      this.comets.push({
        x: Math.random() * w * 0.65,
        y: Math.random() * h * 0.25,
        vx: 1.2 + Math.random() * 0.9,
        vy: 0.45 + Math.random() * 0.4,
        life: 0,
        maxLife: 45 + Math.random() * 30,
      });
    }
    for (let i = this.comets.length - 1; i >= 0; i--) {
      const c = this.comets[i];
      c.x += c.vx;
      c.y += c.vy;
      c.life++;
      const fade = 1 - c.life / c.maxLife;
      if (fade <= 0) {
        this.comets.splice(i, 1);
        continue;
      }
      for (let k = 0; k < 7; k++) {
        const px = Math.floor(c.x - c.vx * k * 1.4);
        const py = Math.floor(c.y - c.vy * k * 1.4);
        const a = fade * (1 - k / 7);
        ctx.fillStyle =
          k === 0
            ? `rgba(255, 248, 220, ${a.toFixed(2)})`
            : `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, ${(a * 0.75).toFixed(2)})`;
        ctx.fillRect(px, py, 1, 1);
      }
    }

    // 6. Rising Alchemical Pixel Embers
    for (const em of this.embers) {
      em.y -= em.vy;
      if (em.y < 0.1) {
        em.y = 0.98;
        em.x = Math.random();
      }
      const ex = Math.floor((em.x * w + Math.sin(t * 1.5 + em.phase) * 3 + w) % w);
      const ey = Math.floor(em.y * h);
      const a = 0.25 + 0.4 * Math.sin(t * 2.5 + em.phase);
      ctx.fillStyle = em.gold
        ? `rgba(232, 184, 75, ${Math.max(0.1, a).toFixed(2)})`
        : `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, ${Math.max(0.1, a).toFixed(2)})`;
      ctx.fillRect(ex, ey, 1, 1);
    }

    // 7. Distant Megalithic Standing Stones & Levitating Obelisks + Energy Beams
    const groundY = h - 4;
    ctx.fillStyle = '#080A0C';
    ctx.fillRect(0, groundY, w, 4);

    for (const m of this.monoliths) {
      const mx = Math.floor(m.xFrac * w - m.w / 2);
      const levOffset = m.floating ? Math.round(5 + Math.sin(t * 1.2 + m.phase) * 3) : 0;
      const my = groundY - m.h - levOffset;

      // Subtle vertical cyber-beam ascending from active monoliths
      if (m.beam) {
        const beamAlpha = 0.08 + 0.07 * Math.sin(t * 1.5 + m.phase) + this.pulseEnergy * 0.18;
        ctx.fillStyle = `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, ${beamAlpha.toFixed(2)})`;
        ctx.fillRect(mx + Math.floor(m.w / 2), 0, 1, my);
      }

      // Stone body
      ctx.fillStyle = '#0B0E11';
      ctx.fillRect(mx, my, m.w, m.h);
      ctx.fillStyle = '#1B2529';
      ctx.fillRect(mx, my, m.w, 1);
      ctx.fillRect(mx, my, 1, m.h);

      // Glowing carved cyber-rune glyph
      const glow = 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.4 + m.phase)) + this.pulseEnergy * 0.5;
      ctx.fillStyle = `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, ${Math.min(1, glow).toFixed(2)})`;
      const rx = mx + Math.floor(m.w / 2);
      ctx.fillRect(rx, my + m.runeY, 1, 2);
      ctx.fillRect(rx, my + m.runeY + 4, 1, 3);
      ctx.fillRect(rx, my + m.runeY + 9, 1, 1);
    }
  }

  public destroy() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.onPointerMove);
  }
}
