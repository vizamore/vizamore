// Generates tiny blurred placeholders for every photo under apps/web/public/images
// and writes apps/web/src/generated/blur.json ({ "/images/...": "data:image/webp;base64,..." }).
// next/image uses them as placeholder="blur" so cards never flash empty.
//
//   node scripts/gen-blur.mjs

import { mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "..");
const pub = join(root, "apps/web/public");
const out = join(root, "apps/web/src/generated/blur.json");

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : /\.(jpe?g|png|webp)$/i.test(name) ? [p] : [];
  });
}

const files = walk(join(pub, "images"));
const map = {};
for (const file of files) {
  const buf = await sharp(file).resize(20, 20, { fit: "inside" }).modulate({ saturation: 1.1 }).webp({ quality: 40 }).toBuffer();
  map["/" + relative(pub, file).split(sep).join("/")] = `data:image/webp;base64,${buf.toString("base64")}`;
}
mkdirSync(join(root, "apps/web/src/generated"), { recursive: true });
writeFileSync(out, JSON.stringify(map, null, 0));
console.log(`wrote ${Object.keys(map).length} placeholders to ${out}`);
