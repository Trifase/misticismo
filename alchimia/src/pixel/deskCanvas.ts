import { DESK_ARTIFACTS, OPUS_STAGES, type DeskArtifact } from '../alchemy/lore';
import { getAlchemicalSprite } from './alchemySprites';

interface DeskCallbacks {
  onHover: (artifact: DeskArtifact | null) => void;
  onSelect: (artifact: DeskArtifact) => void;
  onZoomChange: (artifact: DeskArtifact | null) => void;
}

interface Shockwave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  alpha: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export function drawAlchemicaBrandSigil(canvas: HTMLCanvasElement, accent = '#e84a3c') {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#0a0506';
  ctx.fillRect(0, 0, 32, 32);

  // Philosopher's Stone emblem: Square inside Triangle inside Circle
  ctx.strokeStyle = '#e8b84b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(16, 16, 13, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.beginPath();
  ctx.moveTo(16, 4);
  ctx.lineTo(27, 24);
  ctx.lineTo(5, 24);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = '#e8e3d7';
  ctx.strokeRect(12.5, 13.5, 7, 7);
  ctx.fillStyle = '#e8b84b';
  ctx.fillRect(15, 16, 2, 2);
}

/**
 * Interactive 3D Parallax Pixel-Art Alchemist's Desk & Gothic Apothecary Shelf
 * - Carved dark-oak shelf with wrought-iron scrollwork brackets & hanging herbs
 * - Textured dark-walnut workbench with wood grain, brass rivets, flickering wax candles
 * - All 12 artifacts rendered with bespoke 40x40 / 56x56 dithered pixel-art sprites
 * - Full OOMPHF on click: 70ms hitstop, screen-shake, RGB chroma-split, shockwaves,
 *   sparks, and Persistent 3D Camera Zoom into a Sacred Alchemical Shrine!
 */
export class AlchemistDeskCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bufCanvas: HTMLCanvasElement;
  private bufCtx: CanvasRenderingContext2D;
  private callbacks: DeskCallbacks;

  private bw = 360;
  private bh = 290;
  private mouseX = 0.5;
  private mouseY = 0.5;
  private hovered: DeskArtifact | null = null;
  private selected: DeskArtifact = DESK_ARTIFACTS.find((a) => a.id === 'athanor')!;
  private zoomed: DeskArtifact | null = null;
  private opusStageIdx = 3;

  private camZoom = 1;
  private targetZoom = 1;
  private camPanX = 0;
  private camPanY = 0;
  private targetPanX = 0;
  private targetPanY = 0;

  private hitstopUntil = 0;
  private shakeEnergy = 0;
  private chromaSplit = 0;
  private shockwaves: Shockwave[] = [];
  private sparks: Spark[] = [];
  private rafId = 0;
  private startTime = performance.now();

  constructor(canvas: HTMLCanvasElement, callbacks: DeskCallbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.bufCanvas = document.createElement('canvas');
    this.bufCtx = this.bufCanvas.getContext('2d')!;
    this.callbacks = callbacks;

    this.resize();
    window.addEventListener('resize', this.resize);
    this.canvas.addEventListener('pointermove', this.onMove);
    this.canvas.addEventListener('click', this.onClick);
    this.canvas.addEventListener('pointerleave', this.onLeave);
    this.loop(performance.now());
  }

  private resize = () => {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(320, Math.round(rect.width || 680));
    const cssH = Math.max(420, Math.round(rect.height || 540));
    this.canvas.width = cssW;
    this.canvas.height = cssH;
    this.bw = Math.max(160, Math.floor(cssW / 2));
    this.bh = Math.max(210, Math.floor(cssH / 2));
    this.bufCanvas.width = this.bw;
    this.bufCanvas.height = this.bh;
  };

  public setOpusStage(idx: number) {
    this.opusStageIdx = idx % OPUS_STAGES.length;
    const stage = OPUS_STAGES[this.opusStageIdx];
    const ath = DESK_ARTIFACTS.find((a) => a.id === 'athanor')!;
    this.triggerImpact(ath.x * this.bw, ath.y * this.bh, stage.color);
  }

  public focusArtifact(art: DeskArtifact, shouldZoom = true) {
    this.selected = art;
    this.triggerImpact(art.x * this.bw, art.y * this.bh, art.color);
    if (shouldZoom) {
      this.zoomed = art;
      this.targetZoom = 2.35;
      this.callbacks.onZoomChange(art);
    }
  }

  public exitZoom() {
    if (!this.zoomed) return;
    this.zoomed = null;
    this.targetZoom = 1;
    this.targetPanX = 0;
    this.targetPanY = 0;
    this.chromaSplit = 2.2;
    this.callbacks.onZoomChange(null);
  }

  public isZoomed(): boolean {
    return this.zoomed !== null;
  }

  public triggerImpact(x: number, y: number, color: string) {
    this.hitstopUntil = performance.now() + 68;
    this.shakeEnergy = 5.5;
    this.chromaSplit = 4.2;
    this.shockwaves.push(
      { x, y, r: 6, maxR: 120, color, alpha: 0.95 },
      { x, y, r: 2, maxR: 75, color: '#e8b84b', alpha: 0.85 }
    );
    for (let i = 0; i < 30; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 2.8;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 0.8,
        life: 1,
        color: i % 2 === 0 ? color : '#e8b84b',
      });
    }
  }

  private hitTest(clientX: number, clientY: number): DeskArtifact | null {
    const rect = this.canvas.getBoundingClientRect();
    const nx = (clientX - rect.left) / Math.max(1, rect.width);
    const ny = (clientY - rect.top) / Math.max(1, rect.height);
    const bx = nx * this.bw;
    const by = ny * this.bh;
    const cx = this.bw * 0.5;
    const cy = this.bh * 0.5;
    const wx = ((bx - cx) / this.camZoom + cx - this.camPanX) / this.bw;
    const wy = ((by - cy) / this.camZoom + cy - this.camPanY) / this.bh;

    for (const art of DESK_ARTIFACTS) {
      if (Math.abs(wx - art.x) <= art.w * 0.56 && Math.abs(wy - art.y) <= art.h * 0.56) {
        return art;
      }
    }
    return null;
  }

  private onMove = (e: PointerEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseX = (e.clientX - rect.left) / Math.max(1, rect.width);
    this.mouseY = (e.clientY - rect.top) / Math.max(1, rect.height);
    const hit = this.hitTest(e.clientX, e.clientY);
    if (hit?.id !== this.hovered?.id) {
      this.hovered = hit;
      this.canvas.style.cursor = hit ? 'pointer' : this.zoomed ? 'zoom-out' : 'default';
      this.callbacks.onHover(hit);
    }
  };

  private onClick = (e: MouseEvent) => {
    const hit = this.hitTest(e.clientX, e.clientY);
    if (hit) {
      this.focusArtifact(hit, true);
      this.callbacks.onSelect(hit);
    } else if (this.zoomed) {
      this.exitZoom();
    }
  };

  private onLeave = () => {
    if (this.hovered) {
      this.hovered = null;
      this.callbacks.onHover(null);
    }
  };

  private drawGothicShelf(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
    const shelfY = Math.round(h * 0.35);
    const left = 18;
    const right = w - 18;
    const sw = right - left;

    // Carved dark-oak wooden plank with horizontal wood grain
    ctx.fillStyle = '#241413';
    ctx.fillRect(left, shelfY, sw, 10);
    ctx.fillStyle = '#3d221f';
    ctx.fillRect(left, shelfY, sw, 2);
    ctx.fillStyle = '#140b0b';
    ctx.fillRect(left, shelfY + 8, sw, 2);
    // Pixel wood-grain streaks
    ctx.fillStyle = '#2f1a18';
    for (let x = left + 8; x < right - 12; x += 26) {
      ctx.fillRect(x, shelfY + 4, 14, 1);
      ctx.fillRect(x + 9, shelfY + 6, 10, 1);
    }
    // Ornate carved brass endcaps
    ctx.fillStyle = '#e8b84b';
    ctx.fillRect(left - 2, shelfY + 1, 3, 8);
    ctx.fillRect(right - 1, shelfY + 1, 3, 8);

    // Wrought-iron gothic scrollwork brackets beneath shelf
    const drawBracket = (bx: number, flip: number) => {
      ctx.fillStyle = '#362326';
      ctx.fillRect(bx, shelfY + 10, 4, 22);
      ctx.fillStyle = '#5c3c40';
      ctx.fillRect(bx + 1, shelfY + 10, 1, 20);
      // Curved iron scroll pixels
      for (let i = 0; i < 12; i++) {
        const sx = bx + flip * (3 + i);
        const sy = shelfY + 10 + Math.round(Math.pow(1 - i / 12, 1.4) * 16);
        ctx.fillStyle = i % 3 === 0 ? '#e8b84b' : '#4a3034';
        ctx.fillRect(sx, sy, 2, 2);
      }
    };
    drawBracket(left + 16, 1);
    drawBracket(right - 20, -1);

    // Hanging dried alchemy herbs & glowing crystal pendulums under shelf
    const herbs = [0.22, 0.34, 0.66, 0.78];
    herbs.forEach((xf, i) => {
      const hx = Math.round(w * xf);
      const sway = Math.round(Math.sin(t * 1.4 + i * 1.7) * 1.2);
      ctx.fillStyle = '#8c6e4a';
      ctx.fillRect(hx, shelfY + 10, 1, 6);
      if (i % 2 === 0) {
        // Dried crimson/sage herb bundle
        ctx.fillStyle = '#3a5c46';
        ctx.fillRect(hx - 2 + sway, shelfY + 16, 5, 6);
        ctx.fillStyle = '#e84a3c';
        ctx.fillRect(hx - 1 + sway, shelfY + 18, 2, 2);
      } else {
        // Tiny suspended glowing amethyst/gold crystal
        ctx.fillStyle = '#e8b84b';
        ctx.fillRect(hx - 1 + sway, shelfY + 16, 3, 4);
        ctx.fillStyle = '#fff5d6';
        ctx.fillRect(hx + sway, shelfY + 17, 1, 2);
      }
    });
  }

  private drawFlickeringCandle(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, phase: number) {
    const flick = Math.sin(t * 11 + phase) * 0.8;
    // Warm dithered candlelight halo
    const grad = ctx.createRadialGradient(x, y - 16, 2, x, y - 16, 26);
    grad.addColorStop(0, 'rgba(232, 184, 75, 0.28)');
    grad.addColorStop(0.5, 'rgba(232, 74, 60, 0.1)');
    grad.addColorStop(1, 'rgba(10, 5, 6, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - 26, y - 42, 52, 52);

    // Brass candlestick holder
    ctx.fillStyle = '#8c622b';
    ctx.fillRect(x - 5, y, 10, 3);
    ctx.fillStyle = '#e8b84b';
    ctx.fillRect(x - 4, y - 1, 8, 2);

    // Melted beeswax candle body + wax drips
    ctx.fillStyle = '#dfd4be';
    ctx.fillRect(x - 3, y - 13, 6, 12);
    ctx.fillStyle = '#b8a88e';
    ctx.fillRect(x + 1, y - 12, 2, 11);
    ctx.fillStyle = '#efe6d4';
    ctx.fillRect(x - 3, y - 11, 1, 5); // Drip

    // Animated pixel flame
    const fx = Math.round(x + flick);
    ctx.fillStyle = '#e84a3c';
    ctx.fillRect(fx - 2, y - 18, 4, 5);
    ctx.fillStyle = '#e8b84b';
    ctx.fillRect(fx - 1, y - 20, 2, 5);
    ctx.fillStyle = '#fff9e6';
    ctx.fillRect(fx, y - 17, 1, 3);
  }

  private drawGothicWorkbench(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
    const deskTop = Math.round(h * 0.51);
    const deskBot = Math.round(h * 0.89);

    // Textured dark walnut planked tabletop
    for (let y = deskTop; y < deskBot; y++) {
      const f = (y - deskTop) / (deskBot - deskTop);
      const inset = Math.round((1 - f) * 18) + 4;
      const rowW = w - inset * 2;
      // Alternating wood plank tones
      const plank = Math.floor(f * 5);
      ctx.fillStyle = plank % 2 === 0 ? '#1b0f11' : '#160c0e';
      ctx.fillRect(inset, y, rowW, 1);

      // Plank seams
      if (Math.abs(f * 5 - Math.round(f * 5)) < 0.04) {
        ctx.fillStyle = '#0c0607';
        ctx.fillRect(inset, y, rowW, 1);
      }

      // Subtle wood grain speckles
      if ((y & 3) === 0) {
        ctx.fillStyle = '#261618';
        for (let gx = inset + 12 + ((y * 7) % 19); gx < inset + rowW - 14; gx += 34) {
          ctx.fillRect(gx, y, 10, 1);
        }
      }
    }

    // Brass inlaid border & rivets around tabletop
    ctx.strokeStyle = 'rgba(232, 184, 75, 0.42)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(22, deskTop);
    ctx.lineTo(w - 22, deskTop);
    ctx.lineTo(w - 4, deskBot);
    ctx.lineTo(4, deskBot);
    ctx.closePath();
    ctx.stroke();

    // Etched glowing Hermetic chalk transmutation ring in the center of the desk
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 184, 75, 0.16)';
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.71, w * 0.34, h * 0.13, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Carved gothic front desk apron with brass studs & arched panels
    ctx.fillStyle = '#211214';
    ctx.fillRect(4, deskBot, w - 8, 16);
    ctx.fillStyle = '#e8b84b';
    ctx.fillRect(4, deskBot, w - 8, 1);
    ctx.fillStyle = '#0f0708';
    ctx.fillRect(4, deskBot + 14, w - 8, 2);
    for (let x = 16; x < w - 24; x += 36) {
      ctx.fillStyle = '#12090b';
      ctx.fillRect(x, deskBot + 4, 24, 8);
      ctx.fillStyle = '#4a2b28';
      ctx.fillRect(x, deskBot + 4, 24, 1);
      ctx.fillStyle = '#e8b84b';
      ctx.fillRect(x - 5, deskBot + 7, 2, 2);
    }

    // Two flickering wax candles flanking the workbench
    this.drawFlickeringCandle(ctx, 28, deskTop + 14, t, 0);
    this.drawFlickeringCandle(ctx, w - 28, deskTop + 14, t, 2.4);
  }

  private render(t: number) {
    const ctx = this.bufCtx;
    const w = this.bw;
    const h = this.bh;
    ctx.clearRect(0, 0, w, h);

    if (this.zoomed) {
      this.targetPanX = w * 0.5 - this.zoomed.x * w;
      this.targetPanY = h * 0.5 - this.zoomed.y * h;
    }

    const ox = (this.mouseX - 0.5) * (this.zoomed ? 5 : 14);
    const oy = (this.mouseY - 0.5) * (this.zoomed ? 4 : 9);
    const stageHex = OPUS_STAGES[this.opusStageIdx].color;

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(this.camZoom, this.camZoom);
    ctx.translate(-w * 0.5 + this.camPanX + ox * 0.4, -h * 0.5 + this.camPanY + oy * 0.4);

    // 1. Gothic Apothecary Shelf & Textured Alchemist Workbench
    this.drawGothicShelf(ctx, w, h, t);
    this.drawGothicWorkbench(ctx, w, h, t);

    // 2. Render all 12 Bespoke Pixel-Art Artifacts
    const shelfY = Math.round(h * 0.35);
    ctx.imageSmoothingEnabled = false;
    for (const art of DESK_ARTIFACTS) {
      const isAct = this.hovered?.id === art.id || this.selected.id === art.id;
      const x = Math.round(art.x * w);
      const drawW = art.category === 'metallo' ? 32 : 52;
      const drawH = drawW;
      // Seat metal vials directly onto shelfY (accounting for 3px sprite bottom margin)
      const y =
        art.category === 'metallo'
          ? shelfY - Math.round(drawH * 0.41)
          : Math.round(art.y * h);
      const hoverLift = this.hovered?.id === art.id ? -3 : 0;
      const sprite = getAlchemicalSprite(art.id, art.color, stageHex);

      ctx.save();
      // Subtle warm shadow on shelf/desk underneath sprite
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.beginPath();
      ctx.ellipse(x, y + drawH * 0.42, drawW * 0.34, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Active pixel-art selection halo + corner reticle
      if (isAct) {
        const r = Math.round(drawW * 0.58);
        ctx.strokeStyle = art.color;
        ctx.globalAlpha = 0.45 + 0.35 * Math.sin(t * 4);
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.arc(x, y + hoverLift, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }

      ctx.drawImage(
        sprite,
        Math.round(x - drawW * 0.5),
        Math.round(y - drawH * 0.5 + hoverLift),
        drawW,
        drawH
      );

      // Animated rising ember/vapor pixel on Athanor & Alembic
      if (art.id === 'athanor' || art.id === 'alambicco') {
        const rise = (t * 16) % 14;
        ctx.fillStyle = art.id === 'athanor' ? stageHex : '#3bf5b0';
        ctx.fillRect(x + Math.round(Math.sin(t * 4) * 3), Math.round(y - drawH * 0.48 - rise), 2, 2);
      }

      // Crisp pixel label: ABOVE the 7 vials (so bottles sit flush on the wooden shelf!),
      // and BELOW the 5 desk instruments cleanly on the tabletop
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = isAct ? '#e8b84b' : '#d2c5bd';
      const labelY =
        art.category === 'metallo'
          ? y - Math.round(drawH * 0.5) - 6 + hoverLift
          : y + Math.round(drawH * 0.52) + 8;
      ctx.fillText(art.name.toUpperCase(), x, labelY);
      ctx.restore();
    }

    // 3. Counter-rotating alchemical sacred geometry when zoomed into an artifact
    if (this.zoomed && this.camZoom > 1.35) {
      const zx = Math.round(this.zoomed.x * w);
      const zy = Math.round(this.zoomed.y * h);
      ctx.save();
      ctx.translate(zx, zy);
      ctx.rotate(t * 0.38);
      ctx.strokeStyle = this.zoomed.color;
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.rotate(-t * 0.72);
      ctx.strokeStyle = 'rgba(232, 184, 75, 0.55)';
      ctx.strokeRect(-28, -28, 56, 56);
      ctx.restore();
    }

    // 4. Shockwaves & Furnace Sparks
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.15 + 2;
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

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.06;
      sp.life -= 0.025;
      if (sp.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      ctx.fillStyle = sp.color;
      ctx.globalAlpha = sp.life;
      ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 2, 2);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // 5. Composite onto visible canvas with micro screen-shake & RGB chroma-split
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
      this.camZoom += (this.targetZoom - this.camZoom) * 0.13;
      this.camPanX += (this.targetPanX - this.camPanX) * 0.13;
      this.camPanY += (this.targetPanY - this.camPanY) * 0.13;
      this.render((now - this.startTime) * 0.001);
    }
    this.rafId = requestAnimationFrame(this.loop);
  };
}
