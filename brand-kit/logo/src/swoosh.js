// Swoosh + plane take on the mark: a tapered flight path sweeps across the pin and ends in
// a plane, replacing the plus.   node src/swoosh.js   (run from brand-kit/logo)
const fs = require('fs'), path = require('path');
const { C, BASE, build, markup, f } = require('./variations.js');
const WM = require('./wordmark.json');
const OUT = path.resolve(__dirname, '..', 'swoosh');
fs.mkdirSync(OUT, { recursive: true });
for (const x of fs.readdirSync(OUT)) if (x.endsWith('.svg')) fs.unlinkSync(path.join(OUT, x));

const SKY300 = '#82C9E3', SKY500 = C.sky, SKY700 = C.sky700;

// ---- geometry (512 space, same pin placement as the kit) --------------------
// Flight path: a crescent, sharp at the left, thickest across the V, easing out at the plane.
const SW = {
  start: [72, 282],
  upper: [[150, 322], [280, 304], [364, 252]],   // cubic controls + end (top edge)
  lowerStart: [367, 261],
  lower: [[298, 326], [150, 336], [72, 282]],    // back along the bottom edge
};
const swooshD = `M${SW.start.join(' ')}C${SW.upper.map(p => p.join(' ')).join(' ')}L${SW.lowerStart.join(' ')}C${SW.lower.map(p => p.join(' ')).join(' ')}Z`;

// Plane: top view, nose along +x, ~104 long. Swept wings and tailplane, slim fuselage, two engines.
const PLANE = 'M52 0C52 -4 47 -6.5 40 -6.5H14L-8 -46H-21L-11 -6.5H-34L-44 -22H-52L-46 -4.5L-49 0L-46 4.5L-52 22H-44L-34 6.5H-11L-21 46H-8L14 6.5H40C47 6.5 52 4 52 0Z'
  + 'M2 -20H12C14 -20 15 -19 15 -17.5C15 -16 14 -15 12 -15H2Z'
  + 'M2 20H12C14 20 15 19 15 17.5C15 16 14 15 12 15H2Z';
// tangent at the swoosh's end sets the plane's heading; plane sits a little beyond it
const end = SW.upper[2], c2 = SW.upper[1];
const HEAD = Math.atan2(end[1] - c2[1], end[0] - c2[0]);
const PLANE_K = 1.08;
const PLANE_AT = [end[0] + Math.cos(HEAD) * 58, end[1] + Math.sin(HEAD) * 58];

// Re-centre horizontally: markup() centres the pin on its own bbox (which counted the plus),
// and the swoosh is authored in that same space, so only the left/right balance changes.
const b0 = build(BASE).bbox;
const dx0 = 256 - (b0.l + b0.r) / 2;
const left = Math.min(b0.l + dx0, SW.start[0]), right = PLANE_AT[0] + 52 * PLANE_K;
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
  // knockout: the pin is cut away around the flight path so the swoosh reads as passing in front
  defs.push(`<mask id="${id}-k" maskUnits="userSpaceOnUse" x="-100" y="-100" width="712" height="712">
      <rect x="-100" y="-100" width="712" height="712" fill="#fff"/>
      <path d="${swooshD}" fill="#000" stroke="#000" stroke-width="${pal.gap ?? 14}" stroke-linejoin="round"/>
    </mask>`);
  const pinBody = pin.replace(`stroke="${pal.arc}"`, `stroke="${arcFill}"`);
  const g = `<g id="icon" fill="none" transform="translate(${DX} 0)">
    <g id="pin" mask="url(#${id}-k)">
    ${pinBody}
    </g>
    <path id="swoosh" d="${swooshD}" fill="${pal.swoosh}"/>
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
  ['01-light-coral', 'Light, coral flight path', { arc: SKY500, v: C.deep, swoosh: C.coral, plane: C.coral }, null],
  ['02-light-deepsea', 'Light, Deep Sea flight path', { arc: SKY500, v: C.deep, swoosh: C.deep, plane: C.coral }, null],
  ['03-light-sky', 'Light, sky flight path', { arc: SKY500, v: C.deep, swoosh: SKY700, plane: C.coral }, null],
  ['04-dark-white', 'Dark, white flight path (reference)', { arc: SKY500, gradient: [SKY500, SKY300], v: C.white, swoosh: C.white, plane: C.white }, C.deep],
  ['05-dark-coral', 'Dark, coral plane', { arc: SKY500, gradient: [SKY500, SKY300], v: C.white, swoosh: C.white, plane: C.coral }, C.deep],
  ['06-dark-coral-path', 'Dark, coral flight path', { arc: '#44AED4', v: C.white, swoosh: C.coral, plane: C.coral }, C.deep],
  ['07-on-sky', 'On Sky Blue', { arc: C.white, v: C.deep, swoosh: C.white, plane: C.white }, C.sky],
  ['08-mono-deepsea', 'One colour Deep Sea', { arc: C.deep, v: C.deep, swoosh: C.deep, plane: C.deep }, null],
];

const items = [];
for (const [file, label, pal, bg] of PALS) {
  const { defs, g } = mark(pal, file);
  fs.writeFileSync(path.join(OUT, file + '.svg'), doc(512, 512, `Vizamore mark: ${label}`, g, defs));
  items.push({ file: `swoosh/${file}.svg`, label, bg });
}

// one horizontal lockup so the swoosh can be judged next to the wordmark
{
  const pal = PALS[0][2], { defs, g } = mark(pal, 'lockup');
  const H = 512, s = 0.34 * 200 / (WM.xHeight / 1000) * (H / 200) * 0.88;   // same proportions as the kit lockup
  const wordD = WM.parts.map(p => p.d).join('');
  const ww = (WM.bbox.x2 - WM.bbox.x1) * s / 1000, xh = WM.xHeight * s / 1000;
  const wx = 470, baseline = 256 + 24 + xh / 2;
  const W = wx + ww + 40;
  const inner = `${g}\n  <g id="wordmark" transform="translate(${f(wx - WM.bbox.x1 * s / 1000)} ${f(baseline)}) scale(${f(s / 1000)})"><path d="${wordD}" fill="${C.deep}"/></g>`;
  fs.writeFileSync(path.join(OUT, '09-lockup.svg'), doc(W, 512, 'Vizamore logo: flight path', inner, defs));
  items.push({ file: 'swoosh/09-lockup.svg', label: 'Lockup with wordmark', bg: null, wide: true });
}

fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(items, null, 2));
console.log(items.map(i => i.file).join('\n'), '\nheading', f(HEAD * 180 / Math.PI), 'plane at', PLANE_AT.map(f), 'DX', DX);
