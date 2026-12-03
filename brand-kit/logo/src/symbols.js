// Explores other symbols in place of the plus as the arrow's head.
//   node src/symbols.js symbols          (run from brand-kit/logo)
//   node src/symbols.js symbols-travel   (travel-themed set)
// Every symbol is drawn around (0,0), fits a ~104 unit box like the plus, and is placed
// where the plus sits. "along" symbols point the way the arc travels (down the right side).
const fs = require('fs'), path = require('path');
const { C, BASE, build, markup, f } = require('./variations.js');
const OUT = path.resolve(process.argv[2] || 'symbols');
const SET = path.basename(OUT);
fs.mkdirSync(OUT, { recursive: true });
for (const x of fs.readdirSync(OUT)) if (x.endsWith('.svg')) fs.unlinkSync(path.join(OUT, x));

const CORAL = C.coral, CORAL700 = '#C34230';

// Same centring as the kit, so the head sits exactly where the plus does.
const b0 = build(BASE).bbox;
const dx = 256 - (b0.l + b0.r) / 2, dy = 256 - (b0.t + b0.b) / 2;
const g = build({ ...BASE, cx: BASE.cx + dx, cy: BASE.cy + dy, py: BASE.py + dy });
const P = g.P;
// direction of travel at the head: the arc runs clockwise on screen, so at angle θ it heads (sin θ, cos θ)
const th = BASE.plusAng * Math.PI / 180;
const ALONG = Math.atan2(Math.cos(th), Math.sin(th)) * 180 / Math.PI;   // ≈ 100°, pointing down the right side
// "tip" symbols sit at the end of the arc itself, turned to the arc's heading there (≈ 60°)
const te = BASE.arcEnd * Math.PI / 180;
const TIP_ROT = Math.atan2(Math.cos(te), Math.sin(te)) * 180 / Math.PI;
const E = g.E, T = [Math.sin(te), Math.cos(te)];
const tipAt = d => [E[0] + T[0] * d, E[1] + T[1] * d];

const SYMBOLS = [
  ['plus', 'Plus (current)', 0,
    `<path d="M-52 0H52M0 -52V52" stroke="${CORAL}" stroke-width="36"/>`],
  // origin = the arc's end; shapes point along +x
  ['arrowhead', 'Arrowhead', { tip: 0 },
    `<path d="M0 -46L86 0L0 46Z" fill="${CORAL}"/>`],
  ['star', 'Star', 0, starPath(CORAL)],
  ['paper-plane', 'Paper plane', { tip: 0 },
    `<g transform="scale(1.25)"><path d="M96 -4L10 -44L32 2Z" fill="${CORAL}"/><path d="M96 -4L32 2L44 40Z" fill="${CORAL700}"/></g>`],
  ['plane', 'Plane (landing)', ALONG, planePath(CORAL)],
  ['plane-takeoff', 'Plane (taking off)', -45, planePath(CORAL)],
  ['heart', 'Heart (amore)', 0,
    `<path d="M0 44C-30 24 -52 4 -52 -18C-52 -36 -38 -48 -24 -48C-12 -48 -4 -41 0 -32C4 -41 12 -48 24 -48C38 -48 52 -36 52 -18C52 4 30 24 0 44Z" fill="${CORAL}"/>`],
  ['check', 'Check (approved)', 0,
    `<path d="M-42 0L-12 30L42 -30" stroke="${CORAL}" stroke-width="34" stroke-linejoin="miter" stroke-miterlimit="10"/>`],
  ['sparkle', 'Sparkle (guiding star)', 0,
    `<path d="M0 -54C5 -14 14 -5 54 0C14 5 5 14 0 54C-5 14 -14 5 -54 0C-14 -5 -5 -14 0 -54Z" fill="${CORAL}"/>`],
  ['sun', 'Sun', 0, sunPath(CORAL)],
  ['dot', 'Dot (destination)', 0,
    `<circle r="36" fill="${CORAL}"/>`],
  ['compass', 'Compass needle', 0,
    `<path d="M0 -56L28 0L0 56L-28 0Z" fill="${CORAL}"/><path d="M0 -56L28 0H-28Z" fill="${CORAL700}"/>`],
];

// Travel-themed heads, all drawn around (0,0) inside roughly a 108 unit box.
const rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
const circ = (cx, cy, r) => `M${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}A${r} ${r} 0 1 0 ${cx - r} ${cy}Z`;
const fillEO = d => `<path d="${d}" fill="${CORAL}" fill-rule="evenodd"/>`;
const TRAVEL = [
  ['suitcase', 'Suitcase', 0, fillEO(
    rr(-50, -26, 100, 70, 10) + rr(-28, -26, 7, 70, 0) + rr(21, -26, 7, 70, 0) +
    rr(-22, -48, 44, 26, 8) + rr(-12, -38, 24, 16, 3))],
  ['passport', 'Passport', 0, fillEO(
    rr(-38, -54, 76, 108, 9) + circ(0, -10, 22) + circ(0, -10, 13) + rr(-20, 26, 40, 7, 3))],
  ['globe', 'Globe', 0,
    `<g stroke="${CORAL}" stroke-width="10"><circle r="45"/><ellipse rx="19" ry="45"/><path d="M-45 0H45M-38 -24H38M-38 24H38"/></g>`],
  ['plane-side', 'Plane (side view)', -24, '<g transform="scale(1.15)">' + fillEO(
    'M-50 -2H32C46 -2 56 4 56 9C56 14 46 16 34 16H-44Z' +
    'M-50 -2L-56 -30H-45L-30 -2Z' + 'M-10 4H14L-8 38H-22Z' + 'M2 -2H16L4 -22H-6Z') + '</g>'],
  ['balloon', 'Hot air balloon', 0, fillEO(
    'M0 -56C30 -56 44 -34 44 -14C44 6 24 20 13 30H-13C-24 20 -44 6 -44 -14C-44 -34 -30 -56 0 -56Z' +
    'M0 -56C14 -42 15 10 5 30H-5C-15 10 -14 -42 0 -56Z' + rr(-11, 38, 22, 16, 3)) +
    `<path d="M-11 30L-9 38M11 30L9 38" stroke="${CORAL}" stroke-width="4"/>`],
  ['sailboat', 'Sailboat', 0, fillEO(
    'M-6 -56V18H-46Z' + 'M4 -40V18H38Z' + 'M-54 26H54L38 50H-38Z')],
  ['palm', 'Palm tree', 0,
    `<path d="M8 54Q6 16 -2 -14" stroke="${CORAL}" stroke-width="13" stroke-linecap="round"/>` + fillEO(
    'M-2 -16Q-24 -50 -56 -30Q-30 -34 -2 -10Z' + 'M-2 -16Q24 -52 54 -34Q24 -34 -2 -10Z' +
    'M-4 -14Q-44 -22 -52 8Q-32 -10 -2 -8Z' + 'M0 -14Q40 -22 50 8Q30 -10 0 -8Z' + 'M-4 -16Q-8 -46 8 -56Q2 -40 2 -14Z')],
  ['mountain', 'Mountains', 0, fillEO(
    'M-56 44L-16 -32L4 4L22 -18L56 44Z' + 'M-16 -32L-5 -11L-11 -15L-18 -7L-25 -14Z') +
    `<circle cx="30" cy="-42" r="11" fill="${CORAL}"/>`],
  ['ticket', 'Boarding pass', -18, fillEO(
    'M-44 -30H44Q52 -30 52 -22V-10A10 10 0 0 0 52 10V22Q52 30 44 30H-44Q-52 30 -52 22V10A10 10 0 0 0 -52 -10V-22Q-52 -30 -44 -30Z' +
    rr(16, -22, 5, 9, 2) + rr(16, -5, 5, 9, 2) + rr(16, 12, 5, 9, 2) + rr(-36, -12, 38, 7, 3) + rr(-36, 4, 26, 7, 3))],
  ['luggage-tag', 'Luggage tag', -30, fillEO(
    'M-18 -30H44Q52 -30 52 -22V22Q52 30 44 30H-18L-50 6V-6Z' + circ(-30, 0, 8) + rr(-4, -12, 42, 7, 3) + rr(-4, 4, 30, 7, 3))],
  ['camera', 'Camera', 0, fillEO(
    rr(-52, -28, 104, 74, 12) + 'M-22 -28L-14 -42H14L22 -28Z' + circ(0, 9, 24) + circ(0, 9, 14))],
  ['compass-rose', 'Compass rose', 0,
    `<path d="M0 -56L9 -9L56 0L9 9L0 56L-9 9L-56 0L-9 -9Z" fill="${CORAL}"/><path d="M0 -56L9 -9L0 0ZM56 0L9 9L0 0ZM0 56L-9 9L0 0ZM-56 0L-9 -9L0 0Z" fill="${CORAL700}"/><path d="M24 -24L4 -4L-24 24L-4 4Z M-24 -24L-4 4L24 24L4 -4Z" fill="${CORAL}" opacity=".55"/>`],
  ['beach', 'Sun and sea', 0,
    `<path d="M-30 -2A30 30 0 0 1 30 -2Z" fill="${CORAL}"/><path d="M-52 18q13 -10 26 0t26 0t26 0t26 0M-52 40q13 -10 26 0t26 0t26 0t26 0" stroke="${CORAL}" stroke-width="9" stroke-linecap="round"/>`],
  ['flag', 'Flag (arrived)', 0, fillEO(
    rr(-30, -54, 9, 96, 3) + 'M-21 -52L48 -32L-21 -10Z')],
];
const SETS = { symbols: SYMBOLS, 'symbols-travel': TRAVEL };

// top-view plane pointing right (+x)
function planePath(fill) {
  return `<path transform="scale(1.15)" d="M52 0C52 -5 48 -8 40 -8H8L-12 -50H-26L-14 -8H-34L-44 -24H-52L-46 0L-52 24H-44L-34 8H-14L-26 50H-12L8 8H40C48 8 52 5 52 0Z" fill="${fill}"/>`;
}
function starPath(fill) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 23 : 54, a = -Math.PI / 2 + i * Math.PI / 5;
    return f(Math.cos(a) * r) + " " + f(Math.sin(a) * r + 4);
  });
  return `<path d="M${pts.join("L")}Z" fill="${fill}" stroke="${fill}" stroke-width="6" stroke-linejoin="round"/>`;
}
function sunPath(fill) {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
    return `M${f(c * 36)} ${f(s * 36)}L${f(c * 52)} ${f(s * 52)}`;
  }).join('');
  return `<circle r="24" fill="${fill}"/><path d="${rays}" stroke="${fill}" stroke-width="11" stroke-linecap="round"/>`;
}

function write(file, title, rot, head, pal) {
  const at = typeof rot === 'object' ? tipAt(rot.tip) : P;
  if (typeof rot === 'object') rot = TIP_ROT;
  const { body } = markup({ arc: pal.arc, v: pal.v, plus: pal.plus }, file);
  const placed = `<g id="head" transform="translate(${f(at[0])} ${f(at[1])})${rot ? ` rotate(${f(rot)})` : ''}">${head}</g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="${title}">
  <title>${title}</title>
  <g id="icon" fill="none">
    ${body.replace(/<path id="plus"[^>]*\/>/, placed)}
  </g>
</svg>
`;
  fs.writeFileSync(path.join(OUT, file + '.svg'), svg);
}

const items = [];
(SETS[SET] || SYMBOLS).forEach(([key, label, rot, head], i) => {
  const file = `${String(i + 1).padStart(2, '0')}-${key}`;
  write(file, `Vizamore mark: ${label}`, rot, head, { arc: C.sky, v: C.deep, plus: CORAL });
  items.push({ file: `${SET}/${file}.svg`, label, bg: null });
});
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(items, null, 2));
console.log(items.map(i => i.file).join('\n'), '\nheading', f(ALONG));
