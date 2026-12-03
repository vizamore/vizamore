// Orbit take on the mark: a tapered flight path starts behind the pin on the left, swings round
// in front of the V and curls up into the gap between the arc and the V's right arm, where a
// plane replaces the plus.   node src/orbit.js   (run from brand-kit/logo)
const fs = require('fs'), path = require('path');
const { C, BASE, build, markup, f } = require('./variations.js');
const WM = require('./wordmark.json');
const OUT = path.resolve(__dirname, '..', 'orbit');
fs.mkdirSync(OUT, { recursive: true });
for (const x of fs.readdirSync(OUT)) if (x.endsWith('.svg')) fs.unlinkSync(path.join(OUT, x));

const SKY300 = '#82C9E3', SKY400 = '#44AED4', SKY500 = C.sky, SKY700 = C.sky700;

// ---- pin geometry in markup()'s centred 512 space --------------------------
const b0 = build(BASE).bbox;
const dx0 = 256 - (b0.l + b0.r) / 2, dy0 = 256 - (b0.t + b0.b) / 2;
const G = build({ ...BASE, cx: BASE.cx + dx0, cy: BASE.cy + dy0, py: BASE.py + dy0 });
const P = G.P;                                   // where the plus sat: the gap between arc end and right arm

// ---- orbit centre line ------------------------------------------------------
// Catmull-Rom through these points. The first ones are hidden behind the arc's left side.
const PTS = [
  [140, 226], [110, 242], [88, 266], [96, 294], [146, 314], [236, 320],
  [320, 306], [374, 288], [394, 266], [P[0] + 16, P[1] + 42],
];
const BEHIND_UNTIL = 0.11;                        // share of the path drawn behind the pin
const MAX_W = 17, END_W = 8;                      // thickness: sharp start, fullest across the V, slim at the plane

function catmull(pts, n) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
const S = catmull(PTS, 24);
// arc-length parameter
const len = [0];
for (let i = 1; i < S.length; i++) len.push(len[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
const TOTAL = len[len.length - 1];
const width = u => u < 0.5 ? MAX_W * Math.sin(Math.PI * u) ** 0.8 : MAX_W - (MAX_W - END_W) * ((u - 0.5) / 0.5) ** 1.4;

// tapered ribbon between two arc-length fractions
function ribbon(u0, u1) {
  const L = [], R = [];
  for (let i = 0; i < S.length; i++) {
    const u = len[i] / TOTAL;
    if (u < u0 - 0.005 || u > u1 + 0.005) continue;
    const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)];
    const tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1;
    const nx = -ty / tl, ny = tx / tl, w = width(u) / 2;
    L.push([S[i][0] + nx * w, S[i][1] + ny * w]); R.push([S[i][0] - nx * w, S[i][1] - ny * w]);
  }
  const pts = [...L, ...R.reverse()];
  return 'M' + pts.map(p => `${f(p[0])} ${f(p[1])}`).join('L') + 'Z';
}
const BACK = ribbon(0, BEHIND_UNTIL), FRONT = ribbon(BEHIND_UNTIL, 1);

// ---- plane -----------------------------------------------------------------
// Top view, nose along +x, ~104 long: slim fuselage, swept wings and tailplane, two engines.
const PLANE = 'M52 0C52 -4 47 -6.5 40 -6.5H14L-8 -46H-21L-11 -6.5H-34L-44 -22H-52L-46 -4.5L-49 0L-46 4.5L-52 22H-44L-34 6.5H-11L-21 46H-8L14 6.5H40C47 6.5 52 4 52 0Z'
  + 'M2 -20H12C14 -20 15 -19 15 -17.5C15 -16 14 -15 12 -15H2Z'
  + 'M2 20H12C14 20 15 19 15 17.5C15 16 14 15 12 15H2Z';
const e1 = S[S.length - 1], e0 = S[S.length - 4];
const HEAD = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]);
const PLANE_K = 0.92;
const PLANE_AT = [e1[0] + Math.cos(HEAD) * 40 * PLANE_K, e1[1] + Math.sin(HEAD) * 40 * PLANE_K];

// horizontal balance: orbit's left edge to the plane/orbit's right edge
const left = Math.min(...S.map(p => p[0])) - MAX_W / 2, right = Math.max(...S.map(p => p[0]), PLANE_AT[0] + 46 * PLANE_K) + MAX_W / 2;
const DX = f(256 - (left + right) / 2);

function mark(pal, id) {
  const { body } = markup({ arc: pal.arc, v: pal.v, plus: pal.v }, id);
  const pin = body.replace(/\s*<path id="plus"[^>]*\/>/, '');
  const defs = [];
  let arcFill = pal.arc;
  if (pal.gradient) {
    defs.push(`<linearGradient id="${id}-g" gradientUnits="userSpaceOnUse" x1="150" y1="300" x2="330" y2="80"><stop offset="0" stop-color="${pal.gradient[0]}"/><stop offset="1" stop-color="${pal.gradient[1]}"/></linearGradient>`);
    arcFill = `url(#${id}-g)`;
  }
  // the pin is cut away around the front half of the orbit (and the plane) so they read as in front
  defs.push(`<mask id="${id}-k" maskUnits="userSpaceOnUse" x="-100" y="-100" width="712" height="712">
      <rect x="-100" y="-100" width="712" height="712" fill="#fff"/>
      <path d="${FRONT}" fill="#000" stroke="#000" stroke-width="${pal.gap ?? 13}" stroke-linejoin="round"/>
    </mask>`);
  const pinBody = pin.replace(`stroke="${pal.arc}"`, `stroke="${arcFill}"`);
  const g = `<g id="icon" fill="none" transform="translate(${DX} 0)">
    <path id="orbit-back" d="${BACK}" fill="${pal.swoosh}"/>
    <g id="pin" mask="url(#${id}-k)">
    ${pinBody}
    </g>
    <path id="orbit" d="${FRONT}" fill="${pal.swoosh}"/>
    <path id="plane" d="${PLANE}" fill="${pal.plane}" transform="translate(${f(PLANE_AT[0])} ${f(PLANE_AT[1])}) rotate(${f(HEAD * 180 / Math.PI)}) scale(${PLANE_K})"/>
  </g>`;
  return { defs: defs.join('\n    '), g };
}

const doc = (w, h, title, inner, defs) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(w)} ${f(h)}" role="img" aria-label="${title}">
  <title>${title}</title>
  <defs>
    ${defs}
  </defs>
  ${inner}
</svg>
`;

const PALS = [
  ['01-light-coral', 'Light, coral orbit', { arc: SKY500, v: C.deep, swoosh: C.coral, plane: C.coral }, null],
  ['02-light-deepsea', 'Light, Deep Sea orbit, coral plane', { arc: SKY500, v: C.deep, swoosh: C.deep, plane: C.coral }, null],
  ['03-light-sky', 'Light, sky orbit, coral plane', { arc: SKY500, v: C.deep, swoosh: SKY700, plane: C.coral }, null],
  ['04-dark-white', 'Dark, all white (reference)', { arc: SKY500, gradient: [SKY500, SKY300], v: C.white, swoosh: C.white, plane: C.white }, C.deep],
  ['05-dark-coral-plane', 'Dark, coral plane', { arc: SKY500, gradient: [SKY500, SKY300], v: C.white, swoosh: C.white, plane: C.coral }, C.deep],
  ['06-dark-coral', 'Dark, coral orbit', { arc: SKY400, v: C.white, swoosh: C.coral, plane: C.coral }, C.deep],
  ['07-on-sky', 'On Sky Blue', { arc: C.white, v: C.deep, swoosh: C.white, plane: C.white }, C.sky],
  ['08-mono-deepsea', 'One colour Deep Sea', { arc: C.deep, v: C.deep, swoosh: C.deep, plane: C.deep }, null],
];

const items = [];
for (const [file, label, pal, bg] of PALS) {
  const { defs, g } = mark(pal, file);
  fs.writeFileSync(path.join(OUT, file + '.svg'), doc(512, 512, `Vizamore mark: ${label}`, g, defs));
  items.push({ file: `orbit/${file}.svg`, label, bg });
}

// a horizontal lockup so it can be judged next to the wordmark
for (const [file, label, idx, word, bg] of [['09-lockup', 'Lockup', 0, C.deep, null], ['10-lockup-dark', 'Lockup on Deep Sea', 4, C.white, C.deep]]) {
  const { defs, g } = mark(PALS[idx][2], file);
  const s = 0.30 * 512 / (WM.xHeight / 1000), wordD = WM.parts.map(p => p.d).join('');
  const ww = (WM.bbox.x2 - WM.bbox.x1) * s / 1000, xh = WM.xHeight * s / 1000;
  const wx = 470, baseline = 256 + 30 + xh / 2, W = wx + ww + 40;
  const inner = `${g}\n  <g id="wordmark" transform="translate(${f(wx - WM.bbox.x1 * s / 1000)} ${f(baseline)}) scale(${f(s / 1000)})"><path d="${wordD}" fill="${word}"/></g>`;
  fs.writeFileSync(path.join(OUT, file + '.svg'), doc(W, 512, `Vizamore logo: ${label.toLowerCase()}`, inner, defs));
  items.push({ file: `orbit/${file}.svg`, label, bg, wide: true });
}

fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(items, null, 2));
console.log(items.map(i => i.file).join('\n'), '\nheading', f(HEAD * 180 / Math.PI), 'plane', PLANE_AT.map(f), 'P', P.map(f), 'DX', DX);
