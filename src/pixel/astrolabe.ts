import { type NatalChart, type PlanetPosition, normDeg } from '../astro/ephemeris';
import { ELEMENT_LABELS, PLANET_META, ZODIAC_SIGNS } from '../astro/lore';
import {
  createHiResPlanetCanvas,
  createHiResPlanetSigilCanvas,
  createHiResZodiacCanvas,
} from './hires';
import { createPixelMoonCanvas, getPlanetSprite, getZodiacSprite } from './sprites';

export type AspectFilter = 'all' | 'armonico' | 'teso' | 'fusione';
export type ViewMode = '3d' | 'auto' | 'flat';

interface HitTarget {
  kind: 'planet' | 'sign';
  id: string;
  x: number;
  y: number;
  r: number;
  depth: number;
}

interface SwarmBoid {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  orbitR: number;
  orbitSpeed: number;
  phase: number;
  color: string;
  size: number;
  trail: Array<{ x: number; y: number }>;
}

interface Shard {
  angle: number;
  radius: number;
  z: number;
  w: number;
  h: number;
  speed: number;
  bobPhase: number;
}

// 3D Octahedron / Merkaba Sacred Core vertices & edges
const OCTA_VERTS: Array<[number, number, number]> = [
  [0, 0, 1],
  [0, 0, -1],
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
];
const OCTA_EDGES: Array<[number, number]> = [
  [0, 2], [0, 3], [0, 4], [0, 5],
  [1, 2], [1, 3], [1, 4], [1, 5],
  [2, 4], [4, 3], [3, 5], [5, 2],
];

export class PixelAstrolabe {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  // Offscreen buffer for true pixel-art chroma-aberration & quantization pass
  private bufCanvas: HTMLCanvasElement;
  private bufCtx: CanvasRenderingContext2D;

  private chart: NatalChart | null = null;
  private selectedId: string | null = 'sun';
  private hoveredId: string | null = null;
  private hoveredSignIdx: number | null = null;

  // Coyote-time sticky hover grace state (180ms forgiveness on moving 3D targets!)
  private coyoteId: string | null = null;
  private coyoteUntil = 0;

  private aspectFilter: AspectFilter = 'all';
  private viewMode: ViewMode = '3d';

  private hitTargets: HitTarget[] = [];
  private swarm: SwarmBoid[] = [];
  private shards: Shard[] = [];

  private rafId = 0;
  private startTime = performance.now();
  private lastFrameTime = performance.now();
  private revealStart = 0;
  private revealDuration = 1750;

  // Chromatic aberration & screen-shake impulse energy
  private chromaEnergy = 0;
  private shakeEnergy = 0;
  private hitstopUntil = 0;

  // Smooth 3D orientation + velocity for chroma-sampling drag response
  private tiltX = 0.44;
  private tiltY = 0.0;
  private targetTiltX = 0.44;
  private targetTiltY = 0.0;
  private dragVel = 0;
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragBaseTiltX = 0.44;
  private dragBaseTiltY = 0;
  private dragMoved = false;

  // Magnetic interpolating reticle position
  private reticleX = 0;
  private reticleY = 0;
  private reticleInit = false;

  private onSelectCallback: (id: string) => void;
  private onSignSelectCallback: (signIndex: number) => void;
  private onHoverCallback: (info: { kind: 'planet' | 'sign'; id: string; color: string } | null) => void;
  private onZoomChangeCallback: (target: { kind: 'planet' | 'sign'; id: string } | null) => void;

  // Persistent 3D Camera Focus-Zoom state!
  private zoomedTarget: { kind: 'planet' | 'sign'; id: string } | null = null;
  private focusZoom = 1.0;
  private targetFocusZoom = 1.0;
  private camPanX = 0;
  private camPanY = 0;
  private zoomBlend = 0; // 0 = full astrolabe, 1 = locked on Hi-Res relic

  private width = 960;
  private height = 780;
  private pixelScale = 2; // Authentic crisp 2x chunky pixel-art render scale!

  constructor(
    canvas: HTMLCanvasElement,
    onSelect: (id: string) => void,
    onHover: (info: { kind: 'planet' | 'sign'; id: string; color: string } | null) => void,
    onSignSelect?: (signIndex: number) => void,
    onZoomChange?: (target: { kind: 'planet' | 'sign'; id: string } | null) => void
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.bufCanvas = document.createElement('canvas');
    this.bufCtx = this.bufCanvas.getContext('2d')!;
    this.onSelectCallback = onSelect;
    this.onSignSelectCallback = onSignSelect || (() => {});
    this.onHoverCallback = onHover;
    this.onZoomChangeCallback = onZoomChange || (() => {});

    this.initSwarm();
    this.resize();
    window.addEventListener('resize', this.resize);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    this.canvas.addEventListener('pointerleave', this.onPointerLeave);
    this.canvas.addEventListener('dblclick', this.onDoubleClick);
    this.loop(performance.now());
  }

  private initSwarm() {
    const palette = ['#3BF5B0', '#E8B84B', '#E84A3C', '#5DA9E9', '#FFF6D1'];
    this.swarm = Array.from({ length: 140 }, (_, i) => {
      const angle = (i / 140) * Math.PI * 2;
      const orbitR = 0.35 + Math.random() * 0.85;
      return {
        x: Math.cos(angle) * orbitR * 200,
        y: Math.sin(angle) * orbitR * 200,
        z: (Math.random() - 0.5) * 140,
        vx: 0,
        vy: 0,
        vz: 0,
        orbitR,
        orbitSpeed: (0.28 + Math.random() * 0.65) * (i % 2 === 0 ? 1 : -1),
        phase: Math.random() * Math.PI * 2,
        color: palette[i % palette.length],
        size: i % 5 === 0 ? 2 : 1,
        trail: [],
      };
    });

    this.shards = Array.from({ length: 16 }, (_, i) => ({
      angle: (i / 16) * Math.PI * 2 + 0.1,
      radius: 1.09 + (i % 3) * 0.05,
      z: ((i % 4) - 1.5) * 34,
      w: 4 + (i % 3) * 2,
      h: 10 + (i % 4) * 3,
      speed: 0.045 * (i % 2 === 0 ? 1 : -0.75),
      bobPhase: i * 0.8,
    }));
  }

  public setChart(chart: NatalChart, animate = true) {
    this.chart = chart;
    if (animate) {
      const now = performance.now();
      this.hitstopUntil = now + 75; // Tactile 75ms coyote anticipation hitstop!
      this.revealStart = now + 75;
      this.chromaEnergy = 1.0;
      this.shakeEnergy = 1.0;
      // Blast hyper-swarm outward radially!
      for (const b of this.swarm) {
        const d = Math.hypot(b.x, b.y, b.z) || 1;
        b.vx += (b.x / d) * 14;
        b.vy += (b.y / d) * 14;
        b.vz += (b.z / d) * 10;
      }
    }
  }

  public setSelected(id: string | null) {
    this.selectedId = id;
    this.chromaEnergy = Math.max(this.chromaEnergy, 0.52);
    this.shakeEnergy = Math.max(this.shakeEnergy, 0.35);
  }

  public zoomToPlanet(id: string) {
    this.selectedId = id;
    this.zoomedTarget = { kind: 'planet', id };
    this.targetFocusZoom = 2.45;
    this.chromaEnergy = 0.78;
    this.shakeEnergy = 0.42;
    this.onZoomChangeCallback(this.zoomedTarget);
  }

  public zoomToSign(signIdx: number) {
    this.zoomedTarget = { kind: 'sign', id: String(signIdx) };
    this.targetFocusZoom = 2.45;
    this.chromaEnergy = 0.72;
    this.shakeEnergy = 0.35;
    this.onZoomChangeCallback(this.zoomedTarget);
  }

  public exitZoom() {
    if (!this.zoomedTarget) return;
    this.zoomedTarget = null;
    this.targetFocusZoom = 1.0;
    this.chromaEnergy = 0.48;
    this.onZoomChangeCallback(null);
  }

  public isZoomed(): boolean {
    return this.zoomedTarget !== null;
  }

  public setAspectFilter(filter: AspectFilter) {
    this.aspectFilter = filter;
    this.chromaEnergy = Math.max(this.chromaEnergy, 0.35);
  }

  public setViewMode(mode: ViewMode) {
    this.viewMode = mode;
    this.chromaEnergy = Math.max(this.chromaEnergy, 0.35);
    if (mode === 'flat') {
      this.targetTiltX = 0;
      this.targetTiltY = 0;
    } else if (mode === '3d') {
      this.targetTiltX = 0.44;
      this.targetTiltY = 0;
    }
  }

  private resize = () => {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const w = Math.max(320, Math.min(rect.width, 1080));
    const h = Math.max(380, Math.min(w * 0.78, 820));
    this.width = Math.floor(w);
    this.height = Math.floor(h);
    this.pixelScale = w < 640 ? 1.5 : 2;

    const bw = Math.floor(this.width / this.pixelScale);
    const bh = Math.floor(this.height / this.pixelScale);

    this.bufCanvas.width = bw;
    this.bufCanvas.height = bh;
    this.canvas.width = bw;
    this.canvas.height = bh;
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  };

  private getBufPoint(e: MouseEvent | PointerEvent) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = this.bufCanvas.width / Math.max(1, rect.width);
    const sy = this.bufCanvas.height / Math.max(1, rect.height);
    return {
      x: (e.clientX - rect.left) * sx,
      y: (e.clientY - rect.top) * sy,
    };
  }

  private findHit(x: number, y: number): HitTarget | null {
    let bestPlanet: HitTarget | null = null;
    let bestPlanetDist = Infinity;
    for (const h of this.hitTargets) {
      if (h.kind !== 'planet') continue;
      const d = Math.hypot(x - h.x, y - h.y);
      if (d <= h.r && d < bestPlanetDist) {
        bestPlanet = h;
        bestPlanetDist = d;
      }
    }
    if (bestPlanet) return bestPlanet;

    let bestSign: HitTarget | null = null;
    let bestSignDist = Infinity;
    for (const h of this.hitTargets) {
      if (h.kind !== 'sign') continue;
      const d = Math.hypot(x - h.x, y - h.y);
      if (d <= h.r && d < bestSignDist) {
        bestSign = h;
        bestSignDist = d;
      }
    }
    return bestSign;
  }

  private onPointerDown = (e: PointerEvent) => {
    this.isDragging = true;
    this.dragMoved = false;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragBaseTiltX = this.targetTiltX;
    this.dragBaseTiltY = this.targetTiltY;
    this.canvas.style.cursor = 'grabbing';
  };

  private onPointerMove = (e: PointerEvent) => {
    if (this.isDragging) {
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      const dist = Math.hypot(dx, dy);
      if (dist > 4) this.dragMoved = true;
      if (this.viewMode !== 'flat') {
        const nextY = Math.max(-0.92, Math.min(0.92, this.dragBaseTiltY + dx * 0.005));
        const nextX = Math.max(-0.35, Math.min(1.05, this.dragBaseTiltX - dy * 0.005));
        this.dragVel = Math.min(1, Math.hypot(nextY - this.targetTiltY, nextX - this.targetTiltX) * 8);
        this.chromaEnergy = Math.max(this.chromaEnergy, this.dragVel * 0.55);
        this.targetTiltY = nextY;
        this.targetTiltX = nextX;
      }
      return;
    }

    const rect = this.canvas.getBoundingClientRect();
    const inside =
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom;
    if (!inside) return;

    const pt = this.getBufPoint(e);
    if (this.viewMode === '3d') {
      const nx = (pt.x / this.bufCanvas.width - 0.5) * 2;
      const ny = (pt.y / this.bufCanvas.height - 0.5) * 2;
      this.targetTiltY = nx * 0.28;
      this.targetTiltX = 0.44 - ny * 0.20;
    }

    const now = performance.now();
    const hit = this.findHit(pt.x, pt.y);

    if (hit?.kind === 'planet') {
      this.coyoteId = hit.id;
      this.coyoteUntil = now + 180; // Coyote-time magnetic grace!
      if (this.hoveredId !== hit.id) {
        this.hoveredId = hit.id;
        this.hoveredSignIdx = null;
        this.chromaEnergy = Math.max(this.chromaEnergy, 0.32);
        this.canvas.style.cursor = 'pointer';
        const color = PLANET_META[hit.id]?.color || '#3BF5B0';
        this.onHoverCallback({ kind: 'planet', id: hit.id, color });
      }
    } else if (this.coyoteId && now < this.coyoteUntil) {
      // Keep coyote-time lock active!
      this.hoveredId = this.coyoteId;
    } else if (hit?.kind === 'sign') {
      const sIdx = parseInt(hit.id, 10);
      if (this.hoveredSignIdx !== sIdx || this.hoveredId !== null) {
        this.hoveredId = null;
        this.hoveredSignIdx = sIdx;
        this.canvas.style.cursor = 'pointer';
        const sign = ZODIAC_SIGNS[sIdx];
        const color = ELEMENT_LABELS[sign.element].color;
        this.onHoverCallback({ kind: 'sign', id: hit.id, color });
      }
    } else if (this.hoveredId !== null || this.hoveredSignIdx !== null) {
      this.hoveredId = null;
      this.hoveredSignIdx = null;
      this.canvas.style.cursor = this.viewMode === 'flat' ? 'crosshair' : 'grab';
      this.onHoverCallback(null);
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.canvas.style.cursor = this.viewMode === 'flat' ? 'crosshair' : 'grab';

    if (!this.dragMoved) {
      const pt = this.getBufPoint(e);
      const hit = this.findHit(pt.x, pt.y);

      // If already zoomed in, clicking empty background exits zoom cleanly!
      if (this.zoomedTarget) {
        const distFromCenter = Math.hypot(
          pt.x - this.bufCanvas.width * 0.5,
          pt.y - this.bufCanvas.height * 0.5
        );
        if (!hit && distFromCenter > 74) {
          this.exitZoom();
          return;
        }
      }

      if (hit?.kind === 'sign') {
        this.zoomToSign(parseInt(hit.id, 10));
        this.onSignSelectCallback(parseInt(hit.id, 10));
        return;
      }
      const targetId =
        hit?.kind === 'planet'
          ? hit.id
          : this.coyoteId && performance.now() < this.coyoteUntil
            ? this.coyoteId
            : null;
      if (targetId) {
        this.zoomToPlanet(targetId);
        this.onSelectCallback(targetId);
      }
    }
  };

  private onPointerLeave = () => {
    if (!this.isDragging) {
      this.hoveredId = null;
      this.hoveredSignIdx = null;
      this.onHoverCallback(null);
    }
  };

  private onDoubleClick = () => {
    this.targetTiltX = this.viewMode === 'flat' ? 0 : 0.44;
    this.targetTiltY = 0;
    this.chromaEnergy = 0.45;
  };

  private loop = (now: number) => {
    const dt = Math.min(0.05, (now - this.lastFrameTime) * 0.001);
    this.lastFrameTime = now;

    if (now >= this.hitstopUntil) {
      this.render(now, dt);
    }
    this.rafId = requestAnimationFrame(this.loop);
  };

  private project(
    x: number,
    y: number,
    z: number,
    cx: number,
    cy: number,
    fov: number,
    cosX: number,
    sinX: number,
    cosY: number,
    sinY: number
  ) {
    const x1 = x * cosY + z * sinY;
    const z1 = -x * sinY + z * cosY;
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    const scale = fov / (fov - z2);
    return { x: cx + x1 * scale, y: cy + y2 * scale, scale, z: z2 };
  }

  private lonToAngle(lon: number, asc: number, rotOffsetDeg = 0): number {
    const rel = normDeg(lon - asc + rotOffsetDeg);
    return Math.PI - (rel * Math.PI) / 180;
  }

  private computeDisplayAngles(planets: PlanetPosition[], asc: number): Map<string, number> {
    const items = planets.map((p) => ({
      id: p.id,
      lon: normDeg(p.longitude - asc),
      disp: normDeg(p.longitude - asc),
    }));
    items.sort((a, b) => a.lon - b.lon);

    const minGap = 11.8;
    for (let iter = 0; iter < 12; iter++) {
      for (let i = 0; i < items.length; i++) {
        const cur = items[i];
        const next = items[(i + 1) % items.length];
        let diff = next.disp - cur.disp;
        if (i === items.length - 1) diff += 360;
        if (diff < minGap) {
          const push = (minGap - diff) * 0.5;
          cur.disp = normDeg(cur.disp - push);
          next.disp = normDeg(next.disp + push);
        }
      }
    }
    const map = new Map<string, number>();
    for (const it of items) map.set(it.id, normDeg(it.disp + asc));
    return map;
  }

  private render(now: number, dt: number) {
    const ctx = this.bufCtx;
    const W = this.bufCanvas.width;
    const H = this.bufCanvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);

    const chart = this.chart;
    if (!chart) return;

    const t = (now - this.startTime) * 0.001;

    if (this.viewMode === 'auto' && !this.isDragging) {
      this.targetTiltX = 0.48 + Math.sin(t * 0.55) * 0.22;
      this.targetTiltY = Math.cos(t * 0.38) * 0.42;
    }

    // Spring physics + Persistent 3D Camera Zoom/Pan!
    this.tiltX += (this.targetTiltX - this.tiltX) * 0.09;
    this.tiltY += (this.targetTiltY - this.tiltY) * 0.09;
    this.focusZoom += (this.targetFocusZoom - this.focusZoom) * 0.11;
    const targetBlend = this.zoomedTarget ? 1 : 0;
    this.zoomBlend += (targetBlend - this.zoomBlend) * 0.11;
    this.chromaEnergy *= 0.91;
    this.shakeEnergy *= 0.86;
    this.dragVel *= 0.88;

    const revealElapsed = Math.max(0, now - this.revealStart);
    const rawProg = Math.min(1, revealElapsed / this.revealDuration);
    const ease = rawProg >= 1 ? 1 : 1 - Math.pow(2, -9 * rawProg);
    const rotOffsetDeg = (1 - ease) * 108;
    const zBurst = (1 - ease) * 70;

    // Micro screen-shake on invocation/lock
    const shakeX = this.shakeEnergy > 0.03 ? (Math.random() - 0.5) * this.shakeEnergy * 6 : 0;
    const shakeY = this.shakeEnergy > 0.03 ? (Math.random() - 0.5) * this.shakeEnergy * 6 : 0;

    const floatY = this.viewMode === 'flat' ? 0 : Math.sin(t * 1.25) * 4;
    const baseCx = W * 0.5 + shakeX;
    const baseCy = H * 0.51 + floatY + shakeY;
    const R = Math.min(W, H) * 0.435 * this.focusZoom;
    const fov = R * 3.1;

    const cosX = Math.cos(this.tiltX);
    const sinX = Math.sin(this.tiltX);
    const cosY = Math.cos(this.tiltY);
    const sinY = Math.sin(this.tiltY);

    // Compute camera pan offset so the zoomed planet/sign glides dead-center!
    const dispAngles = this.computeDisplayAngles(chart.planets, chart.ascendant);
    let desiredPanX = 0;
    let desiredPanY = 0;
    if (this.zoomedTarget) {
      let lx = 0;
      let ly = 0;
      let lz = 24;
      if (this.zoomedTarget.kind === 'planet') {
        const zp = chart.planets.find((p) => p.id === this.zoomedTarget!.id);
        if (zp) {
          const dLon = dispAngles.get(zp.id) ?? zp.longitude;
          const a = this.lonToAngle(dLon, chart.ascendant, rotOffsetDeg);
          lx = Math.cos(a) * R * 0.58;
          ly = Math.sin(a) * R * 0.58;
          lz = 24;
        }
      } else {
        const sIdx = parseInt(this.zoomedTarget.id, 10);
        const aMid = this.lonToAngle(sIdx * 30 + 15, chart.ascendant, rotOffsetDeg);
        const rMid = R * 0.86;
        lx = Math.cos(aMid) * rMid;
        ly = Math.sin(aMid) * rMid;
        lz = 6;
      }
      const unpanned = this.project(lx, ly, lz, baseCx, baseCy, fov, cosX, sinX, cosY, sinY);
      desiredPanX = baseCx - unpanned.x;
      desiredPanY = baseCy - unpanned.y;
    }
    this.camPanX += (desiredPanX - this.camPanX) * 0.12;
    this.camPanY += (desiredPanY - this.camPanY) * 0.12;

    const cx = baseCx + this.camPanX;
    const cy = baseCy + this.camPanY;

    const proj = (x: number, y: number, z: number) =>
      this.project(x, y, z, cx, cy, fov, cosX, sinX, cosY, sinY);

    const activeFocus =
      (this.zoomedTarget?.kind === 'planet' ? this.zoomedTarget.id : null) ||
      this.hoveredId ||
      this.selectedId;
    const activeChroma =
      (this.zoomedTarget?.kind === 'sign'
        ? ELEMENT_LABELS[ZODIAC_SIGNS[parseInt(this.zoomedTarget.id, 10)]?.element || 'aria'].color
        : null) ||
      (activeFocus && PLANET_META[activeFocus]?.color) ||
      ELEMENT_LABELS[chart.dominantElement].color;

    // 0. Volumetric Mystic Solar/Eclipse Glow
    const aura = ctx.createRadialGradient(cx, cy, R * 0.05, cx, cy, R * 1.25);
    aura.addColorStop(0, `${activeChroma}30`);
    aura.addColorStop(0.45, 'rgba(232, 184, 75, 0.09)');
    aura.addColorStop(1, 'rgba(6, 7, 8, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, W, H);

    // Helper: Draw a 3D ring tilted in arbitrary gyroscopic orientation!
    const drawGyroRing = (
      rad: number,
      tiltA: number,
      tiltB: number,
      color: string,
      frontPass: boolean,
      dash = false
    ) => {
      const ca = Math.cos(tiltA), sa = Math.sin(tiltA);
      const cb = Math.cos(tiltB), sb = Math.sin(tiltB);
      const segs = 72;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      for (let i = 0; i < segs; i++) {
        if (dash && i % 3 === 0) continue;
        const a1 = (i / segs) * Math.PI * 2;
        const a2 = ((i + 1) / segs) * Math.PI * 2;
        const pt3 = (a: number) => {
          const x0 = Math.cos(a) * rad;
          const y0 = Math.sin(a) * rad;
          // Rotate local ring around X by tiltA, then Y by tiltB
          const y1 = y0 * ca;
          const z1 = y0 * sa;
          const x2 = x0 * cb + z1 * sb;
          const z2 = -x0 * sb + z1 * cb;
          return proj(x2, y1, z2);
        };
        const p1 = pt3(a1);
        const p2 = pt3(a2);
        const midZ = (p1.z + p2.z) * 0.5;
        if ((frontPass && midZ < 0) || (!frontPass && midZ >= 0)) continue;
        ctx.beginPath();
        ctx.moveTo(Math.round(p1.x), Math.round(p1.y));
        ctx.lineTo(Math.round(p2.x), Math.round(p2.y));
        ctx.stroke();
      }
    };

    // Helper: Draw flat Z-plane 3D ring
    const draw3DRing = (rad: number, z: number, stroke: string, width = 1, dash: number[] = []) => {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const p = proj(Math.cos(a) * rad, Math.sin(a) * rad, z);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      if (dash.length) ctx.setLineDash(dash);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
      ctx.restore();
    };

    // Determine planet 3D target for Hyper-Swarm flocking!
    const rOuterBezel = R;
    const rZodiacOut = R * 0.945;
    const rZodiacIn = R * 0.775;
    const rHouseIn = R * 0.68;
    const rPlanetRing = R * 0.58;
    const rAspectRing = R * 0.455;

    let flockTarget: { x: number; y: number; z: number; color: string } | null = null;
    const flockId =
      (this.zoomedTarget?.kind === 'planet' ? this.zoomedTarget.id : null) || this.hoveredId;
    if (flockId) {
      const hp = chart.planets.find((p) => p.id === flockId);
      if (hp) {
        const dLon = dispAngles.get(hp.id) ?? hp.longitude;
        const a = this.lonToAngle(dLon, chart.ascendant, rotOffsetDeg);
        flockTarget = {
          x: Math.cos(a) * rPlanetRing,
          y: Math.sin(a) * rPlanetRing,
          z: 24,
          color: PLANET_META[hp.id]?.color || '#3BF5B0',
        };
      }
    } else if (this.zoomedTarget?.kind === 'sign') {
      const sIdx = parseInt(this.zoomedTarget.id, 10);
      const aMid = this.lonToAngle(sIdx * 30 + 15, chart.ascendant, rotOffsetDeg);
      const sign = ZODIAC_SIGNS[sIdx];
      flockTarget = {
        x: Math.cos(aMid) * ((rZodiacOut + rZodiacIn) * 0.5),
        y: Math.sin(aMid) * ((rZodiacOut + rZodiacIn) * 0.5),
        z: 10,
        color: ELEMENT_LABELS[sign.element].color,
      };
    }

    // Update Hyper-Swarm Boids in 3D space!
    for (const b of this.swarm) {
      const orbitA = b.phase + t * b.orbitSpeed;
      let tx = Math.cos(orbitA) * R * b.orbitR;
      let ty = Math.sin(orbitA) * R * b.orbitR;
      let tz = Math.sin(t * 0.9 + b.phase * 2) * 48;

      if (flockTarget) {
        // Hyper-swarm vortex flocking around hovered planet!
        const swA = t * 4.5 + b.phase * 3;
        const swR = 14 + (b.orbitR * 18);
        tx = flockTarget.x + Math.cos(swA) * swR;
        ty = flockTarget.y + Math.sin(swA) * swR;
        tz = flockTarget.z + Math.sin(swA * 1.4) * 14;
      }

      const accel = flockTarget ? 4.8 : 2.1;
      b.vx = (b.vx + (tx - b.x) * accel * dt) * 0.89;
      b.vy = (b.vy + (ty - b.y) * accel * dt) * 0.89;
      b.vz = (b.vz + (tz - b.z) * accel * dt) * 0.89;
      b.x += b.vx;
      b.y += b.vy;
      b.z += b.vz;
    }

    const drawSwarmAndShards = (frontPass: boolean) => {
      // Back/Front Gyroscopic Armillary Rings (Ezekiel's Wheel!)
      if (this.viewMode !== 'flat') {
        drawGyroRing(R * 1.13, 0.95 + Math.sin(t * 0.25) * 0.15, t * 0.14, 'rgba(59, 245, 176, 0.34)', frontPass, true);
        drawGyroRing(R * 1.07, -0.82, -t * 0.11 + 1.2, 'rgba(232, 184, 75, 0.30)', frontPass, false);
        drawGyroRing(R * 1.18, 1.25, t * 0.08 + 2.4, 'rgba(232, 74, 60, 0.18)', frontPass, true);
      }

      // Hyper-Swarm Boids
      for (const b of this.swarm) {
        const p = proj(b.x, b.y, b.z);
        if ((frontPass && p.z < 0) || (!frontPass && p.z >= 0)) continue;
        const px = Math.round(p.x);
        const py = Math.round(p.y);
        b.trail.push({ x: px, y: py });
        if (b.trail.length > 4) b.trail.shift();

        // Chroma-sampled pixel ribbon tail
        const col = flockTarget ? flockTarget.color : b.color;
        for (let k = 0; k < b.trail.length - 1; k++) {
          ctx.fillStyle = col;
          ctx.globalAlpha = ((k + 1) / b.trail.length) * 0.45;
          ctx.fillRect(b.trail[k].x, b.trail[k].y, 1, 1);
        }
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = flockTarget && b.size > 1 ? '#FFF9DC' : col;
        ctx.fillRect(px, py, b.size, b.size);
      }
      ctx.globalAlpha = 1;

      // Floating Obsidian Shards
      for (const sh of this.shards) {
        const a = sh.angle + t * sh.speed;
        const bob = Math.sin(t * 1.7 + sh.bobPhase) * 6;
        const p = proj(Math.cos(a) * R * sh.radius, Math.sin(a) * R * sh.radius, sh.z + bob);
        if ((frontPass && p.z < 0) || (!frontPass && p.z >= 0)) continue;
        const sw = Math.max(2, Math.round(sh.w * p.scale));
        const shh = Math.max(5, Math.round(sh.h * p.scale));
        const sx = Math.round(p.x - sw / 2);
        const sy = Math.round(p.y - shh / 2);
        ctx.fillStyle = '#0D1215';
        ctx.fillRect(sx, sy, sw, shh);
        ctx.strokeStyle = '#3B4A50';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx, sy, sw, shh);
        ctx.fillStyle = activeChroma;
        ctx.fillRect(sx + Math.floor(sw / 2), sy + 2, 1, Math.max(2, shh - 4));
      }
    };

    // 1. Back-half Gyroscopic Rings, Hyper-Swarm & Shards
    drawSwarmAndShards(false);

    // 2. Deep Abyssal Sacred Geometry Ring (z = -36 - zBurst)
    const zDeep = -36 - zBurst * 0.7;
    draw3DRing(R * 1.03, zDeep, 'rgba(59, 245, 176, 0.22)', 1, [2, 6]);
    ctx.save();
    ctx.beginPath();
    const starRot = -t * 0.09;
    for (let i = 0; i < 12; i++) {
      const a1 = starRot + (i * Math.PI * 2) / 12;
      const a2 = starRot + (((i + 5) % 12) * Math.PI * 2) / 12;
      const p1 = proj(Math.cos(a1) * R * 0.88, Math.sin(a1) * R * 0.88, zDeep);
      const p2 = proj(Math.cos(a2) * R * 0.88, Math.sin(a2) * R * 0.88, zDeep);
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
    }
    ctx.strokeStyle = 'rgba(232, 184, 75, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // 3. Extruded 3D Obsidian Monolith Slab Thickness (3 stacked carved stone rims)
    for (let layer = 3; layer >= 1; layer--) {
      const zl = -layer * 4;
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const p = proj(Math.cos(a) * rOuterBezel, Math.sin(a) * rOuterBezel, zl);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.fillStyle = layer === 3 ? '#050708' : layer === 2 ? '#0A0E11' : '#131A1E';
      ctx.fill();
      ctx.strokeStyle = layer === 1 ? '#36454B' : '#1A2226';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 4. Primary Carved Zodiac Plane (z = 0)
    ctx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const p = proj(Math.cos(a) * rOuterBezel, Math.sin(a) * rOuterBezel, 0);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.fillStyle = '#090C0F';
    ctx.fill();
    ctx.strokeStyle = '#485A61';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 12 Zodiac Wedges + Pixel Sigils
    this.hitTargets = [];
    for (let i = 0; i < 12; i++) {
      const sign = ZODIAC_SIGNS[i];
      const aStart = this.lonToAngle(i * 30, chart.ascendant, rotOffsetDeg);
      const aEnd = this.lonToAngle((i + 1) * 30, chart.ascendant, rotOffsetDeg);
      const elColor = ELEMENT_LABELS[sign.element].color;
      const isSignHovered = this.hoveredSignIdx === i;

      const segs = 8;
      ctx.beginPath();
      for (let k = 0; k <= segs; k++) {
        const a = aStart + ((aEnd - aStart) * k) / segs;
        const p = proj(Math.cos(a) * rZodiacOut, Math.sin(a) * rZodiacOut, 0);
        if (k === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      for (let k = segs; k >= 0; k--) {
        const a = aStart + ((aEnd - aStart) * k) / segs;
        const p = proj(Math.cos(a) * rZodiacIn, Math.sin(a) * rZodiacIn, 0);
        ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.fillStyle = isSignHovered ? `${elColor}38` : i % 2 === 0 ? '#11171B' : '#0C1114';
      ctx.fill();
      ctx.strokeStyle = isSignHovered ? elColor : '#283439';
      ctx.lineWidth = isSignHovered ? 1.5 : 1;
      ctx.stroke();

      // Elemental rim glow
      ctx.beginPath();
      for (let k = 0; k <= segs; k++) {
        const a = aStart + ((aEnd - aStart) * k) / segs;
        const p = proj(Math.cos(a) * (rZodiacOut - 1), Math.sin(a) * (rZodiacOut - 1), 1);
        if (k === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = elColor;
      ctx.globalAlpha = isSignHovered ? 1 : 0.6;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.globalAlpha = 1;

      const aMid = this.lonToAngle(i * 30 + 15, chart.ascendant, rotOffsetDeg);
      const rMid = (rZodiacOut + rZodiacIn) * 0.5;
      const sp = proj(Math.cos(aMid) * rMid, Math.sin(aMid) * rMid, isSignHovered ? 9 : 3);
      const sprite = getZodiacSprite(sign.id, elColor, '#FFF8E1', 1);
      const dw = Math.round(sprite.width * 1.15 * sp.scale);
      const dh = Math.round(sprite.height * 1.15 * sp.scale);
      ctx.drawImage(sprite, Math.round(sp.x - dw / 2), Math.round(sp.y - dh / 2), dw, dh);

      this.hitTargets.push({
        kind: 'sign',
        id: String(i),
        x: sp.x,
        y: sp.y,
        r: Math.max(12, dw * 0.9),
        depth: sp.z,
      });
    }

    // 360-degree Brass Ticks
    for (let deg = 0; deg < 360; deg += 5) {
      const a = this.lonToAngle(deg, chart.ascendant, rotOffsetDeg);
      const isMajor = deg % 30 === 0;
      const len = isMajor ? 6 : 3;
      const p1 = proj(Math.cos(a) * rZodiacIn, Math.sin(a) * rZodiacIn, 1);
      const p2 = proj(Math.cos(a) * (rZodiacIn - len), Math.sin(a) * (rZodiacIn - len), 1);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.strokeStyle = isMajor ? '#E8B84B' : '#4E5D60';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    draw3DRing(rZodiacOut, 1, '#4D5F66', 1);
    draw3DRing(rZodiacIn, 1, '#E8B84B', 1.2);
    draw3DRing(rHouseIn, 1, '#2D3A3F', 1);
    draw3DRing(rAspectRing, 1, '#3B4B52', 1.2);

    // Core Obsidian Void
    ctx.beginPath();
    for (let i = 0; i <= 56; i++) {
      const a = (i / 56) * Math.PI * 2;
      const p = proj(Math.cos(a) * (rAspectRing - 1), Math.sin(a) * (rAspectRing - 1), 1);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.fillStyle = '#050709';
    ctx.fill();

    // 5. 12 House Cusps & Roman Numerals
    const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    for (let i = 0; i < 12; i++) {
      const cusp = chart.houses[i];
      const nextCusp = chart.houses[(i + 1) % 12];
      const a = this.lonToAngle(cusp, chart.ascendant, rotOffsetDeg);
      const isHorizon = i === 0 || i === 6;
      const isMeridian = i === 3 || i === 9;

      const p1 = proj(Math.cos(a) * rAspectRing, Math.sin(a) * rAspectRing, 1);
      const p2 = proj(Math.cos(a) * rZodiacIn, Math.sin(a) * rZodiacIn, 1);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.strokeStyle = isHorizon ? '#3BF5B0' : isMeridian ? '#E8B84B' : 'rgba(184, 194, 190, 0.25)';
      ctx.lineWidth = isHorizon || isMeridian ? 1.4 : 1;
      ctx.stroke();

      const span = normDeg(nextCusp - cusp);
      const midLon = normDeg(cusp + span * 0.5);
      const aMid = this.lonToAngle(midLon, chart.ascendant, rotOffsetDeg);
      const rNum = (rZodiacIn + rHouseIn) * 0.5;
      const np = proj(Math.cos(aMid) * rNum, Math.sin(aMid) * rNum, 2);
      ctx.fillStyle = isHorizon ? '#3BF5B0' : isMeridian ? '#E8B84B' : '#9AA8A4';
      ctx.font = `700 ${Math.max(6, Math.round(6.5 * np.scale))}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(romans[i], np.x, np.y);
    }

    // Angle Beacons
    const drawAngleTag = (lon: number, label: string, color: string) => {
      const a = this.lonToAngle(lon, chart.ascendant, rotOffsetDeg);
      const tp = proj(Math.cos(a) * (rOuterBezel + 7), Math.sin(a) * (rOuterBezel + 7), 11);
      const bw = Math.round(20 * tp.scale);
      const bh = Math.round(10 * tp.scale);
      ctx.fillStyle = '#060708';
      ctx.fillRect(Math.round(tp.x - bw / 2), Math.round(tp.y - bh / 2), bw, bh);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(tp.x - bw / 2), Math.round(tp.y - bh / 2), bw, bh);
      ctx.fillStyle = color;
      ctx.font = `700 ${Math.max(6, Math.round(6 * tp.scale))}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, tp.x, tp.y + 0.5);
    };
    drawAngleTag(chart.ascendant, 'ASC', '#3BF5B0');
    drawAngleTag(chart.descendant, 'DSC', '#A9B5B0');
    drawAngleTag(chart.midheaven, 'MC', '#E8B84B');
    drawAngleTag(chart.imumCoeli, 'IC', '#A9B5B0');

    // 6. Floating Luminous Aspect Matrix Plane (z = +11 + zBurst*0.35)
    const zAspect = 11 + zBurst * 0.35;
    const bodyLonMap = new Map<string, number>();
    for (const p of chart.planets) bodyLonMap.set(p.id, p.longitude);
    bodyLonMap.set('asc', chart.ascendant);
    bodyLonMap.set('mc', chart.midheaven);

    const aspectProg = Math.max(0, Math.min(1, (rawProg - 0.18) / 0.82));
    const filteredAspects = chart.aspects.filter(
      (asp) => this.aspectFilter === 'all' || asp.meta.nature === this.aspectFilter
    );

    for (const asp of filteredAspects) {
      const lonA = bodyLonMap.get(asp.planetA);
      const lonB = bodyLonMap.get(asp.planetB);
      if (lonA === undefined || lonB === undefined) continue;

      const a1 = this.lonToAngle(lonA, chart.ascendant, rotOffsetDeg);
      const a2 = this.lonToAngle(lonB, chart.ascendant, rotOffsetDeg);
      const p1 = proj(Math.cos(a1) * (rAspectRing - 2), Math.sin(a1) * (rAspectRing - 2), zAspect);
      const p2 = proj(Math.cos(a2) * (rAspectRing - 2), Math.sin(a2) * (rAspectRing - 2), zAspect);

      const isFocused = activeFocus && (asp.planetA === activeFocus || asp.planetB === activeFocus);
      const dimOthers = activeFocus !== null && !isFocused;

      const ex = p1.x + (p2.x - p1.x) * aspectProg;
      const ey = p1.y + (p2.y - p1.y) * aspectProg;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(ex, ey);
      ctx.strokeStyle = asp.meta.color;
      ctx.globalAlpha = dimOthers ? 0.16 : isFocused ? 0.98 : 0.44 + asp.strength * 0.36;
      ctx.lineWidth = isFocused ? 1.6 : 0.9;
      if (asp.meta.type === 'quincunx' || asp.meta.type === 'sextile') {
        ctx.setLineDash([2, 3]);
      }
      ctx.stroke();

      if (isFocused && aspectProg >= 0.99) {
        for (let k = 0; k < 2; k++) {
          const pulseT = (t * 0.65 + k * 0.5 + (asp.exactAngle % 7) * 0.11) % 1;
          const px = Math.round(p1.x + (p2.x - p1.x) * pulseT);
          const py = Math.round(p1.y + (p2.y - p1.y) * pulseT);
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#FFF9DC';
          ctx.fillRect(px - 1, py - 1, 3, 3);
        }
      }
      ctx.restore();
    }

    // 7. Levitating 3D Spinning Octahedron / Merkaba Core Relic in the Center!
    const coreZ = 16 + Math.sin(t * 2) * 3;
    const coreRad = R * 0.135;
    const cSpinY = t * 0.85;
    const cSpinX = t * 0.45;
    const projectedOcta = OCTA_VERTS.map(([vx, vy, vz]) => {
      // Spin octahedron locally
      const x1 = vx * Math.cos(cSpinY) + vz * Math.sin(cSpinY);
      const z1 = -vx * Math.sin(cSpinY) + vz * Math.cos(cSpinY);
      const y2 = vy * Math.cos(cSpinX) - z1 * Math.sin(cSpinX);
      const z2 = vy * Math.sin(cSpinX) + z1 * Math.cos(cSpinX);
      return proj(x1 * coreRad, y2 * coreRad, coreZ + z2 * coreRad);
    });
    ctx.strokeStyle = activeChroma;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const [i, j] of OCTA_EDGES) {
      ctx.moveTo(Math.round(projectedOcta[i].x), Math.round(projectedOcta[i].y));
      ctx.lineTo(Math.round(projectedOcta[j].x), Math.round(projectedOcta[j].y));
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    const pCoreCenter = proj(0, 0, coreZ);
    ctx.fillStyle = '#FFF9DC';
    ctx.fillRect(Math.round(pCoreCenter.x - 1), Math.round(pCoreCenter.y - 1), 3, 3);

    // 8. Levitating Planetary Sprites (depth-sorted, holographic vertical tethers!)
    const baseSprite = W < 280 ? 14 : 18;
    const planetNodes = chart.planets.map((p, idx) => {
      const exactAngle = this.lonToAngle(p.longitude, chart.ascendant, rotOffsetDeg);
      const dispLon = dispAngles.get(p.id) ?? p.longitude;
      const dispAngle = this.lonToAngle(dispLon, chart.ascendant, rotOffsetDeg);
      const isSelected = this.selectedId === p.id;
      const isHovered = this.hoveredId === p.id;

      const bobZ = Math.sin(t * 2.2 + idx * 0.85) * 3 + (isSelected || isHovered ? 9 : 0);
      const zPlanet = 24 + bobZ + zBurst * 0.75;

      const ptTick = proj(Math.cos(exactAngle) * rZodiacIn, Math.sin(exactAngle) * rZodiacIn, 1);
      const ptAnchor = proj(Math.cos(exactAngle) * (rAspectRing - 2), Math.sin(exactAngle) * (rAspectRing - 2), zAspect);
      const ptGround = proj(Math.cos(dispAngle) * rPlanetRing, Math.sin(dispAngle) * rPlanetRing, 1);
      const ptFloat = proj(Math.cos(dispAngle) * rPlanetRing, Math.sin(dispAngle) * rPlanetRing, zPlanet);

      return { p, isSelected, isHovered, ptTick, ptAnchor, ptGround, ptFloat };
    });

    planetNodes.sort((a, b) => a.ptFloat.z - b.ptFloat.z);

    let reticleTarget: { x: number; y: number; r: number; color: string } | null = null;

    for (const node of planetNodes) {
      const { p, isSelected, isHovered, ptTick, ptAnchor, ptGround, ptFloat } = node;
      const meta = PLANET_META[p.id];
      const spriteSize = Math.round(baseSprite * ptFloat.scale);

      // Ecliptic tick line
      ctx.beginPath();
      ctx.moveTo(ptTick.x, ptTick.y);
      ctx.lineTo(ptGround.x, ptGround.y);
      ctx.strokeStyle = isSelected || isHovered ? '#3BF5B0' : 'rgba(184, 194, 190, 0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Holographic vertical levitation tether
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ptGround.x, ptGround.y);
      ctx.lineTo(ptFloat.x, ptFloat.y);
      ctx.strokeStyle = isSelected || isHovered ? '#3BF5B0' : `${meta?.color || '#E8B84B'}99`;
      ctx.setLineDash([2, 2]);
      ctx.lineWidth = isSelected || isHovered ? 1.4 : 0.9;
      ctx.stroke();
      ctx.restore();

      // Anchor pixel
      ctx.fillStyle = meta?.color || '#E8B84B';
      ctx.fillRect(Math.round(ptAnchor.x - 1), Math.round(ptAnchor.y - 1), 3, 3);

      // Ground shadow
      ctx.beginPath();
      ctx.ellipse(ptGround.x, ptGround.y, spriteSize * 0.28, spriteSize * 0.14, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.fill();

      // Obsidian halo + pixel planet sprite
      ctx.beginPath();
      ctx.arc(ptFloat.x, ptFloat.y, spriteSize * 0.54, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(6, 8, 10, 0.9)';
      ctx.fill();

      const sprite =
        p.id === 'moon'
          ? createPixelMoonCanvas(chart.lunarPhaseDeg, 1)
          : getPlanetSprite(p.id, 1);

      ctx.drawImage(
        sprite,
        Math.round(ptFloat.x - spriteSize / 2),
        Math.round(ptFloat.y - spriteSize / 2),
        spriteSize,
        spriteSize
      );

      if (p.retrograde && p.id !== 'northNode') {
        ctx.fillStyle = '#E84A3C';
        ctx.font = '700 6px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('R', ptFloat.x + spriteSize * 0.48, ptFloat.y - spriteSize * 0.34);
      }

      if (isHovered || (!this.hoveredId && isSelected)) {
        reticleTarget = {
          x: ptFloat.x,
          y: ptFloat.y,
          r: spriteSize * 0.72,
          color: isHovered ? '#E8B84B' : '#3BF5B0',
        };
      }

      this.hitTargets.push({
        kind: 'planet',
        id: p.id,
        x: ptFloat.x,
        y: ptFloat.y,
        r: Math.max(14, spriteSize * 0.85),
        depth: ptFloat.z,
      });
    }

    // Coyote-Time Magnetic Interpolated Target Reticle!
    if (reticleTarget) {
      if (!this.reticleInit) {
        this.reticleX = reticleTarget.x;
        this.reticleY = reticleTarget.y;
        this.reticleInit = true;
      } else {
        this.reticleX += (reticleTarget.x - this.reticleX) * 0.26;
        this.reticleY += (reticleTarget.y - this.reticleY) * 0.26;
      }
      const half = Math.round(reticleTarget.r + Math.sin(t * 7) * 1.2);
      const rx = Math.round(this.reticleX);
      const ry = Math.round(this.reticleY);
      const cLen = 4;
      ctx.strokeStyle = reticleTarget.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rx - half, ry - half + cLen); ctx.lineTo(rx - half, ry - half); ctx.lineTo(rx - half + cLen, ry - half);
      ctx.moveTo(rx + half - cLen, ry - half); ctx.lineTo(rx + half, ry - half); ctx.lineTo(rx + half, ry - half + cLen);
      ctx.moveTo(rx - half, ry + half - cLen); ctx.lineTo(rx - half, ry + half); ctx.lineTo(rx - half + cLen, ry + half);
      ctx.moveTo(rx + half - cLen, ry + half); ctx.lineTo(rx + half, ry + half); ctx.lineTo(rx + half, ry + half - cLen);
      ctx.stroke();
    }

    // 9. Front-half Gyroscopic Armillary Rings, Hyper-Swarm & Shards
    drawSwarmAndShards(true);

    // 10. Invocation Shockwave Ring
    if (rawProg < 1) {
      draw3DRing(R * ease * 1.18, 22 * (1 - rawProg), `rgba(59, 245, 176, ${(1 - rawProg) * 0.95})`, 2);
    }

    // 10.5 PERSISTENT HI-RES ZOOM STAGE OVERLAY (Planet Sphere + Carved Alchemical Sigil side-by-side!)
    if (this.zoomBlend > 0.04 && this.zoomedTarget) {
      const zb = this.zoomBlend;
      const vig = ctx.createRadialGradient(baseCx, baseCy, 28, baseCx, baseCy, Math.max(W, H) * 0.58);
      vig.addColorStop(0, `rgba(5, 7, 9, ${(zb * 0.38).toFixed(2)})`);
      vig.addColorStop(0.55, `rgba(5, 7, 9, ${(zb * 0.76).toFixed(2)})`);
      vig.addColorStop(1, `rgba(5, 7, 9, ${(zb * 0.90).toFixed(2)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      const bobY = Math.sin(t * 2.4) * 3;
      const hiSize = Math.round((W < 300 ? 74 : 98) * (0.45 + 0.55 * zb));

      if (this.zoomedTarget.kind === 'planet') {
        // Dual Hi-Res Stage: Sculpted Planet Sphere (left) + Carved Alchemical Sigil Medallion (right)
        const spread = Math.round((W < 300 ? 44 : 62) * zb);
        const leftX = Math.round(baseCx - spread);
        const rightX = Math.round(baseCx + spread);
        const ringR = Math.round(hiSize * 0.56);

        // Luminous harmonic tether linking Planet <-> Alchemical Symbol
        ctx.save();
        ctx.strokeStyle = activeChroma;
        ctx.globalAlpha = zb * 0.65;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(leftX + ringR * 0.65, baseCy + bobY);
        ctx.lineTo(rightX - ringR * 0.65, baseCy - bobY * 0.7);
        ctx.stroke();

        // Rotating sacred halo behind planet & behind sigil
        [
          { x: leftX, y: baseCy + bobY, dir: 1, col: activeChroma },
          { x: rightX, y: baseCy - bobY * 0.7, dir: -1, col: '#E8B84B' },
        ].forEach((node) => {
          ctx.save();
          ctx.translate(node.x, node.y);
          ctx.rotate(t * 0.28 * node.dir);
          ctx.strokeStyle = node.col;
          ctx.globalAlpha = zb * 0.55;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(0, 0, ringR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        });
        ctx.restore();

        const hiPlanet = createHiResPlanetCanvas(this.zoomedTarget.id, chart.lunarPhaseDeg, 3);
        const hiSigil = createHiResPlanetSigilCanvas(this.zoomedTarget.id, activeChroma, 3);

        ctx.save();
        ctx.globalAlpha = Math.min(1, zb * 1.15);
        ctx.drawImage(
          hiPlanet,
          Math.round(leftX - hiSize / 2),
          Math.round(baseCy - hiSize / 2 + bobY),
          hiSize,
          hiSize
        );
        ctx.drawImage(
          hiSigil,
          Math.round(rightX - hiSize / 2),
          Math.round(baseCy - hiSize / 2 - bobY * 0.7),
          hiSize,
          hiSize
        );

        // Crisp micro captions below each Hi-Res relic
        ctx.fillStyle = '#E8E3D7';
        ctx.font = '700 6px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PIANETA', leftX, Math.round(baseCy + hiSize / 2 + 12));
        ctx.fillStyle = '#E8B84B';
        ctx.fillText('SIGILLO', rightX, Math.round(baseCy + hiSize / 2 + 12));
        ctx.restore();
      } else {
        // Zodiac Sign Zoom: Carved Zodiac Medallion (left) + Ruling Planet Hi-Res Sphere (right)
        const sIdx = parseInt(this.zoomedTarget.id, 10);
        const sign = ZODIAC_SIGNS[sIdx] || ZODIAC_SIGNS[0];
        const spread = Math.round((W < 300 ? 44 : 62) * zb);
        const leftX = Math.round(baseCx - spread);
        const rightX = Math.round(baseCx + spread);
        const ringR = Math.round(hiSize * 0.56);

        ctx.save();
        ctx.strokeStyle = activeChroma;
        ctx.globalAlpha = zb * 0.6;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(leftX + ringR * 0.65, baseCy + bobY);
        ctx.lineTo(rightX - ringR * 0.65, baseCy - bobY * 0.7);
        ctx.stroke();
        ctx.restore();

        const hiZodiac = createHiResZodiacCanvas(sign.id, activeChroma, 3);
        const hiRuler = createHiResPlanetCanvas(sign.ruler, chart.lunarPhaseDeg, 3);

        ctx.save();
        ctx.globalAlpha = Math.min(1, zb * 1.15);
        ctx.drawImage(
          hiZodiac,
          Math.round(leftX - hiSize / 2),
          Math.round(baseCy - hiSize / 2 + bobY),
          hiSize,
          hiSize
        );
        ctx.drawImage(
          hiRuler,
          Math.round(rightX - hiSize / 2),
          Math.round(baseCy - hiSize / 2 - bobY * 0.7),
          hiSize,
          hiSize
        );
        ctx.fillStyle = '#E8E3D7';
        ctx.font = '700 6px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(sign.name.toUpperCase(), leftX, Math.round(baseCy + hiSize / 2 + 12));
        ctx.fillStyle = '#E8B84B';
        ctx.fillText(
          `REGGENTE: ${(PLANET_META[sign.ruler]?.name || sign.ruler).toUpperCase()}`,
          rightX,
          Math.round(baseCy + hiSize / 2 + 12)
        );
        ctx.restore();
      }
    }

    // 11. REAL-TIME RGB CHROMATIC ABERRATION COMPOSITE PASS onto visible canvas!
    const out = this.ctx;
    out.imageSmoothingEnabled = false;
    out.clearRect(0, 0, W, H);
    out.drawImage(this.bufCanvas, 0, 0);

    // Trigger subtle ambient + strong impulse RGB chroma split!
    const splitPx = Math.round(this.chromaEnergy * 4.5 + (this.isDragging ? 1 : 0));
    if (splitPx >= 1) {
      out.save();
      out.globalCompositeOperation = 'screen';
      out.globalAlpha = Math.min(0.42, 0.14 + this.chromaEnergy * 0.32);
      // Red/Cinnabar shifted right, Cyan/Jade shifted left
      out.drawImage(this.bufCanvas, splitPx, 0);
      out.drawImage(this.bufCanvas, -splitPx, 0);
      out.restore();
    }
  }

  public exportStelePng(userName: string, dateStr: string, timeStr: string, cityLabel: string): string | null {
    if (!this.chart) return null;
    const chart = this.chart;
    const W = 1080;
    const H = 1380;
    const out = document.createElement('canvas');
    out.width = W;
    out.height = H;
    const ctx = out.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = '#060708';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#2B3538';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, W - 48, H - 48);
    ctx.strokeStyle = '#E8B84B';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, W - 72, H - 72);

    ctx.fillStyle = '#E8B84B';
    ctx.font = '700 42px "Cinzel Decorative", serif';
    ctx.textAlign = 'center';
    ctx.fillText('MEGATEMA', W / 2, 108);

    ctx.fillStyle = '#3BF5B0';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText(
      `${(userName || 'INITIATUS').toUpperCase()}  //  ${dateStr} ${timeStr}  //  ${cityLabel.toUpperCase()}`,
      W / 2,
      146
    );

    const aspect = this.height / this.width;
    const drawW = 880;
    const drawH = Math.round(drawW * aspect);
    ctx.drawImage(this.canvas, (W - drawW) / 2, 170, drawW, drawH);

    const sun = chart.planets.find((p) => p.id === 'sun')!;
    const moon = chart.planets.find((p) => p.id === 'moon')!;
    const ascSign = ZODIAC_SIGNS[Math.floor(chart.ascendant / 30) % 12];
    const triade = [
      { label: 'SOLE', sign: ZODIAC_SIGNS[sun.signIndex].name, deg: `${sun.deg}°${String(sun.min).padStart(2, '0')}'`, color: '#E8B84B' },
      { label: 'LUNA', sign: ZODIAC_SIGNS[moon.signIndex].name, deg: `${moon.deg}°${String(moon.min).padStart(2, '0')}'`, color: '#E4DFD3' },
      { label: 'ASCENDENTE', sign: ascSign.name, deg: `${Math.floor(chart.ascendant % 30)}°`, color: '#3BF5B0' },
    ];

    triade.forEach((item, i) => {
      const bx = 76 + i * 320;
      const by = 990;
      ctx.fillStyle = '#0E1214';
      ctx.fillRect(bx, by, 288, 160);
      ctx.strokeStyle = item.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, 288, 160);

      ctx.fillStyle = item.color;
      ctx.font = '700 16px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(item.label, bx + 144, by + 44);

      ctx.fillStyle = '#E4DFD3';
      ctx.font = '700 28px "Cinzel Decorative", serif';
      ctx.fillText(item.sign.toUpperCase(), bx + 144, by + 95);

      ctx.fillStyle = '#B8C2BE';
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.fillText(item.deg, bx + 144, by + 132);
    });

    ctx.fillStyle = '#B8C2BE';
    ctx.font = '400 15px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `JD ${chart.julianDay.toFixed(4)}  ·  FASE LUNARE: ${chart.lunarPhaseName}  ·  ELEMENTO DOMINANTE: ${ELEMENT_LABELS[chart.dominantElement].name.toUpperCase()}`,
      W / 2,
      1230
    );
    ctx.fillStyle = '#3BF5B0';
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.fillText('MEGATEMA.TRIFASE.ONLINE // OBSERVATORIUM MEGALITHICUM', W / 2, 1295);

    return out.toDataURL('image/png');
  }

  public destroy() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resize);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('pointerleave', this.onPointerLeave);
    this.canvas.removeEventListener('dblclick', this.onDoubleClick);
  }
}
