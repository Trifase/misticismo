/**
 * Crisp 32x32 Pixel-Art Tree of Life Brand Sigil
 */
export function drawArborBrandSigil(canvas: HTMLCanvasElement, accent = '#e8b84b') {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = '#060708';
  ctx.fillRect(0, 0, w, h);

  // Subtle connecting paths
  const nodes: Array<[number, number]> = [
    [16, 4],  // 1 Kether
    [24, 9],  // 2 Chokmah
    [8, 9],   // 3 Binah
    [24, 15], // 4 Chesed
    [8, 15],  // 5 Geburah
    [16, 18], // 6 Tiphareth
    [24, 22], // 7 Netzach
    [8, 22],  // 8 Hod
    [16, 25], // 9 Yesod
    [16, 29], // 10 Malkuth
  ];

  const edges: Array<[number, number]> = [
    [0, 1], [0, 2], [0, 5], [1, 2], [1, 3], [2, 4],
    [3, 4], [3, 5], [4, 5], [3, 6], [4, 7], [5, 6],
    [5, 7], [5, 8], [6, 7], [6, 8], [7, 8], [8, 9],
  ];

  ctx.strokeStyle = '#38464c';
  ctx.lineWidth = 1;
  for (const [a, b] of edges) {
    ctx.beginPath();
    ctx.moveTo(nodes[a][0] + 0.5, nodes[a][1] + 0.5);
    ctx.lineTo(nodes[b][0] + 0.5, nodes[b][1] + 0.5);
    ctx.stroke();
  }

  // Glowing Sephiroth dots
  nodes.forEach(([x, y], idx) => {
    ctx.fillStyle = idx === 5 ? '#e8b84b' : idx === 0 ? '#f2ede1' : accent;
    ctx.fillRect(x - 1, y - 1, 3, 3);
  });
}
