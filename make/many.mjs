// On many shuffled streets: can every single wrong choice be seen, and does every tree live?
import { growTree } from '../docs/grow.js';
import { seeds, solidsFor, treeX, order, PLOTS } from '../docs/street.js';
const shuffle = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cells = t => new Set(t.filter(n => n.d === Infinity).map(n => `${Math.round(n.x / 6)},${Math.round(n.y / 6)}`));
const apart = (A, B) => { let both = 0; for (const c of A) if (B.has(c)) both++; return Math.round(100 * (1 - both / (A.size + B.size - both))); };
const many = +process.argv[2] || 10, low = [];
let least = Infinity;
for (let n = 0; n < many; n++) {
  const street = shuffle(order).slice(0, PLOTS), luck = shuffle(seeds);
  const grow = (i, st) => cells(growTree(luck[i], treeX(i), solidsFor(i, st)));
  const real = seeds.map((_, i) => grow(i, street));
  least = Math.min(least, ...real.map(r => r.size));
  street.forEach((k, j) => { for (const o of order) if (o !== k) {
    const st = [...street]; st[j] = o;
    low.push([Math.max(apart(real[j], grow(j, st)), apart(real[j + 1], grow(j + 1, st))), k, o, j + 1]);
  } });
}
low.sort((a, b) => a[0] - b[0]);
console.log(many, 'streets,', low.length, 'wrong choices. Smallest tree:', least, 'cells. Hardest to see:');
for (const l of low.slice(0, 8)) console.log(`${l[0]}% ${l[1]} taken for ${l[2]}, plot ${l[3]}`);
