/**
 * Bespoke Hand-Crafted Procedural Pixel-Art Sprites (48x48 & 56x56) for ARS ALCHEMICA
 * - 7 unique Planetary Metal apothecary vessels (each with a distinct silhouette)
 * - 5 intricate Desk Instruments (Athanor Tower, Swan-Neck Alembic, Illuminated Grimoire,
 *   Chiseled Emerald Tablet, Ouroboros Four-Element Compass)
 * Zero generic circles/boxes — true dithered, shaded pixel art!
 */

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [232, 184, 75];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function shadeHex(hex: string, factor: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgb(${Math.min(255, Math.round(r * factor))},${Math.min(255, Math.round(g * factor))},${Math.min(255, Math.round(b * factor))})`;
}

const spriteCache = new Map<string, HTMLCanvasElement>();

export function getAlchemicalSprite(
  id: string,
  accentHex: string,
  stageHex = '#e84a3c'
): HTMLCanvasElement {
  const key = id === 'athanor' ? `${id}:${stageHex}` : id;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const isMetal = [
    'aurum',
    'argentum',
    'hydrargyrum',
    'cuprum',
    'ferrum',
    'stannum',
    'plumbum',
  ].includes(id);

  const size = isMetal ? 40 : 56;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const px = (x: number, y: number, w = 1, h = 1, col = '#e8b84b') => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  if (isMetal) {
    drawMetalVessel(ctx, px, id, accentHex);
  } else {
    switch (id) {
      case 'athanor':
        drawAthanorTower(ctx, px, stageHex);
        break;
      case 'alambicco':
        drawAlembicRetort(ctx, px);
        break;
      case 'grimorio':
        drawIlluminatedGrimoire(ctx, px);
        break;
      case 'tabula':
        drawEmeraldTablet(ctx, px);
        break;
      default:
        drawElementsCompass(ctx, px);
        break;
    }
  }

  spriteCache.set(key, c);
  return c;
}

function drawMetalVessel(
  ctx: CanvasRenderingContext2D,
  px: (x: number, y: number, w?: number, h?: number, col?: string) => void,
  id: string,
  col: string
) {
  const cx = 20;
  const dark = shadeHex(col, 0.45);
  const bright = shadeHex(col, 1.35);

  // Wax-sealed stopper & brass neck collar
  px(cx - 2, 4, 4, 4, '#8c5a32');
  px(cx - 1, 4, 2, 2, '#c88c55');
  px(cx - 4, 8, 8, 2, '#e8b84b');
  px(cx - 3, 10, 6, 4, '#9ab2bf');
  px(cx - 2, 10, 1, 4, '#eef6fa');

  // Distinct bottle silhouette per Planetary Metal
  for (let y = 14; y <= 34; y++) {
    const f = (y - 14) / 20; // 0..1
    let hw = 8;
    if (id === 'aurum') {
      // Sun-orb round-bottom flask
      hw = Math.round(3 + Math.sin(f * Math.PI) * 9);
    } else if (id === 'argentum') {
      // Teardrop lunar phial
      hw = Math.round(2 + Math.pow(f, 0.7) * Math.sin(f * Math.PI * 0.92) * 10);
    } else if (id === 'hydrargyrum') {
      // Hourglass double-bulb mercury vessel
      hw = Math.round(4 + Math.abs(Math.sin(f * Math.PI * 2)) * 6.5);
    } else if (id === 'cuprum') {
      // Diamond faceted Venus decanter
      hw = Math.round(f < 0.5 ? 2 + f * 18 : 2 + (1 - f) * 18);
    } else if (id === 'ferrum') {
      // Broad armored hexagonal Mars jar
      hw = f < 0.18 ? 4 + Math.round(f * 28) : f > 0.85 ? 9 - Math.round((f - 0.85) * 20) : 9;
    } else if (id === 'stannum') {
      // Tall regal amphora
      hw = Math.round(4 + Math.sin(f * Math.PI * 0.85) * 6.5);
    } else {
      // Heavy squat leaden Saturn urn
      hw = f < 0.2 ? 5 + Math.round(f * 20) : 9;
    }

    const x0 = cx - hw;
    const w = hw * 2;
    // Outer dark glass outline
    px(x0 - 1, y, 1, 1, '#1f191d');
    px(x0 + w, y, 1, 1, '#1f191d');
    // Glass interior
    px(x0, y, w, 1, '#161116');

    // Glowing alchemical liquid (bottom 65% of vessel) with Bayer 4x4 shading
    if (f > 0.34 && y < 34) {
      for (let x = x0 + 1; x < x0 + w - 1; x++) {
        const nx = (x - cx) / Math.max(1, hw);
        const shade = 0.65 - nx * 0.35 + (f < 0.44 ? 0.25 : 0);
        const thresh = (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
        const fill = shade > thresh + 0.15 ? bright : shade > thresh - 0.15 ? col : dark;
        px(x, y, 1, 1, fill);
      }
    }

    // Crisp specular glass reflection along left curve
    if (hw >= 4 && y > 15 && y < 31) {
      px(x0 + 2, y, 1, 1, '#eef6fa');
    }
  }

  // Flat brass pedestal base
  px(cx - 7, 35, 14, 2, '#5c4120');
  px(cx - 6, 35, 12, 1, '#e8b84b');

  // Tiny parchment apothecary tag tied on bottle waist
  px(cx - 4, 22, 8, 5, '#e8dcc4');
  px(cx - 3, 24, 6, 1, '#3b241d');
  ctx.fillStyle = '#e84a3c';
  ctx.fillRect(cx - 1, 23, 2, 3);
}

function drawAthanorTower(
  ctx: CanvasRenderingContext2D,
  px: (x: number, y: number, w?: number, h?: number, col?: string) => void,
  stageHex: string
) {
  const darkStage = shadeHex(stageHex, 0.5);
  const brightStage = shadeHex(stageHex, 1.4);

  // Smoking stone chimney & iron cap
  px(24, 5, 8, 2, '#4a3536');
  px(25, 7, 6, 8, '#261b1d');
  px(26, 7, 1, 8, '#4a3536');
  // Rising alchemical smoke puffs
  px(27, 2, 2, 2, stageHex);
  px(29, 0, 2, 2, '#e8b84b');

  // Domed brick/basalt furnace cupola
  for (let y = 14; y <= 24; y++) {
    const f = (y - 14) / 10;
    const hw = Math.round(5 + Math.sin(f * Math.PI * 0.5) * 11);
    px(28 - hw, y, hw * 2, 1, '#24181a');
    px(28 - hw, y, 2, 1, '#4c3234');
    if (y % 3 === 0) px(28 - hw + 2, y, hw * 2 - 4, 1, '#140c0e'); // Brick mortar
  }

  // Main furnace tower body with iron bands & rivets
  px(12, 24, 32, 26, '#1f1417');
  // Brick texture & side shading
  for (let y = 25; y < 50; y += 3) {
    px(12, y, 32, 1, '#120a0c');
    for (let x = 14 + (y % 6); x < 42; x += 6) {
      px(x, y - 2, 1, 2, '#120a0c');
    }
  }
  // Wrought-iron reinforcement bands + gold rivets
  px(11, 24, 34, 2, '#3d2a2d');
  px(11, 47, 34, 3, '#3d2a2d');
  [13, 21, 35, 42].forEach((rx) => {
    px(rx, 24, 1, 2, '#e8b84b');
    px(rx, 48, 1, 1, '#e8b84b');
  });

  // Arched glowing hearth chamber
  for (let y = 30; y <= 46; y++) {
    const hw = y < 35 ? Math.round(4 + (y - 30) * 1.4) : 10;
    px(28 - hw - 1, y, hw * 2 + 2, 1, '#e8b84b'); // Gold arch rim
    px(28 - hw, y, hw * 2, 1, '#090405');
    // Blazing fire & crucible inside
    if (y >= 34) {
      for (let x = 28 - hw + 1; x < 28 + hw - 1; x++) {
        const d = Math.abs(x - 28) / hw;
        const thresh = (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
        const col = d < 0.35 && y > 37 ? '#fff5d6' : d < 0.7 ? brightStage : thresh > 0.5 ? stageHex : darkStage;
        px(x, y, 1, 1, col);
      }
    }
  }

  // Crucible bowl silhouette inside flames
  px(23, 41, 10, 4, '#2b1a1c');
  px(24, 40, 8, 1, '#e8b84b');
  // Pedestal feet
  px(10, 50, 36, 3, '#140c0e');
  px(10, 50, 36, 1, '#64363b');
  ctx.fillStyle = stageHex;
  ctx.fillRect(27, 17, 2, 4); // Glowing rune on dome
}

function drawAlembicRetort(
  ctx: CanvasRenderingContext2D,
  px: (x: number, y: number, w?: number, h?: number, col?: string) => void
) {
  // Wrought-iron tripod stand & tiny spirit lamp underneath
  px(11, 48, 22, 2, '#4a322d');
  px(13, 38, 2, 11, '#5e4038');
  px(29, 38, 2, 11, '#5e4038');
  px(19, 44, 6, 4, '#8c5a32');
  px(21, 40, 2, 4, '#e8b84b'); // Spirit flame
  px(21, 39, 2, 2, '#fff5d6');

  // Blown-glass boiling cucurbit (round bulb)
  for (let dy = -10; dy <= 10; dy++) {
    for (let dx = -10; dx <= 10; dx++) {
      const r = Math.hypot(dx, dy);
      if (r <= 10.2 && r >= 8.6) {
        px(22 + dx, 29 + dy, 1, 1, '#9ab8c4');
      } else if (r < 8.6) {
        const y = 29 + dy;
        if (dy > 1) {
          const thresh = (BAYER_4X4[y & 3][(22 + dx) & 3] + 0.5) / 16;
          px(22 + dx, y, 1, 1, dy < 3 ? '#fff5d6' : thresh > 0.45 ? '#e8964b' : '#b84b27');
        } else {
          px(22 + dx, y, 1, 1, '#1a1216');
        }
      }
    }
  }
  // Glass shine & rising vapor bubbles
  px(15, 24, 2, 4, '#eef6fa');
  px(21, 24, 2, 2, '#3bf5b0');
  px(24, 21, 1, 1, '#e8b84b');

  // Copper alembic helm dome + curved swan-neck condenser tube
  px(17, 15, 10, 4, '#c87d43');
  px(19, 12, 6, 3, '#e8964b');
  px(21, 10, 2, 2, '#e8b84b');
  // Curved beak leading right
  for (let i = 0; i <= 18; i++) {
    const x = 25 + i;
    const y = Math.round(13 + Math.pow(i / 18, 1.55) * 18);
    px(x, y, 2, 2, i % 3 === 0 ? '#e8b84b' : '#b86a35');
  }

  // Receiving crystal phial on right catching emerald distillate
  px(41, 34, 4, 4, '#9ab8c4');
  px(38, 38, 10, 11, '#161116');
  ctx.strokeStyle = '#9ab8c4';
  ctx.strokeRect(38.5, 38.5, 9, 10);
  px(39, 43, 8, 5, '#3bf5b0');
  px(40, 42, 6, 1, '#a8ffe0');
  px(42, 32, 2, 3, '#3bf5b0'); // Falling drop
  px(37, 49, 12, 2, '#5c4120');
}

function drawIlluminatedGrimoire(
  ctx: CanvasRenderingContext2D,
  px: (x: number, y: number, w?: number, h?: number, col?: string) => void
) {
  // Carved wooden lectern base
  px(16, 46, 24, 4, '#361b18');
  px(24, 41, 8, 6, '#4f2822');
  px(14, 49, 28, 2, '#e8b84b');

  // Heavy crimson leather cover + brass corner bosses
  px(5, 16, 46, 28, '#4a1719');
  px(4, 17, 48, 26, '#6e2124');
  // Brass corner clasps
  px(4, 16, 4, 4, '#e8b84b');
  px(48, 16, 4, 4, '#e8b84b');
  px(4, 40, 4, 4, '#e8b84b');
  px(48, 40, 4, 4, '#e8b84b');

  // Thick stacked parchment page edges
  px(7, 19, 42, 23, '#b8a282');

  // Open Left & Right Illuminated Pages
  px(8, 17, 19, 23, '#ece1ca');
  px(29, 17, 19, 23, '#e5d8bd');
  // Spine crease shadow
  px(27, 17, 2, 24, '#7a5f42');

  // Left page: red illuminated drop-cap + manuscript lines
  px(10, 19, 5, 5, '#e84a3c');
  px(11, 20, 3, 3, '#e8b84b');
  px(17, 20, 8, 1, '#3b241d');
  px(17, 22, 7, 1, '#3b241d');
  for (let y = 26; y <= 36; y += 2) {
    px(10, y, 14 - (y % 4), 1, '#4a3228');
  }

  // Right page: sacred golden alchemical circle + red triangle
  ctx.strokeStyle = '#c88c2b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(38, 28, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#e84a3c';
  ctx.beginPath();
  ctx.moveTo(38, 22);
  ctx.lineTo(43, 32);
  ctx.lineTo(33, 32);
  ctx.closePath();
  ctx.stroke();
  px(37, 27, 2, 2, '#e8b84b');

  // Crimson silk bookmark ribbon hanging over bottom
  px(27, 39, 3, 9, '#e84a3c');
  px(28, 47, 1, 2, '#e8b84b');

  // Floating golden arcane rune sparks hovering above the open book!
  px(27, 9, 2, 4, '#e8b84b');
  px(25, 11, 6, 1, '#fff5d6');
  px(19, 11, 2, 2, '#e84a3c');
  px(35, 10, 2, 2, '#3bf5b0');
}

function drawEmeraldTablet(
  ctx: CanvasRenderingContext2D,
  px: (x: number, y: number, w?: number, h?: number, col?: string) => void
) {
  // Basalt display stand
  px(12, 48, 32, 4, '#1b1416');
  px(14, 47, 28, 2, '#e8b84b');

  // Chiseled octagonal emerald monolith slab with Bayer 4x4 crystalline facets
  for (let y = 8; y <= 46; y++) {
    const chamfer = y < 13 ? 13 - y : y > 42 ? y - 42 : 0;
    const x0 = 13 + chamfer;
    const x1 = 43 - chamfer;
    for (let x = x0; x <= x1; x++) {
      const isEdge = x === x0 || x === x1 || y === 8 || y === 46;
      if (isEdge) {
        px(x, y, 1, 1, '#3bf5b0');
        continue;
      }
      const isBevel = x <= x0 + 2 || y <= 10;
      const thresh = (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
      const col = isBevel
        ? '#1f8a64'
        : thresh > 0.55
          ? '#104a36'
          : '#0a2e22';
      px(x, y, 1, 1, col);
    }
  }

  // Top Hermetic Sun-Triangle crest
  px(27, 13, 2, 2, '#fff5d6');
  px(25, 15, 6, 1, '#e8b84b');
  px(23, 17, 10, 1, '#e8b84b');

  // Glowing carved emerald Hermetic script lines
  const lines = [
    [18, 22, 20],
    [20, 26, 16],
    [17, 30, 22],
    [21, 34, 14],
    [18, 38, 20],
    [23, 42, 10],
  ];
  for (const [lx, ly, lw] of lines) {
    px(lx, ly, lw, 2, '#3bf5b0');
    px(lx + 2, ly, 4, 1, '#b8ffe6');
  }
}

function drawElementsCompass(
  ctx: CanvasRenderingContext2D,
  px: (x: number, y: number, w?: number, h?: number, col?: string) => void
) {
  const cx = 28;
  const cy = 28;

  // Heavy bronze & obsidian Ouroboros disk
  for (let dy = -21; dy <= 21; dy++) {
    for (let dx = -21; dx <= 21; dx++) {
      const r = Math.hypot(dx, dy);
      if (r > 21) continue;
      if (r > 18.8) {
        px(cx + dx, cy + dy, 1, 1, (dx + dy) % 3 === 0 ? '#e8b84b' : '#8c5a28');
      } else if (r > 17) {
        px(cx + dx, cy + dy, 1, 1, '#120a0c');
      } else {
        const thresh = (BAYER_4X4[(cy + dy) & 3][(cx + dx) & 3] + 0.5) / 16;
        px(cx + dx, cy + dy, 1, 1, r < 10 && thresh > 0.4 ? '#2b1417' : '#160c0e');
      }
    }
  }

  // 4 Elemental Quadrants (Fire top, Water bottom, Air left, Earth right)
  // Top: Fire upward crimson triangle
  for (let i = 0; i < 6; i++) px(cx - i, 12 + i, i * 2 + 1, 1, '#e84a3c');
  // Bottom: Water downward azure triangle
  for (let i = 0; i < 6; i++) px(cx - i, 44 - i, i * 2 + 1, 1, '#5da9e9');
  // Left: Air jade glyph
  px(12, 25, 7, 1, '#3bf5b0');
  px(13, 27, 5, 1, '#3bf5b0');
  px(14, 29, 3, 1, '#3bf5b0');
  // Right: Earth gold glyph
  px(37, 29, 7, 1, '#e8b84b');
  px(38, 27, 5, 1, '#e8b84b');
  px(39, 25, 3, 1, '#e8b84b');

  // Center Quintessence 8-point golden star
  px(cx - 1, cy - 6, 2, 12, '#e8b84b');
  px(cx - 6, cy - 1, 12, 2, '#e8b84b');
  px(cx - 3, cy - 3, 6, 6, '#e84a3c');
  px(cx - 1, cy - 1, 2, 2, '#fff9e6');
}
