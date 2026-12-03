// Temporary lockups for visual comparison only (not part of the kit): the flight mark with
// "vizamore.com" and with "Vizamore", on light and on Deep Sea. Same proportions as the kit's horizontal logo.
//   node src/temp-lockups.js        (run from brand-kit/logo) → temp/ , view with preview.html?set=temp
const fs = require('fs'), path = require('path');
const { C, f } = require('./variations.js');
const FLIGHT = require('./flight.js');
const OUT = path.resolve(__dirname, '..', 'temp');
fs.mkdirSync(OUT, { recursive: true });
for (const x of fs.readdirSync(OUT)) if (x.endsWith('.svg')) fs.unlinkSync(path.join(OUT, x));

// light = the kit's primary colours; dark = the kit's reversed colours on Deep Sea
const PALS = {
  light: { arc: C.sky, v: C.deep, swoosh: C.coral, plane: C.coral, word: C.deep, tld: C.sky700, bg: null },
  dark: { arc: C.sky, gradient: [C.sky, '#82C9E3'], v: C.white, swoosh: C.white, plane: C.coral, word: C.white, tld: '#82C9E3', bg: C.deep },
};
const MB = FLIGHT.MARK_BOX, MW = MB.r - MB.l, MH = MB.b - MB.t;

function lockup(file, title, word, tld, PAL) {
  const W = require(`./${word}`);
  const H = 200, pad = 24, k = H / MH;
  const s = 0.30 * H / (W.xHeight / 1000);                 // same x-height as the kit lockup
  const markW = MW * k, wx = pad + markW + 0.1 * H;
  const baseline = pad + H * 0.6 + (W.xHeight * s / 1000) / 2;
  const { defs, g } = FLIGHT.mark(PAL, file);
  // ".com" in a quieter sky tone (sky-700 on light, sky-300 on Deep Sea) so it reads as a suffix
  let inTld = false;
  const paths = W.parts.map(p => {
    if (tld && p.ch === '.') inTld = true;
    return `<path d="${p.d}" fill="${inTld ? PAL.tld : PAL.word}"/>`;
  }).join('');
  const ww = (W.bbox.x2 - W.bbox.x1) * s / 1000, width = wx + ww + pad, height = H + 2 * pad;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(width)} ${f(height)}" role="img" aria-label="${title}">
  <title>${title}</title>
  <defs>
    ${defs}
  </defs>
  <g transform="translate(${f(pad - MB.l * k)} ${f(pad - MB.t * k)}) scale(${f(k)})">
  ${g}
  </g>
  <g id="wordmark" transform="translate(${f(wx - W.bbox.x1 * s / 1000)} ${f(baseline)}) scale(${f(s / 1000)})">${paths}</g>
</svg>
`;
  fs.writeFileSync(path.join(OUT, file + '.svg'), svg);
  return { file: `temp/${file}.svg`, label: title, bg: PAL.bg, wide: true };
}

const items = [
  lockup('vizamore-com', 'Temp: vizamore.com', 'temp-vizamore-com.json', true, PALS.light),
  lockup('vizamore-com-dark', 'Temp: vizamore.com on Deep Sea', 'temp-vizamore-com.json', true, PALS.dark),
  lockup('Vizamore', 'Temp: Vizamore', 'temp-Vizamore-cap.json', false, PALS.light),
  lockup('Vizamore-dark', 'Temp: Vizamore on Deep Sea', 'temp-Vizamore-cap.json', false, PALS.dark),
];
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(items, null, 2));
console.log(items.map(i => i.file).join('\n'));
