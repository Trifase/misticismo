/**
 * Planetary Magic Squares (Kamea) Sigil Generator — Agrippa's De Occulta Philosophia
 * Maps any intention string to planetary coordinates and renders a crisp pixel-art
 * glowing sacred sigil on canvas (with PNG Stele export!)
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
    .filter((ch, i, arr) => arr.indexOf(ch) === i); // Traditional Austin Osman Spare deduplication

  const chars = clean.length > 0 ? clean : ['A', 'R', 'S'];
  const pts: Array<{ row: number; col: number; num: number }> = [];

  for (const ch of chars) {
    const code = ch.charCodeAt(0) - 64; // A=1..Z=26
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

export function renderKameaSigil(
  canvas: HTMLCanvasElement,
  intention: string,
  kamea: KameaDef
) {
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Obsidian background
  ctx.fillStyle = '#070506';
  ctx.fillRect(0, 0, w, h);

  // Outer carved gold frame
  ctx.strokeStyle = '#e8b84b';
  ctx.lineWidth = 2;
  ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.strokeStyle = kamea.color;
  ctx.lineWidth = 1;
  ctx.strokeRect(11, 11, w - 22, h - 22);

  // Sacred circle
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

  // Grid matrix dots
  for (let r = 0; r < kamea.order; r++) {
    for (let c = 0; c < kamea.order; c++) {
      const gx = pad + c * step;
      const gy = pad + r * step;
      ctx.fillStyle = 'rgba(184, 194, 190, 0.28)';
      ctx.fillRect(Math.round(gx) - 1, Math.round(gy) - 1, 3, 3);
    }
  }

  const pts = textToKameaPoints(intention, kamea);
  if (pts.length > 0) {
    // Glowing outer sigil stroke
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

    // Crisp bright gold inner line
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fff5d6';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Start circle (classic Hermetic sigil ring)
    const first = pts[0];
    ctx.strokeStyle = '#e8b84b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pad + first.col * step, pad + first.row * step, 6, 0, Math.PI * 2);
    ctx.stroke();

    // End crossbar (classic Hermetic sigil terminator)
    const last = pts[pts.length - 1];
    const lx = pad + last.col * step;
    const ly = pad + last.row * step;
    ctx.fillStyle = '#e84a3c';
    ctx.fillRect(Math.round(lx) - 4, Math.round(ly) - 4, 9, 9);
    ctx.fillStyle = '#fff9e6';
    ctx.fillRect(Math.round(lx) - 1, Math.round(ly) - 1, 3, 3);
  }

  // Footer inscription
  ctx.fillStyle = '#e8b84b';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  const label = (intention.trim() || 'ARS ALCHEMICA').toUpperCase().slice(0, 26);
  ctx.fillText(label, cx, h - 16);
  ctx.restore();
}
