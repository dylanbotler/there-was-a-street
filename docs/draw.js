// Draws the buildings and the ground. Heights go up from the ground, so y is negated here.

const PENCIL = { wall: '#ebe6dd', roof: '#cbc4bd', line: '#77727a', glass: '#faf8f3' };
const PAINT = {
  cottage: { wall: '#f1e6d2', roof: '#8d4d3d', line: '#54332d', glass: '#ffdf85' },
  house: { wall: '#b96f55', roof: '#4c4858', line: '#4b2c28', glass: '#ffdf85' },
  hoarding: { wall: '#3f6d75', roof: '#3f6d75', line: '#22383f', glass: '#fbeecb' },
  tank: { wall: '#8199a4', roof: '#5b6d7b', line: '#34424d', glass: '#ffdf85' },
  chapelL: { wall: '#d0bb9b', roof: '#5a576c', line: '#4a4048', glass: '#ffdf85' },
  chapelR: { wall: '#d0bb9b', roof: '#5a576c', line: '#4a4048', glass: '#ffdf85' },
};

// A building is in pencil while it is a guess, and painted once it is known.
export function drawThing(g, k, x, painted) {
  if (k === 'nothing') return;
  const { wall, roof, line, glass } = painted ? PAINT[k] : PENCIL;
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
    g.fillStyle = line; g.font = '600 25px "Barlow Sign", sans-serif'; g.textAlign = 'center';
    g.fillText('You could', 0, -160); g.fillText('be home by now', 0, -131);
  } else if (k === 'tank') {
    pole(-58, 0, -46, 168); pole(58, 0, 46, 168); pole(-54, 50, 48, 140); pole(54, 50, -48, 140);
    box(-70, 168, 140, 80, wall); poly(roof, [-74, 248], [74, 248], [0, 272]);
  } else {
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

const luck = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// The backs of the next street along. You couldn't see them before.
export function drawFar(g, from, to) {
  for (let i = Math.floor(from / 52); i * 52 < to; i++) {
    const x = i * 52, h = 30 + Math.floor(luck(Math.floor(i / 3)) * 3) * 5;
    g.fillStyle = '#c9cccd';
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, -h); g.lineTo(x + 7, -h - 13); g.lineTo(x + 45, -h - 13); g.lineTo(x + 52, -h); g.lineTo(x + 52, 0); g.fill();
    g.fillRect(x + 36, -h - 23, 8, 12);
    g.fillStyle = '#dcdcd9';
    for (const a of [10, 31]) g.fillRect(x + a, -h + 7, 9, 11);
  }
}

// Bare earth, then the pavement. Every plot has the same amount of rubble, so it gives nothing away.
export const DEEP = 36;
export function drawGround(g, from, to, plots, summer) {
  const w = to - from;
  g.fillStyle = '#8d8077'; g.fillRect(from, 0, w, 22);
  if (summer) { g.save(); g.globalAlpha = summer; g.fillStyle = '#7f9150'; g.fillRect(from, 0, w, 22); g.restore(); }
  g.fillStyle = '#c2beb7'; g.fillRect(from, 20, w, 12);
  g.fillStyle = '#9b978f'; g.fillRect(from, 31, w, 5);
  g.fillStyle = '#a5a199';
  for (let x = Math.floor(from / 40) * 40; x < to; x += 40) g.fillRect(x, 20, 1, 11);
  g.save();
  g.globalAlpha = 1 - summer;
  plots.forEach((px, j) => {
    for (let n = 0; n < 34; n++) {
      const q = j * 100 + n, mid = (luck(q) + luck(q + 0.3)) / 2;
      const s = 3 + 5 * luck(q + 0.5);
      g.save();
      g.translate(px + (mid - 0.5) * 168, -2 + 17 * luck(q + 0.7));
      g.rotate(luck(q + 0.9) * 3);
      g.fillStyle = ['#a35f4b', '#b5735c', '#77706c', '#cfc6ba'][n % 4];
      g.fillRect(-s, -s / 3, s * 2, s * 0.8);
      g.restore();
    }
  });
  g.restore();
}

// Two pegs and a string round the plot you're working on.
export function drawPegs(g, x) {
  g.save();
  g.strokeStyle = '#bf4520'; g.lineCap = 'round';
  g.lineWidth = 4; g.beginPath();
  for (const a of [-88, 88]) { g.moveTo(x + a, 6); g.lineTo(x + a, -13); }
  g.stroke();
  g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 88, -9); g.quadraticCurveTo(x, -5, x + 88, -9); g.stroke();
  g.restore();
}
