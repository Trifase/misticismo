import {
  SEPHIROTH,
  TREE_PATHS,
  type PillarType,
  type Sephirah,
  type TreePath,
} from '../kabbalah/treeData';
import { getSephirahRelicCanvas } from './sephirahRelics';

export type ViewMode = '3d' | 'auto' | 'flat';
export type RitualFlow = 'none' | 'lightning' | 'serpent';

export type Selection =
  | { kind: 'sephirah'; item: Sephirah }
  | { kind: 'path'; item: TreePath };

interface TreeCanvasCallbacks {
  onHover: (sel: Selection | null) => void;
  onSelect: (sel: Selection, zoomed: boolean) => void;
  onZoomChange: (zoomed: Selection | null) => void;
  onLightningStep?: (sephirahId: number) => void;
}

interface ProjectedPoint {
  sx: number;
  sy: number;
  z: number;
  scale: number;
}

interface Boid3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  trail: Array<[number, number]>;
  gold: boolean;
}

interface Shockwave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  alpha: number;
}

const LIGHTNING_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [232, 184, 75];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function distToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0.15, Math.min(0.85, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

/**
 * 3D Interactive Pixel-Art Tree of Life Engine (Offscreen 2x Pixel Buffer)
 * - Every Sephirah renders its bespoke 48x48 carved sacred relic (not plain balls!)
 * - Clicking a Sephirah triggers 70ms Hitstop + Screen-Shake + RGB Chroma-Split +
 *   Dual Shockwaves + Persistent 3D Camera Zoom into a giant Sacred Relic Shrine
 */
export class PixelTreeEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bufCanvas: HTMLCanvasElement;
  private bufCtx: CanvasRenderingContext2D;
  private callbacks: TreeCanvasCallbacks;

  private pixelScale = 2;
  private bw = 360;
  private bh = 380;

  private viewMode: ViewMode = '3d';
  private showDaat = false;
  private pillarFilter: PillarType | 'all' = 'all';
  private flowMode: RitualFlow = 'none';
  private flowProgress = 0;
  private lastFlowNode = -1;

  private selected: Selection = { kind: 'sephirah', item: SEPHIROTH.find((s) => s.id === 6)! };
  private hovered: Selection | null = null;
  private zoomed: Selection | null = null;

  // Persistent 3D camera zoom & pan interpolation
  private camZoom = 1;
  private targetCamZoom = 1;
  private camPanX = 0;
  private camPanY = 0;
  private targetCamPanX = 0;
  private targetCamPanY = 0;

  // 3D rotation & drag state
  private rotY = 0;
  private rotX = 0.08;
  private targetRotY = 0;
  private targetRotX = 0.08;
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragStartRotY = 0;
  private dragStartRotX = 0;
  private dragMoved = false;

  // Game-feel OOMPH: hitstop, screen-shake, RGB chroma-split, shockwaves
  private hitstopUntil = 0;
  private shakeEnergy = 0;
  private chromaSplit = 0;
  private shockwaves: Shockwave[] = [];

  private projectedNodes = new Map<number, ProjectedPoint>();
  private boids: Boid3D[] = [];
  private rafId = 0;
  private startTime = performance.now();

  constructor(canvas: HTMLCanvasElement, callbacks: TreeCanvasCallbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.bufCanvas = document.createElement('canvas');
    this.bufCtx = this.bufCanvas.getContext('2d')!;
    this.callbacks = callbacks;

    this.initBoids();
    this.resize();
    this.bindEvents();
    this.loop(performance.now());
  }

  private initBoids() {
    this.boids = Array.from({ length: 110 }, () => ({
      x: (Math.random() - 0.5) * 1.9,
      y: (Math.random() - 0.5) * 2.1,
      z: (Math.random() - 0.5) * 0.9,
      vx: (Math.random() - 0.5) * 0.008,
      vy: (Math.random() - 0.5) * 0.008,
      vz: (Math.random() - 0.5) * 0.006,
      trail: [],
      gold: Math.random() < 0.45,
    }));
  }

  private resize = () => {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(320, Math.round(rect.width || 680));
    const cssH = Math.max(480, Math.round(rect.height || 680));
    this.canvas.width = cssW;
    this.canvas.height = cssH;
    this.bw = Math.max(160, Math.floor(cssW / this.pixelScale));
    this.bh = Math.max(240, Math.floor(cssH / this.pixelScale));
    this.bufCanvas.width = this.bw;
    this.bufCanvas.height = this.bh;
  };

  private bindEvents() {
    window.addEventListener('resize', this.resize);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    this.canvas.addEventListener('pointerleave', this.onPointerLeave);
    this.canvas.addEventListener('dblclick', this.recenter);
  }

  private recenter = () => {
    if (this.zoomed) {
      this.exitZoom();
      return;
    }
    this.targetRotY = 0;
    this.targetRotX = 0.08;
    this.chromaSplit = 2.6;
  };

  public exitZoom() {
    if (!this.zoomed) return;
    this.zoomed = null;
    this.targetCamZoom = 1;
    this.targetCamPanX = 0;
    this.targetCamPanY = 0;
    this.chromaSplit = 2.2;
    this.callbacks.onZoomChange(null);
  }

  public isZoomed(): boolean {
    return this.zoomed !== null;
  }

  public setViewMode(mode: ViewMode) {
    this.viewMode = mode;
    if (mode === 'flat') {
      this.targetRotX = 0;
      this.targetRotY = 0;
    }
  }

  public setShowDaat(show: boolean) {
    this.showDaat = show;
    this.triggerImpact(this.bw * 0.5, this.bh * 0.35, '#3bf5b0');
  }

  public setPillarFilter(pillar: PillarType | 'all') {
    this.pillarFilter = pillar;
  }

  public setFlowMode(mode: RitualFlow) {
    this.flowMode = mode;
    this.flowProgress = 0;
    this.lastFlowNode = -1;
    if (mode !== 'none') this.exitZoom();
    this.triggerImpact(this.bw * 0.5, this.bh * 0.5, mode === 'serpent' ? '#3bf5b0' : '#e8b84b');
  }

  public focusAndZoom(sel: Selection, shouldZoom = true) {
    this.selected = sel;
    const p = this.getSelectionScreenPos(sel);
    this.triggerImpact(p.sx, p.sy, sel.item.color);

    if (shouldZoom) {
      this.zoomed = sel;
      this.targetCamZoom = sel.kind === 'sephirah' ? 2.45 : 1.75;
      this.callbacks.onZoomChange(sel);
    }
  }

  private triggerImpact(sx: number, sy: number, color: string) {
    this.hitstopUntil = performance.now() + 70;
    this.shakeEnergy = 6.0;
    this.chromaSplit = 4.2;
    this.shockwaves.push(
      { x: sx, y: sy, r: 8, maxR: 135, color, alpha: 0.95 },
      { x: sx, y: sy, r: 2, maxR: 88, color: '#e8b84b', alpha: 0.85 }
    );
    this.burstBoids();
  }

  private burstBoids() {
    for (const b of this.boids) {
      b.vx += (Math.random() - 0.5) * 0.065;
      b.vy += (Math.random() - 0.5) * 0.065;
      b.vz += (Math.random() - 0.5) * 0.05;
    }
  }

  private projectRaw3D(x: number, y: number, z: number): ProjectedPoint {
    const cosY = Math.cos(this.rotY);
    const sinY = Math.sin(this.rotY);
    const rx = x * cosY - z * sinY;
    const rz1 = x * sinY + z * cosY;

    const cosX = Math.cos(this.rotX);
    const sinX = Math.sin(this.rotX);
    const ry = y * cosX - rz1 * sinX;
    const rz = y * sinX + rz1 * cosX;

    const fov = 3.4;
    const depth = fov / (fov - rz * 0.85);
    const unit = Math.min(this.bw * 0.44, this.bh * 0.43);

    return {
      sx: this.bw * 0.5 + rx * unit * depth,
      sy: this.bh * 0.5 + ry * unit * depth,
      z: rz,
      scale: depth,
    };
  }

  private applyCam(p: ProjectedPoint): ProjectedPoint {
    const cx = this.bw * 0.5;
    const cy = this.bh * 0.5;
    return {
      sx: cx + (p.sx - cx + this.camPanX) * this.camZoom,
      sy: cy + (p.sy - cy + this.camPanY) * this.camZoom,
      z: p.z,
      scale: p.scale * this.camZoom,
    };
  }

  private getSelectionScreenPos(sel: Selection): { sx: number; sy: number } {
    if (sel.kind === 'sephirah') {
      const p = this.projectedNodes.get(sel.item.id);
      return p ? { sx: p.sx, sy: p.sy } : { sx: this.bw * 0.5, sy: this.bh * 0.5 };
    }
    const a = this.projectedNodes.get(sel.item.from);
    const b = this.projectedNodes.get(sel.item.to);
    if (a && b) return { sx: (a.sx + b.sx) * 0.5, sy: (a.sy + b.sy) * 0.5 };
    return { sx: this.bw * 0.5, sy: this.bh * 0.5 };
  }

  private hitTest(clientX: number, clientY: number): Selection | null {
    const rect = this.canvas.getBoundingClientRect();
    const bx = ((clientX - rect.left) / Math.max(1, rect.width)) * this.bw;
    const by = ((clientY - rect.top) / Math.max(1, rect.height)) * this.bh;

    let bestSeph: { item: Sephirah; dist: number } | null = null;
    for (const s of SEPHIROTH) {
      if (s.hidden && !this.showDaat) continue;
      const p = this.projectedNodes.get(s.id);
      if (!p) continue;
      const d = Math.hypot(bx - p.sx, by - p.sy);
      const r = Math.min(48, (s.id === 6 ? 19 : 16) * p.scale);
      if (d <= r && (!bestSeph || d < bestSeph.dist)) {
        bestSeph = { item: s, dist: d };
      }
    }
    if (bestSeph) return { kind: 'sephirah', item: bestSeph.item };

    let bestPath: { item: TreePath; dist: number } | null = null;
    for (const path of TREE_PATHS) {
      const a = this.projectedNodes.get(path.from);
      const b = this.projectedNodes.get(path.to);
      if (!a || !b) continue;
      const d = distToSegment(bx, by, a.sx, a.sy, b.sx, b.sy);
      if (d <= 8 * Math.min(1.6, this.camZoom) && (!bestPath || d < bestPath.dist)) {
        bestPath = { item: path, dist: d };
      }
    }
    if (bestPath) return { kind: 'path', item: bestPath.item };

    return null;
  }

  private onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    this.isDragging = true;
    this.dragMoved = false;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragStartRotY = this.targetRotY;
    this.dragStartRotX = this.targetRotX;
  };

  private onPointerMove = (e: PointerEvent) => {
    if (this.isDragging && this.viewMode !== 'flat' && !this.zoomed) {
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      if (Math.hypot(dx, dy) > 6) this.dragMoved = true;
      if (this.dragMoved) {
        this.targetRotY = Math.max(-1.05, Math.min(1.05, this.dragStartRotY + dx * 0.0055));
        this.targetRotX = Math.max(-0.55, Math.min(0.55, this.dragStartRotX + dy * 0.0045));
        return;
      }
    }

    const rect = this.canvas.getBoundingClientRect();
    const inside =
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom;
    if (!inside) return;

    if (this.viewMode === '3d' && !this.isDragging) {
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      const mult = this.zoomed ? 0.16 : 0.42;
      this.targetRotY = nx * mult;
      this.targetRotX = 0.06 - ny * (mult * 0.68);
    }

    const hit = this.hitTest(e.clientX, e.clientY);
    const same =
      hit?.kind === this.hovered?.kind && hit?.item.id === this.hovered?.item.id;
    if (!same) {
      this.hovered = hit;
      this.canvas.style.cursor = hit ? 'pointer' : this.zoomed ? 'zoom-out' : 'grab';
      this.callbacks.onHover(hit);
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    if (!this.isDragging) return;
    this.isDragging = false;
    if (!this.dragMoved) {
      const hit = this.hitTest(e.clientX, e.clientY);
      if (hit) {
        this.focusAndZoom(hit, true);
        this.callbacks.onSelect(hit, true);
      } else if (this.zoomed) {
        this.exitZoom();
      }
    }
  };

  private onPointerLeave = () => {
    if (this.hovered) {
      this.hovered = null;
      this.callbacks.onHover(null);
    }
  };

  private getActiveColor(): string {
    if (this.hovered) return this.hovered.item.color;
    if (this.zoomed) return this.zoomed.item.color;
    return this.selected.item.color;
  }

  private getActiveTarget3D(): [number, number, number] {
    const focus = this.zoomed ?? this.hovered ?? this.selected;
    if (focus.kind === 'sephirah') {
      return [focus.item.x, focus.item.y, focus.item.z];
    }
    const a = SEPHIROTH.find((s) => s.id === focus.item.from);
    const b = SEPHIROTH.find((s) => s.id === focus.item.to);
    if (!a || !b) return [0, 0, 0];
    return [(a.x + b.x) * 0.5, (a.y + b.y) * 0.5, (a.z + b.z) * 0.5];
  }

  /**
   * Draws a grand counter-rotating Sacred Geometry Shrine (Hexagram + Octagram +
   * orbiting pixel runes + giant 96x96 crisp pixel-art Relic) when zoomed into a Sephirah
   */
  private drawZoomedRelicShrine(
    ctx: CanvasRenderingContext2D,
    s: Sephirah,
    sx: number,
    sy: number,
    t: number
  ) {
    const [cr, cg, cb] = hexToRgb(s.color);
    const cx = Math.round(sx);
    const cy = Math.round(sy);
    const zoomFrac = Math.max(0, Math.min(1, (this.camZoom - 1.2) / 1.2));
    if (zoomFrac < 0.05) return;

    ctx.save();
    ctx.globalAlpha = zoomFrac;

    // 1. Radiant volumetric starburst behind the relic
    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 98);
    grad.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, 0.36)`);
    grad.addColorStop(0.5, `rgba(${cr}, ${cg}, ${cb}, 0.1)`);
    grad.addColorStop(1, 'rgba(6, 7, 8, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - 102, cy - 102, 204, 204);

    // 2. Outer rotating dashed celestial ring + 12 rune ticks
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.32);
    ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, 0.65)`;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#e8b84b';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.fillRect(Math.round(Math.cos(a) * 74) - 1, Math.round(Math.sin(a) * 74) - 1, 2, 2);
    }
    ctx.restore();

    // 3. Counter-rotating Sacred Hexagram (Star of Solomon)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-t * 0.24);
    ctx.strokeStyle = 'rgba(232, 184, 75, 0.55)';
    ctx.lineWidth = 1;
    for (let tri = 0; tri < 2; tri++) {
      ctx.beginPath();
      for (let i = 0; i <= 3; i++) {
        const a = (i * 2 * Math.PI) / 3 + (tri * Math.PI) / 3 - Math.PI / 2;
        const px = Math.cos(a) * 64;
        const py = Math.sin(a) * 64;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 4. Giant crisp 96x96 (2x buffer = 192px on screen!) Carved Pixel-Art Relic
    const relic = getSephirahRelicCanvas(s.id, s.color);
    const drawSize = Math.round(96 * (0.85 + 0.15 * zoomFrac));
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      relic,
      Math.round(cx - drawSize * 0.5),
      Math.round(cy - drawSize * 0.5),
      drawSize,
      drawSize
    );

    // 5. Hebrew & Latin monumental seal below the shrine
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e8b84b';
    ctx.fillText(s.name.toUpperCase(), cx, cy + Math.round(drawSize * 0.5) + 18);
    ctx.font = 'bold 8px monospace';
    ctx.fillStyle = s.color;
    ctx.fillText(`${s.latin.toUpperCase()} · ${s.planet.split('·')[0].trim().toUpperCase()}`, cx, cy + Math.round(drawSize * 0.5) + 29);

    ctx.restore();
  }

  private renderScene(t: number) {
    const ctx = this.bufCtx;
    const w = this.bw;
    const h = this.bh;
    ctx.clearRect(0, 0, w, h);

    // Update camera target pan when zoomed
    if (this.zoomed) {
      let raw: ProjectedPoint;
      if (this.zoomed.kind === 'sephirah') {
        raw = this.projectRaw3D(this.zoomed.item.x, this.zoomed.item.y, this.zoomed.item.z);
      } else {
        const zPath = this.zoomed.item;
        const a = SEPHIROTH.find((s) => s.id === zPath.from)!;
        const b = SEPHIROTH.find((s) => s.id === zPath.to)!;
        raw = this.projectRaw3D((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, (a.z + b.z) * 0.5);
      }
      this.targetCamPanX = this.bw * 0.5 - raw.sx;
      this.targetCamPanY = this.bh * 0.5 - raw.sy;
    }

    // Project all Sephiroth through camera
    this.projectedNodes.clear();
    for (const s of SEPHIROTH) {
      this.projectedNodes.set(s.id, this.applyCam(this.projectRaw3D(s.x, s.y, s.z)));
    }

    const bgFade = this.zoomed?.kind === 'sephirah' ? Math.max(0.18, 1 - (this.camZoom - 1) * 0.55) : 1;

    // 1. 3 Vertical Pillar Axes
    const pillars: Array<{ x: number; type: PillarType; color: string }> = [
      { x: -0.68, type: 'severita', color: 'rgba(232, 74, 60, 0.16)' },
      { x: 0, type: 'equilibrio', color: 'rgba(232, 184, 75, 0.18)' },
      { x: 0.68, type: 'misericordia', color: 'rgba(59, 245, 176, 0.16)' },
    ];
    for (const pil of pillars) {
      const top = this.applyCam(this.projectRaw3D(pil.x, -1.04, 0));
      const bot = this.applyCam(this.projectRaw3D(pil.x, 1.04, 0));
      const activePillar = this.pillarFilter === pil.type;
      ctx.save();
      ctx.globalAlpha = bgFade;
      ctx.strokeStyle = activePillar ? pil.color.replace('0.16', '0.55').replace('0.18', '0.58') : pil.color;
      ctx.setLineDash([2, 4]);
      ctx.lineWidth = activePillar ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.round(top.sx), Math.round(top.sy));
      ctx.lineTo(Math.round(bot.sx), Math.round(bot.sy));
      ctx.stroke();
      ctx.restore();
    }

    // 2. The 22 Sacred Paths
    for (const path of TREE_PATHS) {
      const a = this.projectedNodes.get(path.from);
      const b = this.projectedNodes.get(path.to);
      if (!a || !b) continue;

      const isSel =
        (this.selected.kind === 'path' && this.selected.item.id === path.id) ||
        (this.hovered?.kind === 'path' && this.hovered.item.id === path.id);
      const isConnected =
        (this.selected.kind === 'sephirah' &&
          (path.from === this.selected.item.id || path.to === this.selected.item.id)) ||
        (this.hovered?.kind === 'sephirah' &&
          (path.from === this.hovered.item.id || path.to === this.hovered.item.id));

      const [pr, pg, pb] = hexToRgb(path.color);
      ctx.save();
      ctx.globalAlpha = isSel ? 1 : bgFade;
      if (isSel) {
        ctx.strokeStyle = `rgba(${pr}, ${pg}, ${pb}, 0.96)`;
        ctx.lineWidth = 2.5;
      } else if (isConnected) {
        ctx.strokeStyle = `rgba(${pr}, ${pg}, ${pb}, 0.58)`;
        ctx.lineWidth = 1.5;
      } else {
        ctx.strokeStyle = 'rgba(130, 148, 154, 0.25)';
        ctx.lineWidth = 1;
      }

      ctx.beginPath();
      ctx.moveTo(Math.round(a.sx), Math.round(a.sy));
      ctx.lineTo(Math.round(b.sx), Math.round(b.sy));
      ctx.stroke();

      if (isSel || isConnected) {
        const pulseT = (t * 0.72 + path.id * 0.13) % 1;
        const px = a.sx + (b.sx - a.sx) * pulseT;
        const py = a.sy + (b.sy - a.sy) * pulseT;
        ctx.fillStyle = '#fff5d6';
        ctx.fillRect(Math.round(px) - 1, Math.round(py) - 1, 2, 2);
      }

      if (isSel) {
        const mx = Math.round((a.sx + b.sx) * 0.5);
        const my = Math.round((a.sy + b.sy) * 0.5);
        ctx.fillStyle = '#060708';
        ctx.fillRect(mx - 8, my - 7, 16, 14);
        ctx.strokeStyle = path.color;
        ctx.lineWidth = 1;
        ctx.strokeRect(mx - 8, my - 7, 16, 14);
        ctx.fillStyle = '#e8b84b';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(path.arcanaRoman, mx, my + 0.5);
      }
      ctx.restore();
    }

    // 3. Animated Ritual Flow (FOLGORE or SERPENTE)
    if (this.flowMode !== 'none') {
      const seq =
        this.flowMode === 'lightning' ? LIGHTNING_ORDER : [...LIGHTNING_ORDER].reverse();
      const totalSegs = seq.length - 1;
      this.flowProgress = (this.flowProgress + 0.014) % (totalSegs + 1.4);
      const curSeg = Math.min(totalSegs - 1, Math.floor(this.flowProgress));
      const nodeId = seq[Math.min(seq.length - 1, Math.floor(this.flowProgress))];
      if (nodeId !== this.lastFlowNode) {
        this.lastFlowNode = nodeId;
        this.callbacks.onLightningStep?.(nodeId);
      }

      ctx.save();
      ctx.strokeStyle = this.flowMode === 'lightning' ? '#e8b84b' : '#3bf5b0';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= curSeg; i++) {
        const p1 = this.projectedNodes.get(seq[i]);
        const p2 = this.projectedNodes.get(seq[i + 1]);
        if (!p1 || !p2) continue;
        const frac = i < curSeg ? 1 : Math.min(1, this.flowProgress - curSeg);
        const ex = p1.sx + (p2.sx - p1.sx) * frac;
        const ey = p1.sy + (p2.sy - p1.sy) * frac;
        if (i === 0) ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(ex, ey);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 4. Hyper-Swarm 3D Pixel Boids swirling around active Sephirah/Path
    const [tx, ty, tz] = this.getActiveTarget3D();
    const [ar, ag, ab] = hexToRgb(this.getActiveColor());
    for (const b of this.boids) {
      const dx = tx - b.x;
      const dy = ty - b.y;
      const dz = tz - b.z;
      const d = Math.max(0.1, Math.hypot(dx, dy, dz));
      b.vx += (dx / d) * 0.00075 - (dz / d) * 0.0011;
      b.vy += (dy / d) * 0.00075;
      b.vz += (dz / d) * 0.00075 + (dx / d) * 0.0011;

      b.vx *= 0.972;
      b.vy *= 0.972;
      b.vz *= 0.972;
      b.x += b.vx;
      b.y += b.vy;
      b.z += b.vz;

      const p = this.applyCam(this.projectRaw3D(b.x, b.y, b.z));
      b.trail.push([Math.round(p.sx), Math.round(p.sy)]);
      if (b.trail.length > 4) b.trail.shift();

      for (let i = 0; i < b.trail.length; i++) {
        const [px, py] = b.trail[i];
        const a = ((i + 1) / (b.trail.length + 1)) * 0.55;
        ctx.fillStyle = b.gold
          ? `rgba(232, 184, 75, ${a.toFixed(2)})`
          : `rgba(${ar}, ${ag}, ${ab}, ${a.toFixed(2)})`;
        ctx.fillRect(px, py, 1, 1);
      }
    }

    // 5. Expanding Pixel Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.14 + 2.2;
      sw.alpha *= 0.9;
      if (sw.alpha < 0.04 || sw.r >= sw.maxR) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      const [sr, sg, sb] = hexToRgb(sw.color);
      ctx.save();
      ctx.strokeStyle = `rgba(${sr}, ${sg}, ${sb}, ${sw.alpha.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(Math.round(sw.x), Math.round(sw.y), Math.round(sw.r), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Depth-sorted 10 Sephiroth (+ Da'at) rendered as BESPOKE PIXEL-ART RELICS
    const visibleSeph = SEPHIROTH.filter((s) => !s.hidden || this.showDaat).sort((a, b) => {
      const pa = this.projectedNodes.get(a.id);
      const pb = this.projectedNodes.get(b.id);
      return (pa?.z ?? 0) - (pb?.z ?? 0);
    });

    for (const s of visibleSeph) {
      const p = this.projectedNodes.get(s.id);
      if (!p) continue;
      const isZoomTarget = this.zoomed?.kind === 'sephirah' && this.zoomed.item.id === s.id;
      if (isZoomTarget && this.camZoom > 1.35) continue; // Rendered as giant Shrine below!

      const isSelected = this.selected.kind === 'sephirah' && this.selected.item.id === s.id;
      const isHovered = this.hovered?.kind === 'sephirah' && this.hovered.item.id === s.id;
      const dimmed = this.pillarFilter !== 'all' && s.pillar !== this.pillarFilter;

      const baseSize = s.id === 6 ? 32 : s.id === 1 || s.id === 10 ? 28 : 26;
      const drawSize = Math.round(baseSize * p.scale * (isHovered ? 1.18 : 1));
      const relic = getSephirahRelicCanvas(s.id, s.color);

      ctx.save();
      ctx.globalAlpha = (dimmed ? 0.3 : 1) * bgFade;
      ctx.imageSmoothingEnabled = false;

      // Rotating ring around hovered/selected node
      if (isSelected || isHovered) {
        ctx.save();
        ctx.translate(Math.round(p.sx), Math.round(p.sy));
        ctx.rotate(t * 0.8);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(0, 0, Math.round(drawSize * 0.62), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.drawImage(
        relic,
        Math.round(p.sx - drawSize * 0.5),
        Math.round(p.sy - drawSize * 0.5),
        drawSize,
        drawSize
      );

      // Label below relic
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = isSelected || isHovered ? '#e8b84b' : '#d6d0c4';
      ctx.fillText(s.name.toUpperCase(), Math.round(p.sx), Math.round(p.sy + drawSize * 0.5 + 8));
      ctx.restore();
    }

    // 7. Giant Zoomed Sacred Relic Shrine when a Sephirah is clicked!
    if (this.zoomed?.kind === 'sephirah') {
      const p = this.projectedNodes.get(this.zoomed.item.id);
      if (p) {
        this.drawZoomedRelicShrine(ctx, this.zoomed.item, p.sx, p.sy, t);
      }
    }

    // 8. Composite onto visible canvas with micro screen-shake & RGB chroma-split
    const out = this.ctx;
    out.imageSmoothingEnabled = false;
    out.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const shakeX = this.shakeEnergy > 0.2 ? Math.round((Math.random() - 0.5) * this.shakeEnergy * 2) : 0;
    const shakeY = this.shakeEnergy > 0.2 ? Math.round((Math.random() - 0.5) * this.shakeEnergy * 2) : 0;
    this.shakeEnergy *= 0.82;

    out.drawImage(this.bufCanvas, shakeX, shakeY, this.canvas.width, this.canvas.height);

    if (this.chromaSplit > 0.15) {
      const off = Math.round(this.chromaSplit * 1.5);
      out.save();
      out.globalCompositeOperation = 'screen';
      out.globalAlpha = 0.34;
      out.drawImage(this.bufCanvas, shakeX - off, shakeY, this.canvas.width, this.canvas.height);
      out.drawImage(this.bufCanvas, shakeX + off, shakeY, this.canvas.width, this.canvas.height);
      out.restore();
      this.chromaSplit *= 0.85;
    }
  }

  private loop = (now: number) => {
    if (now >= this.hitstopUntil) {
      const t = (now - this.startTime) * 0.001;
      if (this.viewMode === 'auto' && !this.zoomed) {
        this.targetRotY = Math.sin(t * 0.45) * 0.55;
        this.targetRotX = 0.06 + Math.cos(t * 0.35) * 0.16;
      }
      this.rotY += (this.targetRotY - this.rotY) * 0.1;
      this.rotX += (this.targetRotX - this.rotX) * 0.1;
      this.camZoom += (this.targetCamZoom - this.camZoom) * 0.13;
      this.camPanX += (this.targetCamPanX - this.camPanX) * 0.13;
      this.camPanY += (this.targetCamPanY - this.camPanY) * 0.13;

      this.renderScene(t);
    }
    this.rafId = requestAnimationFrame(this.loop);
  };

  public destroy() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
  }
}
