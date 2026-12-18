import { getZodiacSprite } from './sprites';

/**
 * HI-RES 48x48 Sculpted Pixel-Art Planet & Zodiac Relic Renderer
 * Uses Bayer 4x4 dithering, 3D spherical ray-shading, atmospheric limb glows,
 * planetary rings with Cassini division, solar flares, lunar maria, and carved obsidian zodiac medallions.
 */

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const hiResCache = new Map<string, HTMLCanvasElement>();

function hash2d(x: number, y: number, seed: number): number {
  let n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

interface SpherePalette {
  lit: string;
  mid: string;
  dark: string;
  abyss: string;
  rim: string;
  band?: string;
  spot?: string;
  hasRing?: boolean;
  ringColor?: string;
  ringColor2?: string;
  isSun?: boolean;
  seed: number;
}

const PLANET_HIRES_CFG: Record<string, SpherePalette> = {
  sun: {
    lit: '#FFFBE0',
    mid: '#FFD25A',
    dark: '#E88324',
    abyss: '#9E3114',
    rim: '#FFF6B8',
    isSun: true,
    seed: 1,
  },
  mercury: {
    lit: '#E3FFF9',
    mid: '#6CE8D0',
    dark: '#2A7A6F',
    abyss: '#0F2E2B',
    rim: '#9CFCE8',
    seed: 2,
  },
  venus: {
    lit: '#FFF0DF',
    mid: '#F2A879',
    dark: '#B55B38',
    abyss: '#4A1F14',
    rim: '#FFD2AD',
    band: '#F8C79B',
    seed: 3,
  },
  mars: {
    lit: '#FFD1C4',
    mid: '#E85342',
    dark: '#96231B',
    abyss: '#3D0C0A',
    rim: '#FF8675',
    spot: '#FFF0EB',
    seed: 4,
  },
  jupiter: {
    lit: '#FFF3D4',
    mid: '#E8B84B',
    dark: '#A66A29',
    abyss: '#3D220D',
    rim: '#FFE199',
    band: '#C9853A',
    spot: '#E84A3C',
    seed: 5,
  },
  saturn: {
    lit: '#FAF5E4',
    mid: '#D9C99E',
    dark: '#8C7B53',
    abyss: '#2E281B',
    rim: '#FFF8DE',
    band: '#B5A276',
    hasRing: true,
    ringColor: '#E8B84B',
    ringColor2: '#8F7A4D',
    seed: 6,
  },
  uranus: {
    lit: '#E0FFF4',
    mid: '#3BF5B0',
    dark: '#188F65',
    abyss: '#093023',
    rim: '#9EFFDB',
    hasRing: true,
    ringColor: '#3BF5B0',
    ringColor2: '#1C6E52',
    seed: 7,
  },
  neptune: {
    lit: '#E0F4FF',
    mid: '#5DA9E9',
    dark: '#225994',
    abyss: '#0B1E38',
    rim: '#9CD5FF',
    band: '#3B7EC2',
    seed: 8,
  },
  pluto: {
    lit: '#FFE0EC',
    mid: '#C7658A',
    dark: '#6E2644',
    abyss: '#240A16',
    rim: '#F59CC0',
    spot: '#F2DDD0',
    seed: 9,
  },
  northNode: {
    lit: '#E0FFF4',
    mid: '#3BF5B0',
    dark: '#167554',
    abyss: '#061F17',
    rim: '#FFF6D1',
    hasRing: true,
    ringColor: '#E8B84B',
    ringColor2: '#3BF5B0',
    seed: 10,
  },
};

/**
 * Renders a 48x48 Hi-Res Pixel-Art Planet (output scaled cleanly by pixelScale).
 */
export function createHiResPlanetCanvas(
  planetId: string,
  lunarPhaseDeg = 180,
  pixelScale = 3
): HTMLCanvasElement {
  const cacheKey = `hp:${planetId}:${planetId === 'moon' ? Math.round(lunarPhaseDeg / 4) : 0}:${pixelScale}`;
  const cached = hiResCache.get(cacheKey);
  if (cached) return cached;

  const N = 48;
  const c = document.createElement('canvas');
  c.width = N * pixelScale;
  c.height = N * pixelScale;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const px = (x: number, y: number, color: string) => {
    if (x < 0 || x >= N || y < 0 || y >= N) return;
    ctx.fillStyle = color;
    ctx.fillRect(x * pixelScale, y * pixelScale, pixelScale, pixelScale);
  };

  const cx = N / 2 - 0.5;
  const cy = N / 2 - 0.5;
  const R = planetId === 'saturn' || planetId === 'uranus' || planetId === 'northNode' ? 12.5 : 15.5;
  const cfg = PLANET_HIRES_CFG[planetId] || PLANET_HIRES_CFG.sun;

  // 1. Ambient Bayer-dithered cosmic aura behind planet
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dist = Math.hypot(x - cx, y - cy);
      if (dist > R + 1 && dist < R + 8) {
        const falloff = 1 - (dist - R) / 8;
        const bayer = (BAYER4[y & 3][x & 3] + 0.5) / 16;
        if (falloff * 0.65 > bayer) {
          px(x, y, cfg.isSun ? '#E88324' : cfg.dark);
        }
      }
    }
  }

  // Solar corona rays for Sun
  if (cfg.isSun) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const len = i % 2 === 0 ? 22 : 19;
      for (let r = R; r <= len; r += 0.8) {
        const rx = Math.round(cx + Math.cos(a) * r);
        const ry = Math.round(cy + Math.sin(a) * r);
        px(rx, ry, r > len - 3 ? '#FFFBE0' : '#FFD25A');
      }
    }
  }

  // Back half of planetary rings (Saturn / Uranus / North Node)
  const drawRing = (frontPass: boolean) => {
    if (!cfg.hasRing) return;
    const tilt = planetId === 'uranus' ? 1.15 : -0.34;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const dx = x - cx;
        const dy = y - cy;
        // Rotate into ring plane
        const rx = dx * ct + dy * st;
        const ry = (-dx * st + dy * ct) * 2.85;
        const rd = Math.hypot(rx, ry);
        const isFront = -dx * st + dy * ct > 0;
        if (isFront !== frontPass) continue;
        if (rd >= R * 1.24 && rd <= R * 1.85) {
          // Cassini division gap
          if (rd > R * 1.54 && rd < R * 1.62) continue;
          const bayer = (BAYER4[y & 3][x & 3] + 0.5) / 16;
          const col = rd < R * 1.54 ? (bayer > 0.4 ? cfg.ringColor! : cfg.ringColor2!) : cfg.ringColor2!;
          px(x, y, col);
        }
      }
    }
  };

  drawRing(false);

  // 2. 3D Shaded Bayer-Dithered Pixel Sphere
  const phaseRad = (lunarPhaseDeg * Math.PI) / 180;
  const lightX = planetId === 'moon' ? Math.sin(phaseRad) : -0.55;
  const lightY = planetId === 'moon' ? -0.15 : -0.45;
  const lightZ = planetId === 'moon' ? -Math.cos(phaseRad) : 0.7;

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dx = (x - cx) / R;
      const dy = (y - cy) / R;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) continue;

      const dz = Math.sqrt(Math.max(0, 1 - d2));
      const dot = cfg.isSun
        ? 0.55 + dz * 0.55 + Math.sin(x * 0.6) * Math.cos(y * 0.6) * 0.14
        : dx * lightX + dy * lightY + dz * lightZ;
      const bayer = (BAYER4[y & 3][x & 3] + 0.5) / 16;
      const noise = hash2d(Math.floor(x / 2), Math.floor(y / 2), cfg.seed);

      let color = cfg.abyss;

      if (planetId === 'moon') {
        const maria = Math.sin(dx * 3.8 + 0.5) * Math.cos(dy * 3.2 - 0.4) + noise * 0.45;
        const isDarkMare = maria > 0.58;
        if (dot > 0.55 + (bayer - 0.5) * 0.22) {
          color = isDarkMare ? '#CFC9BA' : '#FFFDF5';
        } else if (dot > 0.2 + (bayer - 0.5) * 0.22) {
          color = isDarkMare ? '#9B968A' : '#DCD6C8';
        } else if (dot > -0.08 + (bayer - 0.5) * 0.18) {
          color = '#555E61';
        } else {
          color = d2 > 0.85 ? '#232C30' : '#101518';
        }
      } else {
        // Bands for Jupiter / Saturn / Venus / Neptune
        const bandWave = cfg.band ? Math.sin(dy * 9.5 + noise * 0.8) : 0;
        const isBand = cfg.band && bandWave > 0.25;
        // Great Red Spot on Jupiter / Polar Cap on Mars / Heart on Pluto
        const isSpot =
          (planetId === 'jupiter' && Math.hypot((dx - 0.22) * 1.4, (dy - 0.24) * 2.2) < 0.34) ||
          (planetId === 'mars' && dy < -0.76) ||
          (planetId === 'pluto' && Math.hypot(dx - 0.15, dy + 0.1) < 0.35);

        if (isSpot && dot > -0.1) {
          color = cfg.spot!;
        } else if (dot > 0.72 + (bayer - 0.5) * 0.22) {
          color = cfg.lit;
        } else if (dot > 0.32 + (bayer - 0.5) * 0.24) {
          color = isBand ? cfg.band! : cfg.mid;
        } else if (dot > -0.05 + (bayer - 0.5) * 0.24) {
          color = cfg.dark;
        } else {
          color = cfg.abyss;
        }

        // Crisp atmospheric rim highlight on lit edge
        if (d2 > 0.82 && dot > 0.25 && bayer > 0.35) {
          color = cfg.rim;
        }
      }

      px(x, y, color);
    }
  }

  drawRing(true);

  hiResCache.set(cacheKey, c);
  return c;
}

/**
 * Renders a 48x48 Hi-Res Carved Obsidian & Gold Zodiac Relic Medallion!
 */
export function createHiResZodiacCanvas(
  signId: string,
  accentColor: string,
  pixelScale = 3
): HTMLCanvasElement {
  const key = `hz:${signId}:${accentColor}:${pixelScale}`;
  const cached = hiResCache.get(key);
  if (cached) return cached;

  const N = 48;
  const c = document.createElement('canvas');
  c.width = N * pixelScale;
  c.height = N * pixelScale;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const px = (x: number, y: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x * pixelScale, y * pixelScale, pixelScale, pixelScale);
  };

  const cx = N / 2 - 0.5;
  const cy = N / 2 - 0.5;

  // 1. Octagonal carved obsidian medallion base with Bayer-dithered inner aura
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dx = Math.abs(x - cx);
      const dy = Math.abs(y - cy);
      const oct = Math.max(dx, dy, (dx + dy) * 0.72);
      if (oct > 21.5) continue;

      const bayer = (BAYER4[y & 3][x & 3] + 0.5) / 16;
      const dist = Math.hypot(x - cx, y - cy);

      if (oct > 20.2) {
        px(x, y, accentColor);
      } else if (oct > 18.8) {
        px(x, y, '#0A0D0F');
      } else if (oct > 17.6) {
        px(x, y, '#E8B84B');
      } else {
        // Dithered dark basalt interior with elemental glow toward center
        const glow = Math.max(0, 1 - dist / 18) * 0.45;
        px(x, y, glow > bayer ? '#172124' : '#0B0F12');
      }
    }
  }

  // 2. Cardinal rune notches around medallion
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 15);
    const ry = Math.round(cy + Math.sin(a) * 15);
    px(rx, ry, i % 2 === 0 ? '#FFF6D1' : accentColor);
  }

  // 3. Crisp scaled Zodiac Pixel Sigil centered in gold + accent + ivory
  const sigil = getZodiacSprite(signId, accentColor, '#FFF8E1', 2);
  const drawSize = 22 * pixelScale;
  const offset = Math.round((N * pixelScale - drawSize) / 2);
  ctx.drawImage(sigil, offset, offset, drawSize, drawSize);

  hiResCache.set(key, c);
  return c;
}

/**
 * Renders a 48x48 Hi-Res Carved Obsidian & Gold Alchemical Planet Sigil Medallion
 * (e.g., Neptune's Trident, Mars's Spear, Saturn's Sickle, Mercury's Caduceus, etc.)
 * using crisp pixel-art glyph matrices framed in a carved octagonal relic tablet.
 */
const PLANET_SIGIL_GRIDS: Record<string, string[]> = {
  sun: [
    '....+++++....',
    '..++#####++..',
    '.+#.......#+.',
    '.#.........#.',
    '+#....*....#+',
    '+#...***...#+',
    '+#....*....#+',
    '.#.........#.',
    '.+#.......#+.',
    '..++#####++..',
    '....+++++....',
  ],
  moon: [
    '.....+++++...',
    '...++####++..',
    '..+#++...+#..',
    '.+#+.........',
    '.##..........',
    '.##..........',
    '.##..........',
    '.+#+.........',
    '..+#++...+#..',
    '...++####++..',
    '.....+++++...',
  ],
  mercury: [
    '..+.......+..',
    '...##...##...',
    '....#####....',
    '...#++*++#...',
    '...#+...+#...',
    '...#+++++#...',
    '....#####....',
    '......#......',
    '...#######...',
    '......#......',
    '......+......',
  ],
  venus: [
    '....+++++....',
    '...#+++++#...',
    '..#+.....+#..',
    '..#+.....+#..',
    '..#+++++++#..',
    '...#+++++#...',
    '....#####....',
    '......#......',
    '...#######...',
    '......#......',
    '......+......',
  ],
  mars: [
    '........+++++',
    '.........+##+',
    '........##.#+',
    '....#####..#.',
    '...#++++##...',
    '..#+....++#..',
    '..#+.....+#..',
    '..#+.....+#..',
    '..#+++++++#..',
    '...#######...',
    '.............',
  ],
  jupiter: [
    '...+++.......',
    '..##.##......',
    '.##...##.....',
    '......##..+..',
    '.....##...#..',
    '....##....#..',
    '...##########',
    '..........#..',
    '..........#..',
    '..........#..',
    '..........+..',
  ],
  saturn: [
    '...+.........',
    '...#.........',
    '.#####.......',
    '...#.........',
    '...#..++++...',
    '...###+++#+..',
    '...#.....##..',
    '.........##..',
    '........##...',
    '.......##+...',
    '........++...',
  ],
  uranus: [
    '..+...*...+..',
    '..#...#...#..',
    '..#...#...#..',
    '..#########..',
    '..#...#...#..',
    '..#...#...#..',
    '......#......',
    '....#####....',
    '...#++*++#...',
    '....#####....',
    '.............',
  ],
  neptune: [
    '.+....*....+.',
    '.#....#....#.',
    '.##...#...##.',
    '..#...#...#..',
    '..##..#..##..',
    '...#######...',
    '......#......',
    '...#######...',
    '......#......',
    '......#......',
    '......+......',
  ],
  pluto: [
    '....+++++....',
    '...#*****#...',
    '....#####....',
    '.#.........#.',
    '.##.......##.',
    '..#########..',
    '......#......',
    '...#######...',
    '......#......',
    '......+......',
    '.............',
  ],
  northNode: [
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
  ],
};

export function createHiResPlanetSigilCanvas(
  planetId: string,
  accentColor: string,
  pixelScale = 3
): HTMLCanvasElement {
  const key = `hps:${planetId}:${accentColor}:${pixelScale}`;
  const cached = hiResCache.get(key);
  if (cached) return cached;

  const N = 48;
  const c = document.createElement('canvas');
  c.width = N * pixelScale;
  c.height = N * pixelScale;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const px = (x: number, y: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x * pixelScale, y * pixelScale, pixelScale, pixelScale);
  };

  const cx = N / 2 - 0.5;
  const cy = N / 2 - 0.5;

  // 1. Carved octagonal obsidian relic tablet with gold inner inlay
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dx = Math.abs(x - cx);
      const dy = Math.abs(y - cy);
      const oct = Math.max(dx, dy, (dx + dy) * 0.72);
      if (oct > 21.5) continue;

      const bayer = (BAYER4[y & 3][x & 3] + 0.5) / 16;
      const dist = Math.hypot(x - cx, y - cy);

      if (oct > 20.2) {
        px(x, y, accentColor);
      } else if (oct > 18.8) {
        px(x, y, '#0A0D0F');
      } else if (oct > 17.6) {
        px(x, y, '#E8B84B');
      } else {
        const glow = Math.max(0, 1 - dist / 18) * 0.48;
        px(x, y, glow > bayer ? '#172125' : '#0A0E11');
      }
    }
  }

  // 2. Corner sacred dots
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 15);
    const ry = Math.round(cy + Math.sin(a) * 15);
    px(rx, ry, i % 2 === 0 ? '#FFF6D1' : accentColor);
  }

  // 3. Draw crisp 2x-chunky Alchemical Planet Sigil centered inside the tablet
  const grid = PLANET_SIGIL_GRIDS[planetId] || PLANET_SIGIL_GRIDS.sun;
  const gh = grid.length;
  const gw = grid[0].length;
  const ox = Math.floor((N - gw * 2) / 2);
  const oy = Math.floor((N - gh * 2) / 2);

  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      const ch = grid[y][x];
      if (ch === '.' || ch === ' ') continue;
      const col = ch === '*' ? '#FFFDF2' : ch === '+' ? '#FFF2C2' : accentColor;
      // 2x2 pixel block per sigil cell for razor-sharp carved thickness
      px(ox + x * 2, oy + y * 2, col);
      px(ox + x * 2 + 1, oy + y * 2, col);
      px(ox + x * 2, oy + y * 2 + 1, col);
      px(ox + x * 2 + 1, oy + y * 2 + 1, col);
    }
  }

  hiResCache.set(key, c);
  return c;
}
