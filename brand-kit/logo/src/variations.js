// Style variations of the Vizamore mark (iteration 7 geometry).
const fs = require('fs'), path = require('path');
const OUT = process.argv[2];

const C = { sky: '#0593C6', sky300: '#82C9E3', sky400: '#44AED4', sky700: '#07698E', coral: '#FD614B', deep: '#0A1E2B', white: '#FEFDFE' };
const f = n => +n.toFixed(2), rad = d => d * Math.PI / 180;

const BASE = { cx: 256, cy: 196, R: 120, py: 446, sw: 54, arcEnd: 30, armFrac: 0.88, leftFrac: 0.72, plusAng: -10, plusSize: 104, plusSw: 36, cap: 'butt' };

function build(o) {
  const { cx, cy, R, py, sw, arcEnd, armFrac, leftFrac, plusAng, plusSize } = o;
  const a = Math.asin(R / (py - cy)), tA = Math.PI / 2 - a;
  const L = [cx - R * Math.sin(tA), cy + R * Math.cos(tA)];
  const Rt = [cx + R * Math.sin(tA), cy + R * Math.cos(tA)];
  const A = [cx + (Rt[0] - cx) * armFrac, py + (Rt[1] - py) * armFrac];
  const S = [cx + (L[0] - cx) * leftFrac, py + (L[1] - py) * leftFrac];
  const E = [cx + R * Math.cos(rad(arcEnd)), cy - R * Math.sin(rad(arcEnd))];
  const P = [cx + R * Math.cos(rad(plusAng)), cy - R * Math.sin(rad(plusAng))];
  const h = plusSize / 2;
  const tip = o.cap === 'round' ? sw / 2 : (sw / 2) / Math.sin(a);   // round join vs mitre
  const bbox = { l: cx - R - sw / 2, t: cy - R - sw / 2, b: py + tip, r: P[0] + h };
  const large = (180 + a * 180 / Math.PI) - arcEnd > 180 ? 1 : 0;
  return { L, A, S, E, P, h, bbox, large };
}

// Returns the mark's inner markup, centred in 512 (optionally scaled about the centre).
function markup(opt, id) {
  const o = { ...BASE, ...opt };
  const m0 = build(o);
  const dx = 256 - (m0.bbox.l + m0.bbox.r) / 2, dy = 256 - (m0.bbox.t + m0.bbox.b) / 2;
  const p = { ...o, cx: o.cx + dx, cy: o.cy + dy, py: o.py + dy };
  const { L, A, S, E, P, h, large } = build(p);
  const round = p.cap === 'round';
  const capAttr = round ? ' stroke-linecap="round" stroke-linejoin="round"' : ' stroke-linejoin="miter" stroke-miterlimit="10"';
  const ph = round ? h - p.plusSw / 2 : h;
  const plusD = `M${f(P[0] - ph)} ${f(P[1])}H${f(P[0] + ph)}M${f(P[0])} ${f(P[1] - ph)}V${f(P[1] + ph)}`;
  const arcD = `M${f(E[0])} ${f(E[1])}A${p.R} ${p.R} 0 ${large} 0 ${f(L[0])} ${f(L[1])}L${f(S[0])} ${f(S[1])}`;
  const vD = `M${f(S[0])} ${f(S[1])}L${f(p.cx)} ${f(p.py)}L${f(A[0])} ${f(A[1])}`;
  let defs = '', arcStroke = p.arc, arcMask = '';
  if (p.gradient) {
    defs += `<linearGradient id="${id}-g" gradientUnits="userSpaceOnUse" x1="${f(S[0])}" y1="${f(S[1])}" x2="${f(E[0])}" y2="${f(E[1] - 60)}">
      <stop offset="0" stop-color="${p.gradient[0]}"/><stop offset="1" stop-color="${p.gradient[1]}"/>
    </linearGradient>`;
    arcStroke = `url(#${id}-g)`;
  }
  if (p.flightPath) {
    // dotted flight path knocked out along the arc's centre line
    defs += `<mask id="${id}-m" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">
      <rect width="512" height="512" fill="#fff"/>
      <path d="${arcD}" stroke="#000" stroke-width="9" stroke-linecap="round" stroke-dasharray="0.1 20" fill="none"/>
    </mask>`;
    arcMask = ` mask="url(#${id}-m)"`;
  }
  // rounded style: clip the V at the colour seam so its round cap does not bulge into the arc
  let vClip = "";
  if (round && p.arc !== p.v) {
    const d = Math.hypot(p.cx - S[0], p.py - S[1]), u = [(p.cx - S[0]) / d, (p.py - S[1]) / d], n = [-u[1], u[0]];
    const q = [[S[0] + n[0] * 200, S[1] + n[1] * 200], [S[0] - n[0] * 200, S[1] - n[1] * 200]];
    const pts = [q[0], q[1], [q[1][0] + u[0] * 600, q[1][1] + u[1] * 600], [q[0][0] + u[0] * 600, q[0][1] + u[1] * 600]];
    defs += `<clipPath id="${id}-c"><path d="M${pts.map(t => f(t[0]) + " " + f(t[1])).join("L")}Z"/></clipPath>`;
    vClip = ` clip-path="url(#${id}-c)"`;
  }
  // one colour: draw arc and V as a single path so there is no anti-aliased seam
  if (p.arc === p.v && !p.gradient) {
    const body = `<path id="pin" d="${arcD}${vD.replace(/^M[^L]*/, "")}" stroke="${p.arc}" stroke-width="${p.sw}"${capAttr}${arcMask}/>
    <path id="plus" d="${plusD}" stroke="${p.plus}" stroke-width="${p.plusSw}"${round ? " stroke-linecap=\"round\"" : ""}/>`;
    return { defs, body };
  }
  const body = `<path id="arc" d="${arcD}" stroke="${arcStroke}" stroke-width="${p.sw}"${capAttr}${arcMask}/>
    <path id="v" d="${vD}" stroke="${p.v}" stroke-width="${p.sw}"${capAttr}${vClip}/>
    <path id="plus" d="${plusD}" stroke="${p.plus}" stroke-width="${p.plusSw}"${round ? ' stroke-linecap="round"' : ''}/>`;
  return { defs, body };
}

function svg(file, title, opt, tile) {
  const { defs, body } = markup(opt, file);
  const k = tile ? tile.scale : 1;
  const inner = tile
    ? `<rect id="tile" width="512" height="512" rx="${tile.rx}" fill="${tile.fill}"/>
  <g id="icon" fill="none" transform="translate(${f(256 * (1 - k))} ${f(256 * (1 - k))}) scale(${k})">
    ${body}
  </g>`
    : `<g id="icon" fill="none">
    ${body}
  </g>`;
  fs.writeFileSync(path.join(OUT, file + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="${title}">
  <title>${title}</title>${defs ? `\n  <defs>${defs}</defs>` : ''}
  ${inner}
</svg>
`);
}

module.exports = { C, BASE, build, markup, f };
if (require.main === module) {
fs.mkdirSync(OUT, { recursive: true });
for (const x of fs.readdirSync(OUT)) if (x.endsWith('.svg')) fs.unlinkSync(path.join(OUT, x));
const TWO = { arc: C.sky, v: C.deep, plus: C.coral };
const list = [
  ['01-primary', 'Primary (bold geometric)', { ...TWO }],
  ['02-rounded', 'Rounded', { ...TWO, cap: 'round', arcEnd: 42, armFrac: 0.8, leftFrac: 0.7, plusAng: -8, plusSize: 112, plusSw: 30 }],
  ['03-light', 'Light weight', { ...TWO, sw: 40, plusSw: 28, plusSize: 96, armFrac: 0.9 }],
  ['04-heavy', 'Heavy weight', { ...TWO, sw: 66, plusSw: 42, plusSize: 104, arcEnd: 34, armFrac: 0.84, plusAng: -9 }],
  ['05-gradient', 'Gradient arc', { ...TWO, gradient: [C.sky400, C.sky700] }],
  ['06-flight-path', 'Flight-path arc', { ...TWO, sw: 58 }],
  ['07-sky-single', 'Single tone Sky', { arc: C.sky, v: C.sky, plus: C.coral }],
  ['08-mono-deepsea', 'One colour Deep Sea', { arc: C.deep, v: C.deep, plus: C.deep }],
  ['09-reversed-deepsea', 'Reversed on Deep Sea', { arc: C.sky400, v: C.white, plus: C.coral }],
  ['10-reversed-sky', 'Reversed on Sky Blue', { arc: C.white, v: C.deep, plus: C.white }],
];
list[5][2].flightPath = true;
for (const [file, title, opt] of list) svg(file, `Vizamore mark: ${title}`, opt);
svg('11-app-icon-deepsea', 'Vizamore mark: app icon, Deep Sea', { arc: C.sky400, v: C.white, plus: C.coral }, { fill: C.deep, rx: 112, scale: 0.74 });
svg('12-app-icon-white', 'Vizamore mark: app icon, Snowy White', { ...TWO }, { fill: C.white, rx: 112, scale: 0.74 });

// manifest for the preview page
const bg = { '09-reversed-deepsea': C.deep, '10-reversed-sky': C.sky, '12-app-icon-white': '#E3EAEF' };
const items = [...list.map(([f, t]) => ({ f, t })), { f: '11-app-icon-deepsea', t: 'App icon, Deep Sea' }, { f: '12-app-icon-white', t: 'App icon, Snowy White' }]
  .map(x => ({ file: `variations/${x.f}.svg`, label: x.t, bg: bg[x.f] || null }));
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(items, null, 2));
console.log(items.map(i => i.file).join('\n'));
}
