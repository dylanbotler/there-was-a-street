import { growTree, widths, YEARS } from './grow.js';
import { things, order, truth, seeds, solidsFor, treeX, plotX, WIDTH, TREES, PLOTS } from './street.js';
import { drawThing, drawFar, drawGround, drawPegs, DEEP } from './draw.js';

const $ = id => document.getElementById(id);
const canvas = $('view'), g = canvas.getContext('2d');
const TOP = 332, HEIGHT = TOP + DEEP;
const INK = '#252433', FAINT = '#b3b5b8', MINE = '#c9502c';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const plotXs = Array.from({ length: PLOTS }, (_, j) => plotX(j));

let street = truth, luck = seeds, real, tries;
let guess, tried, right, year, leaf, lights, done, busy = false, at = 0;

function begin() {
  real = luck.map((s, i) => growTree(s, treeX(i), solidsFor(i, street)));
  guess = Array(PLOTS).fill('nothing');
  tried = Array(TREES).fill(null); // the trees grown beside the guess
  right = Array(TREES).fill(false);
  year = YEARS; leaf = lights = tries = 0; done = false;
}

const same = (a, b) => a.length === b.length && a.every((n, i) => n.x === b[i].x && n.y === b[i].y && n.d === b[i].d);

const grown = new WeakMap(); // full-size trees are drawn often and never change
function treePaths(nodes, t) {
  if (t >= YEARS && grown.has(nodes)) return grown.get(nodes);
  const w = widths(nodes, t), paths = new Map();
  for (let i = 1; i < nodes.length; i++) {
    if (!w[i]) continue;
    const n = nodes[i], p = nodes[n.p], k = Math.max(1, Math.round(w[i] * 3));
    if (!paths.has(k)) paths.set(k, new Path2D());
    paths.get(k).moveTo(p.x, -p.y);
    paths.get(k).lineTo(n.x, -n.y);
  }
  if (t >= YEARS) grown.set(nodes, paths);
  return paths;
}
function drawTree(nodes, t, colour, alpha) {
  g.save();
  g.globalAlpha = alpha; g.strokeStyle = colour; g.lineCap = 'round';
  for (const [k, path] of treePaths(nodes, t)) { g.lineWidth = k / 3; g.stroke(path); }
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

function draw() {
  // As wide as the window, unless that would push the choices off the bottom.
  const w = canvas.clientWidth, dpr = window.devicePixelRatio || 1;
  const scale = Math.min(w / WIDTH, Math.max(300, innerHeight - 345) / HEIGHT);
  const side = (w / scale - WIDTH) / 2, h = Math.round(HEIGHT * scale);
  const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw; canvas.height = ph; canvas.style.height = `${h}px`;
    plots.forEach((el, j) => { el.style.left = `${(side + plotX(j)) * scale}px`; el.style.width = `${188 * scale}px`; });
  }
  g.setTransform(scale * dpr, 0, 0, scale * dpr, side * scale * dpr, TOP * scale * dpr);
  g.clearRect(-side, -TOP, WIDTH + 2 * side, HEIGHT);
  drawFar(g, -side, WIDTH + side);
  drawGround(g, -side, WIDTH + side, plotXs, lights);
  if (!busy && !done) drawPegs(g, plotX(at));
  guess.forEach((k, j) => drawThing(g, k, plotX(j), false));
  if (lights) { g.globalAlpha = lights; guess.forEach((k, j) => drawThing(g, k, plotX(j), true)); g.globalAlpha = 1; }
  for (let i = 0; i < TREES; i++) {
    const t = tried[i], growing = t && !right[i];
    // While yours grows it goes over the real tree; afterwards the real one is on top, as the thing to read.
    if (t && (growing || year < YEARS)) {
      drawTree(real[i], YEARS, FAINT, 1);
      drawTree(t, year, MINE, 1);
      if (year >= YEARS && leaf) drawTree(real[i], YEARS, INK, leaf);
    } else drawTree(real[i], YEARS, INK, 1);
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

// The controls: five plots in the picture, and a tray of things to put on them.
const plots = plotXs.map((_, j) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'plot';
  b.append(document.createElement('span'));
  b.onclick = () => { at = j; show(); };
  $('plots').append(b);
  return b;
});

const picture = (c, k, w, h) => {
  const d = window.devicePixelRatio || 1, p = c.getContext('2d'), s = Math.min(h / 282, w / 200);
  c.width = w * d; c.height = h * d;
  p.setTransform(s * d, 0, 0, s * d, w * d / 2, (h - 3) * d);
  if (k === 'nothing') {
    p.strokeStyle = '#a9a6ad'; p.lineWidth = 5; p.setLineDash([14, 11]); p.strokeRect(-84, -150, 168, 150);
  } else drawThing(p, k, 0, false);
};
const cards = order.map(k => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'card'; b.dataset.k = k;
  b.append(document.createElement('canvas'), things[k].name);
  b.onclick = () => put(k, at);
  b.onpointerdown = e => { if (e.pointerType === 'mouse' && e.button === 0 && !busy) drag(k, e); };
  $('tray').append(b);
  return b;
});
const paintCards = () => cards.forEach(b => {
  const c = b.firstChild;
  if (c.clientWidth) picture(c, b.dataset.k, c.clientWidth, c.clientHeight);
});

function put(k, j) {
  if (busy || done) return;
  at = j;
  if (guess[j] !== k) {
    guess[j] = k;
    for (const i of [j, j + 1]) { tried[i] = null; right[i] = false; }
  }
  show();
}

// With a mouse you can also drag a thing from the tray onto a plot.
function drag(k, start) {
  let ghost = null, over = -1;
  const move = e => {
    if (!ghost) {
      if (Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) < 8) return;
      ghost = document.createElement('canvas'); ghost.id = 'ghost';
      document.body.append(ghost); picture(ghost, k, 110, 70);
    }
    ghost.style.left = `${e.clientX}px`; ghost.style.top = `${e.clientY}px`;
    over = plots.findIndex(b => { const r = b.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; });
    plots.forEach((b, j) => b.classList.toggle('over', j === over));
  };
  const stop = e => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop);
    plots.forEach(b => b.classList.remove('over'));
    if (ghost) ghost.remove();
    if (ghost && over >= 0 && e.type === 'pointerup') put(k, over);
  };
  addEventListener('pointermove', move); addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
  start.preventDefault();
}

const ENDINGS = {
  nothing: 'Nothing. There was always a gap here.',
  cottage: 'The cottage.', house: 'The tall house.', hoarding: 'The billboard.',
  tank: 'The water tower.', chapelL: 'The chapel.', chapelR: 'The chapel.',
};

function show() {
  plots.forEach((b, j) => {
    const name = things[guess[j]].name;
    b.disabled = busy || done;
    b.setAttribute('aria-pressed', !busy && !done && j === at);
    b.setAttribute('aria-label', `Plot ${j + 1} of ${PLOTS}: ${done ? ENDINGS[guess[j]] : name}`);
    b.firstChild.textContent = done ? ENDINGS[guess[j]] : name;
  });
  cards.forEach(b => { b.disabled = busy; b.setAttribute('aria-pressed', !busy && b.dataset.k === guess[at]); });
  $('grow').disabled = busy;
  if (!busy) $('grow').textContent = 'Grow the trees again';
  $('tray').hidden = $('grow').hidden = done;
  $('again').hidden = !done;
  document.body.classList.toggle('summer', done);
  draw();
}

const WORDS = ['None', 'One', 'Two', 'Three', 'Four', 'Five'];
$('grow').onclick = async () => {
  if (busy || done) return;
  busy = true; tries++;
  leaf = 0; right.fill(false); tried.fill(null);
  show();
  $('scroll').scrollIntoView({ block: 'nearest' });
  $('say').textContent = 'Thirty-six years go by.';
  await new Promise(go => requestAnimationFrame(() => setTimeout(go)));
  year = 0;
  for (let i = 0; i < TREES; i++) tried[i] = growTree(luck[i], treeX(i), solidsFor(i, guess));
  await run(6500, t => { year = t * YEARS; $('grow').textContent = `Year ${Math.max(1, Math.ceil(year))}`; });
  for (let i = 0; i < TREES; i++) right[i] = same(tried[i], real[i]);
  const n = right.filter(Boolean).length;
  await run(1400, t => { leaf = t; });
  busy = false;
  if (n === TREES) return finish();
  show();
  $('grow').focus({ preventScroll: true });
  $('say').textContent = n === 0
    ? 'None of them came out as you found them. The red trees are yours, the dark ones are real.'
    : `${WORDS[n]} of the six came out just as you found ${n === 1 ? 'it' : 'them'}, and ${n === 1 ? 'is' : 'are'} in leaf. Where you can see red, something beside that tree is wrong.`;
};

async function finish() {
  done = true;
  show();
  $('say').textContent = `That was the street. It only took you ${YEARS * tries} years.`;
  $('say').tabIndex = -1;
  $('say').focus({ preventScroll: true });
  canvas.setAttribute('aria-label', `Six trees in leaf, with the street back between them. Left to right: ${street.map(k => things[k].name.toLowerCase()).join('; ')}.`);
  await run(2200, t => { lights = t; });
}

const shuffle = list => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const EMPTY = canvas.getAttribute('aria-label');
$('again').onclick = () => {
  street = shuffle(order).slice(0, PLOTS); luck = shuffle(seeds);
  begin(); at = 0;
  canvas.setAttribute('aria-label', EMPTY);
  $('say').textContent = 'A different street, pulled down the same winter.';
  $('scroll').scrollLeft = 0;
  show(); paintCards();
  plots[0].focus({ preventScroll: true });
};

begin();
show();
const fit = () => { draw(); paintCards(); };
new ResizeObserver(fit).observe(canvas);
addEventListener('resize', fit);
if (document.fonts) document.fonts.load('600 25px "Barlow Sign"').then(fit);
