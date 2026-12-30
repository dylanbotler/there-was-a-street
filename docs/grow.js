// Grows one tree, a year at a time, towards whatever sky it can see.
// The same seed and the same surroundings always give the same tree.
// Each bud has its own luck, so a wall on the left leaves the right alone.
export const YEARS = 36;

function luck(seed, id, n) {
  let h = (seed * 374761393 + id * 668265263 + n * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = Math.imul(h ^ (h >>> 15), 1597334677);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const inside = (solids, x, y, pad = 0) =>
  solids.some(([a, b, c, d]) => x > a - pad && x < c + pad && y > b - pad && y < d + pad);

const RAYS = [];
for (let i = 0; i < 17; i++) {
  const a = Math.PI * (0.04 + 0.92 * i / 16);
  RAYS.push([Math.cos(a), Math.sin(a), 0.35 + 0.65 * Math.sin(a)]);
}
const CELL = 14;
const K = 2.5; // growing units to street units

export function growTree(seed, x0, street, years = YEARS) {
  x0 *= K;
  const solids = street.map(r => r.map(v => v * K));
  const nodes = [{ p: -1, x: x0, y: 0, b: 0, d: Infinity }];
  let buds = [{ n: 0, dx: 0, dy: 1, order: 0, id: 1, wait: 0, side: luck(seed, 1, 9) < 0.5 ? 1 : -1 }];
  const tips = new Map();

  for (let year = 1; year <= years; year++) {
    const leaves = new Map();
    const key = (x, y) => Math.floor(x / CELL) * 1000 + Math.floor(y / CELL);
    for (const n of nodes)
      if (n.d === Infinity && n.b > year - 4) {
        const k = key(n.x, n.y);
        leaves.set(k, (leaves.get(k) || 0) + 1);
      }

    const look = (x, y) => {
      let sum = 0, all = 0, lx = 0, ly = 0;
      for (const [cx, cy, w] of RAYS) {
        let t = 1;
        for (let s = 1; s < 44 && t > 0.03; s++) {
          const px = x + cx * s * CELL, py = y + cy * s * CELL;
          if (inside(solids, px, py)) t = 0;
          else t *= Math.exp(-0.16 * (leaves.get(key(px, py)) || 0));
        }
        all += w; sum += w * t; lx += w * t * cx; ly += w * t * cy;
      }
      const l = Math.hypot(lx, ly) || 1;
      return [sum / all, lx / l, ly / l];
    };

    const next = [];
    for (const bud of buds) {
      const from = nodes[bud.n];
      if (from.d !== Infinity) continue;
      const [light, lx, ly] = look(from.x, from.y);
      const need = bud.order === 0 ? 0.02 : 0.2 + 0.035 * bud.order;
      if (light < need) {
        if (++bud.wait < 3) next.push(bud);
        continue;
      }
      bud.wait = 0;
      const slow = 1 / (1 + Math.pow(year / 24, 2));
      const reach = (bud.order === 0 ? 14.5 : 16.5 - bud.order) * (0.35 + 0.65 * light) * (0.35 + 0.65 * slow);
      let at = bud.n, dx = bud.dx, dy = bud.dy;
      for (let k = 0; k < 2; k++) {
        const wob = (luck(seed, bud.id, year * 4 + k) - 0.5) * 0.5;
        const pull = 0.32, up = bud.order === 0 ? 0.22 : 0;
        let nx = dx + pull * lx - wob * dy, ny = dy + pull * ly + up + wob * dx;
        let l = Math.hypot(nx, ny); nx /= l; ny /= l;
        const a = nodes[at];
        // If something is in the way, turn, by as little as will do.
        let ok = false;
        for (const turn of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2]) {
          const c = Math.cos(turn), s = Math.sin(turn);
          const tx = nx * c - ny * s, ty = nx * s + ny * c;
          const px = a.x + tx * reach, py = a.y + ty * reach;
          if (py > (bud.order ? 8 : 1) && !inside(solids, px, py, 5)) { dx = tx; dy = ty; ok = true; break; }
        }
        if (!ok) break;
        nodes.push({ p: at, x: a.x + dx * reach, y: a.y + dy * reach, b: year - 0.5 + k * 0.5, d: Infinity });
        at = nodes.length - 1;
        if (bud.order < 4 && nodes[at].y > 90) {
          bud.side = -bud.side;
          const id = (Math.imul(bud.id, 31) + year * 2 + k) | 0;
          if (luck(seed, id, 1) < 0.62) {
            const ang = bud.side * (0.75 + 0.4 * luck(seed, id, 2));
            const c = Math.cos(ang), s = Math.sin(ang);
            next.push({ n: at, dx: dx * c - dy * s, dy: dx * s + dy * c, order: bud.order + 1, id, wait: 0, side: bud.side });
          }
        }
      }
      if (at !== bud.n) next.push({ ...bud, n: at, dx, dy });
    }
    buds = next;

    // A twig that has had no live bud for a while drops off.
    tips.clear();
    for (const b of buds)
      for (let i = b.n; i >= 0 && !tips.has(i); i = nodes[i].p) tips.set(i, 1);
    for (let i = 1; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.d !== Infinity) continue;
      if (nodes[n.p].d !== Infinity) { n.d = nodes[n.p].d; continue; }
      if (!tips.has(i)) n.quiet = (n.quiet || 0) + 1; else n.quiet = 0;
      if (n.quiet > 5 && n.y > 0) n.d = year;
    }
  }
  for (const n of nodes) { n.x /= K; n.y /= K; }
  return nodes;
}

// How thick each piece is in a given year: a branch is as big as the twigs it feeds.
export function widths(nodes, t) {
  const w = new Float32Array(nodes.length);
  for (let i = nodes.length - 1; i > 0; i--) {
    const n = nodes[i];
    if (n.b > t || n.d <= t) continue;
    w[i] = Math.max(w[i], 0) + 0.32;
    w[n.p] += w[i];
  }
  for (let i = 0; i < w.length; i++) if (w[i]) w[i] = 0.42 * Math.pow(w[i], 0.5);
  return w;
}
