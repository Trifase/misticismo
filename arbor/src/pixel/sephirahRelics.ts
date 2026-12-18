/**
 * 11 Unique Procedural Hi-Res (48x48) Bayer-Dithered Pixel-Art Relics
 * One bespoke carved sacred emblem for each Sephirah (+ Da'at)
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

const relicCache = new Map<number, HTMLCanvasElement>();

export function getSephirahRelicCanvas(id: number, accentHex: string): HTMLCanvasElement {
  const cached = relicCache.get(id);
  if (cached) return cached;

  const size = 48;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const [ar, ag, ab] = hexToRgb(accentHex);

  const cx = 24;
  const cy = 24;

  // 1. Octagonal carved obsidian medallion with Bayer 4x4 radial aura
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = Math.abs(x - cx + 0.5);
      const dy = Math.abs(y - cy + 0.5);
      const oct = Math.max(dx, dy, (dx + dy) * 0.7071);
      const idx = (y * size + x) * 4;
      if (oct > 22.8) {
        d[idx + 3] = 0;
        continue;
      }

      // Outer chroma rim -> black groove -> inner gold inlay -> dithered basalt interior
      if (oct > 21.4) {
        d[idx] = ar;
        d[idx + 1] = ag;
        d[idx + 2] = ab;
        d[idx + 3] = 255;
      } else if (oct > 20.0) {
        d[idx] = 8;
        d[idx + 1] = 10;
        d[idx + 2] = 12;
        d[idx + 3] = 255;
      } else if (oct > 18.8) {
        d[idx] = 232;
        d[idx + 1] = 184;
        d[idx + 2] = 75;
        d[idx + 3] = 255;
      } else {
        const dist = Math.hypot(x - cx + 0.5, y - cy + 0.5) / 19;
        const glow = Math.max(0, 1 - dist);
        const thresh = (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
        if (glow * 0.72 > thresh) {
          d[idx] = Math.round(14 + ar * 0.34);
          d[idx + 1] = Math.round(17 + ag * 0.34);
          d[idx + 2] = Math.round(21 + ab * 0.34);
        } else {
          d[idx] = 10;
          d[idx + 1] = 13;
          d[idx + 2] = 16;
        }
        d[idx + 3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);

  // 8 cardinal gold rune notches
  ctx.fillStyle = '#e8b84b';
  const notches = [
    [23, 5], [24, 5], [23, 42], [24, 42],
    [5, 23], [5, 24], [42, 23], [42, 24],
  ];
  for (const [nx, ny] of notches) ctx.fillRect(nx, ny, 1, 1);

  // Helper pixel plot
  const px = (x: number, y: number, w = 1, h = 1, col = '#e8b84b') => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  // 2. Bespoke Sacred Emblem per Sephirah
  switch (id) {
    case 1: {
      // KETHER: Blinding 3-pointed Celestial Crown + Prism Rays
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        for (let r = 8; r <= 15; r++) {
          px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1, 1, r % 2 === 0 ? '#fff9e6' : '#e8b84b');
        }
      }
      // Crown base
      px(14, 28, 20, 4, '#e8b84b');
      px(15, 29, 18, 2, '#fff5d6');
      // 3 spires
      px(14, 19, 3, 9, '#e8b84b');
      px(22, 15, 4, 13, '#fff9e6');
      px(31, 19, 3, 9, '#e8b84b');
      px(17, 23, 5, 5, '#c99b38');
      px(26, 23, 5, 5, '#c99b38');
      // Crown jewels
      px(23, 13, 2, 2, '#3bf5b0');
      px(15, 17, 2, 2, '#5da9e9');
      px(31, 17, 2, 2, '#e84a3c');
      break;
    }
    case 2: {
      // CHOKMAH: Spiral Starry Galaxy + Primordial Lightning Flash
      for (let t = 0; t < 48; t++) {
        const ang = t * 0.28;
        const rad = 2 + t * 0.27;
        px(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 1, 1, t % 3 === 0 ? '#fff9e6' : '#b8c8d4');
        px(cx - Math.cos(ang) * rad, cy - Math.sin(ang) * rad, 1, 1, t % 3 === 0 ? '#e8b84b' : '#5da9e9');
      }
      // Golden lightning bolt cutting the center
      px(25, 11, 3, 5, '#fff9e6');
      px(22, 16, 4, 5, '#e8b84b');
      px(19, 21, 9, 3, '#fff9e6');
      px(23, 24, 4, 6, '#e8b84b');
      px(20, 30, 3, 6, '#fff9e6');
      break;
    }
    case 3: {
      // BINAH: Ringed Obsidian Saturn + Silver Chalice of the Great Sea
      // Ring back
      for (let a = -15; a <= 15; a++) {
        px(cx + a, cy + Math.round(a * 0.35) - 2, 1, 1, '#5da9e9');
      }
      // Dark planet sphere
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          if (dx * dx + dy * dy <= 81) {
            const shade = dx + dy < -2 ? '#2b4760' : '#0f1822';
            px(cx + dx, cy + dy, 1, 1, shade);
          }
        }
      }
      // Silver crescent chalice etched in front
      px(19, 19, 10, 2, '#e8e3d7');
      px(20, 21, 8, 4, '#5da9e9');
      px(23, 25, 2, 5, '#e8e3d7');
      px(20, 30, 8, 2, '#e8b84b');
      // Ring front
      for (let a = -15; a <= 15; a++) {
        px(cx + a, cy - Math.round(a * 0.32) + 2, 2, 1, '#e8b84b');
      }
      break;
    }
    case 4: {
      // CHESED: Royal Sapphire Pyramid + Jupiter Scepter
      for (let row = 0; row < 18; row++) {
        const hw = Math.floor(row * 0.78);
        px(cx - hw, 13 + row, hw * 2 + 1, 1, row % 2 === 0 ? '#5da9e9' : '#2d689e');
      }
      // Golden pyramid outline & capstone
      px(23, 12, 2, 4, '#fff5d6');
      px(22, 14, 4, 2, '#e8b84b');
      px(11, 31, 26, 2, '#e8b84b');
      // Inner orb of grace
      px(22, 22, 4, 4, '#fff9e6');
      px(21, 23, 6, 2, '#e8b84b');
      break;
    }
    case 5: {
      // GEBURAH: Flaming Cinnabar Pentagram & Vertical Mars Sword
      // Flaming pentagon ring
      for (let i = 0; i < 5; i++) {
        const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const a2 = (((i + 2) % 5) * 2 * Math.PI) / 5 - Math.PI / 2;
        const x1 = cx + Math.cos(a1) * 14;
        const y1 = cy + Math.sin(a1) * 14;
        const x2 = cx + Math.cos(a2) * 14;
        const y2 = cy + Math.sin(a2) * 14;
        for (let s = 0; s <= 24; s++) {
          const f = s / 24;
          px(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, 1, 1, '#e84a3c');
        }
      }
      // Vertical steel/gold sword
      px(23, 10, 2, 20, '#e8e3d7');
      px(24, 10, 1, 20, '#fff9e6');
      px(17, 29, 14, 2, '#e8b84b');
      px(23, 31, 2, 6, '#e84a3c');
      px(22, 36, 4, 2, '#e8b84b');
      break;
    }
    case 6: {
      // TIPHARETH: Blazing 16-Ray Alchemical Sun + Rose Cross
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        const maxR = i % 2 === 0 ? 16 : 12;
        for (let r = 8; r <= maxR; r++) {
          px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1, 1, i % 2 === 0 ? '#e8b84b' : '#e84a3c');
        }
      }
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          if (dx * dx + dy * dy <= 64) {
            px(cx + dx, cy + dy, 1, 1, dx * dx + dy * dy < 20 ? '#fff9e6' : '#e8b84b');
          }
        }
      }
      // Crimson Rose Cross at center
      px(23, 19, 2, 10, '#e84a3c');
      px(19, 23, 10, 2, '#e84a3c');
      px(23, 23, 2, 2, '#fff9e6');
      break;
    }
    case 7: {
      // NETZACH: Emerald Sacred Rose & Venusian Flame
      // Layered jade petals
      for (let dy = -11; dy <= 11; dy++) {
        for (let dx = -11; dx <= 11; dx++) {
          const r = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);
          const petal = 8 + Math.sin(ang * 5) * 3;
          if (r <= petal) {
            px(cx + dx, cy + dy, 1, 1, r < 4 ? '#e8b84b' : r < 7.5 ? '#3bf5b0' : '#187c5a');
          }
        }
      }
      // Golden stem & leaves
      px(23, 31, 2, 7, '#3bf5b0');
      px(19, 34, 4, 2, '#3bf5b0');
      px(25, 33, 4, 2, '#3bf5b0');
      px(23, 23, 2, 2, '#fff9e6');
      break;
    }
    case 8: {
      // HOD: Twin-Serpent Caduceus of Mercury & Amber Wings
      // Wings at top
      for (let w = 0; w < 10; w++) {
        px(13 + w, 13 + Math.floor(w * 0.4), 2, 2, '#e8b84b');
        px(33 - w, 13 + Math.floor(w * 0.4), 2, 2, '#e8b84b');
      }
      // Central staff
      px(23, 12, 2, 25, '#e8e3d7');
      px(22, 10, 4, 3, '#e8b84b');
      // Intertwining twin serpents
      for (let y = 16; y <= 34; y++) {
        const s = Math.round(Math.sin((y - 16) * 0.55) * 5.5);
        px(cx + s, y, 2, 1, '#e8964b');
        px(cx - s, y, 2, 1, '#3bf5b0');
      }
      break;
    }
    case 9: {
      // YESOD: Luminous Crescent Moon + Silver Mirror Ripples
      for (let dy = -10; dy <= 10; dy++) {
        for (let dx = -10; dx <= 10; dx++) {
          const inMain = dx * dx + dy * dy <= 92;
          const inCut = (dx - 4.5) * (dx - 4.5) + (dy + 1) * (dy + 1) <= 68;
          if (inMain && !inCut) {
            px(cx + dx - 1, cy + dy - 3, 1, 1, dx < -3 ? '#fff9e6' : '#9db8d4');
          }
        }
      }
      // Silver astral mirror ripples below
      px(13, 31, 22, 1, '#5da9e9');
      px(16, 34, 16, 1, '#9db8d4');
      px(19, 37, 10, 1, '#e8b84b');
      // Star beside crescent
      px(29, 17, 2, 2, '#e8b84b');
      break;
    }
    case 10: {
      // MALKUTH: Four-Element Earth Sphere + Golden Temple Gate
      for (let dy = -11; dy <= 11; dy++) {
        for (let dx = -11; dx <= 11; dx++) {
          if (dx * dx + dy * dy <= 121) {
            let col = '#c9a15a'; // Citrine (top)
            if (dy > Math.abs(dx)) col = '#1d2428'; // Black (bottom)
            else if (dx < -Math.abs(dy)) col = '#7a442d'; // Russet (left)
            else if (dx > Math.abs(dy)) col = '#3d6e4c'; // Olive (right)
            px(cx + dx, cy + dy, 1, 1, col);
          }
        }
      }
      // Golden cross dividing the 4 elements
      px(23, 13, 2, 22, '#e8b84b');
      px(13, 23, 22, 2, '#e8b84b');
      px(22, 22, 4, 4, '#fff9e6');
      break;
    }
    default: {
      // DA'AT (11): Quantum Abyssal Event Horizon & Jade Accretion Ring
      for (let i = 0; i < 36; i++) {
        const a = (i * Math.PI) / 18;
        px(cx + Math.cos(a) * 14, cy + Math.sin(a) * 7, 2, 1, i % 2 === 0 ? '#3bf5b0' : '#e8b84b');
      }
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const r = Math.hypot(dx, dy);
          if (r <= 8) {
            px(cx + dx, cy + dy, 1, 1, r > 6.6 ? '#3bf5b0' : '#030405');
          }
        }
      }
      px(23, 23, 2, 2, '#fff9e6');
      break;
    }
  }

  relicCache.set(id, c);
  return c;
}
