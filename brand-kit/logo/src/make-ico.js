// Packs each favicon's 16/32/48 px PNGs (png/<name>-16.png …) into <name>.ico (PNG-compressed entries).
//   node src/make-ico.js            (run from brand-kit/logo)
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const sizes = [16, 32, 48];

for (const name of ['favicon', 'favicon-dark', 'favicon-light', 'favicon-sky']) {
  const imgs = sizes.map(s => fs.readFileSync(path.join(root, 'png', `${name}-${s}.png`)));
  const head = Buffer.alloc(6); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let offset = 6 + 16 * sizes.length;
  const dir = sizes.map((s, i) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(s, 0); e.writeUInt8(s, 1); e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
    e.writeUInt32LE(imgs[i].length, 8); e.writeUInt32LE(offset, 12); offset += imgs[i].length;
    return e;
  });
  fs.writeFileSync(path.join(root, `${name}.ico`), Buffer.concat([head, ...dir, ...imgs]));
  console.log(`${name}.ico`, offset, 'bytes');
}
