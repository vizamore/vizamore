// "Flight" mark, built from measurements of the reference (src/reference/flight-reference.png,
// measured by src/reference/measure.html) and then regularised into one clean location pin.
//
//   pin    = outer circle Ro and concentric inner circle Ri; both V arms are exact tangents
//            (outer edge to Ro, inner edge to Ri), so ring and arms share one weight Ro − Ri and the
//            tip sits on the vertical through the centre. The outline is closed: ring → arm on both sides,
//            and the swoosh's gap band cuts the same stroke above and below the swoosh.
//   swoosh = the lune between two ellipses: the measured outer one, and an inner one solved to touch it
//            at the curled tip and cross it at the plane's tail (both edges exact ellipse arcs)
//   gap    = a constant band around the swoosh, knocked out of the pin
//   plane  = minimal top-view airliner; its tail centre sits where the swoosh would end, heading along
//            the swoosh's tangent; the swoosh stops PLANE_GAP short of it with a round cap
//   node src/flight.js        (run from brand-kit/logo)
const fs = require('fs'), path = require('path');
const { C, f } = require('./variations.js');
const WM = require('./wordmark.json');
const OUT = path.resolve(__dirname, '..', 'flight');

const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;

// ---- measured values (reference pixel space, 572×442) --------------------------
const MEAS = {
  outerCircle: { cx: 274.56, cy: 196.57, r: 123.22 },
  innerCircle: { cx: 279.81, cy: 202.24, r: 81.08 },
  vHalfAngleDeg: 31.0,                                   // atan(0.60): both arm fits agree
  outerE: { cx: 330.31, cy: 169.72, a: 257.20, b: 64.23, phi: -26.79 },
  innerE: { cx: 338.87, cy: 175.77, a: 240.06, b: 47.43, phi: -23.76 },
  swooshLeftTip: [117, 243], swooshRightEnd: [436, 183],
  gap: 13, planeLength: 102,
};

// ---- the pin (regularised) ---------------------------------------------------------
const O = [MEAS.outerCircle.cx, MEAS.outerCircle.cy];
const RO = MEAS.outerCircle.r;
// One stroke weight for the whole pin: ring, left arm and right arm. 42 × 36/44 ≈ 34.4, the reference's
// right-arm proportion, which read best; the outer outline (Ro) stays put and the inner edges move out.
const WEIGHT = 42 * 36 / 44;
const RI = RO - WEIGHT;
const HALF = rad(MEAS.vHalfAngleDeg);
const PIN_TIP = [O[0], O[1] + RO / Math.sin(HALF)];      // outer arms tangent to Ro
const VIN = [O[0], O[1] + RI / Math.sin(HALF)];          // inner arms tangent to Ri (parallel, same weight)
// tangent points sit 90°−half either side of straight down (270°): left at 180°+half, right at −half
const TAN = 180 + MEAS.vHalfAngleDeg;                   // 211°: where the arc hands over to the left arm
const onC = (r, th) => [O[0] + r * Math.cos(rad(th)), O[1] - r * Math.sin(rad(th))];
const ARM_DIR = [Math.sin(HALF), -Math.cos(HALF)];       // up the right arm
const ARM_DIR_L = [-Math.sin(HALF), -Math.cos(HALF)];    // up the left arm

// ---- ellipses ----------------------------------------------------------------------
function ellipse(E) {
  const u = [Math.cos(rad(E.phi)), Math.sin(rad(E.phi))], v = [-u[1], u[0]];
  const at = t => [E.cx + E.a * Math.cos(t) * u[0] + E.b * Math.sin(t) * v[0], E.cy + E.a * Math.cos(t) * u[1] + E.b * Math.sin(t) * v[1]];
  const d1 = t => [-E.a * Math.sin(t) * u[0] + E.b * Math.cos(t) * v[0], -E.a * Math.sin(t) * u[1] + E.b * Math.cos(t) * v[1]];
  const local = ([x, y]) => { const dx = x - E.cx, dy = y - E.cy; return [(dx * u[0] + dy * u[1]) / E.a, (dx * v[0] + dy * v[1]) / E.b]; };
  return { ...E, u, v, at, d1, local };
}
const EO = ellipse(MEAS.outerE), EI = ellipse(MEAS.innerE);
const nearestT = (E, q) => { let best = null; for (let i = 0; i < 3600; i++) { const t = 2 * Math.PI * i / 3600, p = E.at(t), d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (!best || d < best.d) best = { t, d }; } return best.t; };

// distance from p along unit direction n to the inner ellipse (first hit), or 0 if none
function rayToEllipse(E, p, n) {
  const [px, py] = E.local(p), nx = (n[0] * E.u[0] + n[1] * E.u[1]) / E.a, ny = (n[0] * E.v[0] + n[1] * E.v[1]) / E.b;
  const A = nx * nx + ny * ny, B = 2 * (px * nx + py * ny), Cc = px * px + py * py - 1, D = B * B - 4 * A * Cc;
  if (D < 0) return 0;
  const ts = [(-B - Math.sqrt(D)) / (2 * A), (-B + Math.sqrt(D)) / (2 * A)].filter(t => t > 0);
  return ts.length ? Math.min(...ts) : 0;
}

// ---- swoosh ------------------------------------------------------------------------
// Both edges are true ellipse arcs, so neither edge can have a bump or a kink.
//   outer edge: the measured outer ellipse, from the reference's curled tip (117, 243) round the
//               left end and along the bottom to the plane's tail (436, 183)
//   inner edge: an ellipse solved by weighted least squares to (a) pass through the tip and run
//               tangent to the outer edge there, (b) pass through the tail point, (c) otherwise follow
//               the measured inner edge, which keeps the reference's full thickness
const norm = t => ((t % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
const tStart = nearestT(EO, MEAS.swooshLeftTip), tEnd = nearestT(EO, MEAS.swooshRightEnd);
const span = norm(tStart - tEnd);                         // decreasing t passes the left end and the bottom
const TIP = EO.at(tStart), TAIL = EO.at(tEnd);

function fitConic(pts, wts) {                              // a x² + b xy + c y² + d x + e y = 1
  const mx = 300, my = 200, sc = 100;
  const rows = pts.map(([x, y]) => { const X = (x - mx) / sc, Y = (y - my) / sc; return [X * X, X * Y, Y * Y, X, Y]; });
  const n = 5, A = Array.from({ length: n }, () => Array(n).fill(0)), r = Array(n).fill(0);
  rows.forEach((row, k) => { const w = wts[k]; for (let i = 0; i < n; i++) { r[i] += w * row[i]; for (let j = 0; j < n; j++) A[i][j] += w * row[i] * row[j]; } });
  for (let i = 0; i < n; i++) for (let k = i + 1; k < n; k++) { const q = A[k][i] / A[i][i]; for (let j = i; j < n; j++) A[k][j] -= q * A[i][j]; r[k] -= q * r[i]; }
  const c = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let v = r[i]; for (let j = i + 1; j < n; j++) v -= A[i][j] * c[j]; c[i] = v / A[i][i]; }
  const [ca, cb, cc, cd, ce] = c, den = 4 * ca * cc - cb * cb;
  const x0 = (cb * ce - 2 * cc * cd) / den, y0 = (cb * cd - 2 * ca * ce) / den;
  const F = 1 - (ca * x0 * x0 + cb * x0 * y0 + cc * y0 * y0 + cd * x0 + ce * y0);
  const th = 0.5 * Math.atan2(cb, ca - cc);
  const A1 = ca * Math.cos(th) ** 2 + cb * Math.cos(th) * Math.sin(th) + cc * Math.sin(th) ** 2;
  const C1 = ca * Math.sin(th) ** 2 - cb * Math.cos(th) * Math.sin(th) + cc * Math.cos(th) ** 2;
  let ax = Math.sqrt(F / A1) * sc, ay = Math.sqrt(F / C1) * sc, phi = deg(th);
  if (ay > ax) { [ax, ay] = [ay, ax]; phi += 90; }
  return { cx: x0 * sc + mx, cy: y0 * sc + my, a: ax, b: ay, phi: ((phi + 90) % 180) - 90 };
}
// constraint points: tip and two neighbours along the outer edge (tangency), the tail point, and the
// measured inner edge along the body
const cPts = [], cW = [];
for (const dt of [-0.012, 0, 0.012]) { cPts.push(EO.at(tStart + dt)); cW.push(400); }
// the two ellipses cross CROSS_AHEAD beyond the tail, so the swoosh still has some width where it stops
const CROSS_AHEAD = 60;
const tCross = (() => { let t = tEnd; while (Math.hypot(EO.at(t)[0] - TAIL[0], EO.at(t)[1] - TAIL[1]) < CROSS_AHEAD) t -= 0.0005; return t; })();
const CROSS = EO.at(tCross);
cPts.push(CROSS); cW.push(400);
for (let i = 0; i <= 40; i++) { const t = Math.PI * (0.18 + 0.62 * i / 40); const p = EI.at(t); if (p[0] > 150 && p[0] < 410) { cPts.push(p); cW.push(1); } }
const E2 = ellipse(fitConic(cPts, cW));

// inner arc: from the tail back to the tip, on the side that runs along the bottom
const t2Tail = nearestT(E2, CROSS), t2Tip = nearestT(E2, TIP);
const bottom = EO.at(Math.PI / 2);
const arcA = norm(t2Tip - t2Tail), arcB = norm(t2Tail - t2Tip);
const midA = E2.at(t2Tail + arcA / 2), midB = E2.at(t2Tail - arcB / 2);
const useA = Math.hypot(midA[0] - bottom[0], midA[1] - bottom[1]) < Math.hypot(midB[0] - bottom[0], midB[1] - bottom[1]);
const SAMPLES = 400;
const outerPts = Array.from({ length: SAMPLES + 1 }, (_, i) => EO.at(tStart - span * i / SAMPLES));
const innerPts = Array.from({ length: SAMPLES + 1 }, (_, i) => E2.at(useA ? t2Tail + arcA * i / SAMPLES : t2Tail - arcB * i / SAMPLES)).reverse();
// sanity: thickness along the swoosh (outer point to the inner ellipse, inward) must stay positive
const thick = outerPts.map(p => { const q = E2.local(p); return Math.hypot(q[0], q[1]); });
const SW_END = outerPts[outerPts.length - 1];             // the plane's tail centre stays here
// The swoosh stops PLANE_GAP short of the tail and ends in a round cap as wide as the swoosh is there.
const PLANE_GAP = 9;
const iCut = (() => { let i = outerPts.length - 1; while (i > 0 && Math.hypot(outerPts[i][0] - SW_END[0], outerPts[i][1] - SW_END[1]) < PLANE_GAP) i--; return i; })();
const capP = outerPts[iCut];
const capT = (() => { const a = outerPts[iCut - 1], b = outerPts[iCut + 1] || capP, l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; })();
let capN = [-capT[1], capT[0]];
if ((E2.cx - capP[0]) * capN[0] + (E2.cy - capP[1]) * capN[1] < 0) capN = [-capN[0], -capN[1]];
const capW = rayToEllipse(E2, capP, capN);
const capQ = [capP[0] + capN[0] * capW, capP[1] + capN[1] * capW];
const innerKept = innerPts.filter(q => (q[0] - capQ[0]) * capT[0] + (q[1] - capQ[1]) * capT[1] < 0);
const endTan = (() => { const d = EO.d1(tEnd); return Math.atan2(-d[1], -d[0]); })();   // heading = direction of travel

// ---- plane (minimal): nose +x, tail centre at (-48, 0) -------------------------------
const PLANE = 'M50 0C50 -4 46.5 -6 41 -6H12L-9 -42H-19L-10 -6H-33L-41 -18H-47L-43 -4L-48 0L-43 4L-47 18H-41L-33 6H-10L-19 42H-9L12 6H41C46.5 6 50 4 50 0Z';
const PLANE_TAIL = 48, PLANE_LEN = 98;
const PLANE_K = MEAS.planeLength / PLANE_LEN;
const planeAt = [SW_END[0] + Math.cos(endTan) * PLANE_TAIL * PLANE_K, SW_END[1] + Math.sin(endTan) * PLANE_TAIL * PLANE_K];
const nose = [planeAt[0] + Math.cos(endTan) * 50 * PLANE_K, planeAt[1] + Math.sin(endTan) * 50 * PLANE_K];
const wingTip = [planeAt[0] + Math.cos(endTan - Math.PI / 2) * 42 * PLANE_K, planeAt[1] + Math.sin(endTan - Math.PI / 2) * 42 * PLANE_K];

// ---- fit into 512 ------------------------------------------------------------------------
const xs = [...outerPts, ...innerPts].map(p => p[0]), ys = [O[1] - RO, PIN_TIP[1], wingTip[1]];
const BOX = { l: Math.min(...xs), r: Math.max(nose[0], wingTip[0] + 6), t: Math.min(...ys), b: PIN_TIP[1] };
const S = 440 / Math.max(BOX.r - BOX.l, BOX.b - BOX.t);
const TX = 256 - S * (BOX.l + BOX.r) / 2, TY = 256 - S * (BOX.t + BOX.b) / 2;
const M = ([x, y]) => [f(S * x + TX), f(S * y + TY)];
const P = p => M(p).join(' ');

// ---- paths (512 space) -------------------------------------------------------------------
const SWOOSH = (() => {
  const r = f(capW / 2 * S), mid = [(capP[0] + capQ[0]) / 2 + capT[0] * capW / 2, (capP[1] + capQ[1]) / 2 + capT[1] * capW / 2];
  const cross = (mid[0] - capP[0]) * (capQ[1] - mid[1]) - (mid[1] - capP[1]) * (capQ[0] - mid[0]);
  return 'M' + outerPts.slice(0, iCut + 1).map(P).join('L') + `A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${P(capQ)}L` + innerKept.slice().reverse().map(P).join('L') + 'Z';
})();

// arc annulus from ARC_END anticlockwise to the left tangent, then the V as one more subpath
// sharing that radial edge. One <path>, so no seam where they meet.
const ro = f(RO * S), ri = f(RI * S);
// Right end: the arc runs on down the right side (to ARC_R) and, like the left end, is trimmed only by
// the swoosh's gap band, so both ends of the arc follow the swoosh.
// The ring runs down to the right tangent point (−half), where the right arm takes over, exactly as on
// the left. The swoosh gap then cuts the same stroke above and below it on both sides.
const ARC_R = -MEAS.vHalfAngleDeg;
const ARC = `M${P(onC(RO, ARC_R))}A${ro} ${ro} 0 1 0 ${P(onC(RO, TAN))}L${P(onC(RI, TAN))}A${ri} ${ri} 0 1 1 ${P(onC(RI, ARC_R))}Z`;
const far = 260;
const qR = onC(RO, -MEAS.vHalfAngleDeg);
// Right arm: same WEIGHT as the rest; its outer edge is tangent to Ro and the V's inner corner is where
// the two inner edges meet (kept general so the right arm's weight can differ if ever needed).
const RIGHT_W = WEIGHT;
const nInR = [-Math.cos(HALF), -Math.sin(HALF)];          // from the right outer edge into the V
const rInPt = [PIN_TIP[0] + nInR[0] * RIGHT_W, PIN_TIP[1] + nInR[1] * RIGHT_W];   // a point on the right inner edge
const LEFT_DIR = [-Math.sin(HALF), -Math.cos(HALF)];
const VIN_V = (() => {                                     // right inner edge (rInPt + t·ARM_DIR) ∩ left inner edge (VIN + u·LEFT_DIR)
  const det = ARM_DIR[0] * -LEFT_DIR[1] - ARM_DIR[1] * -LEFT_DIR[0];
  const dx = VIN[0] - rInPt[0], dy = VIN[1] - rInPt[1];
  const t = (dx * -LEFT_DIR[1] - dy * -LEFT_DIR[0]) / det;
  return [rInPt[0] + ARM_DIR[0] * t, rInPt[1] + ARM_DIR[1] * t];
})();
const rFar = [rInPt[0] + ARM_DIR[0] * 600, rInPt[1] + ARM_DIR[1] * 600];
// left arm on its own: the arc colour continues into it, so above the swoosh the arc is cut only by the gap band
const V_LEFT = 'M' + [onC(RO, TAN), PIN_TIP, VIN_V, onC(RI, TAN)].map(P).join('L') + 'Z';
// both arms run from the tip to their tangent points; the ring supplies the rest of the outline
const V = 'M' + [PIN_TIP, qR, onC(RI, -MEAS.vHalfAngleDeg), VIN_V, onC(RI, TAN), onC(RO, TAN)].map(P).join('L') + 'Z';

// colour regions: arc colour above the inner ellipse's lower arc, V colour below the outer's
function region(E, below) {
  const arc = Array.from({ length: 129 }, (_, i) => E.at(Math.PI - Math.PI * i / 128));   // left vertex → bottom → right vertex
  const L = arc[0], R = arc[arc.length - 1], k = 4000;
  const left = [L[0] - E.u[0] * k, L[1] - E.u[1] * k], right = [R[0] + E.u[0] * k, R[1] + E.u[1] * k];
  const cap = below ? [[right[0], 6000], [left[0], 6000]] : [[right[0], -6000], [left[0], -6000]];
  return 'M' + [left, ...arc, right, ...cap].map(P).join('L') + 'Z';
}
// both colour regions split along the swoosh's own edges, so the visible cuts on the arc and on the V
// are both just the gap band's edges
const CLIP_V = region(EO, true), CLIP_ARC = region(E2, false);
const GAP = f(MEAS.gap * 2 * S);
const PLANE_T = `translate(${P(planeAt)}) rotate(${f(deg(endTan))}) scale(${f(PLANE_K * S)})`;

function mark(pal, id) {
  const defs = [
    `<clipPath id="${id}-cv"><path d="${CLIP_V}"/></clipPath>`,
    `<clipPath id="${id}-ca"><path d="${CLIP_ARC}"/></clipPath>`,
    `<mask id="${id}-k" maskUnits="userSpaceOnUse" x="-200" y="-200" width="912" height="912">
      <rect x="-200" y="-200" width="912" height="912" fill="#fff"/>
      <path d="${SWOOSH}" fill="#000" stroke="#000" stroke-width="${GAP}" stroke-linejoin="round"/>
    </mask>`,
  ];
  let arcFill = pal.arc;
  if (pal.gradient) {
    const g0 = M([O[0] - RO * 0.7, O[1] + RO * 0.7]), g1 = M([O[0] + RO * 0.8, O[1] - RO * 0.6]);
    defs.push(`<linearGradient id="${id}-g" gradientUnits="userSpaceOnUse" x1="${g0[0]}" y1="${g0[1]}" x2="${g1[0]}" y2="${g1[1]}"><stop offset="0" stop-color="${pal.gradient[0]}"/><stop offset="1" stop-color="${pal.gradient[1]}"/></linearGradient>`);
    arcFill = `url(#${id}-g)`;
  }
  const g = `<g id="icon">
    <g id="pin" mask="url(#${id}-k)">
      <path id="arc" d="${ARC}${V_LEFT}" fill="${arcFill}" clip-path="url(#${id}-ca)"/>
      <path id="v" d="${ARC}${V}" fill="${pal.v}" clip-path="url(#${id}-cv)"/>
    </g>
    <path id="swoosh" d="${SWOOSH}" fill="${pal.swoosh}"/>
    <path id="plane" d="${PLANE}" fill="${pal.plane}" transform="${PLANE_T}"/>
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

const SKY300 = '#82C9E3', SKY400 = '#44AED4', SKY500 = C.sky, SKY700 = C.sky700;
const PALS = [
  ['01-dark-coral-plane', 'Dark, coral plane', { arc: SKY500, gradient: [SKY500, SKY300], v: C.white, swoosh: C.white, plane: C.coral }, C.deep],
  ['02-light-coral', 'Light, coral swoosh and plane', { arc: SKY500, v: C.deep, swoosh: C.coral, plane: C.coral }, null],
  ['03-light-deepsea', 'Light, Deep Sea swoosh, coral plane', { arc: SKY500, v: C.deep, swoosh: C.deep, plane: C.coral }, null],
  ['04-light-gradient', 'Light, gradient arc', { arc: SKY500, gradient: [SKY700, SKY400], v: C.deep, swoosh: C.coral, plane: C.coral }, null],
  ['05-on-sky', 'On Sky Blue', { arc: C.white, v: C.deep, swoosh: C.white, plane: C.white }, C.sky],
  ['06-mono-deepsea', 'One colour Deep Sea', { arc: C.deep, v: C.deep, swoosh: C.deep, plane: C.deep }, null],
  ['07-mono-white', 'One colour white', { arc: C.white, v: C.white, swoosh: C.white, plane: C.white }, C.deep],
];

// the mark's bounding box in its 512 space, for anything that places it (the kit builder)
const MARK_BOX = { l: S * BOX.l + TX, r: S * BOX.r + TX, t: S * BOX.t + TY, b: S * BOX.b + TY };
module.exports = { mark, MARK_BOX, PALS };

if (require.main === module) {
fs.mkdirSync(OUT, { recursive: true });
for (const x of fs.readdirSync(OUT)) if (x.endsWith('.svg')) fs.unlinkSync(path.join(OUT, x));
const items = [];
for (const [file, label, pal, bg] of PALS) {
  const { defs, g } = mark(pal, file);
  fs.writeFileSync(path.join(OUT, file + '.svg'), doc(512, 512, `Vizamore mark: ${label}`, g, defs));
  items.push({ file: `flight/${file}.svg`, label, bg });
}

// lockups: mark + wordmark
for (const [file, label, idx, word, bg] of [['08-lockup', 'Lockup', 1, C.deep, null], ['09-lockup-dark', 'Lockup on Deep Sea', 0, C.white, C.deep]]) {
  const { defs, g } = mark(PALS[idx][2], file);
  const s = 0.27 * 512 / (WM.xHeight / 1000), wordD = WM.parts.map(p => p.d).join('');
  const ww = (WM.bbox.x2 - WM.bbox.x1) * s / 1000, xh = WM.xHeight * s / 1000;
  const wx = 500, baseline = 256 + 40 + xh / 2, W = wx + ww + 30;
  const inner = `${g}\n  <g id="wordmark" transform="translate(${f(wx - WM.bbox.x1 * s / 1000)} ${f(baseline)}) scale(${f(s / 1000)})"><path d="${wordD}" fill="${word}"/></g>`;
  fs.writeFileSync(path.join(OUT, file + '.svg'), doc(W, 512, `Vizamore logo: ${label.toLowerCase()}`, inner, defs));
  items.push({ file: `flight/${file}.svg`, label, bg, wide: true });
}

fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(items, null, 2));
console.log(items.map(i => i.file).join('\n'));
console.log({ capWidth: f(capW), inner: { cx: f(E2.cx), cy: f(E2.cy), a: f(E2.a), b: f(E2.b), phi: f(E2.phi) }, insideOK: thick.slice(1, -1).every(r => r > 1), tip: PIN_TIP.map(f), innerVertex: VIN_V.map(f), rightArm: f(RIGHT_W), ringWeight: RO - RI, swooshEnd: SW_END.map(f), headingDeg: f(deg(endTan)), scale: f(S) });
}
