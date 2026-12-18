/**
 * Planetary Magic Squares (Kamea) Sigil Generator — Agrippa's De Occulta Philosophia
 * Supports both instant render (for PNG export) and live segment-by-segment molten
 * forging animation with pixel sparks and vertex chimes!
 */

export interface KameaDef {
  id: string;
  name: string;
  planet: string;
  order: number;
  color: string;
  grid: number[][];
}

export const KAMEAS: KameaDef[] = [
  {
    id: 'saturn',
    name: 'Kamea di Saturno (3×3)',
    planet: 'Saturno · Struttura & Protezione',
    order: 3,
    color: '#8a99a4',
    grid: [
      [4, 9, 2],
      [3, 5, 7],
      [8, 1, 6],
    ],
  },
  {
    id: 'jupiter',
    name: 'Kamea di Giove (4×4)',
    planet: 'Giove · Abbondanza & Saggezza',
    order: 4,
    color: '#5da9e9',
    grid: [
      [4, 14, 15, 1],
      [9, 7, 6, 12],
      [5, 11, 10, 8],
      [16, 2, 3, 13],
    ],
  },
  {
    id: 'mars',
    name: 'Kamea di Marte (5×5)',
    planet: 'Marte · Coraggio & Forza',
    order: 5,
    color: '#e84a3c',
    grid: [
      [11, 24, 7, 20, 3],
      [4, 12, 25, 8, 16],
      [17, 5, 13, 21, 9],
      [10, 18, 1, 14, 22],
      [23, 6, 19, 2, 15],
    ],
  },
  {
    id: 'sun',
    name: 'Kamea del Sole (6×6)',
    planet: 'Sole · Chiarezza & Successo',
    order: 6,
    color: '#e8b84b',
    grid: [
      [6, 32, 3, 34, 35, 1],
      [7, 11, 27, 28, 8, 30],
      [19, 14, 16, 15, 23, 24],
      [18, 20, 22, 21, 17, 13],
      [25, 29, 10, 9, 26, 12],
      [36, 5, 33, 4, 2, 31],
    ],
  },
  {
    id: 'venus',
    name: 'Kamea di Venere (7×7)',
    planet: 'Venere · Armonia & Creatività',
    order: 7,
    color: '#3bf5b0',
    grid: [
      [22, 47, 16, 41, 10, 35, 4],
      [5, 23, 48, 17, 42, 11, 29],
      [30, 6, 24, 49, 18, 36, 12],
      [13, 31, 7, 25, 43, 19, 37],
      [38, 14, 32, 1, 26, 44, 20],
      [21, 39, 8, 33, 2, 27, 45],
      [46, 15, 40, 9, 34, 3, 28],
    ],
  },
];

export function textToKameaPoints(
  text: string,
  kamea: KameaDef
): Array<{ row: number; col: number; num: number }> {
  const maxNum = kamea.order * kamea.order;
  const clean = text
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .split('')
    .filter((ch, i, arr) => arr.indexOf(ch) === i);

  const chars = clean.length > 0 ? clean : ['A', 'R', 'S'];
  const pts: Array<{ row: number; col: number; num: number }> = [];

  for (const ch of chars) {
    const code = ch.charCodeAt(0) - 64;
    const num = ((code - 1) % maxNum) + 1;
    for (let r = 0; r < kamea.order; r++) {
      for (let c = 0; c < kamea.order; c++) {
        if (kamea.grid[r][c] === num) {
          pts.push({ row: r, col: c, num });
        }
      }
    }
  }
  return pts;
}

interface ForgeSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  col: string;
}

let activeForgeRaf = 0;

function drawBaseKameaPlate(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  intention: string,
  kamea: KameaDef,
  flashAlpha = 0
) {
  ctx.fillStyle = '#070506';
  ctx.fillRect(0, 0, w, h);

  if (flashAlpha > 0.01) {
    ctx.fillStyle = kamea.color;
    ctx.globalAlpha = flashAlpha;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }

  ctx.strokeStyle = '#e8b84b';
  ctx.lineWidth = 2;
  ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.strokeStyle = kamea.color;
  ctx.lineWidth = 1;
  ctx.strokeRect(11, 11, w - 22, h - 22);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const pad = 34;
  const gridSpan = w - pad * 2;
  const step = gridSpan / (kamea.order - 1);

  ctx.save();
  ctx.strokeStyle = 'rgba(232, 184, 75, 0.25)';
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  ctx.arc(cx, cy, gridSpan * 0.56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let r = 0; r < kamea.order; r++) {
    for (let c = 0; c < kamea.order; c++) {
      const gx = pad + c * step;
      const gy = pad + r * step;
      ctx.fillStyle = 'rgba(184, 194, 190, 0.3)';
      ctx.fillRect(Math.round(gx) - 1, Math.round(gy) - 1, 3, 3);
    }
  }

  ctx.fillStyle = '#e8b84b';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  const label = (intention.trim() || 'ARS ALCHEMICA').toUpperCase().slice(0, 26);
  ctx.fillText(label, cx, h - 16);
  ctx.restore();
}

/**
 * Draws the Kamea blueprint preview (subtle dotted coordinates before forging)
 */
export function renderKameaBlueprint(
  canvas: HTMLCanvasElement,
  intention: string,
  kamea: KameaDef
) {
  cancelAnimationFrame(activeForgeRaf);
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;
  drawBaseKameaPlate(ctx, w, h, intention, kamea, 0);

  const pad = 34;
  const step = (w - pad * 2) / (kamea.order - 1);
  const pts = textToKameaPoints(intention, kamea);

  if (pts.length > 0) {
    ctx.save();
    ctx.strokeStyle = kamea.color;
    ctx.globalAlpha = 0.38;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    pts.forEach((p, i) => {
      const gx = pad + p.col * step;
      const gy = pad + p.row * step;
      if (i === 0) ctx.moveTo(gx, gy);
      else ctx.lineTo(gx, gy);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.85;
    for (const p of pts) {
      ctx.fillStyle = '#e8b84b';
      ctx.fillRect(Math.round(pad + p.col * step) - 2, Math.round(pad + p.row * step) - 2, 4, 4);
    }
    ctx.restore();
  }
}

/**
 * Instant full render (used for crisp PNG download & completed state)
 */
export function renderKameaSigil(
  canvas: HTMLCanvasElement,
  intention: string,
  kamea: KameaDef
) {
  cancelAnimationFrame(activeForgeRaf);
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;
  drawBaseKameaPlate(ctx, w, h, intention, kamea, 0);

  const pad = 34;
  const step = (w - pad * 2) / (kamea.order - 1);
  const pts = textToKameaPoints(intention, kamea);

  if (pts.length === 0) return;

  ctx.save();
  ctx.strokeStyle = kamea.color;
  ctx.lineWidth = 4;
  ctx.shadowColor = kamea.color;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  pts.forEach((p, idx) => {
    const gx = pad + p.col * step;
    const gy = pad + p.row * step;
    if (idx === 0) ctx.moveTo(gx, gy);
    else ctx.lineTo(gx, gy);
  });
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#fff5d6';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const first = pts[0];
  ctx.strokeStyle = '#e8b84b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pad + first.col * step, pad + first.row * step, 6, 0, Math.PI * 2);
  ctx.stroke();

  const last = pts[pts.length - 1];
  const lx = pad + last.col * step;
  const ly = pad + last.row * step;
  ctx.fillStyle = '#e84a3c';
  ctx.fillRect(Math.round(lx) - 4, Math.round(ly) - 4, 9, 9);
  ctx.fillStyle = '#fff9e6';
  ctx.fillRect(Math.round(lx) - 1, Math.round(ly) - 1, 3, 3);
  ctx.restore();
}

/**
 * Live Segment-by-Segment Molten Forging Animation with Sparks & Vertex Chimes!
 */
export function animateForgeKameaSigil(
  canvas: HTMLCanvasElement,
  intention: string,
  kamea: KameaDef,
  callbacks?: {
    onVertexHit?: (idx: number) => void;
    onComplete?: () => void;
  }
) {
  cancelAnimationFrame(activeForgeRaf);
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;
  const pad = 34;
  const step = (w - pad * 2) / (kamea.order - 1);
  const pts = textToKameaPoints(intention, kamea);

  if (pts.length <= 1) {
    renderKameaSigil(canvas, intention, kamea);
    callbacks?.onComplete?.();
    return;
  }

  const totalSegs = pts.length - 1;
  let progress = 0;
  let lastVertexHit = 0;
  let flash = 0.28;
  let finished = false;
  const sparks: ForgeSpark[] = [];

  const spawnSparks = (x: number, y: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 0.9 + Math.random() * 2.6;
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 1,
        col: i % 2 === 0 ? '#fff9e6' : i % 3 === 0 ? '#e8b84b' : kamea.color,
      });
    }
  };

  callbacks?.onVertexHit?.(0);
  spawnSparks(pad + pts[0].col * step, pad + pts[0].row * step, 10);

  const frame = () => {
    if (!finished) {
      progress += Math.max(0.06, totalSegs / 44);
      const curVertex = Math.min(totalSegs, Math.floor(progress));
      if (curVertex > lastVertexHit) {
        lastVertexHit = curVertex;
        callbacks?.onVertexHit?.(curVertex);
        spawnSparks(pad + pts[curVertex].col * step, pad + pts[curVertex].row * step, 12);
      }
      if (progress >= totalSegs) {
        progress = totalSegs;
        finished = true;
        flash = 0.42;
        const last = pts[pts.length - 1];
        spawnSparks(pad + last.col * step, pad + last.row * step, 24);
        callbacks?.onComplete?.();
      }
    }

    drawBaseKameaPlate(ctx, w, h, intention, kamea, flash);
    flash *= 0.86;

    // Draw forged segments up to `progress`
    const fullSegs = Math.floor(progress);
    const frac = progress - fullSegs;

    let headX = pad + pts[0].col * step;
    let headY = pad + pts[0].row * step;

    ctx.save();
    ctx.strokeStyle = kamea.color;
    ctx.lineWidth = 4;
    ctx.shadowColor = kamea.color;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(headX, headY);

    for (let i = 1; i <= fullSegs; i++) {
      headX = pad + pts[i].col * step;
      headY = pad + pts[i].row * step;
      ctx.lineTo(headX, headY);
    }

    if (fullSegs < totalSegs && frac > 0) {
      const a = pts[fullSegs];
      const b = pts[fullSegs + 1];
      headX = pad + (a.col + (b.col - a.col) * frac) * step;
      headY = pad + (a.row + (b.row - a.row) * frac) * step;
      ctx.lineTo(headX, headY);
    }
    ctx.stroke();

    // Molten white-gold inner core
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fff5d6';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Start ring
    const first = pts[0];
    ctx.strokeStyle = '#e8b84b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pad + first.col * step, pad + first.row * step, 6, 0, Math.PI * 2);
    ctx.stroke();

    // Active molten welding head while forging
    if (!finished) {
      spawnSparks(headX, headY, 2);
      ctx.fillStyle = '#fff9e6';
      ctx.fillRect(Math.round(headX) - 3, Math.round(headY) - 3, 6, 6);
    } else {
      const last = pts[pts.length - 1];
      const lx = pad + last.col * step;
      const ly = pad + last.row * step;
      ctx.fillStyle = '#e84a3c';
      ctx.fillRect(Math.round(lx) - 4, Math.round(ly) - 4, 9, 9);
      ctx.fillStyle = '#fff9e6';
      ctx.fillRect(Math.round(lx) - 1, Math.round(ly) - 1, 3, 3);
    }
    ctx.restore();

    // Update & render sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.08;
      sp.life -= 0.04;
      if (sp.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.fillStyle = sp.col;
      ctx.globalAlpha = sp.life;
      ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 2, 2);
    }
    ctx.globalAlpha = 1;

    if (!finished || sparks.length > 0 || flash > 0.02) {
      activeForgeRaf = requestAnimationFrame(frame);
    } else {
      renderKameaSigil(canvas, intention, kamea);
    }
  };

  activeForgeRaf = requestAnimationFrame(frame);
}
