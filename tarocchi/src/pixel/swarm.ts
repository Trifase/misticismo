/**
 * Hyper-Swarm Pixel Boids Overlay (DESIGN.md §6)
 * - 90 autonomous pixelated energy particles rendered at 2x pixel scale
 * - Gently orbit in cosmic space, swirl toward the active cursor/focus point,
 *   sample the active chroma color, and burst radially on invocation/selection
 */

interface Boid {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: Array<[number, number]>;
  gold: boolean;
  orbitAngle: number;
  orbitSpeed: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [59, 245, 176];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export class PixelSwarmOverlay {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private scale = 3;
  private w = 320;
  private h = 180;
  private boids: Boid[] = [];
  private rafId = 0;
  private pointerX = 0.5;
  private pointerY = 0.5;
  private pointerActive = false;
  private chromaRgb: [number, number, number] = [232, 184, 75];
  private reducedMotion = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.resize();
    this.initBoids();
    window.addEventListener('resize', this.resize);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    if (!this.reducedMotion) {
      this.loop();
    }
  }

  private resize = () => {
    this.w = Math.max(160, Math.ceil(window.innerWidth / this.scale));
    this.h = Math.max(120, Math.ceil(window.innerHeight / this.scale));
    this.canvas.width = this.w;
    this.canvas.height = this.h;
  };

  private initBoids() {
    this.boids = Array.from({ length: 84 }, () => ({
      x: Math.random() * this.w,
      y: Math.random() * this.h,
      vx: (Math.random() - 0.5) * 0.7,
      vy: (Math.random() - 0.5) * 0.7,
      trail: [],
      gold: Math.random() < 0.35,
      orbitAngle: Math.random() * Math.PI * 2,
      orbitSpeed: (Math.random() < 0.5 ? 1 : -1) * (0.012 + Math.random() * 0.02),
    }));
  }

  private onPointerMove = (e: PointerEvent) => {
    this.pointerX = e.clientX / Math.max(1, window.innerWidth);
    this.pointerY = e.clientY / Math.max(1, window.innerHeight);
    this.pointerActive = true;
  };

  public setChroma(hex: string) {
    this.chromaRgb = hexToRgb(hex);
  }

  public burst(clientX?: number, clientY?: number) {
    const bx = clientX !== undefined ? clientX / this.scale : this.w * 0.5;
    const by = clientY !== undefined ? clientY / this.scale : this.h * 0.5;
    for (const b of this.boids) {
      const dx = b.x - bx;
      const dy = b.y - by;
      const dist = Math.max(8, Math.hypot(dx, dy));
      const force = Math.min(4.2, 95 / dist);
      b.vx += (dx / dist) * force;
      b.vy += (dy / dist) * force;
    }
  }

  private loop = () => {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    const tx = this.pointerActive ? this.pointerX * this.w : this.w * 0.5;
    const ty = this.pointerActive ? this.pointerY * this.h : this.h * 0.45;
    const [r, g, bl] = this.chromaRgb;

    for (const b of this.boids) {
      b.orbitAngle += b.orbitSpeed;
      const dx = tx - b.x;
      const dy = ty - b.y;
      const dist = Math.max(10, Math.hypot(dx, dy));

      // Gentle tangential swirl + magnetic attraction around pointer
      if (dist < 110) {
        const pull = 0.022;
        const swirl = 0.036;
        b.vx += (dx / dist) * pull - (dy / dist) * swirl;
        b.vy += (dy / dist) * pull + (dx / dist) * swirl;
      } else {
        b.vx += Math.cos(b.orbitAngle) * 0.012;
        b.vy += Math.sin(b.orbitAngle) * 0.012;
      }

      // Damping & speed cap
      b.vx *= 0.965;
      b.vy *= 0.965;
      const spd = Math.hypot(b.vx, b.vy);
      if (spd > 2.2) {
        b.vx = (b.vx / spd) * 2.2;
        b.vy = (b.vy / spd) * 2.2;
      }

      b.trail.push([Math.round(b.x), Math.round(b.y)]);
      if (b.trail.length > 4) b.trail.shift();

      b.x += b.vx;
      b.y += b.vy;

      if (b.x < 0) b.x = this.w;
      if (b.x > this.w) b.x = 0;
      if (b.y < 0) b.y = this.h;
      if (b.y > this.h) b.y = 0;

      // Draw crisp 4-frame pixel trail
      for (let i = 0; i < b.trail.length; i++) {
        const [px, py] = b.trail[i];
        const a = ((i + 1) / (b.trail.length + 1)) * 0.42;
        ctx.fillStyle = b.gold
          ? `rgba(232, 184, 75, ${a.toFixed(2)})`
          : `rgba(${r}, ${g}, ${bl}, ${a.toFixed(2)})`;
        ctx.fillRect(px, py, 1, 1);
      }

      ctx.fillStyle = b.gold
        ? 'rgba(245, 224, 150, 0.85)'
        : `rgba(${r}, ${g}, ${bl}, 0.85)`;
      ctx.fillRect(Math.round(b.x), Math.round(b.y), 1, 1);
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  public destroy() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.onPointerMove);
  }
}
