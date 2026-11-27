// Vizamore chibi travellers: procedural 3D models (Three.js r160).
// buildEntry(entry) -> { root: THREE.Group, update(t) }  t in [0,1) is one seamless animation loop.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { character } from './toon.js'; // Pixar-style toon rig (heads, hair, bodies, clothes)

// ---------- palette ----------
export const C = {
  sky50: '#EEF7FB', sky100: '#DAEFF6', sky200: '#B4DFEE', sky300: '#82C9E3', sky400: '#44AED4', sky500: '#0593C6',
  sky600: '#067EAA', sky700: '#07698E', sky800: '#085472', sky900: '#093F56',
  co200: '#FED0C9', co300: '#FEB0A5', co400: '#FE8978', co500: '#FD614B', co600: '#E0523D', co700: '#C34230',
  deep: '#0A1E2B', n100: '#EFF5F8', n200: '#E3EAEF', n300: '#C9D4DC', n400: '#9AAAB6', n500: '#5F717E', n700: '#36454F', n800: '#1F2E39',
  gold: '#E8B64C', straw: '#E7C982', ink: '#22212A', wood: '#8A5A3B', cone: '#E2B36A', white: '#FAFBFC', sand: '#F0DDB4',
};
export const SKIN = { porcelain: '#F7DCCB', fair: '#F3D3B6', light: '#EEC4A3', medium: '#DDA77F', olive: '#C99872', tan: '#C68B5E', brown: '#9E6A47', deep: '#6E4630' };
export const HAIR = { blonde: '#EDC064', honey: '#D9A24E', brown: '#6E4B32', chestnut: '#8A5634', dark: '#3A2A22', black: '#26232B', auburn: '#A4532F', white: '#E4E8EC' };
const WHITE_SHOE = '#F3F5F7', DENIM = '#2E5A7A', KHAKI = '#D6C29A', SAND = '#E8D3A6', ROBE_C = '#F4F6F8', NIGHT = '#24323E';

// ---------- geometry / material helpers ----------
const TAU = Math.PI * 2;
const mats = new Map();
// procedural surface textures (bump maps): cloth weave, denim twill, knit rib, hair strands, fine grain
const TEX = {};
function surfTex(kind) {
  if (TEX[kind]) return TEX[kind];
  const W = 256, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), img = g.createImageData(W, H), r = seeded(kind.length * 977 + 13);
  if (kind === 'curl') { // tight coils: overlapping small rings, tiled seamlessly
    g.fillStyle = '#808080'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * H, rr = 3 + r() * 5, v = 140 + r() * 115 | 0; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 1.5 + r() * 2; for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) { g.beginPath(); g.arc(x + dx, y + dy, rr, 0, TAU); g.stroke(); } }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 4); return (TEX[kind] = t);
  }
  const col = Array.from({ length: W }, () => r());
  for (let i = 0; i < 4; i++) for (let x = 0; x < W; x++) col[x] = (col[x] + col[(x + 1) % W] + col[(x + W - 1) % W]) / 3;
  const cmin = Math.min(...col), cmax = Math.max(...col);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = r() - .5; let v;
    if (kind === 'weave') v = .5 + .32 * Math.sin(x * TAU / 4) * Math.sin(y * TAU / 4) * ((((x >> 2) + (y >> 2)) & 1) ? 1 : -1) + n * .12;
    else if (kind === 'twill') v = .5 + .34 * Math.sin((x + y) * TAU / 6) + n * .14;
    else if (kind === 'knit') { const k = x % 8; v = .5 + .35 * Math.sin((y + (k < 4 ? k : 8 - k) * 1.5) * TAU / 8) + n * .1; }
    else if (kind === 'hair') v = .5 + .42 * ((col[x] - cmin) / (cmax - cmin) - .5) * 2 + n * .05;
    else v = .5 + n * .5;
    const b = Math.max(0, Math.min(255, v * 255)) | 0, o = (y * W + x) * 4;
    img.data[o] = img.data[o + 1] = img.data[o + 2] = b; img.data[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...({ weave: [9, 9], twill: [10, 10], knit: [10, 6], hair: [7, 1], grain: [5, 5] }[kind]));
  return (TEX[kind] = t);
}
// material kinds: fab (woven cloth), denim, knit, hair, skin, gloss (hard plastic), leather
function kindProps(k, color, o) {
  const sheen = (a, rr = .5, t = .55) => ({ sheen: a, sheenRoughness: rr, sheenColor: new THREE.Color(lt(color, t)) });
  switch (k) {
    case 'fab': return { roughness: o.r ?? .8, ...sheen(.5), bumpMap: surfTex('weave'), bumpScale: o.bs ?? 1.6 };
    case 'denim': return { roughness: .85, ...sheen(.45), bumpMap: surfTex('twill'), bumpScale: 2.2 };
    case 'knit': return { roughness: .85, ...sheen(.6, .6), bumpMap: surfTex('knit'), bumpScale: 2.4 };
    case 'hair': return { roughness: .5, ...sheen(.3, .45, .3), bumpMap: surfTex('hair'), bumpScale: 1.1 };
    case 'curl': return { roughness: .7, ...sheen(.35, .5, .25), bumpMap: surfTex('curl'), bumpScale: 4 };
    case 'skin': return { roughness: .5, sheen: .12, sheenRoughness: .6, sheenColor: new THREE.Color('#FFD6C6'), bumpMap: surfTex('grain'), bumpScale: .35 };
    case 'gloss': return { roughness: o.r ?? .32, clearcoat: .9, clearcoatRoughness: .16 };
    case 'leather': return { roughness: .45, clearcoat: .45, clearcoatRoughness: .3, bumpMap: surfTex('grain'), bumpScale: .8 };
  }
  return {};
}
function M(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (o.unique || !mats.has(key)) {
    const m = new THREE.MeshPhysicalMaterial({ color, roughness: o.r ?? 0.52, metalness: o.m ?? 0, side: o.ds ? THREE.DoubleSide : THREE.FrontSide, transparent: o.op != null, opacity: o.op ?? 1, emissive: o.em ? new THREE.Color(o.em) : new THREE.Color(0), emissiveIntensity: o.ei ?? 1, ...kindProps(o.k, color, o) });
    if (o.op != null) m.depthWrite = o.op > .9;
    if (o.unique) return m;
    mats.set(key, m);
  }
  return mats.get(key);
}
function mesh(geo, color, o = {}) {
  const m = new THREE.Mesh(geo, color instanceof THREE.Material ? color : M(color, o));
  m.castShadow = o.cast ?? true; m.receiveShadow = true;
  if (o.p) m.position.set(...o.p);
  if (o.s) m.scale.set(...o.s);
  if (o.rot) m.rotation.set(...o.rot);
  return m;
}
const sph = (r, ws = 40, hs = 28, ...a) => new THREE.SphereGeometry(r, ws, hs, ...a);
const cap = (r, l, rs = 20) => new THREE.CapsuleGeometry(r, l, 8, rs);
const cyl = (rt, rb, h, s = 28, open = false) => new THREE.CylinderGeometry(rt, rb, h, s, 1, open);
const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 4, r ?? Math.min(w, h, d) * 0.35);
const tor = (R, r, arc = TAU, rs = 12, ts = 48) => new THREE.TorusGeometry(R, r, rs, ts, arc);
const lathe = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
const group = (...kids) => { const g = new THREE.Group(); kids.forEach(k => k && g.add(k)); return g; };
const lt = (hex, t) => '#' + new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), t).getHexString();
const dk = (hex, t) => '#' + new THREE.Color(hex).lerp(new THREE.Color('#0A1E2B'), t).getHexString();
const Z = new THREE.Vector3(0, 0, 1);
const dirOf = (yaw, pitch) => new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
// place obj on sphere surface (center c, radius r) facing outward; extra: local z-rotation
function onSurf(obj, c, r, yaw, pitch, lift = 0, spin = 0) {
  const d = dirOf(yaw, pitch);
  obj.position.copy(c).addScaledVector(d, r + lift);
  obj.quaternion.setFromUnitVectors(Z, d);
  if (spin) obj.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(Z, spin));
  return obj;
}
function shape(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; }
const extrude = (s, depth = .04, bevel = .012) => { const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 16 }); g.center(); return g; };
const heartShape = () => { const s = new THREE.Shape(); s.moveTo(0, -.1); s.bezierCurveTo(-.16, .02, -.1, .15, 0, .06); s.bezierCurveTo(.1, .15, .16, .02, 0, -.1); return s; };
const starShape = (R = .1, r = .035) => { const p = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 2, rr = i % 2 ? r : R; p.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return shape(p); };
let rnd = Math.random;
const seeded = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;

// ---------- canvas textures ----------
function screenTex(kind) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 176; const g = cv.getContext('2d');
  g.fillStyle = C.sky50; g.fillRect(0, 0, 256, 176);
  g.fillStyle = C.sky500; g.fillRect(0, 0, 256, 28);
  // plane glyph
  g.save(); g.translate(70, 78); g.rotate(-0.35); g.fillStyle = C.sky500;
  g.beginPath(); g.ellipse(0, 0, 38, 7, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(-4, 0); g.lineTo(-20, -30); g.lineTo(-10, -30); g.lineTo(14, 0); g.lineTo(-10, 30); g.lineTo(-20, 30); g.closePath(); g.fill();
  g.fillStyle = C.co500; g.beginPath(); g.moveTo(-30, -2); g.lineTo(-40, -18); g.lineTo(-32, -18); g.lineTo(-22, -2); g.closePath(); g.fill(); g.restore();
  g.fillStyle = C.n300; [[130, 60, 100], [130, 80, 70], [130, 100, 86]].forEach(([x, y, w]) => { g.beginPath(); g.roundRect(x, y, w, 9, 4); g.fill(); });
  g.fillStyle = C.co500; g.beginPath(); g.roundRect(130, 128, 96, 26, 13); g.fill();
  g.fillStyle = '#fff'; g.font = 'bold 15px sans-serif'; g.fillText(kind === 'phone' ? 'Book' : 'Book now', 148, 147);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
let _scr; const screenMat = () => (_scr ||= new THREE.MeshStandardMaterial({ map: screenTex(), emissive: '#ffffff', emissiveMap: screenTex(), emissiveIntensity: .55, roughness: .3 }));
function blobTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(10,30,43,.55)'); gr.addColorStop(.55, 'rgba(10,30,43,.18)'); gr.addColorStop(1, 'rgba(10,30,43,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(cv); return t;
}
let _blob; const blobMat = () => (_blob ||= new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: .7 }));
// eye: whole-eye texture (dark rim, gradient iris with streaks, pupil, lit lower iris)
const _eyeM = {};
function eyeMat(ic) {
  if (_eyeM[ic]) return _eyeM[ic];
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d');
  g.fillStyle = '#0A1E2B'; g.fillRect(0, 0, S, S);
  const cx = S / 2, cy = S * .54, R = S * .4;
  const gr = g.createLinearGradient(0, cy - R, 0, cy + R); gr.addColorStop(0, dk(ic, .55)); gr.addColorStop(.55, ic); gr.addColorStop(1, lt(ic, .45));
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
  g.strokeStyle = lt(ic, .3); g.globalAlpha = .35; g.lineWidth = 2;
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; g.beginPath(); g.moveTo(cx + Math.cos(a) * R * .42, cy + Math.sin(a) * R * .42); g.lineTo(cx + Math.cos(a) * R * .9, cy + Math.sin(a) * R * .9); g.stroke(); }
  g.globalAlpha = 1; g.lineWidth = S * .035; g.strokeStyle = dk(ic, .7); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
  g.fillStyle = '#0A1E2B'; g.beginPath(); g.arc(cx, cy, R * .44, 0, TAU); g.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (_eyeM[ic] = new THREE.MeshPhysicalMaterial({ map: t, roughness: .18, clearcoat: 1, clearcoatRoughness: .05 }));
}
// ellipsoid eye with planar UVs so the iris texture faces forward
function eyeGeo(rx, ry, rz) {
  const g = sph(1, 32, 24); const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * rx, y * ry, z * rz); uv.setXY(i, z > 0 ? x * .5 + .5 : .02, z > 0 ? y * .5 + .5 : .02); }
  g.computeVertexNormals(); return g;
}
let _blush; const blushMat = () => (_blush ||= (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(254,137,120,.75)'); gr.addColorStop(.5, 'rgba(254,160,150,.4)'); gr.addColorStop(1, 'rgba(254,176,165,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: .6 }); })());
// soft cloth folds on lathe garments: radial ripple that grows toward the hem
function folds(geo, segs, n, amp, yTop, yBot) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = THREE.MathUtils.clamp((yTop - y) / (yTop - yBot), 0, 1);
    const k = 1 + amp * f * f * Math.sin(n * Math.atan2(x, z)); p.setX(i, x * k); p.setZ(i, z * k);
  }
  geo.computeVertexNormals();
  const nn = geo.attributes.normal, np = p.count / (segs + 1);
  for (let j = 0; j < np; j++) { const a = j, b = segs * np + j; const v = new THREE.Vector3(nn.getX(a) + nn.getX(b), nn.getY(a) + nn.getY(b), nn.getZ(a) + nn.getZ(b)).normalize(); nn.setXYZ(a, v.x, v.y, v.z); nn.setXYZ(b, v.x, v.y, v.z); }
  return geo;
}
const foldLathe = (pts, n, amp, yTop, yBot, segs = 72) => folds(lathe(pts, segs), segs, n, amp, yTop, yBot);
// tapered hair lock (root at origin, pointing +y)
let _lock; const lockGeo = () => (_lock ||= lathe([[0, 0], [.05, .02], [.075, .07], [.07, .13], [.048, .19], [.018, .235], [0, .25]], 20));

export const OPTS = { blink: true };
// ---------- animation registry ----------
let ANIM = [];
const anim = f => ANIM.push(f);
const S1 = (t, ph = 0, k = 1) => Math.sin(TAU * (t * k + ph));

// ---------- props ----------
function planeModel(scale = 1, body = C.white) {
  const g = group(
    mesh(cap(.075, .42), body, { rot: [0, 0, Math.PI / 2] }),
    mesh(sph(.075, 20, 14), C.sky700, { p: [.27, .01, 0], s: [.5, .6, .9] }),
    mesh(rbox(.16, .025, .7, .012), C.sky500, { p: [.02, -.01, 0] }),
    mesh(rbox(.08, .02, .26, .01), C.sky500, { p: [-.25, .02, 0] }),
    mesh(rbox(.12, .15, .025, .012), C.co500, { p: [-.26, .09, 0], rot: [0, 0, -.35] }),
  );
  g.scale.setScalar(scale); return g;
}
const PROPS = {
  passport: () => group(mesh(rbox(.22, .3, .045, .02), C.sky800, { p: [0, .2, 0], k: 'leather' }), mesh(rbox(.205, .285, .034, .008), '#FBF7EE', { p: [.012, .2, 0] }),
    mesh(tor(.05, .008, TAU, 8, 32), C.gold, { p: [0, .24, .024], m: .7, r: .25 }), mesh(tor(.05, .006, TAU, 6, 32), C.gold, { p: [0, .24, .024], s: [.45, 1, 1], m: .7, r: .25 }), mesh(rbox(.1, .007, .006, .003), C.gold, { p: [0, .24, .025], m: .7 }),
    mesh(rbox(.12, .014, .01, .005), C.gold, { p: [0, .13, .025], m: .7 }), mesh(rbox(.08, .01, .01, .004), C.gold, { p: [0, .345, .025], m: .7 })),
  boardingpass: () => group(mesh(rbox(.36, .19, .016, .006), C.white, { p: [0, .16, 0] }), mesh(rbox(.1, .19, .02, .006), C.co400, { p: [.14, .16, 0] }), mesh(rbox(.16, .02, .02, .005), C.n300, { p: [-.05, .12, .004] }), mesh(rbox(.1, .02, .02, .005), C.n300, { p: [-.08, .17, .004] }), mesh(rbox(.36, .03, .019, .006), C.sky500, { p: [-.05, .24, .001], s: [.72, 1, 1] }),
    ...[0, 1, 2, 3, 4, 5, 6].map(i => mesh(rbox(i % 3 ? .006 : .011, .1, .006, .002), C.n800, { p: [.11 + i * .011, .15, .012], cast: false })), ...[-1, 1].map(k => mesh(cyl(.006, .006, .022, 8), C.white, { p: [.09, .16 + k * .05, 0], rot: [Math.PI / 2, 0, 0], cast: false })),
    (() => { const p = planeModel(.18, C.sky500); p.position.set(-.06, .19, .02); p.rotation.set(Math.PI / 2, 0, .3); return p; })()),
  ticket: () => group(mesh(rbox(.32, .16, .018, .008), C.co400, { p: [0, .15, 0] }), mesh(extrude(starShape(.04, .016), .008, .004), C.white, { p: [-.06, .15, .015] }), mesh(rbox(.008, .14, .02, .002), C.white, { p: [.08, .15, .002] })),
  keycard: () => group(mesh(rbox(.26, .17, .016, .008), C.sky600, { p: [0, .14, 0], r: .35 }), mesh(rbox(.26, .035, .02, .004), C.sky900, { p: [0, .17, 0] }), mesh(sph(.022), C.gold, { p: [.07, .1, .01], m: .6 })),
  phone: () => { const g = group(mesh(rbox(.14, .26, .03, .02), C.n800, { p: [0, .14, 0], k: 'gloss' }), mesh(rbox(.05, .07, .015, .012), C.n700, { p: [-.03, .22, -.018], k: 'gloss' }), mesh(cyl(.012, .012, .01, 12), '#111820', { p: [-.03, .235, -.027], rot: [Math.PI / 2, 0, 0], k: 'gloss' }), mesh(rbox(.008, .05, .012, .004), C.n500, { p: [.072, .18, 0], m: .5 })); const s = new THREE.Mesh(new THREE.PlaneGeometry(.115, .225), screenMat()); s.position.set(0, .14, .017); g.add(s); g.rotation.x = -.35; return g; },
  coffee: (c, ph) => {
    const g = group(mesh(cyl(.085, .065, .23, 32), C.white, { p: [0, .13, 0], k: 'gloss', r: .5 }), mesh(cyl(.083, .077, .09, 32, true), '#B98A5E', { p: [0, .12, 0], ds: true, k: 'knit' }), mesh(cyl(.092, .092, .035, 32), C.n700, { p: [0, .26, 0], k: 'gloss' }), mesh(cyl(.06, .085, .025, 32), C.n700, { p: [0, .285, 0], k: 'gloss' }), mesh(rbox(.03, .01, .02, .004), '#1A262F', { p: [.03, .3, .02] }), mesh(extrude(heartShape(), .006, .002), C.co400, { p: [0, .12, .085], s: [.3, .3, .3] }));
    for (let i = 0; i < 3; i++) { const m = M('#ffffff', { op: .6, unique: true }); const s = mesh(sph(.035, 16, 12), m, { cast: false }); g.add(s); anim(t => { const u = (t * 2 + i / 3) % 1; s.position.set(Math.sin(u * 6 + i) * .03, .32 + u * .3, 0); s.scale.setScalar(.6 + u); m.opacity = .55 * Math.sin(u * Math.PI); }); }
    return g;
  },
  icecream: () => group(mesh(cyl(.075, .005, .22, 20), C.cone, { p: [0, .08, 0] }), mesh(sph(.085), C.co300, { p: [0, .22, 0] }), mesh(sph(.07), C.sky200, { p: [0, .33, 0] })),
  drink: () => group(mesh(cyl(.08, .065, .24), C.sky200, { p: [0, .13, 0], op: .75, r: .1 }), mesh(cyl(.07, .058, .16), C.co400, { p: [0, .1, 0], op: .85 }), mesh(cyl(.01, .01, .3, 8), C.co500, { p: [.03, .3, 0], rot: [0, 0, -.3] }), mesh(tor(.05, .018), C.co300, { p: [-.07, .25, 0], rot: [0, Math.PI / 2, 0] })),
  selfie: () => { const g = group(mesh(cyl(.016, .016, .7, 10), C.n700, { p: [0, .38, 0] })); const ph = PROPS.phone(); ph.position.set(0, .66, .02); ph.rotation.x = .4; g.add(ph); return g; },
  flag: (c, ph) => { const g = group(mesh(cyl(.018, .018, 1.0, 10), C.n700, { p: [0, .45, 0] }), mesh(sph(.03), C.gold, { p: [0, .96, 0], m: .5 })); const f = mesh(extrude(shape([[0, 0], [.36, -.11], [0, -.22]]), .015, .006), C.co400, { p: [.18, .82, 0] }); const fp = group(f); g.add(fp); anim(t => fp.rotation.y = .25 * S1(t, ph, 2)); return g; },
  balloon: (c, ph) => { const g = group(mesh(cyl(.005, .005, .65, 6), C.n400, { p: [0, .33, 0], cast: false })); const b = group(mesh(sph(.16), c.balloon || C.co400, { s: [1, 1.15, 1], r: .25 }), mesh(cyl(.02, .035, .05, 10), dk(c.balloon || C.co400, .2), { p: [0, -.19, 0] })); b.position.y = .85; g.add(b); anim(t => { b.position.y = .85 + .04 * S1(t, ph); b.rotation.z = .08 * S1(t, ph + .25); }); return g; },
  planeToy: (c, ph) => { const p = planeModel(.6); p.position.set(.05, .12, .05); p.rotation.set(0, -.5, .35); anim(t => p.rotation.z = .35 + .12 * S1(t, ph, 2)); return group(p); },
  umbrella: () => group(mesh(cyl(.016, .016, 1.1, 10), C.n700, { p: [0, .45, 0] }), mesh(sph(.62, 8, 6, 0, TAU, 0, 1.15), C.sky400, { p: [0, .95, 0], ds: true, r: .5 }), mesh(sph(.03), C.n700, { p: [0, 1.6, 0] })),
  stamp: () => group(mesh(cyl(.045, .045, .14, 16), C.wood, { p: [0, .12, 0] }), mesh(sph(.06), '#6B4A32', { p: [0, .22, 0] }), mesh(rbox(.2, .06, .12, .02), C.co500, { p: [0, .03, 0] })),
  bags: (c) => group(mesh(rbox(.26, .3, .11, .03), c.bagc || C.co300, { p: [0, -.22, 0] }), mesh(tor(.07, .012, Math.PI), dk(c.bagc || C.co300, .3), { p: [0, -.07, 0] }), mesh(extrude(starShape(.05, .02), .01, .004), C.white, { p: [0, -.22, .062] }), mesh(rbox(.22, .26, .1, .03), C.sky300, { p: [.15, -.25, -.08] }), mesh(tor(.06, .011, Math.PI), dk(C.sky300, .3), { p: [.15, -.12, -.08] })),
  briefcase: () => group(mesh(rbox(.42, .3, .11, .03), '#6B4A32', { p: [0, -.2, 0], r: .4 }), mesh(tor(.06, .014, Math.PI), '#4A2F22', { p: [0, -.05, 0] }), mesh(rbox(.06, .04, .02, .006), C.gold, { p: [0, -.12, .06], m: .6 })),
  stick: () => group(mesh(cyl(.022, .022, 1.0, 10), C.wood, { p: [0, -.4, 0] }), mesh(sph(.04), '#6B4A32', { p: [0, .1, 0] })),
  point: () => group(),
};
const CENTER = {
  laptop: () => { const g = group(mesh(rbox(.56, .035, .38, .015), C.n300, { m: .45, r: .3 }), mesh(rbox(.16, .004, .1, .01), C.n200, { p: [0, .018, .12], m: .4, r: .3 })); for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) g.add(mesh(rbox(.038, .008, .036, .006), C.n700, { p: [-.21 + k * .0467 + (r % 2) * .012, .018, -.12 + r * .045], cast: false })); g.add(mesh(rbox(.2, .008, .036, .006), C.n700, { p: [0, .018, .06], cast: false })); const sc = group(mesh(rbox(.56, .38, .03, .015), C.n800, { p: [0, .19, 0], r: .35 })); const s = new THREE.Mesh(new THREE.PlaneGeometry(.5, .32), screenMat()); s.position.set(0, .19, .017); sc.add(s); sc.position.set(0, .01, -.17); sc.rotation.x = -.2; g.add(sc); g.rotation.x = .25; return { g, off: [0, -.02, .12] }; },
  visa: () => { const g = group(mesh(rbox(.36, .46, .012, .006), C.white), mesh(rbox(.36, .08, .014, .006), C.sky500, { p: [0, .19, 0] })); [[.1, -.02], [.06, -.08], [.09, -.14]].forEach(([w, y], i) => g.add(mesh(rbox(.24 - i * .04, .02, .016, .005), C.n300, { p: [-.03, y + .08, .003] }))); const st = group(mesh(tor(.065, .011), C.co600), mesh(rbox(.05, .016, .016, .005), C.co600, { p: [-.018, -.01, 0], rot: [0, 0, -.8] }), mesh(rbox(.08, .016, .016, .005), C.co600, { p: [.022, .008, 0], rot: [0, 0, .9] })); st.position.set(.08, -.13, .015); g.add(st); g.rotation.z = -.08; anim(t => st.scale.setScalar(1 + .08 * Math.max(0, S1(t)))); return { g, off: [0, .12, .1] }; },
  map: () => { const g = group(); [[-.17, .3, C.sky50], [0, -.3, C.sky100], [.17, .3, C.sky50]].forEach(([x, ry, col]) => g.add(mesh(rbox(.18, .3, .01, .004), col, { p: [x, 0, ry > 0 ? 0 : .03], rot: [0, ry, 0] }))); for (let i = 0; i < 6; i++) g.add(mesh(sph(.012, 8, 6), C.co500, { p: [-.2 + i * .07, -.06 + Math.sin(i) * .05, .03] })); const pin = group(mesh(sph(.035), C.co500), mesh(cyl(.018, 0, .06, 10), C.co500, { p: [0, -.045, 0] })); pin.position.set(.2, .07, .05); g.add(pin); return { g, off: [0, .06, .12] }; },
  globe: () => { const g = group(mesh(sph(.22), C.sky400, { r: .3 }), mesh(tor(.25, .01, Math.PI), C.n400, { rot: [0, 0, -Math.PI / 2 + .3], m: .5 }), mesh(cyl(.02, .02, .1, 8), C.n700, { p: [0, -.28, 0] }), mesh(cyl(.1, .12, .03), C.n700, { p: [0, -.33, 0] })); [[.3, .3], [-.6, -.1], [1.3, .5], [2.4, -.3], [-1.8, .2]].forEach(([y, p]) => g.add(onSurf(mesh(sph(.07, 16, 12), C.sky200, { s: [1.3, 1, .35] }), new THREE.Vector3(), .2, y, p))); const spin = g.children[0]; anim(t => g.rotation.y = .3 * S1(t)); return { g, off: [0, .25, .1] }; },
  calendar: () => { const g = group(mesh(rbox(.42, .42, .03, .02), C.white), mesh(rbox(.42, .1, .035, .02), C.sky600, { p: [0, .16, 0] })); [-.12, 0, .12].forEach(x => g.add(mesh(tor(.02, .007), C.n700, { p: [x, .22, 0], rot: [0, Math.PI / 2, 0] }))); for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) g.add(mesh(rbox(.05, .04, .01, .005), C.n300, { p: [-.135 + k * .09, .05 - r * .08, .018] })); const ring = mesh(tor(.042, .008), C.co500, { p: [.045, -.03, .02] }); g.add(ring); anim(t => ring.scale.setScalar(1 + .1 * S1(t))); return { g, off: [0, .12, .1] }; },
  shirt: () => ({ g: group(mesh(rbox(.36, .08, .26, .03), C.co300), mesh(rbox(.1, .085, .06, .02), lt(C.co300, .4), { p: [0, .005, .1] })), off: [0, .02, .08] }),
  gift: () => ({ g: group(mesh(rbox(.3, .26, .26, .03), C.co400), mesh(rbox(.05, .27, .27, .01), C.white), mesh(rbox(.31, .27, .05, .01), C.white), mesh(tor(.05, .015), C.white, { p: [-.04, .16, 0], rot: [0, 0, .6] }), mesh(tor(.05, .015), C.white, { p: [.04, .16, 0], rot: [0, 0, -.6] })), off: [0, .05, .1] }),
  camera: () => ({ g: group(mesh(rbox(.36, .24, .16, .04), C.n800, { k: 'leather' }), mesh(rbox(.37, .08, .165, .03), C.n200, { p: [0, .085, 0], m: .6, r: .3 }), mesh(rbox(.12, .06, .1, .02), C.n700, { p: [-.07, .14, 0], k: 'gloss' }), mesh(cyl(.085, .09, .1, 32), C.n700, { p: [0, 0, .12], rot: [Math.PI / 2, 0, 0], k: 'gloss' }),
    mesh(tor(.087, .01, TAU, 8, 32), C.n400, { p: [0, 0, .15], m: .7, r: .3 }), mesh(tor(.07, .008, TAU, 8, 32), C.n800, { p: [0, 0, .172] }), mesh(cyl(.06, .06, .02, 32), C.sky400, { p: [0, 0, .175], rot: [Math.PI / 2, 0, 0], k: 'gloss', r: .05, m: .2 }), mesh(sph(.018, 10, 8), '#FFFFFF', { p: [-.02, .02, .186], em: '#FFFFFF', ei: .6, cast: false }),
    mesh(cyl(.025, .025, .025, 16), C.n300, { p: [.12, .14, .02], m: .6, r: .3 }), mesh(cyl(.02, .02, .03, 16), C.co400, { p: [.06, .14, .03], k: 'gloss' }), ...[-1, 1].map(s => mesh(tor(.02, .007, TAU, 6, 12), C.n500, { p: [s * .18, .1, 0], rot: [0, Math.PI / 2, 0], m: .6 }))), off: [0, .02, .08] }),
  bino: () => ({ g: group(mesh(cyl(.075, .08, .2, 20), C.n800, { p: [-.09, 0, 0], rot: [Math.PI / 2, 0, 0] }), mesh(cyl(.075, .08, .2, 20), C.n800, { p: [.09, 0, 0], rot: [Math.PI / 2, 0, 0] }), mesh(rbox(.1, .06, .08, .02), C.n700), mesh(cyl(.055, .055, .02, 20), C.sky400, { p: [-.09, 0, .1], rot: [Math.PI / 2, 0, 0], r: .05 }), mesh(cyl(.055, .055, .02, 20), C.sky400, { p: [.09, 0, .1], rot: [Math.PI / 2, 0, 0], r: .05 })), off: [0, .05, .06] }),
  book: () => ({ g: group(mesh(rbox(.24, .3, .02, .008), C.white, { p: [-.115, 0, 0], rot: [0, .3, 0] }), mesh(rbox(.24, .3, .02, .008), C.white, { p: [.115, 0, 0], rot: [0, -.3, 0] }), mesh(rbox(.5, .32, .015, .008), C.sky600, { p: [0, 0, -.03] })), off: [0, .1, .1] }),
};

/* LEGACY_ROUND_RIG_START: the old round rig, replaced by the toon rig in toon.js (full copy in legacy/chibi3d-round.js)
// arm poses for the right-hand (+x) arm: [shoulderX, shoulderZ, elbowX, elbowZ]
const POSE = {
  down: [0, .2, -.15, 0], front: [-1.05, -.38, -.85, 0], chest: [-.75, -.42, -1.55, 0], up: [-.35, 2.45, -.4, 0],
  side: [0, .5, 0, 0], camera: [-1.55, -.5, -1.25, 0], bino: [-2.05, -.42, -1.2, 0], out: [-1.25, .75, -.1, 0],
  selfie: [-2.1, .95, -.25, 0], hip: [.15, .75, 0, -1.9], bag: [0, .28, -.1, 0],
};
const HEAD_Y = 1.84;

function hairFor(c, hg, hr) {
  const col = c.hc || HAIR.dark, d = dk(col, .14), hl = new THREE.Color(col).getHSL({}).l < .3 ? col : lt(col, .1), st = c.hair || 'short';
  const o = { k: 'hair', ds: true };
  const H = (x = {}) => ({ k: 'hair', ...x });
  const top = (r, th) => mesh(sph(r, 64, 40, 0, TAU, 0, th), col, o);
  const back = (r, th, w = Math.PI) => mesh(sph(r, 64, 40, Math.PI + (Math.PI - w) / 2, w, 0, th), col, o);
  const O = new THREE.Vector3();
  // a tapered lock lying on the scalp, pointing down; tilt swings it sideways
  const lock = (yaw, pitch, len = .8, tilt = 0, w = 1, colr = col, tuck = .5) => { const m = mesh(lockGeo(), colr, H({ rot: [tuck, 0, Math.PI + tilt] })); m.scale.set(w * 1.35, len * 1.15, .3); hg.add(onSurf(group(m), O, hr + .05, yaw, pitch)); };
  const fringe = (spec) => spec.forEach(([y, p, len, tilt, w], i) => lock(y, p, len, tilt, w ?? 1, i % 2 ? d : col));
  // crown locks swept back give the scalp a combed texture
  const crown = (n, pitch, len = .9, colr = d) => { for (let i = 0; i < n; i++) { const y = Math.PI + (i / (n - 1) - .5) * 2.4; lock(y, pitch, len, 0, 1.1, i % 2 ? colr : col, .5); } };
  // sculpted bangs: a hair shell over the forehead whose lower edge is scalloped into locks and tucks onto the skin
  const bangs = (width, edge, waves, slant = 0, colr = col) => {
    const R = hr + .062, g = sph(1, 64, 40, Math.PI / 2 - width / 2, width, 0, 1.5), pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), th = Math.acos(THREE.MathUtils.clamp(y, -1, 1));
      let ph = Math.atan2(z, -x); const u = THREE.MathUtils.clamp((ph - (Math.PI / 2 - width / 2)) / width, 0, 1);
      let e = edge + slant * (u - .5); waves.forEach(([n, dp]) => { e -= dp * (1 - Math.abs(Math.sin(n * Math.PI * u))); });
      e = 1.05 + (e - 1.05) * Math.pow(Math.sin(Math.PI * u), .6);
      const t2 = th / 1.5 * e, rr = R - .058 * THREE.MathUtils.smoothstep(t2, e - .3, e);
      pos.setXYZ(i, -Math.cos(ph) * Math.sin(t2) * rr, Math.cos(t2) * rr, Math.sin(ph) * Math.sin(t2) * rr);
    }
    g.computeVertexNormals(); hg.add(mesh(g, colr, H({ ds: true })));
  };
  switch (st) {
    case 'short':
      hg.add(top(hr + .045, 1.12), back(hr + .04, 2.0, Math.PI * 1.08));
      bangs(1.8, 1.24, [[5, .14]]); break;
    case 'side':
      hg.add(top(hr + .045, 1.1), back(hr + .04, 2.0, Math.PI * 1.08));
      bangs(1.9, 1.2, [[4, .1], [1, .1]], .3);
      hg.add(onSurf(mesh(cap(.012, .3, 6), d, { rot: [0, 0, 0] }), O, hr + .05, .55, 1.05)); break; // side parting
    case 'buzz': hg.add(top(hr + .018, 1.25), back(hr + .015, 1.95, Math.PI * 1.1)); break;
    case 'bald':
      [-1, 1].forEach(s => hg.add(mesh(sph(.16, 24, 18), col, H({ p: [s * (hr - .06), -.02, -.14], s: [.6, 1, 1.1] }))));
      hg.add(back(hr + .02, 2.0, Math.PI * .7)); break;
    case 'long': case 'pigtails': case 'bob': case 'bun': case 'pony': {
      hg.add(top(hr + .05, st === 'bun' || st === 'pony' ? 1.2 : 1.08));
      hg.add(back(hr + .045, st === 'bob' ? 2.35 : 2.15, Math.PI * (st === 'bob' ? 1.3 : 1.12)));
      // centre parting
      if (st !== 'bun' && st !== 'pony') hg.add(onSurf(mesh(cap(.012, .26, 6), d), O, hr + .055, 0, 1.12));
      if (st === 'long') {
        // a curtain of locks down the back and over the shoulders
        for (let i = 0; i < 9; i++) { const a = Math.PI * (.58 + i / 8 * .84), x = Math.sin(a) * .5, z = Math.cos(a) * .46 - .08; hg.add(mesh(cap(.15, .52), i % 2 ? col : d, H({ p: [x, -.5, z], rot: [Math.cos(a) * .12, 0, -Math.sin(a) * .1] }))); hg.add(mesh(sph(.13, 20, 14), hl, H({ p: [x * 1.05, -.86, z * 1.02], s: [1, .7, 1] }))); }
        [-1, 1].forEach(s => { hg.add(mesh(cap(.13, .5), col, H({ p: [s * .5, -.55, .1], rot: [0, 0, s * .08] })), mesh(cap(.1, .42), hl, H({ p: [s * .42, -.6, .2], rot: [.05, 0, s * .1] })), mesh(sph(.12, 20, 14), col, H({ p: [s * .55, -.88, .14], s: [1, .7, 1] }))); });
        bangs(2.0, 1.26, [[2, .3], [6, .07]]);
      }
      if (st === 'bob') { [-1, 1].forEach(s => { hg.add(mesh(sph(.24, 24, 18), col, H({ p: [s * .5, -.32, .02], s: [.7, 1, 1] }))); hg.add(mesh(sph(.18, 24, 18), hl, H({ p: [s * .44, -.38, .2], s: [.6, .9, .8] }))); }); bangs(2.0, 1.3, [[7, .05]]); }
      if (st === 'bun') { hg.add(mesh(sph(.24), d, H({ p: [0, .5, -.38] })), mesh(tor(.17, .05, TAU, 10, 32), col, H({ p: [0, .46, -.35], rot: [.9, 0, 0] }))); bangs(1.8, 1.18, [[4, .1]], .35); }
      if (st === 'pony') { hg.add(mesh(cap(.14, .5), d, H({ p: [0, -.12, -.72], rot: [.35, 0, 0] })), mesh(cap(.09, .35), hl, H({ p: [.03, -.18, -.76], rot: [.3, 0, .06] })), mesh(tor(.08, .03), C.co400, { p: [0, .22, -.62], rot: [Math.PI / 2 + .35, 0, 0], k: 'gloss' })); bangs(1.8, 1.18, [[4, .1]], .35); }
      if (st === 'pigtails') { [-1, 1].forEach(s => hg.add(mesh(sph(.2), d, H({ p: [s * .64, .14, -.12] })), mesh(sph(.13), hl, H({ p: [s * .72, .02, -.08] })), mesh(tor(.07, .025), C.co400, { p: [s * .53, .16, -.1], rot: [0, Math.PI / 2, 0], k: 'gloss' }))); bangs(1.8, 1.24, [[5, .13]]); }
      break;
    }
    case 'curly': {
      const r2 = seeded(7);
      for (let i = 0; i < 110; i++) {
        const y = 1 - (i / 109) * 1.55, rr = Math.sqrt(1 - y * y), a = i * 2.39996;
        const v = new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr);
        if (v.z > .25 && v.y < .42) continue; // keep the face clear
        const k = r2(), m = mesh(sph(.12 + k * .05, 20, 14), i % 3 ? col : d, H({ p: v.multiplyScalar(hr + .07 + k * .03).toArray(), r: .6 }));
        m.rotation.set(r2() * 3, r2() * 3, 0); hg.add(m);
      }
      break;
    }
  }
}

function faceFor(c, hg, fc, fr, narrow) {
  const eyes = group(); hg.add(eyes);
  const ey = narrow ? .4 : .34, ep = -.02;
  const e = c.expr || 'smile';
  const ic = c.eyec || (c.hc === HAIR.blonde || c.hc === HAIR.honey ? '#3F86B8' : c.skin === SKIN.fair || c.skin === SKIN.porcelain ? '#5B4A3A' : '#6A4430');
  const eyeMesh = (yaw) => {
    const g = group(); onSurf(g, fc, fr, yaw, ep, -.01);
    const m = new THREE.Mesh(eyeGeo(.0765, .106, .05), eyeMat(ic));
    const h1 = mesh(sph(.026, 12, 8), '#ffffff', { p: [.028, .045, .048], em: '#ffffff', ei: .7, cast: false }), h2 = mesh(sph(.012, 8, 6), '#ffffff', { p: [-.026, -.042, .046], em: '#ffffff', ei: .7, cast: false });
    // upper lid line, flicked out at the outer corner, plus lashes on the feminine cast
    const side = Math.sign(yaw) || 1;
    const lid = mesh(tor(.086, .014, 2.3, 8, 24), C.deep, { s: [.98, 1.22, 1], rot: [0, 0, (Math.PI - 2.3) / 2], p: [0, -.004, .01], cast: false, r: .4 });
    g.add(m, h1, h2, lid);
    if (c.fem) [0, 1].forEach(i => g.add(mesh(cap(.009, .045 - i * .012, 6), C.deep, { p: [side * (.074 + i * .004), .062 - i * .028, .012], rot: [0, 0, -side * (.85 + i * .45)], cast: false })));
    eyes.add(g); return g;
  };
  const arcEye = (yaw, up) => { eyes.add(onSurf(mesh(tor(.055, .014, Math.PI, 8, 20), C.deep, { cast: false }), fc, fr, yaw, ep, .003, up ? 0 : Math.PI)); if (c.fem && !up) [0, 1].forEach(i => eyes.add(onSurf(mesh(cap(.008, .035, 6), C.deep, { cast: false }), fc, fr, yaw + (i ? .07 : -.07) * (yaw > 0 ? 1 : -1), ep - .07, .004, (i ? .4 : -.2)))); };
  const live = [];
  if (e === 'sleep') { arcEye(-ey, false); arcEye(ey, false); }
  else if (e === 'happy') { arcEye(-ey, true); arcEye(ey, true); }
  else if (e === 'wink') { live.push(eyeMesh(-ey)); arcEye(ey, true); }
  else { live.push(eyeMesh(-ey), eyeMesh(ey)); }
  // brows
  const bc = c.head ? dk(c.skin, .55) : dk(c.hc || HAIR.dark, .1);
  [-1, 1].forEach(s => hg.add(onSurf(mesh(cap(.016, .08, 8), bc, { cast: false }), fc, fr, s * ey, .2, .005, Math.PI / 2 + s * .12)));
  // blush, nose, mouth
  [-1, 1].forEach(s => hg.add(onSurf(mesh(new THREE.CircleGeometry(.11, 32), blushMat(), { cast: false }), fc, fr, s * (ey + .2), -.2, .008)));
  if (c.freckles) { const r3 = seeded(31); [-1, 1].forEach(s => { for (let i = 0; i < 6; i++) hg.add(onSurf(mesh(sph(.009, 8, 6), dk(c.skin, .3), { cast: false, s: [1, 1, .4] }), fc, fr, s * (ey + .08 + r3() * .2), -.12 - r3() * .1, 0)); }); }
  // button nose with a soft highlight
  hg.add(onSurf(mesh(sph(.034, 20, 14), dk(c.skin, .07), { cast: false, k: 'skin', s: [1.15, .9, 1] }), fc, fr, 0, -.12, -.012));
  hg.add(onSurf(mesh(sph(.01, 8, 6), lt(c.skin, .6), { cast: false }), fc, fr, .02, -.1, .012));
  const lift = c.beard ? .045 : 0;
  if (e === 'open' || e === 'happy') { const m = group(mesh(sph(.08, 24, 16, 0, TAU, Math.PI / 2, Math.PI / 2), '#7A2A22', { s: [1, .9, .35], cast: false, ds: true }), mesh(rbox(.1, .022, .02, .008), '#FFFFFF', { p: [0, -.006, -.004], cast: false }), mesh(sph(.04, 16, 10), C.co400, { p: [0, -.045, .005], s: [1, .6, .5], cast: false })); hg.add(onSurf(m, fc, fr, 0, -.3, lift - .005)); }
  else if (e === 'sleep') hg.add(onSurf(mesh(tor(.025, .01), '#7A2A22', { cast: false }), fc, fr, 0, -.3, lift));
  else hg.add(onSurf(mesh(tor(.07, .015, Math.PI, 8, 24), '#5A2A22', { cast: false }), fc, fr, 0, -.27, lift, Math.PI));
  if (c.beard) {
    const op = c.beard === 'stubble' ? { r: .9, op: .45 } : { r: .8 };
    const jaw = mesh(sph(fr + .035, 48, 24, .15, Math.PI - .3, 1.85, Math.PI - 1.85), c.hc || HAIR.black, { ...op, ds: true });
    jaw.position.copy(fc); hg.add(jaw);
    if (c.beard !== 'stubble') hg.add(onSurf(mesh(cap(.035, .12, 10), c.hc || HAIR.black, { r: .8 }), fc, fr, 0, -.19, .02, Math.PI / 2));
  }
  if (c.glasses || c.sunglasses) {
    const gc = c.sunglasses ? C.n800 : C.deep;
    [-1, 1].forEach(s => { const r = onSurf(group(mesh(tor(.1, .014, TAU, 8, 32), gc, { cast: false })), fc, fr, s * ey, ep, .035); if (c.sunglasses) r.add(mesh(new THREE.CircleGeometry(.1, 28), M(C.n800, { r: .1, op: .92 }), { cast: false })); hg.add(r); });
    hg.add(onSurf(mesh(cap(.012, .1, 6), gc, { cast: false }), fc, fr, 0, ep + .02, .05, Math.PI / 2));
  }
  return live;
}

function headFor(c, upper) {
  const hg = new THREE.Group(); hg.position.y = HEAD_Y; upper.add(hg);
  let fc = new THREE.Vector3(), fr = .6, narrow = false;
  if (c.head === 'hijab' || c.head === 'ghutra') {
    const cloth = c.head === 'hijab' ? c.hcol : (c.gcol || ROBE_C);
    hg.add(mesh(sph(.66, 64, 40), cloth, { s: [1, 1.05, .98], k: 'fab', bs: 1.2 }));
    fc = new THREE.Vector3(0, -.04, .22); fr = .52; narrow = true;
    hg.add(mesh(sph(fr, 48, 32), c.skin, { p: fc.toArray(), k: 'skin' }));
    // soft rolled edge where the cloth frames the face
    hg.add(mesh(tor(.445, .045, TAU, 12, 56), c.head === 'hijab' ? dk(c.hcol, .12) : C.n200, { p: [0, -.04, .485], rot: [.18, 0, 0], s: [1, 1.06, 1], k: 'fab' }));
    if (c.head === 'hijab') {
      hg.add(mesh(tor(.43, .02, TAU, 8, 56), lt(c.hcol, .4), { p: [0, -.04, .5], rot: [.18, 0, 0], s: [1, 1.06, 1], k: 'fab' }));
      // gathered folds at the crown and a pearl pin at the cheek
      for (let i = 0; i < 5; i++) hg.add(onSurf(mesh(cap(.03, .34, 8), dk(c.hcol, .06), { k: 'fab', s: [1, 1, .6] }), new THREE.Vector3(), .655, Math.PI * (.62 + i * .19), .55 - Math.abs(i - 2) * .06, -.012, 0));
      hg.add(mesh(sph(.036, 20, 14), '#FFF8EE', { p: [-.33, -.36, .5], k: 'gloss', r: .2 }), mesh(tor(.04, .009, TAU, 8, 24), C.gold, { p: [-.33, -.36, .5], m: .7, r: .25, rot: [.3, -.5, 0] }));
    }
    if (c.head === 'ghutra') {
      // agal: two thick black cords seated level on the crown, with the two tasselled tails at the back
      hg.add(mesh(tor(.565, .046, TAU, 14, 64), C.ink, { p: [0, .36, 0], rot: [Math.PI / 2, 0, 0], k: 'fab', r: .5 }));
      hg.add(mesh(tor(.62, .046, TAU, 14, 64), C.ink, { p: [0, .24, 0], rot: [Math.PI / 2, 0, 0], k: 'fab', r: .5 }));
      [-1, 1].forEach(s => { const tail = new THREE.CatmullRomCurve3([new THREE.Vector3(s * .06, .26, -.62), new THREE.Vector3(s * .1, -.1, -.7), new THREE.Vector3(s * .12, -.5, -.66)]); hg.add(mesh(new THREE.TubeGeometry(tail, 20, .014, 6), C.ink), mesh(cyl(.035, .02, .1, 10), C.ink, { p: [s * .12, -.55, -.66] })); });
      // pinched crease where the cloth peaks over the forehead
      hg.add(onSurf(mesh(cap(.02, .22, 8), C.n200, { k: 'fab' }), new THREE.Vector3(), .68, 0, .62));
    }
  } else {
    hg.add(mesh(sph(.6, 64, 40), c.skin, { k: 'skin' }));
    [-1, 1].forEach(s => {
      hg.add(mesh(sph(.12, 20, 16), c.skin, { p: [s * .59, -.04, 0], s: [.55, 1, .8], k: 'skin' }), mesh(sph(.07, 16, 12), dk(c.skin, .14), { p: [s * .645, -.04, .015], s: [.3, .7, .55], k: 'skin', cast: false }));
      if (c.fem) hg.add(mesh(sph(.026, 14, 10), C.gold, { p: [s * .62, -.15, .03], m: .8, r: .2 }));
    });
    hairFor(c, hg, .6);
  }
  const live = faceFor(c, hg, fc, fr, narrow);
  if (c.hat === 'cap') {
    const k = c.hatc || C.sky600;
    hg.add(mesh(sph(.66, 64, 32, 0, TAU, 0, 1.3), k, { ds: true, k: 'fab' }), mesh(cyl(.38, .38, .035, 40), dk(k, .1), { p: [0, .2, .5], s: [1, 1, 1.05], rot: [.08, 0, 0], k: 'fab' }), mesh(sph(.05), dk(k, .2), { p: [0, .66, 0], k: 'fab' }));
    // panel seams, eyelets and a small brand patch
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; hg.add(mesh(tor(.663, .006, 1.25, 6, 32), dk(k, .18), { rot: [0, a, Math.PI / 2], p: [0, 0, 0] })); }
    [-1, 1].forEach(s => hg.add(onSurf(mesh(tor(.018, .006, TAU, 6, 16), dk(k, .3)), new THREE.Vector3(), .662, s * .9, .75)));
    hg.add(onSurf(mesh(rbox(.16, .1, .02, .01), C.white, { k: 'fab' }), new THREE.Vector3(), .655, 0, .42));
  }
  if (c.hat === 'sunhat') {
    hg.add(mesh(cyl(.86, .86, .03, 64), C.straw, { p: [0, .4, -.04], rot: [-.28, 0, 0], k: 'knit' }), mesh(cyl(.42, .54, .34, 48), C.straw, { p: [0, .57, -.08], rot: [-.28, 0, 0], k: 'knit' }), mesh(cyl(.545, .545, .09, 48, true), c.hatc || C.sky500, { p: [0, .45, -.06], rot: [-.28, 0, 0], ds: true, k: 'fab' }));
    hg.add(mesh(tor(.86, .022, TAU, 8, 72), dk(C.straw, .12), { p: [0, .4, -.04], rot: [Math.PI / 2 - .28, 0, 0], k: 'knit' }));
    const bow = group(mesh(sph(.08, 16, 12), c.hatc || C.sky500, { s: [1.4, .8, .5], p: [-.08, 0, 0], k: 'fab' }), mesh(sph(.08, 16, 12), c.hatc || C.sky500, { s: [1.4, .8, .5], p: [.08, 0, 0], k: 'fab' }), mesh(sph(.04), dk(c.hatc || C.sky500, .15), { k: 'fab' }));
    bow.position.set(.45, .48, .2); bow.rotation.set(-.28, .9, 0); hg.add(bow);
  }
  return { hg, live };
}

const TORSO = [[0, .42], [.3, .43], [.36, .55], [.375, .8], [.35, 1.03], [.28, 1.18], [.14, 1.27], [0, 1.29]];
const ROBE = [[0, .04], [.48, .04], [.5, .1], [.44, .5], [.4, .85], [.375, 1.03], [.29, 1.18], [.14, 1.27], [0, 1.29]];
const SKIRT = [[0, .34], [.52, .34], [.53, .39], [.37, .82], [0, .83]];

const ring = (R, r, y, color, o = {}) => mesh(tor(R, r, TAU, 10, 56), color, { p: [0, y, o.z ?? 0], rot: [Math.PI / 2 + (o.tilt ?? 0), 0, 0], s: [1, o.sz ?? .84, 1], k: o.k ?? 'fab', cast: false });
function shoeFor(c, s, root, robe) {
  const col = c.shoes, light = new THREE.Color(col).getHSL({}).l > .75;
  const dress = c.outfit === 'suit' || (c.outfit === 'jacket' && c.sl > .6 && c.bottom === 'skirt');
  if (robe) {
    // sandal or flat under the hem: sole + strap
    root.add(mesh(rbox(.2, .04, .34, .018), c.kandoora ? '#5A3A26' : dk(col, .2), { p: [s * .14, .02, .14], k: 'leather' }));
    if (c.kandoora) root.add(mesh(sph(.11, 24, 16), c.skin, { p: [s * .14, .06, .18], s: [.85, .45, 1.2], k: 'skin' }), mesh(tor(.08, .025, Math.PI, 8, 20), col, { p: [s * .14, .06, .2], s: [1, .7, 1], rot: [0, 0, 0], k: 'leather' }));
    else root.add(mesh(sph(.12, 24, 16), col, { p: [s * .14, .05, .15], s: [.9, .45, 1.35], k: 'leather' }));
    return;
  }
  const sole = dress ? dk(col, .35) : light ? C.n200 : '#F6F3EE';
  root.add(mesh(sph(.14, 32, 20), col, { p: [s * .14, .095, .05], s: [1, .55, 1.32], k: dress ? 'gloss' : 'leather', r: dress ? .25 : .5 }));
  root.add(mesh(sph(.15, 32, 16), sole, { p: [s * .14, .038, .055], s: [1, .26, 1.38], r: .7 }));
  if (!dress) {
    root.add(mesh(sph(.075, 16, 12), light ? C.n200 : lt(col, .25), { p: [s * .14, .07, .2], s: [1.1, .6, .9], k: 'leather' })); // toe cap
    for (let i = 0; i < 3; i++) root.add(mesh(rbox(.1, .012, .022, .006), light ? C.n300 : C.white, { p: [s * .14, .155 - i * .015, .06 + i * .045], rot: [-.5, 0, 0], cast: false }));
    root.add(mesh(rbox(.012, .03, .16, .006), light ? C.sky500 : lt(col, .35), { p: [s * .275, .09, .04], cast: false })); // side stripe
  }
}
function bodyFor(c, root, upper) {
  const robe = c.outfit === 'robe';
  const bare = c.outfit === 'dress' || c.bottom === 'shorts' || c.bottom === 'skirt';
  const pk = c.pants === DENIM ? 'denim' : 'fab';
  // legs (static)
  [-1, 1].forEach(s => {
    if (!robe) {
      root.add(mesh(cap(.115, .26, 24), bare ? c.skin : c.pants, { p: [s * .14, .3, 0], k: bare ? 'skin' : pk }));
      if (!bare) root.add(mesh(tor(.118, .028, TAU, 10, 32), c.pants === DENIM ? lt(DENIM, .22) : dk(c.pants, .1), { p: [s * .14, .18, 0], rot: [Math.PI / 2, 0, 0], k: pk })); // rolled cuffs
      else root.add(mesh(tor(.112, .022, TAU, 8, 28), c.outfit === 'dress' || c.bottom === 'skirt' ? '#FFFFFF' : C.white, { p: [s * .14, .17, 0], rot: [Math.PI / 2, 0, 0], k: 'knit' })); // ankle socks
      if (c.bottom === 'shorts' && c.outfit !== 'dress') root.add(mesh(cyl(.145, .15, .2, 32), c.pants, { p: [s * .14, .44, 0], k: pk }), mesh(tor(.15, .018, TAU, 8, 32), dk(c.pants, .12), { p: [s * .14, .34, 0], rot: [Math.PI / 2, 0, 0], k: pk }));
    }
    shoeFor(c, s, root, robe);
  });
  // torso
  const t = c.top, tk = c.outfit === 'hoodie' ? 'knit' : 'fab';
  const torsoGeo = robe ? foldLathe(ROBE, c.kandoora ? 9 : 11, c.kandoora ? .03 : .055, .95, .04) : lathe(TORSO, 64);
  const torso = mesh(torsoGeo, c.outfit === 'jacket' ? (c.top2 || '#FFFFFF') : t, { s: [1, 1, .84], ds: true, k: tk });
  (robe ? root : upper).add(torso);
  if (robe) {
    if (c.kandoora) {
      // tarboosh tassel, collar band, placket buttons and side pocket
      upper.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.24, .3), new THREE.Vector3(.01, 1.1, .345), new THREE.Vector3(-.01, .9, .36)]), 20, .009, 6), dk(t, .14)), mesh(cyl(.03, .014, .12, 12), dk(t, .14), { p: [-.01, .82, .36], k: 'fab' }));
      upper.add(ring(.16, .03, 1.26, lt(t, .1), { tilt: .1 }));
      [1.18, 1.1].forEach(y => upper.add(mesh(sph(.014, 10, 8), dk(t, .1), { p: [.04, y, .33], cast: false })));
    } else {
      root.add(mesh(rbox(.06, .9, .02, .01), c.trim || lt(t, .25), { p: [0, .55, .4], rot: [-.08, 0, 0], k: 'fab' }));
      [.9, .75].forEach(y => root.add(mesh(sph(.018, 10, 8), C.gold, { p: [0, y, .425], m: .7, r: .25, cast: false })));
    }
  } else if (c.outfit === 'tee' || c.outfit === 'dress' || c.outfit === 'hoodie') {
    upper.add(ring(.15, .028, 1.255, dk(t, .12), { k: tk })); // neckline
    if (c.outfit !== 'dress') upper.add(ring(.31, .028, .45, dk(t, .08), { k: tk })); // hem
  }
  if (c.outfit === 'dress') {
    upper.add(mesh(foldLathe(SKIRT, 10, .07, .8, .34), c.top2 || t, { s: [1, 1, .9], ds: true, k: 'fab' }), mesh(tor(.37, .03, TAU, 8, 48), dk(t, .15), { p: [0, .82, 0], rot: [Math.PI / 2, 0, 0], s: [1, .84, 1], k: 'fab' }));
    upper.add(mesh(sph(.07, 16, 12), dk(t, .15), { p: [-.18, .82, .3], s: [1.3, .8, .5], k: 'fab' }), mesh(sph(.07, 16, 12), dk(t, .15), { p: [-.08, .82, .32], s: [1.3, .8, .5], k: 'fab' }), mesh(sph(.03), dk(t, .25), { p: [-.13, .82, .33], k: 'fab' })); // sash bow
    [-1, 1].forEach(s => upper.add(mesh(sph(.1, 20, 14), '#FFFFFF', { p: [s * .09, 1.24, .17], s: [1, .35, .7], rot: [-.5, 0, -s * .3], k: 'fab' }))); // Peter Pan collar
  }
  if (c.outfit === 'jacket') {
    [-1, 1].forEach(s => {
      upper.add(mesh(rbox(.24, .8, .08, .03), t, { p: [s * .2, .86, .25], rot: [-.05, s * .55, 0], k: 'fab' }));
      upper.add(mesh(rbox(.12, .2, .05, .02), t, { p: [s * .13, 1.16, .24], rot: [-.25, s * .55, s * .35], k: 'fab' })); // lapel
      upper.add(mesh(rbox(.14, .035, .03, .012), dk(t, .12), { p: [s * .25, .62, .3], rot: [0, s * .55, 0], k: 'fab', cast: false })); // pocket flap
      upper.add(mesh(rbox(.1, .06, .03, .012), '#FFFFFF', { p: [s * .07, 1.24, .2], rot: [-.4, 0, -s * .5], k: 'fab' })); // shirt collar
    });
    upper.add(mesh(sph(.02, 10, 8), dk(t, .3), { p: [.24, .8, .31], cast: false }));
  }
  if (c.outfit === 'hoodie') {
    upper.add(mesh(tor(.22, .08, TAU, 12, 40), dk(t, .08), { p: [0, 1.25, -.08], rot: [Math.PI / 2 - .3, 0, 0], k: 'knit' }), mesh(rbox(.36, .16, .05, .03), dk(t, .07), { p: [0, .65, .3], k: 'knit' }), mesh(rbox(.3, .01, .055, .004), dk(t, .2), { p: [0, .72, .305], cast: false }));
    [-1, 1].forEach(s => upper.add(mesh(cyl(.011, .011, .22, 6), lt(t, .6), { p: [s * .07, 1.07, .3] }), mesh(cyl(.016, .012, .04, 8), C.n300, { p: [s * .07, .95, .3], m: .5, r: .3 })));
    upper.add(ring(.32, .04, .46, dk(t, .1), { k: 'knit' }));
  }
  if (c.outfit === 'suit') {
    upper.add(mesh(rbox(.16, .26, .03, .01), '#F4F6F8', { p: [0, 1.08, .27], rot: [-.25, 0, 0], k: 'fab' }), mesh(rbox(.06, .3, .035, .015), c.tie || C.co500, { p: [0, 1.0, .29], rot: [-.15, 0, 0], k: 'fab' }), mesh(sph(.032, 14, 10), c.tie || C.co500, { p: [0, 1.15, .28], s: [1.2, .9, .8], k: 'fab' }), mesh(sph(.024), lt(t, .3), { p: [0, .78, .31], k: 'gloss' }), mesh(sph(.024), lt(t, .3), { p: [0, .64, .31], k: 'gloss' }));
    [-1, 1].forEach(s => { upper.add(mesh(rbox(.08, .3, .03, .012), lt(t, .12), { p: [s * .1, 1.05, .27], rot: [-.2, 0, s * .35], k: 'fab' }), mesh(rbox(.09, .05, .03, .012), '#FFFFFF', { p: [s * .065, 1.23, .21], rot: [-.4, 0, -s * .5], k: 'fab' }), mesh(rbox(.15, .03, .03, .012), dk(t, .25), { p: [s * .22, .58, .29], rot: [0, s * .45, 0], k: 'fab', cast: false })); });
    upper.add(mesh(extrude(shape([[-.05, 0], [.05, 0], [.03, .05], [0, .035], [-.03, .05]]), .01, .004), C.co400, { p: [-.24, .98, .3], rot: [0, -.45, 0] })); // pocket square
  }
  if (c.outfit === 'tee' && c.print) upper.add(mesh(extrude(starShape(.06, .025), .01, .004), c.print, { p: [0, .85, .31] }));
  if (c.bottom === 'skirt' && c.outfit !== 'dress') upper.add(mesh(foldLathe(SKIRT, 12, .05, .8, .34), c.pants, { s: [1, 1, .9], ds: true, k: 'fab' }));
  // accessories
  const a = c.acc || [];
  if (a.includes('backpack')) {
    const b = c.bp || C.sky600, dd = dk(b, .25);
    upper.add(mesh(rbox(.62, .66, .32, .12), b, { p: [0, .9, -.38], k: 'fab' }), mesh(rbox(.36, .2, .08, .04), dk(b, .1), { p: [0, .74, -.56], k: 'fab' }), mesh(tor(.08, .02, Math.PI), dd, { p: [0, 1.24, -.38], k: 'fab' }));
    upper.add(mesh(tor(.24, .011, Math.PI, 6, 32), dd, { p: [0, .98, -.545], cast: false }), mesh(rbox(.34, .01, .01, .004), dd, { p: [0, .84, -.6], cast: false }), mesh(rbox(.03, .05, .02, .008), C.n300, { p: [.15, .84, -.61], m: .6, r: .3 })); // zips
    [-1, 1].forEach(s => upper.add(mesh(rbox(.08, .5, .04, .015), dd, { p: [s * .19, .98, .3], rot: [-.15, 0, 0], k: 'fab' }), mesh(rbox(.06, .04, .05, .01), C.n700, { p: [s * .19, .8, .33], m: .3 }), mesh(rbox(.1, .26, .16, .05), dk(b, .08), { p: [s * .33, .78, -.38], k: 'fab' })));
  }
  if (a.includes('crossbody')) { const bc = c.bagc || C.co400; const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(.24, 1.2, .1), new THREE.Vector3(.1, 1.05, .33), new THREE.Vector3(-.2, .8, .33), new THREE.Vector3(-.36, .7, .2)]); upper.add(mesh(new THREE.TubeGeometry(curve, 32, .016, 8), dk(bc, .35), { k: 'leather' }), mesh(rbox(.26, .2, .1, .04), bc, { p: [-.4, .6, .18], rot: [0, -.5, 0], k: 'leather' }), mesh(rbox(.27, .11, .03, .02), dk(bc, .12), { p: [-.38, .65, .22], rot: [-.1, -.5, 0], k: 'leather' }), mesh(sph(.018), C.gold, { p: [-.36, .6, .245], m: .8, r: .2 })); }
  if (a.includes('lanyard')) upper.add(mesh(cyl(.012, .012, .34, 6), C.co500, { p: [-.07, 1.03, .3], rot: [-.15, 0, .42], k: 'fab' }), mesh(cyl(.012, .012, .34, 6), C.co500, { p: [.07, 1.03, .3], rot: [-.15, 0, -.42], k: 'fab' }), mesh(tor(.018, .006), C.n300, { p: [0, .93, .33], m: .7, r: .25 }), mesh(rbox(.17, .21, .02, .01), C.white, { p: [0, .82, .33] }), mesh(rbox(.17, .06, .022, .01), C.sky500, { p: [0, .9, .33] }), mesh(sph(.03, 14, 10), C.n300, { p: [-.04, .8, .345], s: [1, 1, .3] }), mesh(rbox(.06, .012, .01, .004), C.n300, { p: [.04, .8, .344] }), mesh(rbox(.04, .012, .01, .004), C.n300, { p: [.03, .77, .344] }));
  if (a.includes('pillow')) upper.add(mesh(tor(.33, .11, Math.PI * 1.55, 14, 48), C.sky300, { p: [0, 1.27, 0], rot: [Math.PI / 2, 0, Math.PI / 2 + Math.PI * .225], k: 'knit' }));
  if (a.includes('scarf')) { const s = c.scarf || C.co400; upper.add(mesh(tor(.31, .085, TAU, 12, 48), s, { p: [0, 1.25, 0], rot: [Math.PI / 2, 0, 0], s: [1, .9, 1], k: 'knit' }), mesh(rbox(.12, .4, .05, .02), s, { p: [.14, 1.02, .3], rot: [-.1, 0, .1], k: 'knit' })); for (let i = 0; i < 4; i++) upper.add(mesh(cyl(.008, .008, .06, 5), s, { p: [.1 + i * .027, .8, .315], rot: [0, 0, .1] })); }
  if (c.head === 'hijab') upper.add(mesh(foldLathe([[0, .8], [.5, .82], [.57, .98], [.52, 1.22], [.36, 1.44], [0, 1.5]], 9, .06, 1.4, .82), c.hcol, { s: [1, 1, .86], ds: true, k: 'fab' }));
  if (c.head === 'ghutra') {
    const gc = c.gcol || ROBE_C;
    upper.add(mesh(foldLathe([[0, .82], [.42, .84], [.5, 1.0], [.5, 1.3], [.4, 1.5], [0, 1.55]], 8, .07, 1.45, .84), gc, { p: [0, 0, -.3], s: [1, 1, .5], ds: true, k: 'fab' }));
    [-1, 1].forEach(s => { upper.add(mesh(cap(.12, .45), gc, { p: [s * .44, 1.28, -.05], rot: [0, 0, -s * .12], k: 'fab' })); upper.add(mesh(cap(.035, .4, 8), dk(gc, .06), { p: [s * .5, 1.26, .05], rot: [0, 0, -s * .12], k: 'fab' })); });
  }
}

function armFor(c, side, upper, ph) {
  const s = side === 'R' ? 1 : -1, kind = c[side] || 'down', [sx, sz, ex, ez] = POSE[kind];
  const long = (c.sl ?? .45) > .6, sleeve = c.sleeveC || (c.outfit === 'jacket' ? c.top : c.top);
  const sh = new THREE.Group(); sh.position.set(s * .33, 1.13, 0); upper.add(sh);
  const sk = c.outfit === 'hoodie' ? 'knit' : 'fab';
  sh.add(mesh(cap(.1, .18, 24), sleeve, { p: [0, -.14, 0], k: sk }));
  if (!long) sh.add(mesh(tor(.1, .022, TAU, 8, 28), dk(sleeve, .1), { p: [0, -.24, 0], rot: [Math.PI / 2, 0, 0], k: sk, cast: false })); // sleeve hem
  const el = new THREE.Group(); el.position.y = -.3; sh.add(el);
  el.add(mesh(cap(.09, .15, 24), long ? sleeve : c.skin, { p: [0, -.12, 0], k: long ? sk : 'skin' }));
  if (long) {
    el.add(mesh(tor(.09, .024, TAU, 8, 28), c.outfit === 'suit' ? dk(sleeve, .15) : c.outfit === 'robe' ? (c.trim || lt(sleeve, .15)) : dk(sleeve, .1), { p: [0, -.2, 0], rot: [Math.PI / 2, 0, 0], k: sk, cast: false })); // cuff
    if (c.outfit === 'suit' || c.outfit === 'jacket') el.add(mesh(cyl(.088, .088, .04, 20), '#FFFFFF', { p: [0, -.235, 0], k: 'fab' }));
  }
  const hand = new THREE.Group(); hand.position.y = -.28; el.add(hand);
  // mitten hand with a thumb
  hand.add(mesh(sph(.1, 28, 20), c.skin, { s: [1, 1.12, .86], k: 'skin' }), mesh(cap(.038, .06, 10), c.skin, { p: [-s * .07, .0, .055], rot: [.5, 0, s * .7], k: 'skin' }));
  if (c.watch === side) el.add(mesh(tor(.088, .018, TAU, 8, 28), C.n700, { p: [0, -.22, 0], rot: [Math.PI / 2, 0, 0], k: 'leather' }), mesh(cyl(.04, .04, .025, 20), C.n300, { p: [0, -.22, .09], rot: [Math.PI / 2, 0, 0], m: .7, r: .25 }));
  sh.rotation.set(sx, 0, s * sz); el.rotation.set(ex, 0, s * ez);
  const base = [sh.rotation.x, sh.rotation.z, el.rotation.x];
  if (c.wave === side) anim(t => { sh.rotation.z = base[1] + s * .22 * S1(t, ph, 2); el.rotation.x = base[2] - .25 * (1 + S1(t, ph + .1, 2)) * .5; });
  else if (c.lift === side) anim(t => { sh.rotation.x = base[0] - .1 * S1(t, ph); });
  else anim(t => { sh.rotation.z = base[1] + s * .025 * S1(t, ph); });
  return { sh, hand, kind };
}

// ---------- character ----------
function character(c0, ph) {
  const c = { sl: .45, expr: 'smile', acc: [], shoes: WHITE_SHOE, ...c0 };
  const root = new THREE.Group(), upper = new THREE.Group(); root.add(upper);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), blobMat()); blob.rotation.x = -Math.PI / 2; blob.position.y = .003; blob.userData.noFit = true; root.add(blob);
  bodyFor(c, root, upper);
  const { hg, live } = headFor(c, upper);
  const arms = { L: armFor(c, 'L', upper, ph), R: armFor(c, 'R', upper, ph) };
  root.updateMatrixWorld(true);
  const rootInv = new THREE.Quaternion(); // root is identity here
  const ground = new THREE.Group(); root.add(ground);
  // hand props
  ['L', 'R'].forEach(side => {
    const p = c['p' + side]; if (!p) return;
    const hand = arms[side].hand;
    if (p === 'suitcase') {
      const hp = hand.getWorldPosition(new THREE.Vector3()), col = c.casec || C.sky500;
      const cs = group(mesh(rbox(.42, .55, .26, .07), col, { p: [0, .35, 0], k: 'gloss' }), mesh(rbox(.44, .03, .27, .01), dk(col, .15), { p: [0, .35, 0], k: 'gloss' }), ...[-1, 1].map(k => mesh(cyl(.012, .012, .2, 8), C.n400, { p: [k * .07, .72, 0], m: .7, r: .25 })), mesh(rbox(.18, .04, .05, .02), C.n700, { p: [0, .82, 0], k: 'leather' }), col === C.co400 ? null : mesh(rbox(.07, .1, .02, .01), C.co400, { p: [.1, .47, .135] }));
      // ribbed shell, corner guards, spinner wheels, side handle and a luggage tag
      [-.1, 0, .1].forEach(x => cs.add(mesh(rbox(.045, .44, .02, .01), lt(col, .1), { p: [x, .35, .128], k: 'gloss', cast: false })));
      [-1, 1].forEach(kx => [-1, 1].forEach(kz => { cs.add(mesh(sph(.035, 12, 10), C.n700, { p: [kx * .19, .1, kz * .1], s: [1, .8, 1] })); cs.add(group(mesh(cyl(.03, .03, .03, 14), C.n800, { p: [kx * .16, .03, kz * .09], rot: [0, 0, Math.PI / 2], r: .4 }), mesh(cyl(.012, .012, .035, 8), C.n300, { p: [kx * .16, .03, kz * .09], rot: [0, 0, Math.PI / 2], m: .6 }))); }));
      cs.add(mesh(tor(.05, .012, Math.PI, 6, 16), C.n700, { p: [side === 'R' ? .215 : -.215, .4, 0], rot: [0, Math.PI / 2, Math.PI / 2] }));
      cs.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(.05, .8, .03), new THREE.Vector3(.1, .74, .09), new THREE.Vector3(.14, .66, .1)]), 10, .005, 5), C.n500), mesh(rbox(.09, .13, .012, .008), C.co400, { p: [.15, .6, .11], rot: [0, 0, -.2], k: 'leather' }), mesh(rbox(.06, .05, .014, .004), C.white, { p: [.15, .59, .118], rot: [0, 0, -.2], cast: false }));
      cs.position.set(hp.x + (side === 'R' ? .05 : -.05), 0, hp.z); cs.rotation.y = side === 'R' ? -.15 : .15; ground.add(cs);
      return;
    }
    const pr = PROPS[p](c, ph);
    const hq = hand.getWorldQuaternion(new THREE.Quaternion()).invert();
    pr.quaternion.copy(hq);
    hand.add(pr);
  });
  // center prop between the hands
  if (c.center) {
    const { g, off } = CENTER[c.center]();
    const a = arms.L.hand.getWorldPosition(new THREE.Vector3()), b = arms.R.hand.getWorldPosition(new THREE.Vector3());
    g.position.copy(a.add(b).multiplyScalar(.5)).add(new THREE.Vector3(...off));
    upper.add(g);
  }
  if (c.ground === 'openSuitcase') {
    const col = c.casec || C.sky500;
    ground.add(group(mesh(rbox(.95, .24, .6, .06), col, { p: [0, .13, .55], r: .35 }), mesh(rbox(.85, .05, .5, .02), dk(col, .3), { p: [0, .26, .55] }), mesh(rbox(.26, .1, .2, .04), C.co300, { p: [-.24, .29, .55] }), mesh(rbox(.26, .1, .22, .04), C.white, { p: [.06, .3, .52] }), mesh(rbox(.22, .09, .2, .04), C.sky200, { p: [.3, .29, .6] }), mesh(rbox(.95, .6, .08, .06), dk(col, .08), { p: [0, .5, .22], rot: [-.25, 0, 0], r: .35 })));
  }
  // idle motion
  const eyes = live;
  const blinkAt = (ph * 7.3) % 1;
  anim(t => {
    upper.position.y = .018 * S1(t, ph);
    upper.scale.set(1 + .006 * S1(t, ph), 1 + .012 * S1(t, ph), 1);
    hg.rotation.z = .06 * S1(t, ph + .15); hg.rotation.y = .06 * S1(t, ph + .4); hg.rotation.x = .025 * S1(t, ph + .3, 2);
    const blink = OPTS.blink && Math.abs(((t - blinkAt + 1) % 1)) < .07;
    eyes.forEach(e => e.scale.y = blink ? .12 : 1);
  });
  if (c.ground !== 'openSuitcase') ground.children.forEach(cs => anim(t => cs.rotation.z = .012 * S1(t, ph + .2)));
  return root;
}

LEGACY_ROUND_RIG_END */
export { M, mesh, sph, cap, cyl, rbox, tor, lathe, group, lt, dk, Z, TAU, seeded, blobMat, blushMat, eyeGeo, extrude, shape, starShape, anim, S1, WHITE_SHOE, DENIM, ROBE_C, PROPS, CENTER };

// ---------- fx & backdrops (scene space) ----------
const BILL = []; // objects that face the camera
const FX = {
  plane: (x, y, z) => { const g = group(); const p = planeModel(1.1); p.rotation.set(-.2, -.6, .15); g.add(p); for (let i = 1; i < 9; i++) g.add(mesh(sph(.025, 10, 8), C.sky300, { p: [-.25 - i * .14, -.06 - i * i * .009, .02 * i], cast: false })); g.position.set(x, y, z); anim(t => { g.position.y = y + .07 * S1(t); g.position.x = x + .05 * S1(t, .25); }); return g; },
  confetti: (x0, x1, y0, z) => { const g = group(), r = seeded(Math.round(x0 * 100 + 999)), cols = [C.sky400, C.co400, C.sky200, C.sky600, C.co300, C.gold]; for (let i = 0; i < 18; i++) { const m = mesh(rbox(.05, .09, .012, .004), cols[i % 6], { cast: false }); const bx = x0 + r() * (x1 - x0), bz = z + (r() - .5) * .8, sp = r(), rot = r() * 6; g.add(m); anim(t => { const u = (t + sp) % 1; m.position.set(bx + .05 * Math.sin(u * 9), y0 - u * 1.1, bz); m.rotation.set(rot + u * 6, u * 4, rot); m.scale.setScalar(Math.min(1, Math.sin(u * Math.PI) * 3)); }); } return g; },
  sparkles: (x, y, z) => group(...[[0, 0, .1, C.sky400], [.25, -.2, .07, C.co400], [-.18, -.3, .06, C.sky300]].map(([dx, dy, r, col], i) => { const m = mesh(extrude(starShape(r, r * .35), .02, .008), col, { em: col, ei: .35, cast: false, p: [x + dx, y + dy, z] }); BILL.push(m); anim(t => m.scale.setScalar(.55 + .45 * (1 + S1(t, i / 3)) / 2)); return m; })),
  heart: (x, y, z) => { const g = group(mesh(extrude(heartShape(), .05, .015), C.co400, { r: .35 }), mesh(extrude(heartShape(), .04, .012), C.co300, { p: [.22, -.18, 0], s: [.6, .6, .6] })); g.position.set(x, y, z); BILL.push(g); anim(t => g.position.y = y + .06 * S1(t)); return g; },
  zzz: (x, y, z) => group(...[0, 1, 2].map(i => { const sz = .09 + i * .035; const m = mesh(extrude(shape([[-sz, sz], [sz, sz], [sz, sz * .55], [-sz * .3, -sz * .55], [sz, -sz * .55], [sz, -sz], [-sz, -sz], [-sz, -sz * .55], [sz * .3, sz * .55], [-sz, sz * .55]]), .025, .006), M(C.sky600, { unique: true, op: 1 }), { cast: false }); BILL.push(m); anim(t => { const u = (t + i / 3) % 1; m.position.set(x + u * .25, y + u * .45, z); m.material.opacity = Math.sin(u * Math.PI); }); return m; })),
  thought: (x, y, z, icon = 'palm') => {
    const g = group(mesh(sph(.34, 32, 24), C.white, { s: [1.25, .9, .5], r: .7 }), mesh(sph(.07), C.white, { p: [-.32, -.36, 0] }), mesh(sph(.045), C.white, { p: [-.42, -.5, 0] }));
    const ic = { palm: () => group(mesh(cyl(.02, .03, .3, 8), C.wood, { p: [0, -.05, .2], rot: [0, 0, .15] }), ...[0, 1.2, 2.4, 3.6, 4.8].map(a => mesh(sph(.1, 16, 10), C.sky500, { p: [.03 + Math.cos(a) * .09, .12 + Math.sin(a) * .03, .2], s: [1.2, .3, .5], rot: [0, 0, Math.cos(a) * .5] }))), plane: () => { const p = planeModel(.55, C.sky500); p.position.z = .2; p.rotation.set(Math.PI / 2 - .3, 0, .3); return p; }, globe: () => group(mesh(sph(.14), C.sky400, { p: [0, 0, .2] })), heart: () => mesh(extrude(heartShape(), .04, .01), C.co400, { p: [0, 0, .2] }), suitcase: () => group(mesh(rbox(.24, .2, .1, .04), C.sky500, { p: [0, -.02, .2] }), mesh(tor(.05, .012, Math.PI), C.n700, { p: [0, .08, .2] })) }[icon]();
    g.add(ic); g.position.set(x, y, z); BILL.push(g); anim(t => g.position.y = y + .05 * S1(t)); return g;
  },
  pin: (x, y, z) => { const g = group(mesh(lathe([[0, -.28], [.04, -.18], [.13, .0], [.15, .1], [.12, .2], [.05, .25], [0, .26]], 40), C.co500, { r: .35 }), mesh(sph(.055), C.white, { p: [0, .1, .12] })); g.position.set(x, y, z); anim(t => { g.position.y = y + .07 * S1(t); g.rotation.y = .5 * S1(t, .2); }); return g; },
  notes: (x, y, z) => group(...[0, 1].map(i => { const n = group(mesh(sph(.05, 16, 12), C.sky600, { s: [1.2, .9, .6] }), mesh(cyl(.01, .01, .2, 6), C.sky600, { p: [.05, .1, 0] }), mesh(rbox(.08, .025, .02, .008), C.sky600, { p: [.08, .19, 0], rot: [0, 0, -.4] })); BILL.push(n); anim(t => { const u = (t + i / 2) % 1; n.position.set(x + i * .25 + u * .1, y + u * .4, z); n.scale.setScalar(Math.sin(u * Math.PI)); }); return n; })),
  flash: (x, y, z) => { const m = mesh(extrude(starShape(.13, .03), .01, .004), C.white, { em: '#FFF4D6', ei: 1.2, cast: false }); m.position.set(x, y, z); BILL.push(m); anim(t => m.scale.setScalar(Math.max(.05, Math.pow(Math.max(0, S1(t, 0, 2)), 4)))); return m; },
  check: (x, y, z) => { const g = group(mesh(cyl(.17, .17, .05, 32), C.sky600, { rot: [Math.PI / 2, 0, 0], r: .35 }), mesh(rbox(.07, .03, .03, .01), C.white, { p: [-.045, -.01, .03], rot: [0, 0, -.8] }), mesh(rbox(.14, .03, .03, .01), C.white, { p: [.03, .02, .03], rot: [0, 0, .85] })); g.position.set(x, y, z); BILL.push(g); anim(t => g.position.y = y + .05 * S1(t)); return g; },
  cloud: (x, y, z) => { const g = group(...[[0, 0, .2], [.2, .05, .16], [-.2, -.02, .15], [.08, .14, .15]].map(([a, b, r]) => mesh(sph(r, 24, 16), C.white, { p: [a, b, 0], r: .8 }))); g.position.set(x, y, z); anim(t => g.position.x = x + .06 * S1(t)); return g; },
  sun: (x, y, z) => { const g = group(mesh(sph(.24), C.co400, { em: C.co400, ei: .45 })); const halo = mesh(sph(.34), M(C.co200, { op: .35, unique: true }), { cast: false }); g.add(halo); g.position.set(x, y, z); anim(t => halo.scale.setScalar(1 + .12 * S1(t))); return g; },
};
const BG = {
  tower: (x, z) => group(...[[.22, .18, 1.2, 0], [.16, .12, .9, 1.05], [.1, .05, .9, 1.9], [.04, .005, .6, 2.6]].map(([a, b, h, y]) => mesh(cyl(b, a, h, 8), C.sky200, { p: [x, y + h / 2, z], r: .7 }))),
  dome: (x, z) => group(mesh(rbox(1.0, .6, .6, .05), C.sky100, { p: [x, .3, z] }), mesh(sph(.33, 32, 16, 0, TAU, 0, Math.PI / 2), C.sky200, { p: [x, .6, z] }), mesh(cyl(.015, .015, .2, 6), C.sky200, { p: [x, 1.0, z] }), mesh(cyl(.07, .08, 1.3, 12), C.sky200, { p: [x + .65, .65, z - .1] }), mesh(cyl(0, .1, .2, 12), C.sky200, { p: [x + .65, 1.4, z - .1] }), ...[-.3, 0, .3].map(d => mesh(rbox(.14, .32, .02, .06), C.white, { p: [x + d, .2, z + .31] }))),
  palm: (x, z) => { const g = group(); for (let i = 0; i < 8; i++) g.add(mesh(cyl(.07 - i * .004, .08 - i * .004, .24, 10), i % 2 ? C.sky200 : lt(C.sky200, .2), { p: [x + i * i * .006, .12 + i * .22, z] })); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.add(mesh(sph(.42, 20, 10), C.sky300, { p: [x + .38 + Math.cos(a) * .3, 1.78, z + Math.sin(a) * .3], s: [1, .12, .32], rot: [0, -a, -.35] })); } return g; },
  mountain: (x, z) => group(mesh(cyl(0, 1.1, 1.6, 6), C.sky100, { p: [x, .8, z], r: .8 }), mesh(cyl(0, .3, .44, 6), C.white, { p: [x, 1.38, z] }), mesh(cyl(0, .8, 1.0, 6), C.sky200, { p: [x + .9, .5, z + .3], r: .8 })),
  ferris: (x, z) => { const g = group(); const w = group(mesh(tor(.85, .025, TAU, 8, 64), C.sky200), ...[0, 1, 2, 3].map(i => mesh(cyl(.012, .012, 1.7, 6), C.sky200, { rot: [0, 0, i * Math.PI / 4] }))); w.position.set(x, 1.1, z); g.add(w); const cabs = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const cb = mesh(rbox(.14, .14, .14, .04), i % 3 ? C.sky300 : C.co300); g.add(cb); return [cb, i]; }); anim(t => cabs.forEach(([cb, i]) => { const a = i / 8 * TAU + t * TAU / 8; cb.position.set(x + Math.cos(a) * .85, 1.1 + Math.sin(a) * .85 - .08, z); })); anim(t => w.rotation.z = t * TAU / 8); g.add(mesh(cyl(.03, .03, 1.3, 6), C.sky200, { p: [x - .35, .55, z], rot: [0, 0, -.3] }), mesh(cyl(.03, .03, 1.3, 6), C.sky200, { p: [x + .35, .55, z], rot: [0, 0, .3] })); return g; },
  skyline: (x, z) => group(...[[-.7, 1.0], [-.35, 1.5], [0, .8], [.35, 1.25], [.7, .95]].map(([d, h], i) => mesh(rbox(.3, h, .3, .03), i % 2 ? C.sky100 : C.sky200, { p: [x + d, h / 2, z - (i % 2) * .3] }))),
  dune: (x, z) => group(mesh(sph(1, 32, 16, 0, TAU, 0, Math.PI / 2), C.sand, { p: [x, 0, z], s: [1.4, .35, .9], r: .9 }), mesh(sph(1, 32, 16, 0, TAU, 0, Math.PI / 2), lt(C.sand, .2), { p: [x + 1.0, 0, z + .5], s: [.9, .25, .7], r: .9 })),
  sun: (x, y, z) => FX.sun(x, y, z), cloud: (x, y, z) => FX.cloud(x, y, z),
};

// ---------- cast (same 100 as the flat set) ----------
const blonde = o => ({ fem: true, freckles: true, skin: SKIN.porcelain, hair: 'long', hc: HAIR.blonde, outfit: 'tee', top: C.sky500, pants: DENIM, ...o });
const hijabi = o => ({ fem: true, skin: SKIN.medium, head: 'hijab', hcol: C.co400, outfit: 'robe', top: C.sky700, trim: C.sky300, shoes: C.n700, sl: .92, ...o });
const emirati = o => ({ skin: SKIN.tan, head: 'ghutra', outfit: 'robe', kandoora: true, top: ROBE_C, beard: 'full', hc: HAIR.black, shoes: C.wood, sl: .92, ...o });
const suit = o => ({ skin: SKIN.brown, hair: 'side', hc: HAIR.black, outfit: 'suit', top: NIGHT, pants: NIGHT, shoes: '#3A2A22', sl: .92, ...o });
const aisha = o => ({ fem: true, skin: SKIN.deep, hair: 'curly', hc: HAIR.black, outfit: 'dress', top: C.sky600, top2: C.sky600, shoes: C.co400, ...o });
const kenji = o => ({ skin: SKIN.fair, hair: 'short', hc: HAIR.black, outfit: 'hoodie', top: C.sky700, pants: '#3A4D5C', sl: .92, ...o });
const priya = o => ({ fem: true, skin: SKIN.olive, hair: 'pony', hc: HAIR.black, outfit: 'tee', top: '#FFFFFF', pants: DENIM, acc: ['scarf'], scarf: C.co400, ...o });
const carlos = o => ({ watch: 'L', skin: SKIN.tan, hair: 'short', hc: HAIR.dark, beard: 'stubble', outfit: 'tee', top: C.sky300, pants: KHAKI, bottom: 'shorts', hat: 'cap', hatc: C.sky700, ...o });
const grandpa = o => ({ belly: true,skin: SKIN.light, hair: 'bald', hc: HAIR.white, glasses: true, outfit: 'jacket', top: SAND, top2: '#FFFFFF', pants: C.n500, shoes: '#6B4A32', sl: .92, ...o });
const grandma = o => ({ fem: true, skin: SKIN.light, hair: 'bun', hc: HAIR.white, glasses: true, outfit: 'jacket', top: C.sky300, top2: '#FFFFFF', pants: C.sky700, bottom: 'skirt', shoes: C.n700, sl: .92, ...o });
const mei = o => ({ fem: true, skin: SKIN.fair, hair: 'bob', hc: HAIR.black, outfit: 'dress', top: '#FFFFFF', top2: C.sky300, shoes: C.sky700, ...o });
const kwame = o => ({ skin: SKIN.deep, hair: 'buzz', hc: HAIR.black, beard: 'stubble', outfit: 'jacket', top: C.sky800, top2: '#FFFFFF', pants: KHAKI, shoes: '#FFFFFF', sl: .92, ...o });
const dad = o => ({ skin: SKIN.light, hair: 'short', hc: HAIR.brown, outfit: 'jacket', top: C.sky600, top2: '#FFFFFF', pants: KHAKI, sl: .92, ...o });
const boy = o => ({ kid: true,skin: SKIN.light, hair: 'short', hc: HAIR.brown, outfit: 'tee', top: C.sky400, pants: KHAKI, bottom: 'shorts', ...o });
const girl = o => ({ kid: true, fem: true,skin: SKIN.light, hair: 'pigtails', hc: HAIR.brown, outfit: 'dress', top: C.co300, top2: C.co300, shoes: C.sky600, ...o });

export const E = [];
const one = (group, label, c, x = {}) => E.push({ group, label, people: [{ c, x: 0, s: 1 }], ...x });
const grp = (group, label, people, x = {}) => E.push({ group, label, people, ...x });
const KID = .64;
const G1 = 'Blonde traveller';
one(G1, 'Booking a trip on her laptop', blonde({ L: 'front', R: 'front', center: 'laptop' }), { fx: [['sparkles', 150, 30]] });
one(G1, 'Booking flights on her phone', blonde({ R: 'chest', pR: 'phone', L: 'hip', outfit: 'jacket', top: C.sky300, top2: '#FFFFFF', sl: .92 }), { fx: [['plane', 190, 10]] });
one(G1, 'Packing her suitcase', blonde({ L: 'front', R: 'front', center: 'shirt', ground: 'openSuitcase', expr: 'open', hair: 'pony' }));
one(G1, 'Heading to the airport', blonde({ R: 'side', pR: 'suitcase', casec: C.co400, outfit: 'dress', top: C.sky300, top2: C.sky300, shoes: C.sky700 }), { fx: [['plane', 60, -20]] });
one(G1, 'Proud new passport', blonde({ R: 'up', pR: 'passport', lift: 'R', L: 'hip', expr: 'open' }), { fx: [['sparkles', 176, 20]] });
one(G1, 'Visa approved', blonde({ L: 'front', R: 'front', center: 'visa', expr: 'happy', top: '#FFFFFF' }), { fx: [['check', 160, 30]] });
one(G1, 'Boarding pass in hand', blonde({ R: 'up', pR: 'boardingpass', lift: 'R', L: 'side', pL: 'suitcase', casec: C.sky600 }), { fx: [['plane', 196, -24]] });
one(G1, 'Snapping a photo', blonde({ L: 'camera', R: 'camera', center: 'camera', hat: 'sunhat', outfit: 'dress', top: '#FFFFFF', top2: C.sky400 }), { bg: [['tower', -10]], fx: [['flash', 100, 96]] });
one(G1, 'Selfie with a view', blonde({ R: 'selfie', pR: 'selfie', L: 'hip', expr: 'wink', top: C.co300 }), { bg: [['dome', 196]] });
one(G1, 'Exploring with a map', blonde({ L: 'front', R: 'front', center: 'map', acc: ['backpack'], bp: C.sky700, hat: 'cap', hatc: C.co400 }), { fx: [['pin', 178, 0]] });
one(G1, 'At a music festival', blonde({ L: 'up', R: 'up', pR: 'ticket', wave: 'L', acc: ['lanyard'], expr: 'open', top: '#FFFFFF' }), { fx: [['confetti', -10, 210, -40], ['notes', 20, 10]] });
one(G1, 'Beach day', blonde({ hat: 'sunhat', sunglasses: true, outfit: 'dress', top: C.sky400, top2: C.sky400, R: 'chest', pR: 'drink', L: 'hip', shoes: C.co300 }), { bg: [['palm', -6], ['sun', 196, -6]] });
one(G1, 'Coffee before the flight', blonde({ R: 'chest', pR: 'coffee', L: 'side', pL: 'suitcase', outfit: 'jacket', top: SAND, top2: '#FFFFFF', sl: .92, casec: C.sky600 }));
one(G1, 'Waving hello on arrival', blonde({ R: 'up', wave: 'R', L: 'side', pL: 'suitcase', expr: 'open', acc: ['crossbody'] }), { fx: [['heart', 176, 4]] });
const G2 = 'Hijabi traveller';
one(G2, 'Planning a getaway on her laptop', hijabi({ L: 'front', R: 'front', center: 'laptop' }), { fx: [['thought', 176, -18, 'palm']] });
one(G2, 'Booking flights on her phone', hijabi({ R: 'chest', pR: 'phone', L: 'down', hcol: C.sky300, top: NIGHT }), { fx: [['plane', 196, 6]] });
one(G2, 'Passport ready', hijabi({ R: 'up', pR: 'passport', lift: 'R', L: 'hip', expr: 'open', hcol: SAND, top: C.sky600 }), { fx: [['sparkles', 176, 20]] });
one(G2, 'Visa approved', hijabi({ L: 'front', R: 'front', center: 'visa', expr: 'happy' }), { fx: [['check', 162, 30]] });
one(G2, 'Packing her suitcase', hijabi({ L: 'front', R: 'front', center: 'shirt', ground: 'openSuitcase', casec: C.co400, hcol: C.sky300, top: C.sky800 }));
one(G2, 'Off to the airport', hijabi({ R: 'side', pR: 'suitcase', L: 'up', wave: 'L', expr: 'open', hcol: '#FFFFFF', top: C.sky600, trim: C.co300 }), { fx: [['plane', 50, -24]] });
one(G2, 'Boarding pass in hand', hijabi({ R: 'up', pR: 'boardingpass', lift: 'R', L: 'side', pL: 'suitcase', hcol: C.sky200, top: NIGHT, casec: C.sky500 }));
one(G2, 'Capturing the view', hijabi({ L: 'camera', R: 'camera', center: 'camera', hcol: C.co200, top: C.sky500 }), { bg: [['dome', 6]], fx: [['flash', 100, 96]] });
one(G2, 'Sightseeing with a map', hijabi({ L: 'front', R: 'front', center: 'map', acc: ['crossbody'], bagc: C.sky300, hcol: SAND }), { bg: [['tower', 196]], fx: [['pin', 30, 0]] });
one(G2, 'Shopping spree', hijabi({ L: 'bag', pL: 'bags', R: 'bag', pR: 'bags', expr: 'happy', hcol: C.sky300, top: C.sky800 }), { fx: [['sparkles', 160, 10]] });
one(G2, 'At a conference', hijabi({ R: 'up', wave: 'R', L: 'chest', pL: 'phone', acc: ['lanyard'], hcol: NIGHT, top: C.sky600, trim: C.sky200 }));
one(G2, 'Karak at the airport', hijabi({ R: 'chest', pR: 'coffee', L: 'side', pL: 'suitcase', casec: C.co400, hcol: C.sky200, top: C.sky700 }));
one(G2, 'Planning the itinerary', hijabi({ L: 'front', R: 'front', center: 'calendar', hcol: C.co300, top: NIGHT }), { fx: [['sparkles', 160, 30]] });
one(G2, 'Hotel check-in', hijabi({ R: 'up', pR: 'keycard', lift: 'R', L: 'side', pL: 'suitcase', hcol: '#FFFFFF', top: C.sky500, expr: 'open' }));
const G3 = 'Emirati traveller';
one(G3, 'Booking a trip on his laptop', emirati({ L: 'front', R: 'front', center: 'laptop' }), { fx: [['sparkles', 150, 30]] });
one(G3, 'Checking flights on his phone', emirati({ R: 'chest', pR: 'phone', L: 'down' }), { fx: [['plane', 196, 4]] });
one(G3, 'Passport in hand', emirati({ R: 'up', pR: 'passport', lift: 'R', L: 'hip', expr: 'open' }), { fx: [['sparkles', 176, 20]] });
one(G3, 'Visa approved', emirati({ L: 'front', R: 'front', center: 'visa', expr: 'happy' }), { fx: [['check', 162, 30]] });
one(G3, 'Boarding pass ready', emirati({ R: 'up', pR: 'boardingpass', lift: 'R', L: 'side', pL: 'suitcase', casec: C.sky700 }), { fx: [['plane', 60, -26]] });
one(G3, 'Rolling to the gate', emirati({ R: 'side', pR: 'suitcase', L: 'up', wave: 'L', expr: 'open', casec: C.sky500 }));
one(G3, 'Taking a photo', emirati({ L: 'camera', R: 'camera', center: 'camera' }), { bg: [['tower', -8]], fx: [['flash', 100, 96]] });
one(G3, 'Desert lookout', emirati({ L: 'bino', R: 'bino', center: 'bino', expr: 'open' }), { bg: [['dune', 40], ['sun', 196, -4]] });
one(G3, 'Selfie with a view', emirati({ R: 'selfie', pR: 'selfie', L: 'hip', expr: 'wink' }), { bg: [['skyline', 10]] });
one(G3, 'Gahwa break', emirati({ R: 'chest', pR: 'coffee', L: 'down' }), { fx: [['heart', 170, 10]] });
one(G3, 'At an event', emirati({ R: 'up', wave: 'R', L: 'down', acc: ['lanyard'], expr: 'open' }), { fx: [['confetti', -10, 210, -40]] });
one(G3, 'Exploring with a map', emirati({ L: 'front', R: 'front', center: 'map' }), { fx: [['pin', 176, 0]] });
one(G3, 'Hotel check-in', emirati({ R: 'up', pR: 'keycard', lift: 'R', L: 'side', pL: 'suitcase', casec: C.co400, expr: 'open' }));
one(G3, 'Dreaming of the next trip', emirati({ L: 'front', R: 'front', center: 'globe', expr: 'happy' }), { fx: [['thought', 178, -18, 'plane']] });
const G4 = 'Business traveller';
one(G4, 'Booking a business trip', suit({ L: 'front', R: 'front', center: 'laptop', glasses: true }));
one(G4, 'Confirming the itinerary', suit({ R: 'chest', pR: 'phone', L: 'bag', pL: 'briefcase' }), { fx: [['check', 170, 30]] });
one(G4, 'Boarding pass and briefcase', suit({ R: 'up', pR: 'boardingpass', lift: 'R', L: 'bag', pL: 'briefcase', expr: 'open' }), { fx: [['plane', 70, -26]] });
one(G4, 'Passport check', suit({ R: 'up', pR: 'passport', lift: 'R', L: 'hip' }));
one(G4, 'Coffee and carry-on', suit({ R: 'chest', pR: 'coffee', L: 'side', pL: 'suitcase', casec: C.n700, tie: C.sky500 }));
one(G4, 'Conference day', suit({ R: 'up', wave: 'R', L: 'down', acc: ['lanyard'], expr: 'open', top: C.sky800, pants: C.sky800 }), { fx: [['sparkles', 30, 20]] });
one(G4, 'Scheduling meetings', suit({ L: 'front', R: 'front', center: 'calendar', glasses: true, tie: C.sky400 }));
one(G4, 'Visa paperwork done', suit({ L: 'front', R: 'front', center: 'visa', expr: 'happy' }), { fx: [['check', 162, 30]] });
one(G4, 'Napping on the flight', suit({ acc: ['pillow'], expr: 'sleep', L: 'down', R: 'down', tie: C.sky500 }), { fx: [['zzz', 150, 10]] });
one(G4, 'Rushing to the gate', suit({ R: 'side', pR: 'suitcase', L: 'chest', pL: 'phone', casec: C.sky700 }));
one(G4, 'Hotel check-in', suit({ R: 'up', pR: 'keycard', lift: 'R', L: 'bag', pL: 'briefcase', glasses: true }));
one(G4, 'Arrived and ready', suit({ R: 'up', wave: 'R', L: 'hip', expr: 'happy', top: C.n700, pants: C.n700 }), { bg: [['skyline', 10]] });
const G5 = 'Families';
const fam4 = (a, k1, k2, b) => [{ c: a, x: 0, s: 1 }, { c: b, x: 330, s: 1 }, { c: k1, x: 150, s: KID }, { c: k2, x: 245, s: KID }];
const fam3 = (a, k, b) => [{ c: a, x: 0, s: 1 }, { c: b, x: 250, s: 1 }, { c: k, x: 155, s: KID }];
grp(G5, 'Emirati family boarding their flight', fam4(emirati({ R: 'side', pR: 'suitcase', L: 'down' }), emirati({ beard: null, head: null, hair: 'short', hc: HAIR.black, R: 'up', wave: 'R', expr: 'open' }), girl({ skin: SKIN.tan, hc: HAIR.black, R: 'up', pR: 'planeToy', top: C.sky300, top2: C.sky300 }), hijabi({ skin: SKIN.tan, hcol: NIGHT, top: NIGHT, trim: C.gold, R: 'up', pR: 'passport', L: 'down' })), { fx: [['plane', 300, -30]] });
grp(G5, 'Family packing day', fam4(dad({ R: 'side', pR: 'suitcase', casec: C.co400 }), boy({ L: 'front', R: 'front', center: 'globe', expr: 'open' }), girl({ hc: HAIR.blonde, R: 'up', pR: 'planeToy' }), blonde({ L: 'front', R: 'front', center: 'shirt', ground: 'openSuitcase' })), { fx: [['sparkles', 260, 20]] });
grp(G5, 'Family day at the theme park', fam4(kwame({ R: 'up', pR: 'balloon', balloon: C.sky400, L: 'down', expr: 'open' }), boy({ skin: SKIN.deep, hair: 'buzz', hc: HAIR.black, R: 'up', pR: 'balloon', L: 'up', wave: 'L', expr: 'happy' }), girl({ skin: SKIN.deep, hair: 'curly', hc: HAIR.black, R: 'chest', pR: 'icecream' }), aisha({ L: 'up', wave: 'L', R: 'down', expr: 'open' })), { bg: [['ferris', 260]], fx: [['confetti', 100, 420, -40]] });
grp(G5, 'Family sightseeing', fam4(dad({ skin: SKIN.olive, hc: HAIR.black, beard: 'stubble', L: 'camera', R: 'camera', center: 'camera' }), boy({ skin: SKIN.olive, hc: HAIR.black, R: 'out', pR: 'point', expr: 'open' }), girl({ skin: SKIN.olive, hc: HAIR.black, hair: 'pigtails', R: 'chest', pR: 'icecream' }), priya({ L: 'front', R: 'front', center: 'map' })), { bg: [['tower', 280]], fx: [['pin', 380, -10]] });
grp(G5, 'Family beach holiday', fam4(kenji({ outfit: 'tee', top: C.sky300, bottom: 'shorts', pants: KHAKI, sl: .45, sunglasses: true, R: 'chest', pR: 'drink' }), boy({ skin: SKIN.fair, hc: HAIR.black, hat: 'cap', hatc: C.co400, R: 'up', wave: 'R' }), girl({ skin: SKIN.fair, hc: HAIR.black, hair: 'bob', R: 'chest', pR: 'icecream' }), mei({ hat: 'sunhat', L: 'hip', R: 'up', wave: 'R' })), { bg: [['palm', 520], ['sun', 290, -10]] });
grp(G5, 'Family at the airport', fam4(kwame({ R: 'side', pR: 'suitcase', casec: C.sky600, L: 'up', pL: 'boardingpass', lift: 'L' }), boy({ skin: SKIN.brown, hair: 'curly', hc: HAIR.dark, acc: ['backpack'], bp: C.co400, R: 'up', wave: 'R' }), girl({ skin: SKIN.brown, hc: HAIR.dark, R: 'up', pR: 'planeToy' }), blonde({ L: 'side', pL: 'suitcase', casec: C.co400, R: 'chest', pR: 'phone' })), { fx: [['plane', 300, -30]] });
grp(G5, 'Family passports ready', fam4(dad({ skin: SKIN.olive, hc: HAIR.black, beard: 'full', top: C.sky800, R: 'up', pR: 'passport', lift: 'R' }), boy({ skin: SKIN.olive, hc: HAIR.black, R: 'up', pR: 'passport', expr: 'open' }), girl({ skin: SKIN.olive, hc: HAIR.black, R: 'up', pR: 'passport', expr: 'happy' }), hijabi({ skin: SKIN.olive, hcol: C.sky300, top: C.sky700, L: 'up', pL: 'passport', lift: 'L' })), { fx: [['sparkles', 260, 0]] });
grp(G5, 'Three generations on holiday', fam3(grandpa({ R: 'side', pR: 'suitcase', casec: C.sky700, L: 'up', wave: 'L', expr: 'open' }), boy({ skin: SKIN.light, hc: HAIR.chestnut, R: 'up', pR: 'planeToy' }), blonde({ hc: HAIR.chestnut, hair: 'bob', R: 'chest', pR: 'coffee', outfit: 'jacket', top: C.co300, top2: '#FFFFFF', sl: .92 })), { fx: [['heart', 240, -10]] });
grp(G5, 'Family selfie', fam4(carlos({ R: 'selfie', pR: 'selfie', L: 'hip', expr: 'wink' }), girl({ skin: SKIN.tan, hc: HAIR.dark, R: 'up', wave: 'R', expr: 'happy' }), boy({ skin: SKIN.tan, hc: HAIR.dark, L: 'up', wave: 'L', expr: 'open' }), mei({ skin: SKIN.tan, hair: 'long', hc: HAIR.dark, R: 'up', wave: 'R', expr: 'happy', top: C.co300, top2: C.co300 })), { bg: [['dome', 260]] });
grp(G5, 'Planning the family trip', fam3(dad({ skin: SKIN.medium, hc: HAIR.dark, L: 'front', R: 'front', center: 'laptop' }), girl({ skin: SKIN.medium, hc: HAIR.dark, L: 'front', R: 'front', center: 'globe', expr: 'open' }), hijabi({ hcol: C.co300, top: C.sky600, L: 'front', R: 'front', center: 'calendar' })), { fx: [['thought', 230, -30, 'palm']] });
const G6 = 'Couples';
const pair = (a, b) => [{ c: a, x: 0, s: 1 }, { c: b, x: 150, s: 1 }];
grp(G6, 'Couple selfie', pair(blonde({ R: 'up', wave: 'R', expr: 'happy' }), kwame({ R: 'selfie', pR: 'selfie', L: 'down', expr: 'wink' })), { bg: [['ferris', 180]] });
grp(G6, 'Passports at the ready', pair(hijabi({ hcol: C.sky300, top: C.sky700, R: 'up', pR: 'passport', lift: 'R' }), dad({ skin: SKIN.olive, hc: HAIR.black, beard: 'full', top: C.sky800, R: 'up', pR: 'passport', lift: 'R', expr: 'open' })), { fx: [['sparkles', 175, -10]] });
grp(G6, 'Emirati couple sightseeing', pair(emirati({ R: 'out', pR: 'point', expr: 'open' }), hijabi({ skin: SKIN.tan, hcol: NIGHT, top: NIGHT, trim: C.gold, L: 'front', R: 'front', center: 'map' })), { bg: [['tower', 175]], fx: [['pin', 330, -10]] });
grp(G6, 'Business trip together', pair(suit({ R: 'up', pR: 'boardingpass', lift: 'R', L: 'bag', pL: 'briefcase' }), mei({ outfit: 'jacket', top: C.n800, top2: '#FFFFFF', pants: C.n800, bottom: 'skirt', sl: .92, shoes: C.n800, R: 'side', pR: 'suitcase', casec: C.sky600 })), { fx: [['plane', 180, -30]] });
grp(G6, 'Booking their honeymoon', pair(priya({ L: 'front', R: 'front', center: 'laptop', acc: [] }), dad({ skin: SKIN.olive, hc: HAIR.black, R: 'chest', pR: 'phone', L: 'hip', top: C.sky700 })), { fx: [['heart', 175, -10]] });
grp(G6, 'Beach getaway', pair(aisha({ hat: 'sunhat', sunglasses: true, R: 'chest', pR: 'drink', top: C.co300, top2: C.co300 }), kwame({ outfit: 'tee', top: C.sky400, bottom: 'shorts', sl: .45, sunglasses: true, R: 'up', wave: 'R' })), { bg: [['palm', 330], ['sun', 30, -10]] });
grp(G6, 'Photo walk', pair(kenji({ L: 'camera', R: 'camera', center: 'camera' }), mei({ R: 'out', pR: 'point', expr: 'open', acc: ['crossbody'], bagc: C.sky500 })), { bg: [['mountain', 175]], fx: [['flash', 100, 96]] });
grp(G6, 'Concert night', pair(carlos({ L: 'up', R: 'up', wave: 'R', pL: 'ticket', expr: 'open', hat: null }), mei({ skin: SKIN.tan, hair: 'long', hc: HAIR.dark, L: 'up', R: 'up', wave: 'L', acc: ['lanyard'], expr: 'happy', top: C.sky700, top2: C.sky700 })), { fx: [['confetti', 0, 360, -40], ['notes', 175, -20]] });
grp(G6, 'Retired and travelling', pair(grandpa({ R: 'side', pR: 'suitcase', casec: C.sky600 }), grandma({ R: 'side', pR: 'suitcase', casec: C.co400, expr: 'happy' })), { fx: [['plane', 220, -30]] });
grp(G6, 'Friends shopping abroad', pair(priya({ L: 'bag', pL: 'bags', R: 'up', wave: 'R', expr: 'open' }), aisha({ R: 'bag', pR: 'bags', L: 'hip', expr: 'happy', bagc: C.sky400 })), { fx: [['sparkles', 175, -10]] });
grp(G6, 'Coffee at the gate', pair(blonde({ hc: HAIR.honey, hair: 'bun', R: 'chest', pR: 'coffee', outfit: 'jacket', top: C.sky700, top2: '#FFFFFF', sl: .92 }), kenji({ L: 'chest', pL: 'coffee', R: 'side', pR: 'suitcase', casec: C.co400 })));
grp(G6, 'Visa approved for two', pair(hijabi({ L: 'front', R: 'front', center: 'visa', expr: 'happy', hcol: C.sky200, top: C.sky600 }), emirati({ R: 'up', pR: 'stamp', lift: 'R', expr: 'open' })), { fx: [['check', 175, -10]] });
grp(G6, 'Hiking adventure', pair(kwame({ outfit: 'hoodie', top: C.sky600, acc: ['backpack'], bp: C.co400, R: 'side', pR: 'stick', L: 'out', pL: 'point' }), mei({ hair: 'pony', outfit: 'tee', top: C.sky300, pants: '#3A4D5C', bottom: 'pants', shoes: '#6B4A32', acc: ['backpack'], bp: C.sky700, L: 'side', pL: 'stick', expr: 'open' })), { bg: [['mountain', 175]] });
grp(G6, 'Honeymooners waving hello', pair(dad({ skin: SKIN.brown, hc: HAIR.black, top: '#FFFFFF', top2: C.sky300, R: 'up', wave: 'R', expr: 'open' }), blonde({ hc: HAIR.auburn, outfit: 'dress', top: '#FFFFFF', top2: '#FFFFFF', L: 'up', wave: 'L', R: 'side', pR: 'suitcase', casec: C.co400, expr: 'happy' })), { fx: [['heart', 175, -14]] });
const G7 = 'World travellers';
one(G7, 'Passport in hand', aisha({ R: 'up', pR: 'passport', lift: 'R', L: 'hip', expr: 'open' }), { fx: [['sparkles', 176, 20]] });
one(G7, 'Booking a trip online', aisha({ L: 'front', R: 'front', center: 'laptop', outfit: 'jacket', top: C.co300, top2: '#FFFFFF', pants: DENIM, sl: .92, shoes: '#FFFFFF' }), { fx: [['thought', 176, -18, 'suitcase']] });
one(G7, 'Selfie at the fair', aisha({ R: 'selfie', pR: 'selfie', L: 'hip', expr: 'wink', top: C.sky400, top2: C.sky400 }), { bg: [['ferris', 30]] });
one(G7, 'Dancing at a festival', aisha({ L: 'up', R: 'up', wave: 'R', acc: ['lanyard'], expr: 'happy', top: '#FFFFFF', top2: C.sky500 }), { fx: [['confetti', -10, 210, -40], ['notes', 20, 10]] });
one(G7, 'Mountain photographer', kenji({ L: 'camera', R: 'camera', center: 'camera', acc: ['backpack'], bp: C.co400 }), { bg: [['mountain', 140]], fx: [['flash', 100, 96]] });
one(G7, 'Trail day', kenji({ acc: ['backpack'], bp: C.sky500, R: 'side', pR: 'stick', L: 'up', wave: 'L', hat: 'cap', hatc: C.co400, expr: 'open' }), { bg: [['mountain', 40]] });
one(G7, 'Finding the way', kenji({ L: 'front', R: 'front', center: 'map', outfit: 'jacket', top: C.sky600, top2: '#FFFFFF' }), { fx: [['pin', 176, 0]] });
one(G7, 'Booking on the go', priya({ R: 'chest', pR: 'phone', L: 'hip' }), { fx: [['plane', 196, 6]] });
one(G7, 'Visa approved', priya({ L: 'front', R: 'front', center: 'visa', expr: 'happy', top: C.sky300 }), { fx: [['check', 162, 30]] });
one(G7, 'Off on an adventure', priya({ R: 'side', pR: 'suitcase', casec: C.co400, L: 'up', wave: 'L', expr: 'open', acc: ['scarf'], scarf: C.sky500 }));
one(G7, 'Sun, sand and sunglasses', carlos({ sunglasses: true, hat: null, R: 'chest', pR: 'drink', L: 'up', wave: 'L' }), { bg: [['palm', 196], ['sun', 6, -6]] });
one(G7, 'Morning coffee in a new city', carlos({ R: 'chest', pR: 'coffee', L: 'down', acc: ['crossbody'], bagc: C.sky600 }), { bg: [['skyline', 10]] });
one(G7, 'Leading the tour', carlos({ R: 'up', pR: 'flag', L: 'out', pL: 'point', expr: 'open', hat: null, top: C.sky600 }), { fx: [['sparkles', 30, 20]] });
one(G7, 'Retirement trip', grandpa({ R: 'side', pR: 'suitcase', casec: C.sky500, L: 'up', pL: 'boardingpass', lift: 'L', expr: 'open' }));
one(G7, 'Napping on a long flight', grandpa({ acc: ['pillow'], expr: 'sleep' }), { fx: [['zzz', 150, 10]] });
one(G7, 'Strolling the old town', grandma({ R: 'up', pR: 'umbrella', L: 'hip' }), { bg: [['dome', 20]] });
one(G7, 'Souvenir shopping', mei({ L: 'bag', pL: 'bags', R: 'bag', pR: 'bags', expr: 'happy' }), { fx: [['sparkles', 160, 10]] });
one(G7, 'Where to next?', mei({ L: 'front', R: 'front', center: 'globe', top: C.sky300, top2: C.sky500 }), { fx: [['thought', 176, -18, 'globe']] });
one(G7, 'Boarding pass in hand', kwame({ R: 'up', pR: 'boardingpass', lift: 'R', L: 'side', pL: 'suitcase', casec: C.co400 }), { fx: [['plane', 60, -26]] });
one(G7, 'Reading the guidebook', kwame({ L: 'front', R: 'front', center: 'book', glasses: true }));
one(G7, 'First flight', girl({ R: 'up', pR: 'planeToy', L: 'hip', skin: SKIN.medium, hc: HAIR.dark, expr: 'happy', top: C.sky400, top2: C.sky400 }), { fx: [['cloud', 30, 30]] });
one(G7, 'Little explorer', boy({ skin: SKIN.brown, hair: 'curly', hc: HAIR.dark, acc: ['backpack'], bp: C.co400, R: 'up', wave: 'R', L: 'down', expr: 'open', hat: 'cap', hatc: C.sky600 }), { fx: [['pin', 178, 0]] });

// ---------- the continuous hero scene ----------
const pc = (n, j = 0) => E[n - 1].people[j].c;
export const HERO = {
  label: 'Vizamore travellers: hero scene', world: true, platform: [12.6, 8],
  path: [[-6, 3.2], [-3.6, 2.6], [-1.4, 3.5], [1.2, 2.5], [3.6, 3.3], [6, 2.4]],
  bg: [['dome', -4.6, -3.1], ['tower', -2.4, -3.4], ['skyline', .6, -3.3], ['ferris', 3.6, -3.1], ['palm', 5.5, -1.6], ['palm', -5.7, -1.4]],
  people: [
    // back row
    { c: pc(31), pos: [-5.0, -1.3], yaw: .22 }, { c: pc(45), pos: [-2.2, -1.3], yaw: .3 }, { c: pc(58, 0), pos: [.6, -1.3], yaw: .5 }, { c: pc(9), pos: [3.4, -1.3], yaw: .55 },
    // front row
    { c: pc(4), pos: [-3.6, 1.5], yaw: .35 }, { c: pc(20), pos: [-.8, 1.5], yaw: .45 }, { c: pc(88), pos: [2.0, 1.5], yaw: .3 }, { c: pc(78, 0), pos: [4.8, 1.5], yaw: .2 },
    // kids
    { c: pc(99), pos: [-.9, 3.0], s: .64, yaw: .5 }, { c: pc(58, 2), pos: [4.7, 3.1], s: .64, yaw: .4 },
  ],
  fx: [['plane', .6, 4.4, -2.4], ['pin', 3.6, 3.4, -3.1], ['sparkles', -4.6, 3.2, -1.2], ['heart', -.2, 3.0, 1.6], ['cloud', -3.2, 4.2, -3.6], ['cloud', 2.4, 4.5, -3.8]],
};

// ---------- scene assembly ----------
export const CHAR_YAW = .3;       // characters turn a little toward the camera
const K = .0107;                  // 2D layout px -> world units
export function buildEntry(en, idx = 0) {
  ANIM = []; BILL.length = 0;
  const root = new THREE.Group();
  if (en.world) { // free layout in world units: one continuous scene
    if (en.platform) {
      const [w, d] = en.platform;
      root.add(mesh(rbox(w, .4, d, .18), C.sky50, { p: [0, -.202, 0], r: .85 }), mesh(rbox(w + .02, .14, d + .02, .07), C.sky100, { p: [0, -.36, 0], r: .85 }));
      const path = new THREE.CatmullRomCurve3(en.path.map(([x, z]) => new THREE.Vector3(x, .004, z)));
      for (let i = 0; i <= 60; i++) root.add(mesh(cyl(.045, .045, .008, 16), C.sky300, { p: path.getPoint(i / 60).toArray(), cast: false }));
    }
    (en.bg || []).forEach(([k, ...a]) => root.add(BG[k](...a)));
    en.people.forEach((p, j) => { const ch = character(p.c, (j * .231 + .1) % 1); ch.scale.setScalar(p.s || 1); ch.position.set(p.pos[0], 0, p.pos[1]); ch.rotation.y = p.yaw ?? CHAR_YAW; root.add(ch); });
    (en.fx || []).forEach(([k, ...a]) => { const g = FX[k](...a); g.traverse(o => { if (o.isMesh) o.castShadow = false; }); root.add(g); });
    const anims = ANIM, bills = BILL.slice(); ANIM = [];
    return { root, bills, update(t) { anims.forEach(f => f(t)); } };
  }
  const centers = en.people.map(p => p.x + 100 * p.s);
  const C0 = (Math.min(...centers) + Math.max(...centers)) / 2;
  const X = x => (x - C0) * K, Y = y => (248 - y) * K;
  en.people.forEach((p, j) => {
    const ch = character(p.c, ((idx * .37 + j * .29) % 1));
    ch.scale.setScalar(p.s); ch.position.set(X(p.x + 100 * p.s), 0, j >= 2 && en.people.length > 2 ? .35 : 0);
    ch.rotation.y = CHAR_YAW; root.add(ch);
  });
  (en.bg || []).forEach(([k, x, y]) => { const g = k === 'sun' || k === 'cloud' ? BG[k](X(x), Y(y), -1.6) : BG[k](X(x), -1.4); root.add(g); });
  (en.fx || []).forEach(([k, a, b, ...rest]) => {
    let g;
    if (k === 'confetti') g = FX.confetti(X(a), X(b), Y(rest[0]) , .3);
    else g = FX[k](X(a), Y(b), k === 'flash' ? .9 : .4, ...rest);
    g.traverse(o => { if (o.isMesh) o.castShadow = false; });
    root.add(g);
  });
  const anims = ANIM, bills = BILL.slice();
  ANIM = [];
  return { root, bills, update(t) { anims.forEach(f => f(t)); } };
}
