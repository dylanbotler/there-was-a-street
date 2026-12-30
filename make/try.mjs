// node make/try.mjs out.svg : draws every thing with a tree on each side of it,
// and says how unlike each other the trees are.
import { growTree, widths, YEARS } from '../docs/grow.js';
import { things, order, seeds, GAP } from '../docs/street.js';
import fs from 'node:fs';
let s = '', row = 0;
const W = GAP * 2 + 100, H = 330;
const t0 = Date.now();
for (const k of order) {
  const ox = (row % 3) * W, oy = Math.floor(row / 3) * H + 310; row++;
  s += `<text x="${ox + 10}" y="${oy - 285}" font-size="16">${k}</text>`;
  for (const [a, b, c, d] of things[k].solid) s += `<rect x="${ox + W / 2 + a}" y="${oy - d}" width="${c - a}" height="${d - b}" fill="#e5b98a"/>`;
  [-1, 1].forEach((side, i) => {
    const x = W / 2 + side * GAP / 2;
    const n = growTree(seeds[i], x, things[k].solid.map(([a, b, c, d]) => [a + W / 2, b, c + W / 2, d]));
    const w = widths(n, YEARS);
    let live = 0, sx = 0, top = 0;
    n.forEach((q, j) => { if (j && q.d === Infinity) { live++; sx += q.x - x; top = Math.max(top, q.y);
      const p = n[q.p]; s += `<path d="M${ox + p.x} ${oy - p.y}L${ox + q.x} ${oy - q.y}" stroke="#223" stroke-width="${w[j].toFixed(2)}" stroke-linecap="round"/>`; } });
    console.log(k.padEnd(9), i ? 'right' : 'left ', 'pieces', live, 'lean', (sx / live).toFixed(1), 'top', top.toFixed(0));
  });
}
console.log(Date.now() - t0, 'ms');
fs.writeFileSync(process.argv[2], `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W * 3} ${H * 3}"><rect width="100%" height="100%" fill="#f6f1e6"/>${s}</svg>`);
