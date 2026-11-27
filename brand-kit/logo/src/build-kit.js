// Builds the Vizamore logo kit (marks, wordmark, lockups, app icons) from the final mark
// geometry in variations.js and the Nunito Bold outlines in wordmark.json.
//   node src/build-kit.js            (run from brand-kit/logo)
const fs = require('fs'), path = require('path');
const { C, BASE, build, markup, f } = require('./variations.js');
const WM = require('./wordmark.json');

const ROOT = path.resolve(__dirname, '..');
const OUT = { svg: ROOT, png: path.join(ROOT, 'png') };

// ---- palettes -------------------------------------------------------------
const PAL = {
  primary:        { arc: C.sky,    v: C.deep,  plus: C.coral, word: C.deep,  bg: null },
  reversed:       { arc: C.sky400, v: C.white, plus: C.coral, word: C.white, bg: C.deep },   // on Deep Sea
  'reversed-sky': { arc: C.white,  v: C.deep,  plus: C.white, word: C.white, bg: C.sky },    // on Sky Blue (no coral on sky)
  'mono-deepsea': { arc: C.deep,   v: C.deep,  plus: C.deep,  word: C.deep,  bg: null },
  'mono-white':   { arc: C.white,  v: C.white, plus: C.white, word: C.white, bg: C.deep },
};

// ---- mark metrics (the mark is drawn centred in a 512 box) ----------------
const mb = build(BASE).bbox;
const MW = mb.r - mb.l, MH = mb.b - mb.t;            // mark size in 512 units
const ML = 256 - MW / 2, MT = 256 - MH / 2;          // its top-left inside the 512 box

// Places the mark so its bounding box sits at (x, y) with height h.
function markAt(pal, x, y, h, id) {
  const k = h / MH;
  const { defs, body } = markup({ arc: pal.arc, v: pal.v, plus: pal.plus }, id);
  return { defs, w: MW * k, g: `<g id="icon" fill="none" transform="translate(${f(x - ML * k)} ${f(y - MT * k)}) scale(${f(k)})">\n    ${body}\n  </g>` };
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
const PAD = 0.1;   // padding around marks, as a share of mark height
for (const [name, pal] of Object.entries(PAL)) {
  const h = 400, pad = h * PAD, side = h + 2 * pad;
  const m = markAt(pal, (side - MW * h / MH) / 2, pad, h, `mark-${name}`);
  write(`vizamore-mark${name === 'primary' ? '' : '-' + name}.svg`, 'mark', pal.bg, side, side,
    doc(side, side, `Vizamore mark${name === 'primary' ? '' : ' (' + name + ')'}`, m.g, m.defs));
}

// ---- 2. horizontal lockup -------------------------------------------------
// Mark height H; wordmark x-height = 0.34 H, x-height band centred a little below the mark centre; gap 0.16 H.
function horizontal(pal, id) {
  const H = 200, pad = 24, s = 0.34 * H / (WM.xHeight / 1000), wb = wordBox(s);
  const m = markAt(pal, pad, pad, H, id);
  const gap = 0.16 * H, wx = pad + m.w + gap;
  const baseline = pad + H * 0.58 + wb.xh / 2;
  const W = wx + wb.w + pad, Ht = H + 2 * pad;
  return { W, Ht, defs: m.defs, inner: `${m.g}\n  ${wordAt(pal, wx, baseline, s)}` };
}
for (const [name, pal] of Object.entries(PAL)) {
  const L = horizontal(pal, `logo-${name}`);
  write(`vizamore-logo-${name}.svg`, 'logo', pal.bg, L.W, L.Ht, doc(L.W, L.Ht, `Vizamore logo${name === 'primary' ? '' : ' (' + name + ')'}`, L.inner, L.defs));
}

// ---- 3. stacked lockup ----------------------------------------------------
function stacked(pal, id) {
  const H = 220, pad = 24, s = 0.24 * H / (WM.xHeight / 1000), wb = wordBox(s);
  const W = Math.max(wb.w, MW * H / MH) + 2 * pad;
  const m = markAt(pal, (W - MW * H / MH) / 2, pad, H, id);
  const baseline = pad + H + 0.14 * H + wb.asc;
  const Ht = baseline + pad + 4;
  return { W, Ht, defs: m.defs, inner: `${m.g}\n  ${wordAt(pal, (W - wb.w) / 2, baseline, s)}` };
}
for (const name of ['primary', 'reversed', 'mono-deepsea', 'mono-white']) {
  const L = stacked(PAL[name], `stacked-${name}`);
  write(`vizamore-logo-stacked${name === 'primary' ? '' : '-' + name}.svg`, 'logo', PAL[name].bg, L.W, L.Ht,
    doc(L.W, L.Ht, `Vizamore logo, stacked${name === 'primary' ? '' : ' (' + name + ')'}`, L.inner, L.defs));
}

// ---- 4. wordmark only -----------------------------------------------------
for (const name of ['primary', 'mono-white']) {
  const s = 200, wb = wordBox(s), pad = 20, W = wb.w + 2 * pad, Ht = wb.asc + 2 * pad + 4;
  write(`vizamore-wordmark${name === 'primary' ? '' : '-white'}.svg`, 'logo', PAL[name].bg, W, Ht,
    doc(W, Ht, 'Vizamore wordmark', wordAt(PAL[name], pad, pad + wb.asc, s)));
}

// ---- 5. app icons + favicon ----------------------------------------------
function tile(file, title, fill, pal, scale) {
  const mh = 512 * scale * 0.82;
  const m = markAt(pal, (512 - MW * mh / MH) / 2, (512 - mh) / 2, mh, file);
  write(file, 'icon', null, 512, 512, doc(512, 512, title, `<rect id="tile" width="512" height="512" rx="112" fill="${fill}"/>\n  ${m.g}`, m.defs));
}
tile('vizamore-app-icon.svg', 'Vizamore app icon', C.deep, PAL.reversed, 0.9);
tile('vizamore-app-icon-light.svg', 'Vizamore app icon, light', C.white, PAL.primary, 0.9);
{ // favicon: tight square crop of the primary mark, heavier padding-free fit
  const side = 512, mh = 472, m = markAt(PAL.primary, (side - MW * mh / MH) / 2, (side - mh) / 2, mh, 'favicon');
  write('favicon.svg', 'icon', null, side, side, doc(side, side, 'Vizamore', m.g, m.defs));
}

fs.writeFileSync(path.join(__dirname, 'kit.json'), JSON.stringify(files, null, 1));
console.log(files.map(x => `${x.file}  ${x.w}x${x.h}`).join('\n'));
