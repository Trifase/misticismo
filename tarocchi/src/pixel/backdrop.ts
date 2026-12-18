import type { ElementType } from '../tarot/types';

/**
 * Full-bleed Bayer 4x4 Ordered-Dithered Pixel Art Cosmic Sanctuary Backdrop
 * + Hooded Death-Cloak Cartomante (Fortune Teller) presiding behind the Tarot Altar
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

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [232, 184, 75];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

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
    this.stars = Array.from({ length: 120 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.84,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 2.2,
      bright: 0.35 + Math.random() * 0.65,
      gold: Math.random() < 0.34,
    }));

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
      gold: Math.random() < 0.55,
    }));

    const positions = [0.03, 0.09, 0.16, 0.23, 0.77, 0.84, 0.91, 0.96];
    this.monoliths = positions.map((xFrac, idx) => ({
      xFrac,
      w: 6 + (idx % 3) * 3,
      h: 20 + ((idx * 13) % 28),
      runeY: 5 + (idx % 4) * 3,
      phase: idx * 1.15,
      floating: idx === 2 || idx === 5,
      beam: idx === 1 || idx === 6,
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

  public setChromaHex(hex: string) {
    this.targetTint = hexToRgb(hex);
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
      this.currentTint[i] += (this.targetTint[i] - this.currentTint[i]) * 0.045;
    }
    this.pulseEnergy *= 0.94;
    this.render(t);
    if (!this.reducedMotion) {
      this.rafId = requestAnimationFrame(this.loop);
    }
  };

  /**
   * Draws an atmospheric, gothic pixel-art Cartomante in a flowing Death-cloak:
   * - Sculpted pointed gothic hood with organic ogive-arch shadow opening (no boxy rectangle)
   * - Subtle veiled spectral mask/cheekbones & shadowed eye sockets with glowing pupils
   * - Draped shoulder mantle, golden crescent clasp, and skeletal hands summoning arcane wisps
   */
  private drawDeathCartomante(
    ctx: CanvasRenderingContext2D,
    t: number,
    tr: number,
    tg: number,
    tb: number,
    ox: number,
    oy: number
  ) {
    const w = this.w;
    const h = this.h;
    const scale = Math.max(1, Math.min(2.0, h / 140));
    const cx = Math.floor(w * 0.5 + ox * 0.35);
    const baseY = Math.floor(h * 0.99);
    const breath = Math.sin(t * 1.1) * 1.3;
    const headY = Math.floor(h * 0.30 + oy * 0.25 + breath);

    ctx.save();

    // Subtle sacred eclipse halo behind the hood
    const haloR = Math.floor(25 * scale);
    ctx.strokeStyle = `rgba(232, 184, 75, ${(0.14 + 0.05 * Math.sin(t * 1.2)).toFixed(2)})`;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.arc(cx, headY + Math.floor(4 * scale), haloR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Soft chromatic rim aura behind cloak
    const grad = ctx.createRadialGradient(
      cx,
      headY + 12 * scale,
      4 * scale,
      cx,
      headY + 26 * scale,
      64 * scale
    );
    grad.addColorStop(0, `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, 0.16)`);
    grad.addColorStop(0.6, `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, 0.05)`);
    grad.addColorStop(1, 'rgba(6, 7, 8, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(
      cx - Math.floor(68 * scale),
      headY - Math.floor(32 * scale),
      Math.floor(136 * scale),
      Math.floor(134 * scale)
    );

    // --- 1. BILLOWING GOTHIC DEATH CLOAK & DRAPED SHOULDERS ---
    const cloakTopY = headY + Math.floor(12 * scale);
    const cloakH = Math.max(30, baseY - cloakTopY);
    for (let dy = 0; dy < cloakH; dy++) {
      const frac = dy / cloakH;
      const sway = Math.sin(t * 1.3 - frac * 3.0) * (1.0 + frac * 3.2);
      // Curved shoulder mantle flare at top, widening organically downward
      const shoulderFlare = frac < 0.16 ? Math.sin((frac / 0.16) * (Math.PI * 0.5)) * 12 : 12;
      const halfW = Math.floor((12 + shoulderFlare + frac * 36) * scale);
      const rowX = Math.floor(cx - halfW + sway);
      const rowW = halfW * 2;
      const y = cloakTopY + dy;

      ctx.fillStyle = '#07080a';
      ctx.fillRect(rowX, y, rowW, 1);

      // Soft curved drapery folds
      ctx.fillStyle = '#0f1317';
      const f1 = Math.floor((7 + frac * 17) * scale);
      const f2 = Math.floor((15 + frac * 24) * scale);
      ctx.fillRect(Math.floor(cx - f1 + sway * 0.6), y, Math.max(1, Math.floor(1.5 * scale)), 1);
      ctx.fillRect(Math.floor(cx + f1 * 0.8 + sway * 0.6), y, Math.max(1, Math.floor(1.5 * scale)), 1);
      if (frac > 0.14) {
        ctx.fillStyle = '#0c1013';
        ctx.fillRect(Math.floor(cx - f2 + sway * 0.8), y, 1, 1);
        ctx.fillRect(Math.floor(cx + f2 + sway * 0.8), y, 1, 1);
      }

      // Moonlight/chroma rim on cloak edges
      const rimAlpha = (0.26 + 0.16 * (1 - frac) + this.pulseEnergy * 0.25).toFixed(2);
      ctx.fillStyle = `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, ${rimAlpha})`;
      ctx.fillRect(rowX, y, 1, 1);
      ctx.fillRect(rowX + rowW - 1, y, 1, 1);

      // Tattered bottom hem
      if (frac > 0.86 && (dy & 1) === 0) {
        ctx.fillStyle = '#050607';
        ctx.fillRect(rowX + Math.floor(rowW * 0.22), y, 2, 1);
        ctx.fillRect(rowX + Math.floor(rowW * 0.74), y, 2, 1);
      }
    }

    // --- 2. SCULPTED POINTED GOTHIC HOOD (CURVED COWL) ---
    const hoodH = Math.floor(26 * scale);
    const hoodTopY = headY - Math.floor(13 * scale);
    for (let dy = 0; dy < hoodH; dy++) {
      const f = dy / (hoodH - 1); // 0 = pointed tip, 1 = collar drape
      // Organic gothic cowl silhouette: narrow curved peak -> rounded temple -> draped neck
      const halfW = Math.floor(
        (1.5 + Math.pow(Math.sin(f * Math.PI * 0.78), 0.78) * 14.5 + f * 4.5) * scale
      );
      const tipCurve = f < 0.28 ? Math.sin(t * 1.4) * 1.3 * (1 - f / 0.28) + (1 - f / 0.28) * 1.6 : 0;
      const rx = Math.floor(cx - halfW + tipCurve);
      const rw = halfW * 2;
      const y = hoodTopY + dy;

      // Outer hood cloth
      ctx.fillStyle = '#090c0f';
      ctx.fillRect(rx, y, rw, 1);

      // Subtle dithered cloth shading near the outer hood folds
      if (rw > 8 && (dy & 1) === 0) {
        ctx.fillStyle = '#13191e';
        ctx.fillRect(rx + 2, y, Math.max(1, Math.floor(2 * scale)), 1);
        ctx.fillRect(rx + rw - Math.max(2, Math.floor(3 * scale)), y, Math.max(1, Math.floor(2 * scale)), 1);
      }

      // Glowing chroma/gold rim outline
      const edgeA = (0.34 + 0.16 * (1 - f)).toFixed(2);
      ctx.fillStyle = `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, ${edgeA})`;
      ctx.fillRect(rx, y, 1, 1);
      ctx.fillRect(rx + rw - 1, y, 1, 1);
    }

    // --- 3. MYSTERIOUS OGIVE-ARCH FACE OPENING & VEILED SPECTRAL VISAGE ---
    const openTopY = headY - Math.floor(6 * scale);
    const openH = Math.floor(18 * scale);
    for (let dy = 0; dy < openH; dy++) {
      const f = dy / (openH - 1); // 0 = pointed brow peak, 0.45 = widest temples, 1 = pointed chin
      const arch =
        f < 0.45
          ? Math.pow(f / 0.45, 0.65)
          : Math.pow(1 - (f - 0.45) / 0.55, 0.85);
      const innerHalfW = Math.max(1, Math.floor(arch * 7.8 * scale));
      const y = openTopY + dy;
      const ix = cx - innerHalfW;
      const iw = innerHalfW * 2;

      // Deep abyssal shadow inside the cowl
      ctx.fillStyle = '#020304';
      ctx.fillRect(ix, y, iw, 1);

      // Soft inner cowl lip highlight (creates 3D depth of a real hood!)
      ctx.fillStyle = '#1b242a';
      ctx.fillRect(ix - 1, y, 1, 1);
      ctx.fillRect(ix + iw, y, 1, 1);

      // Faint spectral veil / sculpted cheekbones & nose bridge emerging from shadow
      if (f > 0.28 && f < 0.78 && iw >= 6) {
        const maskW = Math.max(2, Math.floor(iw * 0.56));
        const mx = cx - Math.floor(maskW / 2);
        ctx.fillStyle = f < 0.52 ? '#0b0e12' : '#080b0e';
        ctx.fillRect(mx, y, maskW, 1);

        // Subtle pale moonlight catch on cheekbones (f ~ 0.56) & nose bridge
        if (Math.abs(f - 0.56) < 0.08) {
          ctx.fillStyle = 'rgba(200, 206, 210, 0.16)';
          ctx.fillRect(mx, y, Math.max(1, Math.floor(1.5 * scale)), 1);
          ctx.fillRect(mx + maskW - Math.max(1, Math.floor(1.5 * scale)), y, Math.max(1, Math.floor(1.5 * scale)), 1);
        }
        if (f > 0.36 && f < 0.62) {
          ctx.fillStyle = 'rgba(216, 212, 200, 0.11)';
          ctx.fillRect(cx, y, 1, 1);
        }
      }
    }

    // Hollow shadowed eye sockets + twin piercing spectral eyes tracking cursor
    const lookX = Math.round((this.mouseX - 0.5) * 2.0);
    const lookY = Math.round((this.mouseY - 0.5) * 1.2);
    const eyeY = openTopY + Math.floor(openH * 0.44) + lookY;
    const eyeSep = Math.max(2, Math.floor(3.1 * scale));
    const eyePulse = 0.72 + 0.28 * Math.sin(t * 2.2);

    // Dark recessed sockets
    ctx.fillStyle = '#010202';
    ctx.fillRect(cx - eyeSep - 1, eyeY - 1, 3, 3);
    ctx.fillRect(cx + eyeSep - 1, eyeY - 1, 3, 3);

    // Faint chromatic eye aura + subtle trailing wisp
    ctx.fillStyle = `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, ${(eyePulse * 0.42).toFixed(2)})`;
    ctx.fillRect(cx - eyeSep + lookX - 1, eyeY, 3, 1);
    ctx.fillRect(cx + eyeSep + lookX - 1, eyeY, 3, 1);

    // Luminous pinpoint eyes
    ctx.fillStyle = `rgba(248, 226, 158, ${eyePulse.toFixed(2)})`;
    ctx.fillRect(cx - eyeSep + lookX, eyeY, 1, 1);
    ctx.fillRect(cx + eyeSep + lookX, eyeY, 1, 1);

    // --- 4. GOLDEN CRESCENT BROOCH AT THROAT ---
    const claspY = cloakTopY + Math.floor(3 * scale);
    ctx.fillStyle = '#e8b84b';
    ctx.fillRect(cx - 2, claspY, 5, 1);
    ctx.fillRect(cx - 1, claspY + 1, 3, 1);
    ctx.fillStyle = `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, 0.9)`;
    ctx.fillRect(cx, claspY, 1, 1);

    // --- 5. DRAPED SLEEVES & SKELETAL CARTOMANTE HANDS ---
    const handY = Math.floor(cloakTopY + cloakH * 0.44 + Math.sin(t * 1.6) * 1.5);
    const handSpread = Math.floor(30 * scale);
    const leftHandX = cx - handSpread;
    const rightHandX = cx + handSpread;

    ctx.fillStyle = '#080a0c';
    ctx.fillRect(leftHandX - Math.floor(5 * scale), handY - Math.floor(3 * scale), Math.floor(14 * scale), Math.floor(10 * scale));
    ctx.fillRect(rightHandX - Math.floor(9 * scale), handY - Math.floor(3 * scale), Math.floor(14 * scale), Math.floor(10 * scale));
    ctx.fillStyle = `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, 0.32)`;
    ctx.fillRect(leftHandX - Math.floor(5 * scale), handY - Math.floor(3 * scale), Math.floor(14 * scale), 1);
    ctx.fillRect(rightHandX - Math.floor(9 * scale), handY - Math.floor(3 * scale), Math.floor(14 * scale), 1);

    const drawBoneHand = (hx: number, hy: number, dir: number) => {
      ctx.fillStyle = '#cfc7b6';
      ctx.fillRect(hx - 2, hy, 4, 2);
      ctx.fillStyle = '#e8e3d7';
      ctx.fillRect(hx + dir * 2, hy - 1, 2, 1);
      ctx.fillRect(hx + dir * 3, hy, 2, 1);
      ctx.fillRect(hx + dir * 3, hy + 1, 2, 1);
      ctx.fillRect(hx + dir * 2, hy + 2, 1, 1);

      for (let k = 0; k < 4; k++) {
        const phase = (t * 1.4 + k * 0.7) % 1;
        const wx = Math.floor(hx + dir * 2 + Math.sin(t * 3 + k * 2) * 2.5);
        const wy = Math.floor(hy - 2 - phase * 14 * scale);
        const a = (1 - phase) * 0.55;
        ctx.fillStyle = `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, ${a.toFixed(2)})`;
        ctx.fillRect(wx, wy, 1, 1);
      }
    };

    drawBoneHand(leftHandX, handY, 1);
    drawBoneHand(rightHandX, handY, -1);

    ctx.restore();
  }

  private render(t: number) {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    const img = ctx.createImageData(w, h);
    const data = img.data;

    const [tr, tg, tb] = this.currentTint;
    const ox = (this.mouseX - 0.5) * 20;
    const oy = (this.mouseY - 0.5) * 12;
    const cx = w * 0.5 + ox;
    const cy = h * 0.42 + oy;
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

    // 2. Pixel Constellation Wireframes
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
    const gateX = Math.floor(w * 0.5 + ox * 0.25);
    const gateY = Math.floor(h * 0.88);
    const gateR = Math.floor(Math.min(w, h) * 0.34);
    ctx.save();
    ctx.strokeStyle = `rgba(232, 184, 75, ${(0.14 + 0.06 * Math.sin(t * 0.8)).toFixed(2)})`;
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

    // 6. Hooded Death-Cloak Cartomante presiding behind the altar
    this.drawDeathCartomante(ctx, t, tr, tg, tb, ox, oy);

    // 7. Rising Alchemical Pixel Embers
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

    // 8. Distant Megalithic Standing Stones & Levitating Obelisks
    const groundY = h - 4;
    ctx.fillStyle = '#080A0C';
    ctx.fillRect(0, groundY, w, 4);

    for (const m of this.monoliths) {
      const mx = Math.floor(m.xFrac * w - m.w / 2 + ox * 0.45);
      const levOffset = m.floating ? Math.round(5 + Math.sin(t * 1.2 + m.phase) * 3) : 0;
      const my = groundY - m.h - levOffset;

      if (m.beam) {
        const beamAlpha = 0.08 + 0.07 * Math.sin(t * 1.5 + m.phase) + this.pulseEnergy * 0.18;
        ctx.fillStyle = `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, ${beamAlpha.toFixed(2)})`;
        ctx.fillRect(mx + Math.floor(m.w / 2), 0, 1, my);
      }

      ctx.fillStyle = '#0B0E11';
      ctx.fillRect(mx, my, m.w, m.h);
      ctx.fillStyle = '#1B2529';
      ctx.fillRect(mx, my, m.w, 1);
      ctx.fillRect(mx, my, 1, m.h);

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
