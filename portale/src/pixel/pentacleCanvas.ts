import { REALM_PORTALS, type RealmPortal } from '../data/realms';
import { getRealmRelicCanvas } from './relics';

export type ViewMode = '3d' | 'auto' | 'flat';

interface PentacleCallbacks {
  onHover: (realm: RealmPortal | null) => void;
  onFocus: (realm: RealmPortal) => void;
  onWarp: (realm: RealmPortal) => void;
}

interface Pt3D {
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
  hueIdx: number;
}

interface Shockwave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  alpha: number;
}

const PRISM_COLORS = ['#3bf5b0', '#e8b84b', '#5da9e9', '#4cc9f0', '#e84a3c'];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [59, 245, 176];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function drawPortalBrandSigil(canvas: HTMLCanvasElement, accent = '#3bf5b0') {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#050609';
  ctx.fillRect(0, 0, 32, 32);

  // Mini glowing Pentagram inside Circle
  ctx.strokeStyle = '#e8b84b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(16, 16, 13, 0, Math.PI * 2);
  ctx.stroke();

  const order = [0, 2, 4, 1, 3, 0];
  ctx.strokeStyle = accent;
  ctx.beginPath();
  order.forEach((v, idx) => {
    const a = (v * 2 * Math.PI) / 5 - Math.PI / 2;
    const x = 16 + Math.cos(a) * 11.5;
    const y = 16 + Math.sin(a) * 11.5;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.fillStyle = '#fff9e6';
  ctx.fillRect(15, 15, 2, 2);
}

/**
 * 3D Vibrant, Aberrant, Chromic Cosmic Pentacle Engine (modeled on Thema Caeleste's Astrolabe)
 * - Offscreen 2x pixel buffer + live RGB Chromatic Aberration screen-blend pass
 * - Free 3D drag rotation + magnetic parallax + double-click recenter
 * - 3 Counter-rotating 3D gyroscopic armillary rings + 24 orbiting chrome/obsidian shards
 * - Rotating 3D Merkaba / Octahedron prismatic core + 5 bespoke 48x48 Realm Relics on Pentacle vertices
 * - 150 Hyper-Swarm 3D pixel boids + 75ms hitstop + screen-shake + triple shockwave warp!
 */
export class CosmicPentacleEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bufCanvas: HTMLCanvasElement;
  private bufCtx: CanvasRenderingContext2D;
  private redBuf: HTMLCanvasElement;
  private redCtx: CanvasRenderingContext2D;
  private cyanBuf: HTMLCanvasElement;
  private cyanCtx: CanvasRenderingContext2D;
  private callbacks: PentacleCallbacks;

  private bw = 380;
  private bh = 340;
  private viewMode: ViewMode = '3d';
  private hovered: RealmPortal | null = null;
  private focused: RealmPortal = REALM_PORTALS[0];

  // 3D rotation & drag
  private rotY = 0;
  private rotX = 0.24;
  private targetRotY = 0;
  private targetRotX = 0.24;
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragStartRotY = 0;
  private dragStartRotX = 0;
  private dragMoved = false;

  // Aberration, shake, hitstop, warp
  private hitstopUntil = 0;
  private shakeEnergy = 0;
  private chromaSpike = 1.6;
  private warpEnergy = 0;
  private shockwaves: Shockwave[] = [];
  private boids: Boid3D[] = [];
  private shards: Array<{ ang: number; r: number; y: number; spd: number; size: number }> = [];
  private vertexPts = new Map<string, Pt3D>();

  private rafId = 0;
  private startTime = performance.now();

  constructor(canvas: HTMLCanvasElement, callbacks: PentacleCallbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.bufCanvas = document.createElement('canvas');
    this.bufCtx = this.bufCanvas.getContext('2d')!;
    this.redBuf = document.createElement('canvas');
    this.redCtx = this.redBuf.getContext('2d')!;
    this.cyanBuf = document.createElement('canvas');
    this.cyanCtx = this.cyanBuf.getContext('2d')!;
    this.callbacks = callbacks;

    this.boids = Array.from({ length: 145 }, (_, i) => ({
      x: (Math.random() - 0.5) * 2.2,
      y: (Math.random() - 0.5) * 2.2,
      z: (Math.random() - 0.5) * 1.4,
      vx: (Math.random() - 0.5) * 0.012,
      vy: (Math.random() - 0.5) * 0.012,
      vz: (Math.random() - 0.5) * 0.012,
      trail: [],
      hueIdx: i % PRISM_COLORS.length,
    }));

    this.shards = Array.from({ length: 24 }, (_, i) => ({
      ang: (i * Math.PI * 2) / 24,
      r: 1.05 + (i % 3) * 0.14,
      y: ((i % 5) - 2) * 0.12,
      spd: (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 4) * 0.05),
      size: 2 + (i % 2),
    }));

    this.resize();
    this.bindEvents();
    this.loop(performance.now());
  }

  private resize = () => {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(320, Math.round(rect.width || 740));
    const cssH = Math.max(460, Math.round(rect.height || 660));
    this.canvas.width = cssW;
    this.canvas.height = cssH;
    this.bw = Math.max(160, Math.floor(cssW / 2));
    this.bh = Math.max(230, Math.floor(cssH / 2));
    [this.bufCanvas, this.redBuf, this.cyanBuf].forEach((c) => {
      c.width = this.bw;
      c.height = this.bh;
    });
  };

  private bindEvents() {
    window.addEventListener('resize', this.resize);
    this.canvas.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
    this.canvas.addEventListener('pointerleave', this.onLeave);
    this.canvas.addEventListener('dblclick', this.recenter);
  }

  private recenter = () => {
    this.targetRotY = 0;
    this.targetRotX = 0.24;
    this.chromaSpike = 4.0;
  };

  public setViewMode(mode: ViewMode) {
    this.viewMode = mode;
    if (mode === 'flat') {
      this.targetRotX = 0;
      this.targetRotY = 0;
    }
    this.chromaSpike = 3.2;
  }

  public focusRealm(realm: RealmPortal) {
    this.focused = realm;
    const p = this.vertexPts.get(realm.id);
    if (p) this.triggerShock(p.sx, p.sy, realm.color, false);
  }

  public triggerWarp(realm: RealmPortal) {
    this.focused = realm;
    this.warpEnergy = 1.0;
    const p = this.vertexPts.get(realm.id);
    this.triggerShock(p ? p.sx : this.bw * 0.5, p ? p.sy : this.bh * 0.5, realm.color, true);
  }

  private triggerShock(x: number, y: number, color: string, intense: boolean) {
    this.hitstopUntil = performance.now() + (intense ? 75 : 35);
    this.shakeEnergy = intense ? 8.5 : 3.2;
    this.chromaSpike = intense ? 7.5 : 3.8;
    this.shockwaves.push(
      { x, y, r: 6, maxR: intense ? 170 : 110, color, alpha: 0.95 },
      { x, y, r: 2, maxR: intense ? 125 : 70, color: '#e8b84b', alpha: 0.85 }
    );
    if (intense) {
      this.shockwaves.push({ x, y, r: 1, maxR: 95, color: '#ffffff', alpha: 0.9 });
    }
    for (const b of this.boids) {
      b.vx += (Math.random() - 0.5) * (intense ? 0.12 : 0.05);
      b.vy += (Math.random() - 0.5) * (intense ? 0.12 : 0.05);
      b.vz += (Math.random() - 0.5) * (intense ? 0.1 : 0.04);
    }
  }

  private vertex3D(idx: number, t: number): [number, number, number] {
    const angle = (idx * 2 * Math.PI) / 5 - Math.PI / 2 + t * 0.06;
    const r = 0.76;
    const bob = Math.sin(t * 1.8 + idx * 1.25) * 0.045;
    return [Math.cos(angle) * r, Math.sin(angle) * r, bob];
  }

  private project3D(x: number, y: number, z: number): Pt3D {
    const cosY = Math.cos(this.rotY);
    const sinY = Math.sin(this.rotY);
    const rx = x * cosY - z * sinY;
    const rz1 = x * sinY + z * cosY;

    const cosX = Math.cos(this.rotX);
    const sinX = Math.sin(this.rotX);
    const ry = y * cosX - rz1 * sinX;
    const rz = y * sinX + rz1 * cosX;

    const fov = 3.2;
    const depth = fov / (fov - rz * 0.92);
    const unit = Math.min(this.bw, this.bh) * 0.44 * (1 + this.warpEnergy * 0.35);

    return {
      sx: this.bw * 0.5 + rx * unit * depth,
      sy: this.bh * 0.5 + ry * unit * depth,
      z: rz,
      scale: depth,
    };
  }

  private hitTest(clientX: number, clientY: number): RealmPortal | null {
    const rect = this.canvas.getBoundingClientRect();
    const bx = ((clientX - rect.left) / Math.max(1, rect.width)) * this.bw;
    const by = ((clientY - rect.top) / Math.max(1, rect.height)) * this.bh;
    let best: { r: RealmPortal; d: number } | null = null;

    for (const realm of REALM_PORTALS) {
      const p = this.vertexPts.get(realm.id);
      if (!p) continue;
      const d = Math.hypot(bx - p.sx, by - p.sy);
      if (d <= 26 * p.scale && (!best || d < best.d)) {
        best = { r: realm, d };
      }
    }
    return best ? best.r : null;
  }

  private onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    this.isDragging = true;
    this.dragMoved = false;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragStartRotY = this.targetRotY;
    this.dragStartRotX = this.targetRotX;
  };

  private onMove = (e: PointerEvent) => {
    if (this.isDragging && this.viewMode !== 'flat') {
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      if (Math.hypot(dx, dy) > 6) this.dragMoved = true;
      if (this.dragMoved) {
        this.targetRotY = Math.max(-1.15, Math.min(1.15, this.dragStartRotY + dx * 0.006));
        this.targetRotX = Math.max(-0.85, Math.min(0.85, this.dragStartRotX + dy * 0.0055));
        this.chromaSpike = Math.min(5.5, this.chromaSpike + 0.16);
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
      this.targetRotY = nx * 0.65;
      this.targetRotX = 0.24 - ny * 0.55;
    }

    const hit = this.hitTest(e.clientX, e.clientY);
    if (hit?.id !== this.hovered?.id) {
      this.hovered = hit;
      this.canvas.style.cursor = hit ? 'pointer' : this.viewMode === 'flat' ? 'default' : 'grab';
      if (hit) {
        this.focused = hit;
        this.chromaSpike = 3.2;
      }
      this.callbacks.onHover(hit);
    }
  };

  private onUp = (e: PointerEvent) => {
    if (!this.isDragging) return;
    this.isDragging = false;
    if (!this.dragMoved) {
      const hit = this.hitTest(e.clientX, e.clientY);
      if (hit) {
        this.triggerWarp(hit);
        this.callbacks.onWarp(hit);
      }
    }
  };

  private onLeave = () => {
    if (this.hovered) {
      this.hovered = null;
      this.callbacks.onHover(null);
    }
  };

  private drawGyroRing(
    ctx: CanvasRenderingContext2D,
    radius: number,
    tiltA: number,
    tiltB: number,
    color: string,
    alpha: number,
    steps = 48
  ) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const a = (i * Math.PI * 2) / steps;
      const x0 = Math.cos(a) * radius;
      const y0 = Math.sin(a) * radius;
      const y1 = y0 * Math.cos(tiltA);
      const z1 = y0 * Math.sin(tiltA);
      const x2 = x0 * Math.cos(tiltB) - z1 * Math.sin(tiltB);
      const z2 = x0 * Math.sin(tiltB) + z1 * Math.cos(tiltB);
      const p = this.project3D(x2, y1, z2);
      if (i === 0) ctx.moveTo(Math.round(p.sx), Math.round(p.sy));
      else ctx.lineTo(Math.round(p.sx), Math.round(p.sy));
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawMerkabaCore(ctx: CanvasRenderingContext2D, t: number, activeHex: string) {
    const s = 0.22;
    const rawVerts: Array<[number, number, number]> = [
      [0, -s * 1.25, 0],
      [s, 0, 0],
      [0, 0, s],
      [-s, 0, 0],
      [0, 0, -s],
      [0, s * 1.25, 0],
    ];
    const spin = t * 0.9;
    const pts = rawVerts.map(([x, y, z]) => {
      const rx = x * Math.cos(spin) - z * Math.sin(spin);
      const rz = x * Math.sin(spin) + z * Math.cos(spin);
      return this.project3D(rx, y, rz);
    });

    const edges = [
      [0, 1], [0, 2], [0, 3], [0, 4],
      [5, 1], [5, 2], [5, 3], [5, 4],
      [1, 2], [2, 3], [3, 4], [4, 1],
    ];

    ctx.save();
    // Prismatic glowing core orb
    const center = this.project3D(0, 0, 0);
    const [ar, ag, ab] = hexToRgb(activeHex);
    const grad = ctx.createRadialGradient(center.sx, center.sy, 2, center.sx, center.sy, 32 * center.scale);
    grad.addColorStop(0, '#fff9e6');
    grad.addColorStop(0.35, `rgba(${ar}, ${ag}, ${ab}, 0.65)`);
    grad.addColorStop(1, 'rgba(6, 7, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(center.sx - 36, center.sy - 36, 72, 72);

    ctx.strokeStyle = activeHex;
    ctx.lineWidth = 1.5;
    for (const [a, b] of edges) {
      ctx.beginPath();
      ctx.moveTo(Math.round(pts[a].sx), Math.round(pts[a].sy));
      ctx.lineTo(Math.round(pts[b].sx), Math.round(pts[b].sy));
      ctx.stroke();
    }
    ctx.fillStyle = '#fff9e6';
    for (const p of pts) {
      ctx.fillRect(Math.round(p.sx) - 1, Math.round(p.sy) - 1, 2, 2);
    }
    ctx.restore();
  }

  private render(t: number) {
    const ctx = this.bufCtx;
    const w = this.bw;
    const h = this.bh;
    ctx.clearRect(0, 0, w, h);

    const activeRealm = this.hovered ?? this.focused;
    const activeHex = activeRealm.color;

    // 1. 3 Counter-Rotating 3D Gyroscopic Armillary Rings
    this.drawGyroRing(ctx, 1.02, 0.35 + Math.sin(t * 0.4) * 0.2, t * 0.22, activeHex, 0.34);
    this.drawGyroRing(ctx, 0.92, -0.6 + Math.cos(t * 0.3) * 0.2, -t * 0.3, '#e8b84b', 0.38);
    this.drawGyroRing(ctx, 0.78, 0, 0, activeHex, 0.52, 60);

    // 2. Orbiting Chrome / Obsidian Shards
    for (const sh of this.shards) {
      const a = sh.ang + t * sh.spd;
      const p = this.project3D(Math.cos(a) * sh.r, sh.y + Math.sin(t * 1.4 + sh.ang) * 0.05, Math.sin(a) * sh.r);
      ctx.fillStyle = p.z > 0 ? '#e8e3d7' : '#4a5d66';
      ctx.fillRect(Math.round(p.sx), Math.round(p.sy), sh.size, sh.size);
      if (p.z > 0.2) {
        ctx.fillStyle = activeHex;
        ctx.fillRect(Math.round(p.sx), Math.round(p.sy), 1, 1);
      }
    }

    // 3. Project the 5 Pentacle Vertices
    this.vertexPts.clear();
    const v3D: Array<[number, number, number]> = [];
    for (let i = 0; i < 5; i++) {
      const coords = this.vertex3D(i, t);
      v3D.push(coords);
      this.vertexPts.set(REALM_PORTALS[i].id, this.project3D(coords[0], coords[1], coords[2]));
    }

    // 4. Draw the 3D Cosmic Pentacle Star ({0->2->4->1->3->0}) + Outer Pentagon
    const starOrder = [0, 2, 4, 1, 3, 0];
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const aIdx = starOrder[i];
      const bIdx = starOrder[i + 1];
      const pa = this.vertexPts.get(REALM_PORTALS[aIdx].id)!;
      const pb = this.vertexPts.get(REALM_PORTALS[bIdx].id)!;
      const isLit = aIdx === activeRealm.vertexIndex || bIdx === activeRealm.vertexIndex;

      // Chromic outer glow stroke
      ctx.strokeStyle = isLit ? activeHex : PRISM_COLORS[i];
      ctx.globalAlpha = isLit ? 0.95 : 0.45;
      ctx.lineWidth = isLit ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.round(pa.sx), Math.round(pa.sy));
      ctx.lineTo(Math.round(pb.sx), Math.round(pb.sy));
      ctx.stroke();

      // Travelling energy bolt along each pentacle ray
      const boltT = (t * 0.85 + i * 0.2) % 1;
      const bx = pa.sx + (pb.sx - pa.sx) * boltT;
      const by = pa.sy + (pb.sy - pa.sy) * boltT;
      ctx.fillStyle = '#fff9e6';
      ctx.globalAlpha = 0.95;
      ctx.fillRect(Math.round(bx) - 1, Math.round(by) - 1, 3, 3);
    }

    // Outer connecting pentagon
    ctx.strokeStyle = 'rgba(232, 184, 75, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 5; i++) {
      const p = this.vertexPts.get(REALM_PORTALS[i % 5].id)!;
      if (i === 0) ctx.moveTo(Math.round(p.sx), Math.round(p.sy));
      else ctx.lineTo(Math.round(p.sx), Math.round(p.sy));
    }
    ctx.stroke();
    ctx.restore();

    // 5. Central 3D Rotating Merkaba Core
    this.drawMerkabaCore(ctx, t, activeHex);

    // 6. 145 Hyper-Swarm 3D Pixel Boids converging on hovered/focused vertex
    const [tx, ty, tz] = v3D[activeRealm.vertexIndex];
    for (const b of this.boids) {
      const dx = tx - b.x;
      const dy = ty - b.y;
      const dz = tz - b.z;
      const d = Math.max(0.12, Math.hypot(dx, dy, dz));
      b.vx += (dx / d) * 0.0008 - (dy / d) * 0.0012;
      b.vy += (dy / d) * 0.0008 + (dx / d) * 0.0012;
      b.vz += (dz / d) * 0.0007;
      b.vx *= 0.97;
      b.vy *= 0.97;
      b.vz *= 0.97;
      b.x += b.vx;
      b.y += b.vy;
      b.z += b.vz;

      const p = this.project3D(b.x, b.y, b.z);
      b.trail.push([Math.round(p.sx), Math.round(p.sy)]);
      if (b.trail.length > 4) b.trail.shift();
      const col = b.hueIdx === 0 ? activeHex : PRISM_COLORS[b.hueIdx];
      const [br, bg, bb] = hexToRgb(col);
      for (let i = 0; i < b.trail.length; i++) {
        const [px, py] = b.trail[i];
        const a = ((i + 1) / 5) * 0.6;
        ctx.fillStyle = `rgba(${br}, ${bg}, ${bb}, ${a.toFixed(2)})`;
        ctx.fillRect(px, py, 1, 1);
      }
    }

    // 7. Depth-Sorted 5 Realm Relics at the Pentacle Vertices
    const sorted = [...REALM_PORTALS].sort((a, b) => {
      const pa = this.vertexPts.get(a.id);
      const pb = this.vertexPts.get(b.id);
      return (pa?.z ?? 0) - (pb?.z ?? 0);
    });

    ctx.imageSmoothingEnabled = false;
    for (const realm of sorted) {
      const p = this.vertexPts.get(realm.id)!;
      const isAct = this.hovered?.id === realm.id || this.focused.id === realm.id;
      const relic = getRealmRelicCanvas(realm);
      const drawSize = Math.round(38 * p.scale * (isAct ? 1.18 : 1));

      ctx.save();
      if (isAct) {
        // Spinning chromatic target halo
        ctx.save();
        ctx.translate(Math.round(p.sx), Math.round(p.sy));
        ctx.rotate(t * 1.1);
        ctx.strokeStyle = realm.color;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(0, 0, Math.round(drawSize * 0.66), 0, Math.PI * 2);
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

      // Crisp realm title below relic
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = isAct ? '#fff9e6' : realm.color;
      ctx.fillText(realm.title, Math.round(p.sx), Math.round(p.sy + drawSize * 0.52) + 8);
      ctx.restore();
    }

    // 8. Expanding Triple Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.14 + 2.5;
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

    // 9. VIBRANT ABERRANT CHROMIC COMPOSITE PASS
    const out = this.ctx;
    out.imageSmoothingEnabled = false;
    out.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const sx = this.shakeEnergy > 0.2 ? Math.round((Math.random() - 0.5) * this.shakeEnergy * 2) : 0;
    const sy = this.shakeEnergy > 0.2 ? Math.round((Math.random() - 0.5) * this.shakeEnergy * 2) : 0;
    this.shakeEnergy *= 0.84;

    // Continuous living chromatic aberration (1.4px base) spiking on motion/hover/warp!
    const liveSplit = 1.4 + Math.sin(t * 2.6) * 0.45 + this.chromaSpike;
    const offPx = Math.round(liveSplit * 1.8);
    this.chromaSpike *= 0.88;
    this.warpEnergy *= 0.92;

    // Build tinted red & cyan aberration ghosts
    this.redCtx.clearRect(0, 0, w, h);
    this.redCtx.globalCompositeOperation = 'source-over';
    this.redCtx.drawImage(this.bufCanvas, 0, 0);
    this.redCtx.globalCompositeOperation = 'source-in';
    this.redCtx.fillStyle = '#ff2a55';
    this.redCtx.fillRect(0, 0, w, h);

    this.cyanCtx.clearRect(0, 0, w, h);
    this.cyanCtx.globalCompositeOperation = 'source-over';
    this.cyanCtx.drawImage(this.bufCanvas, 0, 0);
    this.cyanCtx.globalCompositeOperation = 'source-in';
    this.cyanCtx.fillStyle = '#00f5ff';
    this.cyanCtx.fillRect(0, 0, w, h);

    // Draw base + screen-blended RGB split
    out.drawImage(this.bufCanvas, sx, sy, this.canvas.width, this.canvas.height);
    out.save();
    out.globalCompositeOperation = 'screen';
    out.globalAlpha = Math.min(0.68, 0.28 + this.chromaSpike * 0.08);
    out.drawImage(this.redBuf, sx - offPx, sy, this.canvas.width, this.canvas.height);
    out.drawImage(this.cyanBuf, sx + offPx, sy, this.canvas.width, this.canvas.height);
    out.restore();
  }

  private loop = (now: number) => {
    if (now >= this.hitstopUntil) {
      const t = (now - this.startTime) * 0.001;
      if (this.viewMode === 'auto') {
        this.targetRotY = Math.sin(t * 0.42) * 0.65;
        this.targetRotX = 0.24 + Math.cos(t * 0.34) * 0.24;
      }
      this.rotY += (this.targetRotY - this.rotY) * 0.1;
      this.rotX += (this.targetRotX - this.rotX) * 0.1;
      this.render(t);
    }
    this.rafId = requestAnimationFrame(this.loop);
  };
}
