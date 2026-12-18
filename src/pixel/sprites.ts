/**
 * Custom Hand-Crafted Pixel Art Sprite Engine
 * Every zodiac glyph, planet, element, and megalithic emblem is drawn from pixel matrices.
 * Zero Unicode emoji, zero generic icon packs.
 */

export type PaletteMap = Record<string, string>;

// 11x11 Zodiac Pixel Sigils ('.' = transparent, '#' = primary, '+' = bright highlight, '-' = shadow/accent)
const ZODIAC_MATRICES: Record<string, string[]> = {
  aries: [
    '..++...++..',
    '.+##+.+##+.',
    '+##.#.#.##+',
    '##..###..##',
    '##..###..##',
    '....###....',
    '....###....',
    '....###....',
    '....###....',
    '....+#+....',
    '.....+.....',
  ],
  taurus: [
    '.+.......+.',
    '.##.....##.',
    '..##...##..',
    '...+###+...',
    '..##...##..',
    '.##.....##.',
    '.##..+..##.',
    '.##.....##.',
    '..##...##..',
    '...+###+...',
    '...........',
  ],
  gemini: [
    '.+++++++++.',
    '..#######..',
    '...##.##...',
    '...##.##...',
    '...##.##...',
    '...##.##...',
    '...##.##...',
    '...##.##...',
    '...##.##...',
    '..#######..',
    '.+++++++++.',
  ],
  cancer: [
    '...+++++...',
    '..##...##..',
    '.##.+##.##.',
    '.##.+##....',
    '..######...',
    '...........',
    '...######..',
    '....##+.##.',
    '.##.##+.##.',
    '..##...##..',
    '...+++++...',
  ],
  leo: [
    '....+++....',
    '...##.##...',
    '...##.##...',
    '....###....',
    '..+##.##...',
    '.##.#..##..',
    '.##.#..##..',
    '..##...##..',
    '......##.+.',
    '.......##+.',
    '........+..',
  ],
  virgo: [
    '.++..++....',
    '.##.##.##..',
    '.##.##.##..',
    '.##.##.##..',
    '.##.##.##..',
    '.##.##.##+.',
    '.##.##.##.#',
    '.##.##.##.#',
    '.....####..',
    '......###..',
    '.....+#.##.',
  ],
  libra: [
    '....+++....',
    '...##.##...',
    '..##...##..',
    '..##...##..',
    '...##.##...',
    '.####.####.',
    '...........',
    '.+++++++++.',
    '.#########.',
    '...........',
    '...........',
  ],
  scorpio: [
    '.++..++....',
    '.##.##.##..',
    '.##.##.##..',
    '.##.##.##..',
    '.##.##.##..',
    '.##.##.##..',
    '.##.##.##..',
    '.......##+.',
    '........##+',
    '.......+#++',
    '........+..',
  ],
  sagittarius: [
    '.....++++++',
    '.......+##+',
    '......####+',
    '.....##.##+',
    '....##..##.',
    '..+##......',
    '..####.....',
    '.##.##.....',
    '##...##....',
    '+..........',
    '...........',
  ],
  capricorn: [
    '.++........',
    '..##...++..',
    '..##..##.#.',
    '...####..#.',
    '...####..#.',
    '....##..##.',
    '....##.##..',
    '.....###...',
    '......##.#.',
    '.....##.##.',
    '......++...',
  ],
  aquarius: [
    '...........',
    '.+#..+#..+.',
    '##.##.##.##',
    '#...#..#..#',
    '...........',
    '...........',
    '.+#..+#..+.',
    '##.##.##.##',
    '#...#..#..#',
    '...........',
    '...........',
  ],
  pisces: [
    '.##.....##.',
    '..##...##..',
    '...##.##...',
    '...##.##...',
    '...##.##...',
    '.+++++++++.',
    '...##.##...',
    '...##.##...',
    '...##.##...',
    '..##...##..',
    '.##.....##.',
  ],
};

// 13x13 Pixel Art Planet Sprites (multi-color richly shaded pixel art!)
const PLANET_MATRICES: Record<string, { grid: string[]; palette: PaletteMap }> = {
  sun: {
    grid: [
      '......+......',
      '..+...#...+..',
      '...#..#..#...',
      '....#####....',
      '...##+++##...',
      '..##+++++##..',
      '+###++*++###+',
      '..##+++++##..',
      '...##+++##...',
      '....#####....',
      '...#..#..#...',
      '..+...#...+..',
      '......+......',
    ],
    palette: {
      '*': '#FFF7D6',
      '+': '#FFD966',
      '#': '#E89B2D',
    },
  },
  moon: {
    grid: [
      '....#####....',
      '..##+++++##..',
      '.##++**++###.',
      '.#+**++**+##.',
      '##+*+++++*###',
      '##+++**+++###',
      '##++++++++###',
      '##++*++++####',
      '##++++++#####',
      '.##++++#####.',
      '.###++#####..',
      '..#########..',
      '....#####....',
    ],
    palette: {
      '*': '#FFFFFF',
      '+': '#E4DFD3',
      '#': '#7E8784',
    },
  },
  mercury: {
    grid: [
      '...+.....+...',
      '....##.##....',
      '.....###.....',
      '....#+++#....',
      '...#+***+#...',
      '...#+*+*+#...',
      '...#+++++#...',
      '....#####....',
      '......#......',
      '....#####....',
      '......#......',
      '......+......',
      '.............',
    ],
    palette: {
      '*': '#D6FFF7',
      '+': '#6CE8D0',
      '#': '#2C9E8C',
    },
  },
  venus: {
    grid: [
      '....+++++....',
      '...#+++++#...',
      '..#+*****+#..',
      '..#+*+++*+#..',
      '..#+++++++#..',
      '...#+++++#...',
      '....#####....',
      '......#......',
      '....#####....',
      '......#......',
      '......#......',
      '......+......',
      '.............',
    ],
    palette: {
      '*': '#FFE5D4',
      '+': '#F0A47A',
      '#': '#B85C3A',
    },
  },
  mars: {
    grid: [
      '........+++++',
      '.........+##+',
      '........##.#+',
      '....###+#..#.',
      '...#+++##....',
      '..#+**+++#...',
      '..#+*++++#...',
      '..#++++++#...',
      '..#++###+#...',
      '...######....',
      '....####.....',
      '.............',
      '.............',
    ],
    palette: {
      '*': '#FFC6BC',
      '+': '#F05A4B',
      '#': '#9C261E',
    },
  },
  jupiter: {
    grid: [
      '....#####....',
      '..##+++++##..',
      '.#++*****++#.',
      '.###########.',
      '##+++++++++##',
      '##++**!++++##',
      '#############',
      '##+++++++++##',
      '##+#######+##',
      '.#+++++++++#.',
      '.##+++++++##.',
      '..#########..',
      '....#####....',
    ],
    palette: {
      '*': '#FFF0CC',
      '+': '#E8B84B',
      '#': '#9C6324',
      '!': '#E84A3C',
    },
  },
  saturn: {
    grid: [
      '..........++.',
      '........++##.',
      '....#####+#..',
      '...#++++##...',
      '..#+**+##+#..',
      '..#+++##++#..',
      '..#++##+++#..',
      '.+##+##+++#..',
      '++###++++#...',
      '##..#####....',
      '.............',
      '.............',
      '.............',
    ],
    palette: {
      '*': '#F5F2E6',
      '+': '#D2C8A8',
      '#': '#7A7D72',
    },
  },
  uranus: {
    grid: [
      '......+......',
      '......#......',
      '....#####....',
      '..+#++*++#+..',
      '.+#+*****+#+.',
      '.+#++***++#+.',
      '..+#+++++#+..',
      '....#####....',
      '......#......',
      '......+......',
      '.............',
      '.............',
      '.............',
    ],
    palette: {
      '*': '#D9FFF2',
      '+': '#3BF5B0',
      '#': '#188C63',
    },
  },
  neptune: {
    grid: [
      '..+...*...+..',
      '..#...#...#..',
      '..#...#...#..',
      '..#...#...#..',
      '..##..#..##..',
      '...#######...',
      '.....###.....',
      '......#......',
      '....#####....',
      '......#......',
      '......+......',
      '.............',
      '.............',
    ],
    palette: {
      '*': '#D9F0FF',
      '+': '#70BEFF',
      '#': '#2C6CA8',
    },
  },
  pluto: {
    grid: [
      '....+++++....',
      '...#*****#...',
      '...#*****#...',
      '....#####....',
      '..#.......#..',
      '..##.....##..',
      '...#######...',
      '......#......',
      '....#####....',
      '......#......',
      '......+......',
      '.............',
      '.............',
    ],
    palette: {
      '*': '#FFD4E5',
      '+': '#DE6C97',
      '#': '#7E2B4C',
    },
  },
  northNode: {
    grid: [
      '....+++++....',
      '...#+++++#...',
      '..#++...++#..',
      '..#+.....+#..',
      '..#+.....+#..',
      '...#.....#...',
      '..##.....##..',
      '.#*#.....#*#.',
      '.###.....###.',
      '.............',
      '.............',
      '.............',
      '.............',
    ],
    palette: {
      '*': '#D9FFF2',
      '+': '#3BF5B0',
      '#': '#1D8F66',
    },
  },
  asc: {
    grid: [
      '......*......',
      '.....+*+.....',
      '....+++++....',
      '...##+++##...',
      '..##..*..##..',
      '.##...*...##.',
      '*************',
      '.....+*+.....',
      '......+......',
      '.............',
      '.............',
      '.............',
      '.............',
    ],
    palette: {
      '*': '#D9FFF2',
      '+': '#3BF5B0',
      '#': '#198A61',
    },
  },
  mc: {
    grid: [
      '......*......',
      '.....+*+.....',
      '....++*++....',
      '...+++*+++...',
      '......*......',
      '..*...*...*..',
      '..**..*..**..',
      '..#*#*#*#*#..',
      '..#..***..#..',
      '..#.......#..',
      '.............',
      '.............',
      '.............',
    ],
    palette: {
      '*': '#FFF6D1',
      '+': '#E8B84B',
      '#': '#9C6D1F',
    },
  },
};

const ELEMENT_MATRICES: Record<string, { grid: string[]; palette: PaletteMap }> = {
  fuoco: {
    grid: [
      '....+....',
      '...+#+...',
      '..+##++..',
      '..+#*#+..',
      '.+##*##+.',
      '.##***##.',
      '..#####..',
      '...###...',
      '.........',
    ],
    palette: { '*': '#FFF0B8', '+': '#F06A3E', '#': '#B52B21' },
  },
  terra: {
    grid: [
      '.........',
      '.+++++++.',
      '..#####..',
      '..##*##..',
      '...###...',
      '.+++++++.',
      '....#....',
      '....+....',
      '.........',
    ],
    palette: { '*': '#FFF4CC', '+': '#E8B84B', '#': '#8C621C' },
  },
  aria: {
    grid: [
      '....+....',
      '...+#+...',
      '..+#*#+..',
      '.+++++++.',
      '.##...##.',
      '##.....##',
      '#########',
      '.........',
      '.........',
    ],
    palette: { '*': '#D9FFF2', '+': '#3BF5B0', '#': '#198A61' },
  },
  acqua: {
    grid: [
      '.........',
      '#########',
      '##.....##',
      '.##***##.',
      '..##*##..',
      '...###...',
      '....#....',
      '....+....',
      '.........',
    ],
    palette: { '*': '#D9F0FF', '+': '#5DA9E9', '#': '#22598C' },
  },
};

const canvasCache = new Map<string, HTMLCanvasElement>();

function renderMatrixToCanvas(grid: string[], palette: PaletteMap, pixelScale: number): HTMLCanvasElement {
  const h = grid.length;
  const w = grid[0].length;
  const c = document.createElement('canvas');
  c.width = w * pixelScale;
  c.height = h * pixelScale;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < h; y++) {
    const row = grid[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * pixelScale, y * pixelScale, pixelScale, pixelScale);
    }
  }
  return c;
}

export function getZodiacSprite(signId: string, color = '#E8B84B', highlight = '#FFF3C4', scale = 2): HTMLCanvasElement {
  const key = `z:${signId}:${color}:${highlight}:${scale}`;
  const cached = canvasCache.get(key);
  if (cached) return cached;
  const grid = ZODIAC_MATRICES[signId] || ZODIAC_MATRICES.aries;
  const canvas = renderMatrixToCanvas(grid, { '#': color, '+': highlight }, scale);
  canvasCache.set(key, canvas);
  return canvas;
}

export function getPlanetSprite(planetId: string, scale = 2): HTMLCanvasElement {
  const key = `p:${planetId}:${scale}`;
  const cached = canvasCache.get(key);
  if (cached) return cached;
  const def = PLANET_MATRICES[planetId] || PLANET_MATRICES.sun;
  const canvas = renderMatrixToCanvas(def.grid, def.palette, scale);
  canvasCache.set(key, canvas);
  return canvas;
}

export function getElementSprite(element: string, scale = 2): HTMLCanvasElement {
  const key = `e:${element}:${scale}`;
  const cached = canvasCache.get(key);
  if (cached) return cached;
  const def = ELEMENT_MATRICES[element] || ELEMENT_MATRICES.fuoco;
  const canvas = renderMatrixToCanvas(def.grid, def.palette, scale);
  canvasCache.set(key, canvas);
  return canvas;
}

/**
 * Dynamically renders an accurate 15x15 pixel-art Moon matching the exact birth lunar phase!
 */
export function createPixelMoonCanvas(phaseDeg: number, scale = 3): HTMLCanvasElement {
  const size = 15;
  const c = document.createElement('canvas');
  c.width = size * scale;
  c.height = size * scale;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const r = 6.5;
  const cx = 7;
  const cy = 7;
  const phaseRad = (phaseDeg * Math.PI) / 180;
  // Sun direction in 2D projection of lunar disk
  const sx = Math.sin(phaseRad);
  const sz = -Math.cos(phaseRad);

  // Subtle deterministic crater mask
  const craters = [
    [5, 5],
    [9, 4],
    [8, 9],
    [4, 8],
    [10, 8],
  ];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - cx) / r;
      const dy = (y - cy) / r;
      const dist2 = dx * dx + dy * dy;
      if (dist2 > 1.0) continue;
      const dz = Math.sqrt(Math.max(0, 1 - dist2));
      const dot = dx * sx + dz * sz;

      const isCrater = craters.some(([cx0, cy0]) => Math.abs(x - cx0) <= 0.6 && Math.abs(y - cy0) <= 0.6);
      const bayer = ((x & 1) * 2 + (y & 1)) / 4; // 2x2 micro-dither

      let color = '#13181B'; // dark shadow side
      if (dot > 0.35 + (bayer - 0.5) * 0.15) {
        color = isCrater ? '#C9C2B2' : '#F2EDE1';
      } else if (dot > 0.05 + (bayer - 0.5) * 0.15) {
        color = isCrater ? '#8E8A7E' : '#C2BCAD';
      } else if (dot > -0.15) {
        color = '#3A4346';
      } else if (dist2 > 0.78) {
        // subtle earthshine rim
        color = '#212A2E';
      }

      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  return c;
}

export function spriteToDataUrl(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL('image/png');
}
