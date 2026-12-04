// Builds the Vizamore logo kit (marks, wordmark, lockups, app icons) from the flight mark in
// flight.js and the Nunito Bold outlines in wordmark.json.
//   node src/build-kit.js            (run from brand-kit/logo)
const fs = require('fs'), path = require('path');
const { C, f } = require('./variations.js');
const FLIGHT = require('./flight.js');
const WM = require('./wordmark.json');

const ROOT = path.resolve(__dirname, '..');
const OUT = { svg: ROOT, png: path.join(ROOT, 'png') };

// ---- palettes -------------------------------------------------------------
const SKY300 = '#82C9E3';
const PAL = {
  primary:        { arc: C.sky,    v: C.deep,  swoosh: C.coral, plane: C.coral, word: C.deep,  bg: null },
  reversed:       { arc: C.sky, gradient: [C.sky, SKY300], v: C.white, swoosh: C.white, plane: C.coral, word: C.white, bg: C.deep },   // on Deep Sea
  'reversed-sky': { arc: C.white,  v: C.deep,  swoosh: C.white, plane: C.white, word: C.white, bg: C.sky },    // on Sky Blue (no coral on sky)
  'mono-deepsea': { arc: C.deep,   v: C.deep,  swoosh: C.deep,  plane: C.deep,  word: C.deep,  bg: null },
  'mono-white':   { arc: C.white,  v: C.white, swoosh: C.white, plane: C.white, word: C.white, bg: C.deep },
  'mono-sky':     { arc: C.sky,    v: C.sky,   swoosh: C.sky,   plane: C.sky,   word: C.sky,   bg: null },     // one colour, brand blue
};
const label = name => name === 'primary' ? '' : ' (' + name + ')';

// ---- mark metrics (the flight mark is drawn in a 512 box; MARK_BOX is its bounding box there) ------
const MB = FLIGHT.MARK_BOX;
const MW = MB.r - MB.l, MH = MB.b - MB.t;            // mark size in 512 units
const ML = MB.l, MT = MB.t;                          // its top-left inside the 512 box

// Places the mark so its bounding box sits at (x, y) with height h.
function markAt(pal, x, y, h, id) {
  const k = h / MH;
  const { defs, g } = FLIGHT.mark(pal, id);
  return { defs, w: MW * k, g: `<g transform="translate(${f(x - ML * k)} ${f(y - MT * k)}) scale(${f(k)})">
  ${g}
  </g>` };
}

// Wordmark: one path, baseline at (x, y), font size s.
const wordD = WM.parts.map(p => p.d).join('');
const wordBox = s => ({ w: (WM.bbox.x2 - WM.bbox.x1) * s / 1000, xh: WM.xHeight * s / 1000, asc: -WM.bbox.y1 * s / 1000, x1: WM.bbox.x1 * s / 1000 });
const wordAt = (pal, x, y, s) =>
  `<g id="wordmark" transform="translate(${f(x - wordBox(s).x1)} ${f(y)}) scale(${f(s / 1000)})">\n    <path d="${wordD}" fill="${pal.word}"/>\n  </g>`;

const doc = (w, h, title, inner, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(w)} ${f(h)}" role="img" aria-label="${title}">
  <title>${title}</title>${defs ? `\n  <defs>${defs}</defs>` : ''}
  ${inner}
</svg>
`;

const files = [];   // { file, kind, bg, w, h }
function write(file, kind, bg, w, h, text) {
  fs.writeFileSync(path.join(OUT.svg, file), text);
  files.push({ file, kind, bg, w: f(w), h: f(h) });
}

// ---- 1. mark (square, transparent) ----------------------------------------
const PAD = 0.08;  // padding around marks, as a share of the square
for (const [name, pal] of Object.entries(PAL)) {
  const side = 480, fit = side * (1 - 2 * PAD), h = Math.min(fit, fit * MH / MW);
  const m = markAt(pal, (side - MW * h / MH) / 2, (side - h) / 2, h, `mark-${name}`);
  write(`vizamore-mark${name === 'primary' ? '' : '-' + name}.svg`, 'mark', pal.bg, side, side,
    doc(side, side, `Vizamore mark${name === 'primary' ? '' : ' (' + name + ')'}`, m.g, m.defs));
}

// ---- 2. horizontal lockup -------------------------------------------------
// Mark height H; wordmark x-height = 0.30 H, x-height band centred just below the mark's middle; gap 0.1 H.
function horizontal(pal, id) {
  const H = 200, pad = 24, s = 0.30 * H / (WM.xHeight / 1000), wb = wordBox(s);
  const m = markAt(pal, pad, pad, H, id);
  const gap = 0.1 * H, wx = pad + m.w + gap;
  const baseline = pad + H * 0.6 + wb.xh / 2;
  const W = wx + wb.w + pad, Ht = H + 2 * pad;
  return { W, Ht, defs: m.defs, inner: `${m.g}\n  ${wordAt(pal, wx, baseline, s)}` };
}
for (const [name, pal] of Object.entries(PAL)) {
  const L = horizontal(pal, `logo-${name}`);
  write(`vizamore-logo-${name}.svg`, 'logo', pal.bg, L.W, L.Ht, doc(L.W, L.Ht, `Vizamore logo${name === 'primary' ? '' : ' (' + name + ')'}`, L.inner, L.defs));
}

// ---- 3. stacked lockup ----------------------------------------------------
function stacked(pal, id) {
  const H = 220, pad = 24, s = 0.22 * H / (WM.xHeight / 1000), wb = wordBox(s);
  const W = Math.max(wb.w, MW * H / MH) + 2 * pad;
  const m = markAt(pal, (W - MW * H / MH) / 2, pad, H, id);
  const baseline = pad + H + 0.12 * H + wb.asc;
  const Ht = baseline + pad + 4;
  return { W, Ht, defs: m.defs, inner: `${m.g}\n  ${wordAt(pal, (W - wb.w) / 2, baseline, s)}` };
}
for (const name of Object.keys(PAL)) {
  const L = stacked(PAL[name], `stacked-${name}`);
  write(`vizamore-logo-stacked${name === 'primary' ? '' : '-' + name}.svg`, 'logo', PAL[name].bg, L.W, L.Ht,
    doc(L.W, L.Ht, `Vizamore logo, stacked${name === 'primary' ? '' : ' (' + name + ')'}`, L.inner, L.defs));
}

// ---- 4. wordmark only (Deep Sea for light grounds, white for dark, Sky as a one-colour brand option) --
for (const [suffix, fill, bg] of [['', C.deep, null], ['-white', C.white, C.deep], ['-sky', C.sky, null]]) {
  const s = 200, wb = wordBox(s), pad = 20, W = wb.w + 2 * pad, Ht = wb.asc + 2 * pad + 4;
  write(`vizamore-wordmark${suffix}.svg`, 'logo', bg, W, Ht,
    doc(W, Ht, `Vizamore wordmark${suffix ? ' (' + suffix.slice(1) + ')' : ''}`, wordAt({ word: fill }, pad, pad + wb.asc, s)));
}

// ---- 5. app icons and favicons ----------------------------------------------
// Rounded tiles. App icons keep store-safe margins; favicon tiles crop tighter so the pin holds at 16px.
function tile(file, title, fill, pal, fitShare, rx) {
  const box = 512 * fitShare, mh = Math.min(box, box * MH / MW);
  const m = markAt(pal, (512 - MW * mh / MH) / 2, (512 - mh) / 2, mh, file.replace(/.svg$/, ''));
  write(file, file.startsWith('favicon') ? 'favicon' : 'icon', null, 512, 512,
    doc(512, 512, title, `<rect id="tile" width="512" height="512" rx="${rx}" fill="${fill}"/>
  ${m.g}`, m.defs));
}
tile('vizamore-app-icon.svg', 'Vizamore app icon', C.deep, PAL.reversed, 0.70, 112);
tile('vizamore-app-icon-light.svg', 'Vizamore app icon, light', C.white, PAL.primary, 0.70, 112);
tile('vizamore-app-icon-sky.svg', 'Vizamore app icon, sky', C.sky, PAL['reversed-sky'], 0.70, 112);
tile('favicon-dark.svg', 'Vizamore', C.deep, PAL.reversed, 0.86, 116);
tile('favicon-light.svg', 'Vizamore', C.white, PAL.primary, 0.86, 116);
tile('favicon-sky.svg', 'Vizamore', C.sky, PAL['reversed-sky'], 0.86, 116);
{ // favicon: the primary mark on no tile, fitted edge to edge (for light browser chrome)
  const side = 512, mh = Math.min(500, 500 * MH / MW), m = markAt(PAL.primary, (side - MW * mh / MH) / 2, (side - mh) / 2, mh, 'favicon');
  write('favicon.svg', 'favicon', null, side, side, doc(side, side, 'Vizamore', m.g, m.defs));
}

fs.writeFileSync(path.join(__dirname, 'kit.json'), JSON.stringify(files, null, 1));
console.log(files.map(x => `${x.file}  ${x.w}x${x.h}`).join('\n'));
