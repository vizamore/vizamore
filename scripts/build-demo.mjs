// Builds the static review build of the public site into apps/web/out.
// Usage: npm run build:demo                    (served at the domain root)
//        BASE_PATH=/vizamore npm run build:demo   (served at <user>.github.io/vizamore)
import { spawnSync } from "node:child_process";
import { copyFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

const base = (process.env.BASE_PATH ?? "").replace(/\/$/, "");
const env = { ...process.env, DEMO: "1", NEXT_PUBLIC_BASE_PATH: base, NEXT_TELEMETRY_DISABLED: "1" };
const web = resolve(import.meta.dirname, "../apps/web");
const r = spawnSync("npx", ["next", "build", "--webpack"], { cwd: web, env, stdio: "inherit", shell: true });
if (r.status !== 0) process.exit(r.status ?? 1);

// Next writes segment-prefetch payloads as nested folders
// (visas/__next.X/visas/__PAGE__.txt), but the browser asks for one dotted
// file name (visas/__next.X.visas.__PAGE__.txt). Static hosts do not map one
// to the other, so add flattened copies beside each folder.
const outDir = resolve(web, "out");
let flattened = 0;
function filesUnder(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? filesUnder(p) : [p];
  });
}
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (name.startsWith("__next.")) {
      for (const file of filesUnder(p)) {
        copyFileSync(file, join(dir, [name, ...relative(p, file).split(sep)].join(".")));
        flattened++;
      }
    } else if (name !== "_next") {
      walk(p);
    }
  }
}
walk(outDir);

// GitHub Pages runs Jekyll unless told not to, and Jekyll drops _next/.
writeFileSync(join(outDir, ".nojekyll"), "");

console.log(`\nFlattened ${flattened} prefetch payloads.`);
console.log(`Review build ready in apps/web/out${base ? ` (base path ${base})` : ""}.`);
