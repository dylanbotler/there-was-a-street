// How big is each real tree, and how far does each wrong choice move its neighbours?
import { growTree } from '../docs/grow.js';
import { seeds, solidsFor, treeX, truth, order } from '../docs/street.js';
const alive = t => t.filter(n => n.d === Infinity);
const cells = t => new Set(alive(t).map(n => `${Math.round(n.x / 6)},${Math.round(n.y / 6)}`));
const apart = (a, b) => { const A = cells(a), B = cells(b); let both = 0; for (const c of A) if (B.has(c)) both++; return Math.round(100 * (1 - both / (A.size + B.size - both))); };
const grow = (i, st) => growTree(seeds[i], treeX(i), solidsFor(i, st));
const real = seeds.map((_, i) => grow(i, truth));
real.forEach((t, i) => console.log('tree', i + 1, 'alive', alive(t).length, 'of', t.length, 'top', Math.round(Math.max(...alive(t).map(n => n.y)))));
truth.forEach((k, j) => {
  const row = order.filter(o => o !== k).map(o => { const st = [...truth]; st[j] = o; return `${o} ${apart(real[j], grow(j, st))}/${apart(real[j + 1], grow(j + 1, st))}`; });
  console.log(`plot ${j + 1} ${k}:`, row.join('  '));
});
