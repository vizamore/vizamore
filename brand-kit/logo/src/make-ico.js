// Packs png/favicon-16/32/48.png into favicon.ico (PNG-compressed ICO entries).
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const sizes = [16, 32, 48], imgs = sizes.map(s => fs.readFileSync(path.join(root, 'png', `favicon-${s}.png`)));
const head = Buffer.alloc(6); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const dir = sizes.map((s, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0); e.writeUInt8(s, 1); e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
  e.writeUInt32LE(imgs[i].length, 8); e.writeUInt32LE(offset, 12); offset += imgs[i].length;
  return e;
});
fs.writeFileSync(path.join(root, 'favicon.ico'), Buffer.concat([head, ...dir, ...imgs]));
console.log('favicon.ico', offset, 'bytes');
