import { TRIGRAMS, type Trigram } from '../iching/hexagrams';

export type LineValue = 6 | 7 | 8 | 9; // 6=Old Yin (moving), 7=Young Yang, 8=Young Yin, 9=Old Yang (moving)
export type StageMode = 'oracle' | 'bagua';

interface CoinState {
  x: number;
  y: number;
  spin: number;
  spinSpeed: number;
  heads: boolean; // true = Yang (3), false = Yin (2)
  scale: number;
}

interface Shockwave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  alpha: number;
}

interface Boid {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: Array<[number, number]>;
  red: boolean;
}

interface IChingCanvasCallbacks {
  onSelectTrigram: (trigram: Trigram) => void;
}

export function drawIChingBrandSigil(canvas: HTMLCanvasElement, accent = '#4cc9f0') {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#05080e';
  ctx.fillRect(0, 0, 32, 32);

  // Outer octagon
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1;
  ctx.strokeRect(3.5, 3.5, 25, 25);

  // Classic Yin-Yang / Taijitu pixel emblem
  ctx.fillStyle = '#e8e3d7';
  ctx.fillRect(10, 8, 12, 8);
  ctx.fillStyle = '#e84a3c';
  ctx.fillRect(10, 16, 12, 8);
  ctx.fillStyle = '#05080e';
  ctx.fillRect(15, 11, 2, 2);
  ctx.fillStyle = '#e8e3d7';
  ctx.fillRect(15, 19, 2, 2);
}

/**
 * 3D Pixel-Buffer Oracle & Bagua Canvas Engine (2x pixel scale)
 * - Oracle mode: 3 spinning ancient square-hole bronze coins + 6 luminous 3D
 *   hexagram bars with blazing sparks on changing lines (6 & 9)
 * - Bagua mode: Rotating 3D Bagua Octagon of the 8 Trigrams with click-to-inspect
 * - Full OOMPHF: 70ms hitstop, screen-shake, RGB chroma-split, dual shockwaves, Hyper-Swarm
 */
export class IChingCanvasEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bufCanvas: HTMLCanvasElement;
  private bufCtx: CanvasRenderingContext2D;
  private callbacks: IChingCanvasCallbacks;

  private bw = 340;
  private bh = 300;
  private mode: StageMode = 'oracle';
  private lines: LineValue[] = [];
  private showTransformed = false;

  private coins: CoinState[] = [
    { x: -58, y: 84, spin: 0, spinSpeed: 0, heads: true, scale: 1 },
    { x: 0, y: 92, spin: 0.7, spinSpeed: 0, heads: false, scale: 1 },
    { x: 58, y: 84, spin: 1.4, spinSpeed: 0, heads: true, scale: 1 },
  ];

  private hoveredTrigramIdx = -1;
  private selectedTrigramIdx = 0;
  private trigramPts: Array<{ x: number; y: number; t: Trigram }> = [];
  private mouseX = 0.5;
  private mouseY = 0.5;

  private hitstopUntil = 0;
  private shakeEnergy = 0;
  private chromaSplit = 0;
  private shockwaves: Shockwave[] = [];
  private boids: Boid[] = [];
  private rafId = 0;
  private startTime = performance.now();

  constructor(canvas: HTMLCanvasElement, callbacks: IChingCanvasCallbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.bufCanvas = document.createElement('canvas');
    this.bufCtx = this.bufCanvas.getContext('2d')!;
    this.callbacks = callbacks;

    this.boids = Array.from({ length: 80 }, () => ({
      x: Math.random() * 320,
      y: Math.random() * 280,
      vx: (Math.random() - 0.5) * 1.1,
      vy: (Math.random() - 0.5) * 1.1,
      trail: [],
      red: Math.random() < 0.25,
    }));

    this.resize();
    window.addEventListener('resize', this.resize);
    this.canvas.addEventListener('pointermove', this.onMove);
    this.canvas.addEventListener('click', this.onClick);
    this.loop(performance.now());
  }

  private resize = () => {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(320, Math.round(rect.width || 660));
    const cssH = Math.max(420, Math.round(rect.height || 540));
    this.canvas.width = cssW;
    this.canvas.height = cssH;
    this.bw = Math.max(160, Math.floor(cssW / 2));
    this.bh = Math.max(210, Math.floor(cssH / 2));
    this.bufCanvas.width = this.bw;
    this.bufCanvas.height = this.bh;
  };

  private onMove = (e: PointerEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseX = (e.clientX - rect.left) / Math.max(1, rect.width);
    this.mouseY = (e.clientY - rect.top) / Math.max(1, rect.height);

    if (this.mode === 'bagua') {
      const bx = this.mouseX * this.bw;
      const by = this.mouseY * this.bh;
      let hit = -1;
      this.trigramPts.forEach((pt, idx) => {
        if (Math.hypot(bx - pt.x, by - pt.y) < 22) hit = idx;
      });
      this.hoveredTrigramIdx = hit;
      this.canvas.style.cursor = hit >= 0 ? 'pointer' : 'default';
    } else {
      this.canvas.style.cursor = 'default';
    }
  };

  private onClick = () => {
    if (this.mode === 'bagua' && this.hoveredTrigramIdx >= 0) {
      const pt = this.trigramPts[this.hoveredTrigramIdx];
      this.selectedTrigramIdx = this.hoveredTrigramIdx;
      this.triggerImpact(pt.x, pt.y, pt.t.color);
      this.callbacks.onSelectTrigram(pt.t);
    }
  };

  public setMode(mode: StageMode) {
    this.mode = mode;
    this.triggerImpact(this.bw * 0.5, this.bh * 0.5, '#4cc9f0');
  }

  public setLines(lines: LineValue[], showTransformed = false) {
    this.lines = [...lines];
    this.showTransformed = showTransformed;
  }

  public triggerCoinThrow(coinHeads: [boolean, boolean, boolean], lineVal: LineValue) {
    coinHeads.forEach((h, i) => {
      this.coins[i].heads = h;
      this.coins[i].spinSpeed = 0.55 + i * 0.08;
      this.coins[i].scale = 1.38;
    });
    const isMoving = lineVal === 6 || lineVal === 9;
    this.triggerImpact(
      this.bw * 0.5,
      this.bh * 0.55,
      isMoving ? '#e84a3c' : '#4cc9f0'
    );
  }

  public triggerImpact(x: number, y: number, color: string) {
    this.hitstopUntil = performance.now() + 65;
    this.shakeEnergy = 5.5;
    this.chromaSplit = 4.0;
    this.shockwaves.push(
      { x, y, r: 6, maxR: 130, color, alpha: 0.95 },
      { x, y, r: 2, maxR: 80, color: '#e8b84b', alpha: 0.85 }
    );
    for (const b of this.boids) {
      const dx = b.x - x;
      const dy = b.y - y;
      const d = Math.max(8, Math.hypot(dx, dy));
      b.vx += (dx / d) * 3.8;
      b.vy += (dy / d) * 3.8;
    }
  }

  private drawBronzeCoin(ctx: CanvasRenderingContext2D, cx: number, cy: number, coin: CoinState) {
    const r = Math.round(16 * coin.scale);
    const tilt = Math.max(0.18, Math.abs(Math.cos(coin.spin)));
    const rx = r;
    const ry = Math.max(3, Math.round(r * tilt));

    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));

    // Coin thickness rim
    ctx.fillStyle = '#5c4119';
    ctx.beginPath();
    ctx.ellipse(0, 3, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Coin face (bright bronze gold for Yang/Heads, aged jade-bronze for Yin/Tails)
    ctx.fillStyle = coin.heads ? '#e8b84b' : '#4cc9f0';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fff5d6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx - 2, Math.max(2, ry - 2), 0, 0, Math.PI * 2);
    ctx.stroke();

    // Iconic ancient Chinese square center hole
    const holeW = Math.round(r * 0.44);
    const holeH = Math.max(2, Math.round(holeW * tilt));
    ctx.fillStyle = '#05080e';
    ctx.fillRect(-Math.floor(holeW / 2), -Math.floor(holeH / 2), holeW, holeH);
    ctx.strokeStyle = '#1b2630';
    ctx.strokeRect(-Math.floor(holeW / 2), -Math.floor(holeH / 2), holeW, holeH);

    // Label below coin when settled
    if (coin.spinSpeed < 0.04) {
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = coin.heads ? '#e8b84b' : '#4cc9f0';
      ctx.fillText(coin.heads ? 'YANG (3)' : 'YIN (2)', 0, ry + 11);
    }

    ctx.restore();
  }

  private renderOracleMode(ctx: CanvasRenderingContext2D, t: number, ox: number, oy: number) {
    const cx = this.bw * 0.5 + ox * 0.5;
    const hexCenterY = this.bh * 0.36 + oy * 0.4;

    // Sacred octagonal framing ring behind hexagram
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(hexCenterY));
    ctx.rotate(t * 0.12);
    ctx.strokeStyle = 'rgba(76, 201, 240, 0.22)';
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, 82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Draw the 6 Hexagram lines from bottom (i=0) to top (i=5)
    const barW = 108;
    const barH = 10;
    const gapY = 17;
    const startY = hexCenterY + (5 * gapY) * 0.5;

    for (let i = 0; i < 6; i++) {
      const y = Math.round(startY - i * gapY);
      const val = this.lines[i];

      if (val === undefined) {
        // Empty awaiting slot
        ctx.strokeStyle = 'rgba(76, 201, 240, 0.22)';
        ctx.setLineDash([2, 3]);
        ctx.strokeRect(Math.round(cx - barW * 0.5), y - barH / 2, barW, barH);
        ctx.setLineDash([]);
        continue;
      }

      const isMoving = val === 6 || val === 9;
      let isYang = val === 7 || val === 9;
      if (this.showTransformed && isMoving) isYang = !isYang;

      const mainCol = isMoving ? '#e84a3c' : isYang ? '#e8b84b' : '#4cc9f0';
      const hiCol = isMoving ? '#ff9d8f' : '#fff5d6';

      const drawSeg = (x0: number, segW: number) => {
        // 3D depth extrusion underneath bar
        ctx.fillStyle = '#0c131d';
        ctx.fillRect(Math.round(x0), y - barH / 2 + 3, Math.round(segW), barH);
        // Main luminous bar
        ctx.fillStyle = mainCol;
        ctx.fillRect(Math.round(x0), y - barH / 2, Math.round(segW), barH);
        // Top specular highlight
        ctx.fillStyle = hiCol;
        ctx.fillRect(Math.round(x0) + 1, y - barH / 2 + 1, Math.round(segW) - 2, 2);
      };

      if (isYang) {
        drawSeg(cx - barW * 0.5, barW);
      } else {
        const segW = barW * 0.41;
        drawSeg(cx - barW * 0.5, segW);
        drawSeg(cx + barW * 0.5 - segW, segW);
      }

      // Changing-line vermilion pulse marker (O or X)
      if (isMoving) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 5 + i);
        ctx.fillStyle = `rgba(232, 74, 60, ${(0.55 + pulse * 0.45).toFixed(2)})`;
        ctx.fillRect(Math.round(cx + barW * 0.5 + 8), y - 2, 4, 4);
        ctx.fillRect(Math.round(cx - barW * 0.5 - 12), y - 2, 4, 4);
      }
    }

    // Draw the 3 Bronze Coins in the lower half of the altar
    const coinBaseY = this.bh * 0.78 + oy * 0.3;
    for (const coin of this.coins) {
      coin.spin += coin.spinSpeed;
      coin.spinSpeed *= 0.94;
      if (coin.spinSpeed < 0.01) {
        coin.spinSpeed = 0;
        coin.spin *= 0.85;
      }
      coin.scale += (1 - coin.scale) * 0.14;
      const hoverBob = Math.sin(t * 2.2 + coin.x * 0.05) * 2.5;
      this.drawBronzeCoin(ctx, cx + coin.x, coinBaseY + hoverBob, coin);
    }
  }

  private renderBaguaMode(ctx: CanvasRenderingContext2D, t: number, ox: number, oy: number) {
    const cx = this.bw * 0.5 + ox * 0.5;
    const cy = this.bh * 0.5 + oy * 0.5;
    const radius = Math.min(this.bw, this.bh) * 0.34;

    // Rotating Bagua octagon wireframe
    ctx.save();
    ctx.strokeStyle = 'rgba(76, 201, 240, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8 + t * 0.06;
      const px = cx + Math.cos(a) * (radius + 22);
      const py = cy + Math.sin(a) * (radius + 22);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Central Taijitu pixel sphere
    ctx.fillStyle = '#e8e3d7';
    ctx.beginPath();
    ctx.arc(cx, cy, 22, -Math.PI / 2, Math.PI / 2);
    ctx.fill();
    ctx.fillStyle = '#09111c';
    ctx.beginPath();
    ctx.arc(cx, cy, 22, Math.PI / 2, (3 * Math.PI) / 2);
    ctx.fill();
    ctx.fillStyle = '#e8e3d7';
    ctx.beginPath();
    ctx.arc(cx, cy - 11, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#09111c';
    ctx.beginPath();
    ctx.arc(cx, cy + 11, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e84a3c';
    ctx.fillRect(Math.round(cx) - 2, Math.round(cy - 13), 4, 4);
    ctx.fillStyle = '#4cc9f0';
    ctx.fillRect(Math.round(cx) - 2, Math.round(cy + 9), 4, 4);
    ctx.restore();

    // 8 Trigrams arranged around the Bagua octagon
    this.trigramPts = [];
    TRIGRAMS.forEach((tri, idx) => {
      const a = (idx * Math.PI) / 4 - Math.PI / 2 + t * 0.06;
      const px = cx + Math.cos(a) * radius;
      const py = cy + Math.sin(a) * radius;
      this.trigramPts.push({ x: px, y: py, t: tri });

      const isAct = idx === this.hoveredTrigramIdx || idx === this.selectedTrigramIdx;
      ctx.save();
      ctx.fillStyle = isAct ? 'rgba(76, 201, 240, 0.22)' : 'rgba(8, 13, 22, 0.88)';
      ctx.strokeStyle = isAct ? tri.color : 'rgba(76, 201, 240, 0.45)';
      ctx.lineWidth = isAct ? 2 : 1;
      ctx.fillRect(Math.round(px - 22), Math.round(py - 18), 44, 36);
      ctx.strokeRect(Math.round(px - 22), Math.round(py - 18), 44, 36);

      // Draw crisp 3-line trigram bars
      tri.bits.forEach((bit, bIdx) => {
        const ly = Math.round(py + 6 - bIdx * 6);
        ctx.fillStyle = isAct ? tri.color : '#e8e3d7';
        if (bit === 1) {
          ctx.fillRect(Math.round(px - 13), ly, 26, 3);
        } else {
          ctx.fillRect(Math.round(px - 13), ly, 10, 3);
          ctx.fillRect(Math.round(px + 3), ly, 10, 3);
        }
      });

      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = isAct ? '#e8b84b' : '#b8c2be';
      ctx.fillText(tri.nameIt.replace(/^Il |^La |^L’/, '').toUpperCase(), Math.round(px), Math.round(py + 26));
      ctx.restore();
    });
  }

  private render(t: number) {
    const ctx = this.bufCtx;
    ctx.clearRect(0, 0, this.bw, this.bh);
    const ox = (this.mouseX - 0.5) * 18;
    const oy = (this.mouseY - 0.5) * 14;

    // Hyper-Swarm particles
    const tx = this.bw * 0.5 + ox;
    const ty = this.bh * 0.45 + oy;
    for (const b of this.boids) {
      const dx = tx - b.x;
      const dy = ty - b.y;
      const d = Math.max(12, Math.hypot(dx, dy));
      b.vx += (dx / d) * 0.03 - (dy / d) * 0.04;
      b.vy += (dy / d) * 0.03 + (dx / d) * 0.04;
      b.vx *= 0.96;
      b.vy *= 0.96;
      b.x += b.vx;
      b.y += b.vy;
      b.trail.push([Math.round(b.x), Math.round(b.y)]);
      if (b.trail.length > 4) b.trail.shift();
      for (let i = 0; i < b.trail.length; i++) {
        const [px, py] = b.trail[i];
        const a = ((i + 1) / 5) * 0.5;
        ctx.fillStyle = b.red
          ? `rgba(232, 74, 60, ${a.toFixed(2)})`
          : `rgba(76, 201, 240, ${a.toFixed(2)})`;
        ctx.fillRect(px, py, 1, 1);
      }
    }

    if (this.mode === 'oracle') {
      this.renderOracleMode(ctx, t, ox, oy);
    } else {
      this.renderBaguaMode(ctx, t, ox, oy);
    }

    // Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.14 + 2;
      sw.alpha *= 0.89;
      if (sw.alpha < 0.04) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = sw.alpha;
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(Math.round(sw.x), Math.round(sw.y), Math.round(sw.r), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Composite with shake & RGB chroma-split
    const out = this.ctx;
    out.imageSmoothingEnabled = false;
    out.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const sx = this.shakeEnergy > 0.2 ? Math.round((Math.random() - 0.5) * this.shakeEnergy * 2) : 0;
    const sy = this.shakeEnergy > 0.2 ? Math.round((Math.random() - 0.5) * this.shakeEnergy * 2) : 0;
    this.shakeEnergy *= 0.82;
    out.drawImage(this.bufCanvas, sx, sy, this.canvas.width, this.canvas.height);

    if (this.chromaSplit > 0.15) {
      const off = Math.round(this.chromaSplit * 1.4);
      out.save();
      out.globalCompositeOperation = 'screen';
      out.globalAlpha = 0.34;
      out.drawImage(this.bufCanvas, sx - off, sy, this.canvas.width, this.canvas.height);
      out.drawImage(this.bufCanvas, sx + off, sy, this.canvas.width, this.canvas.height);
      out.restore();
      this.chromaSplit *= 0.85;
    }
  }

  private loop = (now: number) => {
    if (now >= this.hitstopUntil) {
      this.render((now - this.startTime) * 0.001);
    }
    this.rafId = requestAnimationFrame(this.loop);
  };
}
