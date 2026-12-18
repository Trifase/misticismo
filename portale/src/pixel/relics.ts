import type { RealmPortal } from '../data/realms';

/**
 * 5 Bespoke 48x48 Bayer-Dithered Pixel-Art Relics for the 5 Pentacle Vertices
 */

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [59, 245, 176];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

const relicCache = new Map<string, HTMLCanvasElement>();

export function getRealmRelicCanvas(realm: RealmPortal): HTMLCanvasElement {
  const cached = relicCache.get(realm.id);
  if (cached) return cached;

  const size = 48;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const [ar, ag, ab] = hexToRgb(realm.color);
  const cx = 24;
  const cy = 24;

  // Octagonal carved obsidian & chrome medallion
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
      if (oct > 21.3) {
        d[idx] = ar;
        d[idx + 1] = ag;
        d[idx + 2] = ab;
        d[idx + 3] = 255;
      } else if (oct > 20.0) {
        d[idx] = 6;
        d[idx + 1] = 7;
        d[idx + 2] = 10;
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
        if (glow * 0.75 > thresh) {
          d[idx] = Math.round(12 + ar * 0.36);
          d[idx + 1] = Math.round(14 + ag * 0.36);
          d[idx + 2] = Math.round(20 + ab * 0.36);
        } else {
          d[idx] = 8;
          d[idx + 1] = 10;
          d[idx + 2] = 14;
        }
        d[idx + 3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);

  const px = (x: number, y: number, w = 1, h = 1, col = '#e8b84b') => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  if (realm.id === 'thema') {
    // Astrolabe Rings + Blazing Jade/Gold Sun
    ctx.strokeStyle = '#3bf5b0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#e8b84b';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 14, 6, Math.PI / 5, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      px(cx + Math.cos(a) * 13, cy + Math.sin(a) * 13, 2, 2, '#fff9e6');
    }
    px(21, 21, 6, 6, '#e8b84b');
    px(22, 22, 4, 4, '#fff9e6');
  } else if (realm.id === 'arcana') {
    // Glowing Tarot Card + 8-Point Marseille Star
    px(15, 10, 18, 28, '#1a120c');
    ctx.strokeStyle = '#e8b84b';
    ctx.strokeRect(15.5, 10.5, 17, 27);
    ctx.strokeStyle = '#e84a3c';
    ctx.strokeRect(17.5, 12.5, 13, 23);
    px(23, 16, 2, 16, '#e8b84b');
    px(18, 23, 12, 2, '#e8b84b');
    px(20, 20, 8, 8, '#e84a3c');
    px(23, 23, 2, 2, '#fff9e6');
  } else if (realm.id === 'arbor') {
    // Mini 10-Sephiroth Tree of Life
    const pts = [
      [24, 10], [31, 15], [17, 15], [31, 22], [17, 22],
      [24, 25], [31, 30], [17, 30], [24, 34], [24, 39],
    ];
    ctx.strokeStyle = '#5da9e9';
    ctx.lineWidth = 1;
    [[0,1],[0,2],[0,5],[1,2],[1,3],[2,4],[3,4],[3,5],[4,5],[5,6],[5,7],[5,8],[6,7],[6,8],[7,8],[8,9]].forEach(([a,b]) => {
      ctx.beginPath();
      ctx.moveTo(pts[a][0], pts[a][1]);
      ctx.lineTo(pts[b][0], pts[b][1]);
      ctx.stroke();
    });
    pts.forEach(([x, y], i) => px(x - 1, y - 1, 3, 3, i === 5 ? '#e8b84b' : '#fff9e6'));
  } else if (realm.id === 'iching') {
    // Taijitu + 3 Bronze Coin Hole
    ctx.fillStyle = '#e8e3d7';
    ctx.beginPath();
    ctx.arc(cx, cy, 12, -Math.PI / 2, Math.PI / 2);
    ctx.fill();
    ctx.fillStyle = '#07121e';
    ctx.beginPath();
    ctx.arc(cx, cy, 12, Math.PI / 2, (3 * Math.PI) / 2);
    ctx.fill();
    ctx.fillStyle = '#e8e3d7';
    ctx.beginPath();
    ctx.arc(cx, cy - 6, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#07121e';
    ctx.beginPath();
    ctx.arc(cx, cy + 6, 6, 0, Math.PI * 2);
    ctx.fill();
    px(23, 17, 2, 2, '#e84a3c');
    px(23, 29, 2, 2, '#4cc9f0');
  } else {
    // Philosopher's Stone: Flaming Triangle + Crucible
    ctx.strokeStyle = '#e8b84b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#e84a3c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, 10);
    ctx.lineTo(36, 33);
    ctx.lineTo(12, 33);
    ctx.closePath();
    ctx.stroke();
    px(20, 21, 8, 8, '#e8964b');
    px(22, 23, 4, 4, '#fff9e6');
  }

  relicCache.set(realm.id, c);
  return c;
}
