import { DESK_ARTIFACTS, OPUS_STAGES, type DeskArtifact } from '../alchemy/lore';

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
 * Interactive 3D Parallax Pixel-Art Alchemist's Desk & Apothecary Shelf (2x Pixel Buffer)
 * - Upper shelf: 7 glowing Planetary Metal flasks/ingots
 * - Lower obsidian-oak desk: Athanor Furnace, Alembic, Open Grimoire, Emerald Tablet, IV Elements
 * - Full OOMPHF on click: 70ms hitstop, screen-shake, RGB chroma-split, shockwaves,
 *   sparks, and Persistent 3D Camera Zoom into the hovered/clicked Artifact!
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
  private opusStageIdx = 3; // Starts glowing Rubedo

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
      this.targetZoom = 2.25;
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
    for (let i = 0; i < 28; i++) {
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
    // Invert camera zoom/pan
    const bx = nx * this.bw;
    const by = ny * this.bh;
    const cx = this.bw * 0.5;
    const cy = this.bh * 0.5;
    const wx = ((bx - cx) / this.camZoom + cx - this.camPanX) / this.bw;
    const wy = ((by - cy) / this.camZoom + cy - this.camPanY) / this.bh;

    for (const art of DESK_ARTIFACTS) {
      if (
        Math.abs(wx - art.x) <= art.w * 0.55 &&
        Math.abs(wy - art.y) <= art.h * 0.55
      ) {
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

  private drawDeskArtifact(
    ctx: CanvasRenderingContext2D,
    art: DeskArtifact,
    t: number,
    isActive: boolean
  ) {
    const x = Math.round(art.x * this.bw);
    const y = Math.round(art.y * this.bh);

    ctx.save();
    // Glowing aura when hovered or selected
    if (isActive) {
      const pulse = 0.55 + 0.45 * Math.sin(t * 4);
      ctx.strokeStyle = art.color;
      ctx.globalAlpha = 0.45 + pulse * 0.4;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.arc(x, y, art.category === 'metallo' ? 16 : 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }

    if (art.category === 'metallo') {
      // Ornate Alchemical Apothecary Flask on Upper Shelf
      // Cork & glass neck
      ctx.fillStyle = '#8b5e34';
      ctx.fillRect(x - 2, y - 14, 4, 3);
      ctx.fillStyle = '#c9d6e2';
      ctx.fillRect(x - 3, y - 11, 6, 4);
      // Round flask body
      ctx.fillStyle = '#181014';
      ctx.fillRect(x - 8, y - 7, 16, 15);
      ctx.strokeStyle = isActive ? '#fff5d6' : '#6b5a52';
      ctx.strokeRect(x - 8.5, y - 7.5, 17, 16);
      // Glowing liquid metal inside
      const bob = Math.round(Math.sin(t * 2.5 + x) * 1);
      ctx.fillStyle = art.color;
      ctx.fillRect(x - 6, y - 1 + bob, 12, 8 - bob);
      ctx.fillStyle = '#fff9e6';
      ctx.fillRect(x - 5, y - 5, 2, 4); // Glass highlight
    } else if (art.id === 'athanor') {
      // Glowing Athanor Alchemical Furnace + Crucible
      const stageCol = OPUS_STAGES[this.opusStageIdx].color;
      ctx.fillStyle = '#1b1416';
      ctx.fillRect(x - 18, y - 18, 36, 36);
      ctx.strokeStyle = isActive ? stageCol : '#543c38';
      ctx.strokeRect(x - 18.5, y - 18.5, 37, 37);
      // Furnace dome & chimney
      ctx.fillStyle = '#2a1d1f';
      ctx.fillRect(x - 10, y - 26, 20, 8);
      // Blazing hearth opening
      ctx.fillStyle = stageCol;
      ctx.fillRect(x - 10, y - 4, 20, 16);
      ctx.fillStyle = '#fff5d6';
      const fl = Math.round(Math.sin(t * 8) * 2);
      ctx.fillRect(x - 5, y + 2 + fl, 10, 8 - fl);
    } else if (art.id === 'alambicco') {
      // Glass Alembic & Retort Distilling Tria Prima
      ctx.strokeStyle = '#c9d6e2';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x - 4, y + 4, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#e8964b';
      ctx.fillRect(x - 12, y + 4, 16, 8);
      // Curved retort neck dripping into vial
      ctx.strokeStyle = '#3bf5b0';
      ctx.beginPath();
      ctx.moveTo(x - 4, y - 7);
      ctx.lineTo(x + 12, y - 12);
      ctx.lineTo(x + 14, y + 6);
      ctx.stroke();
      const dropY = y - 8 + ((t * 18) % 14);
      ctx.fillStyle = '#3bf5b0';
      ctx.fillRect(x + 13, Math.round(dropY), 2, 3);
    } else if (art.id === 'grimorio') {
      // Open Illuminated Grimoire on Lectern
      ctx.fillStyle = '#3a1a18';
      ctx.fillRect(x - 24, y - 14, 48, 30);
      // Left & right parchment pages
      ctx.fillStyle = '#e8dcc4';
      ctx.fillRect(x - 21, y - 11, 19, 24);
      ctx.fillRect(x + 2, y - 11, 19, 24);
      // Illuminated crimson & gold sigil lines on pages
      ctx.fillStyle = '#e84a3c';
      ctx.fillRect(x - 17, y - 6, 11, 2);
      ctx.fillRect(x - 17, y - 1, 9, 2);
      ctx.fillRect(x - 17, y + 4, 12, 2);
      ctx.strokeStyle = '#e8b84b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x + 11, y + 1, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#e84a3c';
      ctx.fillRect(x + 10, y, 2, 2);
    } else if (art.id === 'tabula') {
      // Glowing Emerald Tablet (Tabula Smaragdina)
      ctx.fillStyle = '#0d2b22';
      ctx.fillRect(x - 14, y - 18, 28, 36);
      ctx.strokeStyle = '#3bf5b0';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 14, y - 18, 28, 36);
      // Carved glowing emerald runes
      ctx.fillStyle = '#3bf5b0';
      for (let r = 0; r < 5; r++) {
        ctx.fillRect(x - 9, y - 12 + r * 6, 18 - (r % 2) * 5, 2);
      }
    } else {
      // IV Elements Rotating Copper Astrolabe Plate
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 0.4);
      ctx.strokeStyle = '#e8b84b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#e84a3c';
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, 0);
      ctx.moveTo(0, -14);
      ctx.lineTo(0, 14);
      ctx.stroke();
      ctx.fillStyle = '#fff5d6';
      ctx.fillRect(-2, -2, 4, 4);
      ctx.restore();
    }

    // Crisp pixel label below artifact
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = isActive ? '#e8b84b' : '#c9beb6';
    ctx.fillText(
      art.name.toUpperCase(),
      x,
      y + (art.category === 'metallo' ? 18 : 29)
    );
    ctx.restore();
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

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(this.camZoom, this.camZoom);
    ctx.translate(-w * 0.5 + this.camPanX + ox * 0.4, -h * 0.5 + this.camPanY + oy * 0.4);

    // 1. Upper Apothecary Shelf (Carved Obsidian-Oak Beam)
    const shelfY = Math.round(h * 0.34);
    ctx.fillStyle = '#1b1113';
    ctx.fillRect(16, shelfY, w - 32, 9);
    ctx.fillStyle = '#4a2b28';
    ctx.fillRect(16, shelfY, w - 32, 2);
    ctx.fillStyle = '#e8b84b';
    ctx.fillRect(16, shelfY + 8, w - 32, 1);

    // 2. Main Alchemist's Desk Surface (Perspective Trapezoid)
    const deskTop = Math.round(h * 0.52);
    const deskBot = Math.round(h * 0.9);
    ctx.fillStyle = '#140c0e';
    ctx.beginPath();
    ctx.moveTo(22, deskTop);
    ctx.lineTo(w - 22, deskTop);
    ctx.lineTo(w - 4, deskBot);
    ctx.lineTo(4, deskBot);
    ctx.closePath();
    ctx.fill();

    // Carved gold inlay border on desk
    ctx.strokeStyle = 'rgba(232, 184, 75, 0.38)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Front desk thickness edge
    ctx.fillStyle = '#261618';
    ctx.fillRect(4, deskBot, w - 8, 12);
    ctx.fillStyle = '#e84a3c';
    ctx.fillRect(4, deskBot, w - 8, 1);

    // Subtle sacred alchemical circle etched onto desk surface
    ctx.strokeStyle = 'rgba(232, 74, 60, 0.16)';
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.7, w * 0.36, h * 0.14, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 3. Draw all 12 Interactive Artifacts on Shelf & Desk
    for (const art of DESK_ARTIFACTS) {
      const isAct = this.hovered?.id === art.id || this.selected.id === art.id;
      this.drawDeskArtifact(ctx, art, t, isAct);
    }

    // 4. Counter-rotating alchemical rings when zoomed into an artifact!
    if (this.zoomed && this.camZoom > 1.35) {
      const zx = Math.round(this.zoomed.x * w);
      const zy = Math.round(this.zoomed.y * h);
      ctx.save();
      ctx.translate(zx, zy);
      ctx.rotate(t * 0.4);
      ctx.strokeStyle = this.zoomed.color;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Shockwaves & Furnace Sparks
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

    // 6. Composite onto visible canvas with micro screen-shake & RGB chroma-split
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
