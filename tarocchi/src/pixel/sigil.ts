import type { ElementType } from '../tarot/types';

/**
 * Procedural Pixel Art Brand Sigil (32x32) & Element Micro-Sprites (11x11)
 * Zero Unicode emojis — 100% crisp pixel art per DESIGN.md
 */

export function drawTarotBrandSigil(canvas: HTMLCanvasElement, accent = '#e8b84b') {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Abyssal void background
  ctx.fillStyle = '#060708';
  ctx.fillRect(0, 0, w, h);

  // Outer carved tarot card silhouette
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1;
  ctx.strokeRect(5.5, 2.5, 21, 27);

  // Inner gold border
  ctx.strokeStyle = '#3bf5b0';
  ctx.strokeRect(8.5, 5.5, 15, 21);

  // Sacred 8-point Marseille star in center
  ctx.fillStyle = '#e8b84b';
  // Vertical & horizontal rays
  ctx.fillRect(15, 9, 2, 14);
  ctx.fillRect(10, 15, 12, 2);
  // Diagonal pixels
  const diag = [
    [12, 12],
    [19, 12],
    [12, 19],
    [19, 19],
    [13, 13],
    [18, 13],
    [13, 18],
    [18, 18],
  ];
  for (const [x, y] of diag) {
    ctx.fillRect(x, y, 1, 1);
  }

  // Center jade eye
  ctx.fillStyle = '#3bf5b0';
  ctx.fillRect(15, 15, 2, 2);

  // Four corner dots
  ctx.fillStyle = '#e84a3c';
  ctx.fillRect(7, 4, 1, 1);
  ctx.fillRect(24, 4, 1, 1);
  ctx.fillRect(7, 27, 1, 1);
  ctx.fillRect(24, 27, 1, 1);
}

const ELEMENT_GRIDS: Record<ElementType, string[]> = {
  fuoco: [
    '.....X.....',
    '....XXX....',
    '...XX.XX...',
    '..XX...XX..',
    '..X..X..X..',
    '.XX.XXX.XX.',
    '.X..XXX..X.',
    'XX.......XX',
    'XXXXXXXXXXX',
    '...........',
    '...........',
  ],
  acqua: [
    '...........',
    'XXXXXXXXXXX',
    'XX.......XX',
    '.X..XXX..X.',
    '.XX.XXX.XX.',
    '..X..X..X..',
    '..XX...XX..',
    '...XX.XX...',
    '....XXX....',
    '.....X.....',
    '...........',
  ],
  aria: [
    '.....X.....',
    '....XXX....',
    '...XX.XX...',
    '..XXXXXXX..',
    '.XX.....XX.',
    '.X.......X.',
    'XX.......XX',
    'XXXXXXXXXXX',
    '...........',
    '...........',
    '...........',
  ],
  terra: [
    '...........',
    'XXXXXXXXXXX',
    'XX.......XX',
    '.X.......X.',
    '.XX.....XX.',
    '..XXXXXXX..',
    '...XX.XX...',
    '....XXX....',
    '.....X.....',
    '...........',
    '...........',
  ],
};

const ELEMENT_COLORS: Record<ElementType, string> = {
  fuoco: '#e84a3c',
  terra: '#e8b84b',
  aria: '#3bf5b0',
  acqua: '#5da9e9',
};

const spriteCache = new Map<ElementType, string>();

export function getElementSpriteUrl(el: ElementType): string {
  const cached = spriteCache.get(el);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 11;
  canvas.height = 11;
  const ctx = canvas.getContext('2d')!;
  const grid = ELEMENT_GRIDS[el];
  ctx.fillStyle = ELEMENT_COLORS[el];
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === 'X') {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  const url = canvas.toDataURL();
  spriteCache.set(el, url);
  return url;
}
