import { growTree, widths, YEARS } from './grow.js';
import { things, order, truth, seeds, solidsFor, treeX, plotX, WIDTH, TREES, PLOTS } from './street.js';

const $ = id => document.getElementById(id);
const canvas = $('view'), g = canvas.getContext('2d');
const TOP = 345, DEEP = 22, HEIGHT = TOP + DEEP;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const guess = Array(PLOTS).fill('nothing');
const real = seeds.map((s, i) => growTree(s, treeX(i), solidsFor(i, truth)));
const tried = Array(TREES).fill(null); // the trees grown beside the guess
const right = Array(TREES).fill(false);
let year = YEARS, leaf = 0, lights = 0, done = false, busy = false;

const same = (a, b) => a.length === b.length && a.every((n, i) => n.x === b[i].x && n.y === b[i].y && n.d === b[i].d);

function drawTree(nodes, t, colour, alpha) {
  const w = widths(nodes, t), paths = new Map();
  for (let i = 1; i < nodes.length; i++) {
    if (!w[i]) continue;
    const n = nodes[i], p = nodes[n.p], k = Math.max(1, Math.round(w[i] * 3));
    if (!paths.has(k)) paths.set(k, new Path2D());
    paths.get(k).moveTo(p.x, -p.y);
    paths.get(k).lineTo(n.x, -n.y);
  }
  g.save();
  g.globalAlpha = alpha; g.strokeStyle = colour; g.lineCap = 'round';
  for (const [k, path] of paths) { g.lineWidth = k / 3; g.stroke(path); }
  g.restore();
}

const GREENS = ['#6f8f3f', '#86a34a', '#557a3a', '#9cb35a'];
function drawLeaves(nodes, much) {
  g.save();
  g.globalAlpha = 0.8;
  nodes.forEach((n, i) => {
    if (n.d !== Infinity || n.b < YEARS - 5) return;
    g.fillStyle = GREENS[i % 4];
    g.beginPath();
    g.arc(n.x + (i % 5) - 2, -n.y + (i % 3) - 1, much * (1.6 + (i % 7) * 0.3), 0, 7);
    g.fill();
  });
  g.restore();
}

// Buildings: drawn in pencil while they are guesses, painted once they are known.
function drawThing(k, x, lit) {
  const wall = lit ? '#dcae83' : '#e6dcc8', roof = lit ? '#a65b41' : '#d5c8ae', line = lit ? '#6d4334' : '#a4977f';
  const glass = lit ? '#ffe08a' : '#f6efdf';
  g.save();
  g.translate(x, 0); g.lineWidth = 1.5; g.strokeStyle = line; g.lineJoin = 'round';
  const box = (a, b, w, h, c) => { g.fillStyle = c; g.beginPath(); g.rect(a, -b - h, w, h); g.fill(); g.stroke(); };
  const poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([a, b]) => g.lineTo(a, -b)); g.closePath(); g.fill(); g.stroke(); };
  const pole = (a, b, c, d) => { g.beginPath(); g.moveTo(a, -b); g.lineTo(c, -d); g.lineWidth = 4; g.stroke(); g.lineWidth = 1.5; };
  if (k === 'cottage') {
    box(48, 80, 14, 36, roof); box(-84, 0, 168, 62, wall);
    poly(roof, [-92, 62], [92, 62], [58, 104], [-58, 104]);
    box(-12, 0, 24, 42, roof); box(-62, 22, 28, 24, glass); box(34, 22, 28, 24, glass);
  } else if (k === 'house') {
    box(-84, 0, 168, 236, wall); poly(roof, [-88, 236], [88, 236], [46, 264], [-46, 264]);
    for (let r = 0; r < 4; r++) for (const a of [-62, -14, 34]) if (r || a !== -14) box(a, 20 + r * 54, 28, 32, glass);
    box(-14, 0, 28, 46, roof);
  } else if (k === 'hoarding') {
    pole(-66, 0, -66, 104); pole(0, 0, 0, 104); pole(66, 0, 66, 104);
    box(-92, 104, 184, 102, wall); box(-84, 112, 168, 86, glass);
    g.fillStyle = line; g.font = 'italic 20px Georgia, serif'; g.textAlign = 'center';
    g.fillText('You could', 0, -158); g.fillText('be home by now', 0, -132);
  } else if (k === 'tank') {
    pole(-58, 0, -46, 168); pole(58, 0, 46, 168); pole(-54, 50, 48, 140); pole(54, 50, -48, 140);
    box(-70, 168, 140, 80, wall); poly(roof, [-74, 248], [74, 248], [0, 272]);
  } else if (k === 'chapelL' || k === 'chapelR') {
    const m = k === 'chapelR' ? -1 : 1;
    const at = (a, w) => m > 0 ? a : -a - w;
    box(at(-34, 126), 0, 126, 56, wall);
    poly(roof, [-34 * m, 56], [94 * m, 56], [82 * m, 86], [-34 * m, 86]);
    for (const a of [-14, 20, 54]) box(at(a, 16), 16, 16, 28, glass);
    box(at(-92, 58), 0, 58, 218, wall); poly(roof, [-95 * m, 218], [-31 * m, 218], [-63 * m, 256]);
    box(at(-74, 22), 160, 22, 34, glass); box(at(-75, 24), 0, 24, 44, roof);
  }
  g.restore();
}

function draw() {
  const w = canvas.clientWidth, dpr = window.devicePixelRatio || 1, scale = w / WIDTH;
  const pw = Math.round(w * dpr), ph = Math.round(w * dpr * HEIGHT / WIDTH);
  if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
  g.setTransform(scale * dpr, 0, 0, scale * dpr, 0, TOP * scale * dpr);
  g.clearRect(0, -TOP, WIDTH, HEIGHT);
  guess.forEach((k, j) => drawThing(k, plotX(j), false));
  if (lights) { g.globalAlpha = lights; guess.forEach((k, j) => drawThing(k, plotX(j), true)); g.globalAlpha = 1; }
  g.strokeStyle = '#8c8069'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(0, 1); g.lineTo(WIDTH, 1); g.stroke();
  for (let i = 0; i < TREES; i++) {
    const t = tried[i], growing = t && !right[i];
    // While yours grows it goes over the real tree; afterwards the real one is on top, as the thing to read.
    if (t && (growing || year < YEARS)) {
      drawTree(real[i], YEARS, '#cbc4b5', 1);
      drawTree(t, year, '#c9603f', 1);
      if (year >= YEARS && leaf) drawTree(real[i], YEARS, '#252433', leaf);
    } else drawTree(real[i], YEARS, '#252433', 1);
    if (right[i] && year >= YEARS && leaf) drawLeaves(real[i], leaf);
  }
}

const run = (ms, step) => new Promise(end => {
  if (calm.matches) { step(1); draw(); return end(); }
  const t0 = performance.now();
  const tick = now => {
    const t = Math.min(1, Math.max(0, (now - t0) / ms));
    step(t); draw();
    t < 1 ? requestAnimationFrame(tick) : end();
  };
  requestAnimationFrame(tick);
});

const WORDS = ['None', 'One', 'Two', 'Three', 'Four', 'Five'];
const ENDINGS = [
  'The tall house.',
  'Nothing. There was always a gap here.',
  'The chapel.',
  'The billboard.',
  'The cottage.',
];

$('grow').onclick = async () => {
  if (busy || done) return;
  busy = true;
  for (const el of document.querySelectorAll('select, #grow')) el.disabled = true;
  $('say').textContent = 'Thirty-six years go by.';
  await new Promise(go => requestAnimationFrame(() => setTimeout(go)));
  leaf = 0; right.fill(false); year = 0;
  for (let i = 0; i < TREES; i++) tried[i] = growTree(seeds[i], treeX(i), solidsFor(i, guess));
  await run(6500, t => { year = t * YEARS; });
  for (let i = 0; i < TREES; i++) right[i] = same(tried[i], real[i]);
  const n = right.filter(Boolean).length;
  await run(1400, t => { leaf = t; });
  busy = false;
  if (n === TREES) return finish();
  for (const el of document.querySelectorAll('select, #grow')) el.disabled = false;
  $('grow').focus({ preventScroll: true });
  $('say').textContent = n === 0
    ? 'None of them came out as you found them. The red trees are yours, the dark ones are real.'
    : `${WORDS[n]} of the six came out just as you found ${n === 1 ? 'it' : 'them'}, and ${n === 1 ? 'is' : 'are'} in leaf. Where you can see red, something beside that tree is wrong.`;
};

async function finish() {
  done = true;
  $('say').textContent = 'That was the street.';
  $('grow').hidden = true;
  $('say').tabIndex = -1;
  $('say').focus({ preventScroll: true });
  await run(2200, t => { lights = t; });
  document.querySelectorAll('.plot').forEach((el, j) => { el.textContent = ENDINGS[j]; });
  canvas.setAttribute('aria-label', 'Six trees in leaf, with the street back between them: a tall house, a gap, a chapel with its tower on the right, a billboard on legs and a cottage');
}

for (let j = 0; j < PLOTS; j++) {
  const box = document.createElement('div');
  box.className = 'plot';
  box.style.left = `${100 * plotX(j) / WIDTH}%`;
  const s = document.createElement('select');
  s.setAttribute('aria-label', `Plot ${j + 1} of ${PLOTS}`);
  for (const k of order) s.add(new Option(things[k].name, k));
  s.value = 'nothing';
  s.onchange = () => {
    guess[j] = s.value;
    for (const i of [j, j + 1]) { tried[i] = null; right[i] = false; }
    draw();
  };
  box.append(s);
  $('plots').append(box);
}
new ResizeObserver(draw).observe(canvas);
draw();
