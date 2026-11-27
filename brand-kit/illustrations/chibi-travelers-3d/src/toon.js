// Vizamore travellers: Pixar-style toon rig (sculpted heads, clumped hair, lofted bodies and clothes).
// Imported by chibi3d.js; helpers come back from it (circular import, only used at call time).
import * as THREE from 'three';
import { C, HAIR, OPTS, M, mesh, sph, cap, cyl, rbox, tor, group, lt, dk, Z, TAU, seeded, blobMat, blushMat, eyeGeo, extrude, shape, starShape, anim, S1, WHITE_SHOE, DENIM, ROBE_C, PROPS, CENTER } from './chibi3d.js';
// arm poses for the right-hand (+x) arm: [shoulderX, shoulderZ, elbowX, elbowZ]
const POSE = {
  down: [0, .14, -.18, 0], front: [-1.0, -.32, -.95, 0], chest: [-.55, -.28, -1.75, 0], up: [-.35, 2.5, -.45, 0],
  side: [0, .32, 0, 0], camera: [-1.45, -.45, -1.45, 0], bino: [-1.9, -.4, -1.35, 0], out: [-1.25, .7, -.1, 0],
  selfie: [-2.1, .95, -.25, 0], hip: [-.12, .62, -.15, -1.3], bag: [0, .2, -.1, 0],
};
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const crs = (a, b, c, d, t) => { const t2 = t * t, t3 = t2 * t; return .5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3); };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mixHex = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

function buildGeo(pos, uv, idx) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; }
// make sure triangles face outward (tested at one vertex against a known centre)
function faceOut(g, vi, centre) {
  g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal;
  const v = V3(p.getX(vi), p.getY(vi), p.getZ(vi)).sub(centre);
  if (v.dot(V3(n.getX(vi), n.getY(vi), n.getZ(vi))) < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.index.needsUpdate = true; g.computeVertexNormals(); }
}
function weldNormals(g) {
  const p = g.attributes.position, n = g.attributes.normal, map = new Map();
  for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 2e4) + ',' + Math.round(p.getY(i) * 2e4) + ',' + Math.round(p.getZ(i) * 2e4); let e = map.get(k); if (!e) map.set(k, e = { v: V3(), ids: [] }); e.v.x += n.getX(i); e.v.y += n.getY(i); e.v.z += n.getZ(i); e.ids.push(i); }
  map.forEach(e => { if (e.ids.length < 2) return; e.v.normalize(); e.ids.forEach(i => n.setXYZ(i, e.v.x, e.v.y, e.v.z)); });
}
// loft: smooth skin through superelliptic cross-sections {y, w (half width), d (half depth), x, z, n (2 round .. 4 boxy)}
function loft(secs, o = {}) {
  const seg = o.seg ?? 44, sub = o.sub ?? 5, a0 = o.a0 ?? 0, a1 = o.a1 ?? TAU, full = a1 - a0 > TAU - 1e-4;
  const S = secs.map(s => ({ x: 0, z: 0, n: 2, ...s })), keys = ['y', 'w', 'd', 'x', 'z', 'n'], rows = [];
  for (let i = 0; i < S.length - 1; i++) for (let k = 0; k < sub; k++) { const t = k / sub, q = [S[Math.max(0, i - 1)], S[i], S[i + 1], S[Math.min(S.length - 1, i + 2)]]; const r = {}; keys.forEach(key => r[key] = crs(q[0][key], q[1][key], q[2][key], q[3][key], t)); rows.push(r); }
  rows.push(S[S.length - 1]);
  const F = o.folds, pos = [], uv = [], idx = [];
  rows.forEach((s, i) => {
    const fk = F ? THREE.MathUtils.clamp((F.top - s.y) / (F.top - F.bot), 0, 1) ** 2 * F.amp : 0;
    for (let j = 0; j <= seg; j++) {
      const a = a0 + (a1 - a0) * j / seg, sa = Math.sin(a), ca = Math.cos(a), e = 2 / Math.max(1.2, s.n);
      const k = 1 + fk * Math.sin((F ? F.n : 0) * a + (F?.ph ?? 0));
      pos.push(s.x + Math.max(0, s.w) * k * Math.sign(sa) * Math.abs(sa) ** e, s.y, s.z - Math.max(0, s.d) * k * Math.sign(ca) * Math.abs(ca) ** e);
      uv.push(j / seg * (o.uRep ?? 1), i / (rows.length - 1) * (o.vRep ?? 1));
    }
  });
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = buildGeo(pos, uv, idx), mid = Math.floor(rows.length / 2);
  faceOut(g, mid * (seg + 1) + Math.floor(seg / 2), V3(rows[mid].x, rows[mid].y, rows[mid].z));
  if (full) weldNormals(g);
  if (o.rotX) { g.rotateX(o.rotX); }
  return g;
}
// tapered tube along a curve; prof(t) -> [half width, half thickness]; up(t,P) orients the flat side
function taper(pts, prof, o = {}) {
  const cv = new THREE.CatmullRomCurve3(pts, !!o.closed, 'centripetal'), st = o.steps ?? 28, seg = o.seg ?? 10;
  const fr = cv.computeFrenetFrames(st, !!o.closed), pos = [], uv = [], idx = [];
  for (let i = 0; i <= st; i++) {
    const t = i / st, P = cv.getPointAt(Math.min(t, 1)), T = fr.tangents[i]; let N = fr.normals[i].clone();
    if (o.up) { const u = o.up(t, P).clone(); N = u.sub(T.clone().multiplyScalar(u.dot(T))).normalize(); }
    const B = V3().crossVectors(T, N).normalize(), [w, h] = prof(t);
    for (let j = 0; j <= seg; j++) { const a = j / seg * TAU, v = P.clone().addScaledVector(B, Math.cos(a) * w).addScaledVector(N, Math.sin(a) * h); pos.push(v.x, v.y, v.z); uv.push(j / seg, t * (o.vRep ?? 1)); }
  }
  for (let i = 0; i < st; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = buildGeo(pos, uv, idx), mi = Math.floor(st / 2);
  faceOut(g, mi * (seg + 1) + 2, cv.getPointAt(mi / st)); weldNormals(g);
  return g;
}
const tube = (pts, r, col, o = {}) => mesh(taper(pts, () => [r, r], { seg: 8, steps: 16, ...o }), col, o);
const ellipsePts = (cx, y, cz, w, d, n = 24, out = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return V3(cx + Math.sin(a) * (w + out), y, cz - Math.cos(a) * (d + out)); });
// ring hugging a loft at height y (sampled from its sections)
function secAt(secs, y) { for (let i = 0; i < secs.length - 1; i++) { const a = secs[i], b = secs[i + 1]; if ((y - a.y) * (y - b.y) <= 0) { const t = (y - a.y) / (b.y - a.y || 1); return { w: a.w + (b.w - a.w) * t, d: a.d + (b.d - a.d) * t, z: (a.z || 0) + ((b.z || 0) - (a.z || 0)) * t }; } } return secs[0]; }
const ringOn = (secs, y, r, col, o = {}) => { const s = secAt(secs, y); return mesh(taper(ellipsePts(0, y, s.z, s.w, s.d, 28, o.out ?? .004), () => [r * (o.wk ?? 1), r], { closed: true, steps: 56, seg: 8 }), col, o); };

// ---------- the head ----------
const RC = new THREE.Raycaster();
function hitDir(m, dir) { const d = dir.clone().normalize(); RC.set(d.clone().multiplyScalar(3), d.clone().negate()); const h = RC.intersectObject(m, false)[0]; return h ? { p: h.point.clone(), n: h.face.normal.clone().normalize() } : { p: d.clone().multiplyScalar(.28), n: d }; }
function hitFront(m, x, y) { RC.set(V3(x, y, 3), V3(0, 0, -1)); const h = RC.intersectObject(m, false)[0]; return h ? { p: h.point.clone(), n: h.face.normal.clone().normalize() } : { p: V3(x, y, .2), n: V3(0, 0, 1) }; }
const place = (obj, h, lift = 0) => { obj.position.copy(h.p).addScaledVector(h.n, lift); obj.quaternion.setFromUnitVectors(Z, h.n); return obj; };
const azOf = u => Math.atan2(u.x, u.z);
const dirAt = (az, uy) => { const r = Math.sqrt(Math.max(0, 1 - uy * uy)); return V3(Math.sin(az) * r, uy, Math.cos(az) * r); };
function hairY(az, fem) { const a = Math.abs(az); return a < .55 ? (fem ? .4 : .46) : a < 1.35 ? (fem ? .4 : .46) - (a - .55) / .8 * .26 : a < 2.2 ? .2 - (a - 1.35) / .85 * .62 : -.42 - (a - 2.2) * .12; }

function headGeo(c, D) {
  const g = sph(1, 112, 84); g.rotateY(-Math.PI / 2); // seam to the back
  const p = g.attributes.position, U = new Float32Array(p.array), kid = !!c.kid, fem = !!c.fem;
  const nose = kid ? .1 : fem ? .13 : .17;
  const F = [
    [0, -.07, 1, kid ? .13 : .14, nose], [0, .1, .99, .11, kid ? .02 : .05], [-.08, -.14, .96, .065, .035], [.08, -.14, .96, .065, .035], [-.05, -.2, .95, .03, -.02], [.05, -.2, .95, .03, -.02],
    [-.34, .12, .93, .15, -.075], [.34, .12, .93, .15, -.075],
    [-.34, .33, .9, .14, fem || kid ? .02 : .045], [.34, .33, .9, .14, fem || kid ? .02 : .045],
    [-.44, -.2, .84, .2, kid ? .09 : .06], [.44, -.2, .84, .2, kid ? .09 : .06],
    [0, -.8, .56, .2, kid ? .02 : .05],
    [0, -.33, .97, .09, .028], [0, -.47, .93, .085, .035], [-.22, -.39, .92, .05, -.025], [.22, -.39, .92, .05, -.025],
    [-.98, -.05, -.05, .25, -.03], [.98, -.05, -.05, .25, -.03],
  ];
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = 0;
    for (const [fx, fy, fz, r, a] of F) { const q = (x - fx) ** 2 + (y - fy) ** 2 + (z - fz) ** 2; if (q < 9 * r * r) d += a * Math.exp(-q / (r * r)); }
    let sx = 1, sz = 1; if (y < 0) { const t = -y; sx = 1 - (kid ? .1 : fem ? .17 : .21) * t * t; sz = 1 - .07 * t * t; }
    if (y > .3) sx *= 1 + .03 * (y - .3);
    const k = 1 + d; x *= sx * k; y *= k; z *= sz * k;
    if (y < -.45 && z > 0) z += .06 * (-y - .45) * z;
    p.setXYZ(i, x * D.w, y * D.h, z * D.d);
  }
  g.setAttribute('unit', new THREE.BufferAttribute(U, 3));
  g.computeVertexNormals(); weldNormals(g); return g;
}
// a shell over part of the head (hair cap, hood, beard...): pred(unit) keeps triangles, off(unit) pushes out along normals
function shell(hg, pred, off) {
  const P = hg.attributes.position, N = hg.attributes.normal, U = hg.attributes.unit, n = P.count, pos = new Float32Array(n * 3), ok = new Uint8Array(n), u = V3();
  for (let i = 0; i < n; i++) { u.fromBufferAttribute(U, i); const d = off(u, i, P); pos[3 * i] = P.getX(i) + N.getX(i) * d; pos[3 * i + 1] = P.getY(i) + N.getY(i) * d; pos[3 * i + 2] = P.getZ(i) + N.getZ(i) * d; ok[i] = pred(u) ? 1 : 0; }
  const src = hg.index.array, keep = [];
  for (let t = 0; t < src.length; t += 3) if (ok[src[t]] && ok[src[t + 1]] && ok[src[t + 2]]) keep.push(src[t], src[t + 1], src[t + 2]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', hg.attributes.uv.clone()); g.setIndex(keep); g.computeVertexNormals(); weldNormals(g); return g;
}
const bumps = (seed, n, amp, r) => { const R = seeded(seed), B = Array.from({ length: n }, () => [V3(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1).normalize(), amp * (.5 + R()), r * (.6 + R() * .8)]); return u => B.reduce((s, [c, a, rr]) => s + a * Math.exp(-u.distanceToSquared(c) / (rr * rr)), 0); };

// eye texture: sclera, big gradient iris, pupil, painted catch-light
const _ball = {};
function eyeballMat(ic) {
  if (_ball[ic]) return _ball[ic];
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d');
  g.fillStyle = '#F6F2EE'; g.fillRect(0, 0, S, S);
  const cx = S * .5, cy = S * .5, R = S * .29;
  const gr = g.createRadialGradient(cx, cy + R * .2, R * .1, cx, cy, R); gr.addColorStop(0, lt(ic, .35)); gr.addColorStop(.6, ic); gr.addColorStop(1, dk(ic, .45));
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
  g.strokeStyle = lt(ic, .45); g.globalAlpha = .35; g.lineWidth = 1.6;
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; g.beginPath(); g.moveTo(cx + Math.cos(a) * R * .5, cy + Math.sin(a) * R * .5); g.lineTo(cx + Math.cos(a) * R * .92, cy + Math.sin(a) * R * .92); g.stroke(); }
  g.globalAlpha = 1; g.lineWidth = S * .022; g.strokeStyle = dk(ic, .75); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
  g.fillStyle = '#0B0F14'; g.beginPath(); g.arc(cx, cy, R * .46, 0, TAU); g.fill();
  const hl = g.createRadialGradient(cx - R * .38, cy - R * .4, 0, cx - R * .38, cy - R * .4, R * .3); hl.addColorStop(0, 'rgba(255,255,255,.95)'); hl.addColorStop(.5, 'rgba(255,255,255,.7)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = hl; g.beginPath(); g.arc(cx - R * .38, cy - R * .4, R * .3, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(cx + R * .3, cy + R * .35, R * .09, 0, TAU); g.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.flipY = true;
  return (_ball[ic] = new THREE.MeshPhysicalMaterial({ map: t, roughness: .25, clearcoat: 1, clearcoatRoughness: .04 }));
}

// ---------- hair ----------
function clump(head, A, B, o) {
  const n = o.n ?? 7, pts = [];
  // optional waypoint keeps a clump routed over the temple instead of across the face
  const along = t => o.via ? (t < .5 ? A.clone().lerp(o.via, t * 2) : o.via.clone().lerp(B, t * 2 - 1)) : A.clone().lerp(B, t);
  for (let i = 0; i <= n; i++) { const t = i / n, d = along(t).normalize(), h = hitDir(head, d); pts.push(h.p.addScaledVector(d, (o.lift ?? .03) * (o.liftFn ? o.liftFn(t) : 1))); }
  (o.tail || []).forEach(q => pts.push(typeof q === 'function' ? q(pts[pts.length - 1]) : q.clone()));
  const W = o.w ?? .05, T = o.t ?? .02, root = o.root ?? .12;
  const prof = o.prof || (t => Math.max(.06, Math.min(1, .35 + t / root) * (1 - Math.pow(t, o.tip ?? 2.4))));
  return mesh(taper(pts, t => { const k = prof(t); return [W * k, T * Math.max(.35, k)]; }, { up: (t, P) => P.clone().normalize(), steps: o.steps ?? 30, seg: 10, vRep: 1 }), o.col, { k: 'hair' });
}
function hairFor(c, hg, head, D) {
  const col = c.hc || HAIR.dark, dark = new THREE.Color(col).getHSL({}).l < .3, d1 = dark ? mixHex(col, '#000000', .25) : dk(col, .12), l1 = dark ? mixHex(col, '#5A4636', .15) : lt(col, .12), st = c.hair || 'short', fem = !!c.fem;
  const cols = [col, d1, col, l1];
  const capped = c.hat === 'cap';
  const add = m => hg.add(m);
  const hw = u => smooth(hairY(azOf(u), fem) - .05, hairY(azOf(u), fem) + .03, u.y);
  const scalp = () => add(mesh(shell(head.geometry, u => hw(u) > .01, u => -.002 + .016 * hw(u)), d1, { k: 'hair' }));
  const W = D.w / .25;
  switch (st) {
    case 'buzz': add(mesh(shell(head.geometry, u => hw(u) > .01, u => -.002 + .011 * hw(u)), col, { k: 'hair', r: .7 })); return;
    case 'bald': add(mesh(shell(head.geometry, u => u.y < .18 && u.y > -.5 && Math.abs(azOf(u)) > 1.05, u => .012 + .01 * Math.sin(u.y * 20)), col, { k: 'hair', r: .7 })); return;
    case 'curly': {
      // a round puff: the hair fills out to an ellipsoid around the crown, blended in from the hairline
      const k = capped ? 0 : fem ? 1 : c.kid ? .55 : .6, nz = bumps(7 + (c.hc || '').length, 60, capped ? .003 : .016, .22);
      const cen = V3(0, D.h * .14 * k, -D.d * .22 * k), rad = V3(D.w * (1.06 + .32 * k), D.h * (1.04 + .3 * k), D.d * (1.0 + .3 * k)), tmp = V3();
      const vol = (u, i, P) => {
        const w = hw(u), ramp = smooth(hairY(azOf(u), fem) - .03, hairY(azOf(u), fem) + .2, u.y);
        tmp.set(P.getX(i), P.getY(i), P.getZ(i)).sub(cen); const dist = tmp.length(); tmp.divideScalar(dist || 1);
        const rE = 1 / Math.sqrt((tmp.x / rad.x) ** 2 + (tmp.y / rad.y) ** 2 + (tmp.z / rad.z) ** 2);
        return -.002 + w * (.012 + ramp * (Math.max(0, rE - dist) + nz(u)));
      };
      add(mesh(shell(head.geometry, u => hw(u) > .01, vol), col, { k: 'curl' }));
      const R = seeded(19), Pg = head.geometry.attributes.position, Ug = head.geometry.attributes.unit, uu = V3();
      for (let i = 0; i < 70; i++) { const vi = Math.floor(R() * Pg.count); uu.fromBufferAttribute(Ug, vi); if (hw(uu) < .9 || uu.y > .97) continue; const nrm = V3().fromBufferAttribute(head.geometry.attributes.normal, vi), p = V3().fromBufferAttribute(Pg, vi); add(place(mesh(tor(.022 + R() * .012, .01, TAU, 8, 20), i % 2 ? d1 : l1, { k: 'hair', s: [1, 1, .7] }), { p: p.addScaledVector(nrm, vol(uu, vi, Pg) - .006), n: nrm }, 0)); }
      return;
    }
  }
  scalp();
  const crown = V3(0, .78, -.62).normalize();
  const sweep = (az, uy, extra = 0) => dirAt(az, uy - extra);
  if (st === 'short' || st === 'side') {
    const part = st === 'side' ? .55 : 0, N = 22;
    for (let i = 0; i < N; i++) {
      const az = -Math.PI + (i + .5) / N * TAU, front = Math.abs(az) < .8;
      if (capped && Math.abs(az) < 1.1) continue;
      const A = capped ? dirAt(az, .3) : st === 'side' ? (front ? dirAt(part, .82) : crown) : crown;
      const B = front ? sweep(az + (st === 'side' ? -.45 : .18 * Math.sign(az || 1)), hairY(az, false) - .02) : sweep(az, hairY(az, false));
      add(clump(head, A, B, { col: cols[i % 4], w: .055 * W, t: .022, lift: .028, liftFn: t => .6 + .9 * Math.sin(Math.PI * Math.min(1, t * 1.1)), tail: front && !capped ? [q => q.clone().add(V3(st === 'side' ? -.02 : 0, -.035, .02))] : [] }));
    }
    if (!capped) for (let i = 0; i < 9; i++) { const az = (i / 8 - .5) * 2.2 + (st === 'side' ? .3 : 0); add(clump(head, st === 'side' ? dirAt(part, .85) : crown, dirAt(az - (st === 'side' ? .3 : 0), .62), { col: cols[(i + 1) % 4], w: .06 * W, t: .025, lift: .05, root: .3 })); }
    return;
  }
  // part-line styles
  const partPt = b => V3(0, Math.sin(.5 + b), Math.cos(.5 + b));
  if (st === 'long' || st === 'bob' || st === 'pigtails') {
    const nb = 8;
    [-1, 1].forEach(s => {
      for (let i = 0; i < nb; i++) {
        const b = i / (nb - 1) * 2.1, frontish = b < .45, A = capped ? dirAt(s * (.95 + b * .55), .34) : partPt(b);
        const B = dirAt(s * (.95 + b * .55), st === 'pigtails' ? .25 : -.05 - b * .1);
        let tail = [];
        if (st === 'long') {
          const z0 = frontish ? .1 : -.08 - b * .06, x0 = s * (.27 + (frontish ? 0 : .04));
          tail = [q => q.clone().add(V3(s * .03, -.12, frontish ? .02 : -.03)), V3(x0, -.42, z0), V3(x0 * .92, -.62, z0 + (frontish ? .04 : -.04)), V3(x0 * .82, -.75, z0 + (frontish ? .05 : -.02))];
        } else if (st === 'bob') tail = [q => q.clone().add(V3(s * .02, -.1, 0)), q => q.clone().add(V3(-s * .02, -.06, .01))];
        const via = b < 1.2 && !capped ? dirAt(s * (.8 + b * .45), .58 - b * .08) : null;
        add(clump(head, A, B, { col: cols[(i + (s > 0 ? 1 : 0)) % 4], w: (st === 'long' ? .07 : .06) * W, t: .024, lift: .028, liftFn: t => .75 + .4 * Math.sin(Math.PI * Math.min(1, t)), n: 8, via, tail, tip: st === 'long' ? 3 : 2.4, steps: st === 'long' ? 44 : 30 }));
      }
    });
    if (st === 'bob') for (let i = 0; i < 7; i++) { const az = (i / 6 - .5) * 1.3; add(clump(head, partPt(.4), dirAt(az, .26), { col: cols[i % 4], w: .05 * W, t: .02, lift: .03, root: .3, tip: 1.6, prof: t => Math.min(1, .4 + t * 3) * (t > .92 ? (1 - t) * 10 + .2 : 1) })); }
    if (st === 'pigtails') [-1, 1].forEach(s => {
      const h = hitDir(head, dirAt(s * 1.75, .25)), tie = h.p.addScaledVector(h.n, .03);
      add(place(mesh(tor(.032, .013, TAU, 8, 20), C.co400, { k: 'gloss' }), { p: tie, n: h.n }));
      for (let k = 0; k < 4; k++) add(mesh(taper([tie, tie.clone().add(V3(s * .08, -.04 + k * .01, -.03 + k * .02)), tie.clone().add(V3(s * .13, -.16, -.02 + k * .02)), tie.clone().add(V3(s * .1, -.27, k * .015))], t => { const q = Math.sin(Math.PI * Math.min(1, .15 + t * .85)) * .045 + .005; return [q, q * .75]; }, { steps: 24 }), cols[k % 4], { k: 'hair' }));
    });
    return;
  }
  if (st === 'bun' || st === 'pony') {
    const tieDir = st === 'bun' ? dirAt(Math.PI, .72) : dirAt(Math.PI, .28), th = hitDir(head, tieDir), tie = th.p.addScaledVector(th.n, .035);
    const N = 20;
    for (let i = 0; i < N; i++) { const az = -Math.PI + (i + .5) / N * TAU; const B = dirAt(az, hairY(az, fem) - .02); add(clump(head, B, tieDir, { col: cols[i % 4], w: .06 * W, t: .02, lift: .025, liftFn: t => .8 + .6 * Math.sin(Math.PI * t), prof: t => Math.max(.25, Math.min(1, .25 + t * 4)) * (1 - .5 * t) })); }
    add(place(mesh(tor(.035, .014, TAU, 8, 20), C.co400, { k: 'gloss' }), { p: tie, n: th.n }));
    if (st === 'bun') { const bc = tie.clone().addScaledVector(th.n, .05); for (let k = 0; k < 5; k++) { const pts = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU * 1.1 + k * 1.25, r = .05 - i * .001; pts.push(bc.clone().add(V3(Math.cos(a) * r, Math.sin(a) * r * .7 + (k - 2) * .012, Math.sin(a + k) * .02))); } add(mesh(taper(pts, t => [.026 * (1 - .4 * t), .02], { steps: 40 }), cols[k % 4], { k: 'hair' })); } }
    else for (let k = 0; k < 6; k++) { const sx = (k - 2.5) * .012; add(mesh(taper([tie, tie.clone().add(V3(sx, -.02, -.07)), tie.clone().add(V3(sx * 1.5, -.2, -.11)), tie.clone().add(V3(sx * 2 + .02, -.38, -.06)), tie.clone().add(V3(sx + .04, -.48, -.02))], t => { const q = (.035 + .01 * Math.sin(Math.PI * t)) * (1 - Math.pow(t, 3)) + .004; return [q, q * .8]; }, { steps: 36 }), cols[k % 4], { k: 'hair' })); }
    // side-swept fringe
    for (let i = 0; i < 6; i++) { const az = -.75 + i * .28; add(clump(head, dirAt(.5, .82), dirAt(az - .25, hairY(az, fem) - .03), { col: cols[i % 4], w: .055 * W, t: .02, lift: .035, root: .3, tail: [q => q.clone().add(V3(-.015, -.03, .02))] })); }
  }
}

function headFor(c, upper) {
  const kid = !!c.kid, D = kid ? { w: .3, h: .32, d: .31 } : { w: .28, h: .33, d: .3 };
  const hg = new THREE.Group(); hg.position.set(0, 1.92 + D.h * .62, .025); upper.add(hg);
  const head = new THREE.Mesh(headGeo(c, D), M(c.skin, { k: 'skin' })); head.castShadow = head.receiveShadow = true; hg.add(head);
  const fem = !!c.fem, skin = c.skin, lip = mixHex(skin, fem ? '#B4475A' : '#9B4A4A', fem ? .55 : .4);
  const covered = c.head === 'hijab' || c.head === 'ghutra';
  // ears
  if (!covered) [-1, 1].forEach(s => {
    const h = hitDir(head, V3(s, -.05, -.08)), ear = group(mesh(sph(1, 24, 18), skin, { s: [.022, .058, .04], k: 'skin' }), mesh(sph(1, 16, 12), dk(skin, .16), { s: [.012, .036, .024], p: [s * .01, -.002, .006], k: 'skin', cast: false }));
    ear.position.copy(h.p).addScaledVector(h.n, .006); ear.rotation.y = -s * .35; hg.add(ear);
    if (fem) hg.add(mesh(sph(.012, 12, 10), C.gold, { p: h.p.clone().add(V3(s * .012, -.06, .01)).toArray(), m: .8, r: .2 }));
  });
  // eyes in sockets with lids
  const ER = kid ? .074 : .064, EX = D.w * (kid ? .37 : .35), EY = D.h * (kid ? .0 : .09), ic = c.eyec || (c.hc === HAIR.blonde || c.hc === HAIR.honey ? '#4A8CC0' : c.hc === HAIR.auburn ? '#5E8A5A' : '#6B4532');
  const e = c.expr || 'smile', lids = [];
  [-1, 1].forEach(s => {
    const h = hitFront(head, s * EX, EY), eg = group(); eg.position.copy(h.p); eg.position.z -= ER * .42; hg.add(eg);
    const ball = new THREE.Mesh(eyeGeo(ER, ER, ER), eyeballMat(ic)); ball.rotation.set(-.32, .3, 0); eg.add(ball);
    const up = group(mesh(sph(ER * 1.08, 40, 20, 0, TAU, 0, 1.5), skin, { k: 'skin' }), mesh(tor(ER * 1.08 * Math.sin(1.5), ER * .13, Math.PI, 8, 28), C.deep, { p: [0, ER * 1.08 * Math.cos(1.5), 0], rot: [Math.PI / 2, 0, 0], cast: false }));
    if (fem) for (let k = 0; k < 3; k++) { const phi = s * (.7 + k * .28), r0 = ER * 1.08 * Math.sin(1.5), b0 = V3(Math.sin(phi) * r0, .1 * ER, Math.cos(phi) * r0), tip = V3(Math.sin(phi) * r0 * 1.25, (.5 - k * .08) * ER, Math.cos(phi) * r0 * 1.08); up.add(mesh(taper([b0, b0.clone().lerp(tip, .5).add(V3(0, .05 * ER, 0)), tip], t => [.0045 * (1 - t) + .0008, .003 * (1 - t) + .0008], { steps: 6, seg: 6 }), C.deep, { cast: false })); }
    const lo = group(mesh(sph(ER * 1.05, 40, 14, 0, TAU, Math.PI - .95, .95), skin, { k: 'skin' }));
    eg.add(up, lo);
    let ub = -.82, lb = .12;
    if (e === 'happy') { ub = -.42; lb = -.34; } else if (e === 'sleep') { ub = .72; lb = -.1; } else if (e === 'wink' && s > 0) { ub = .7; lb = -.4; } else if (e === 'open') { ub = -1.05; lb = .15; }
    up.rotation.x = ub; lo.rotation.x = lb; lids.push({ up, ub });
    // brow
    const by = EY + ER + (e === 'open' ? .07 : .055), bp = [[EX - .05, by - .008], [EX - .005, by + .01], [EX + .045, by - .002]].map(([x, y]) => { const q = hitFront(head, s * x, y); return q.p.addScaledVector(q.n, .006); });
    hg.add(mesh(taper(bp, t => [.011 * (1 - t * .5), .006], { up: (t, P) => P.clone().normalize(), steps: 14, seg: 8 }), c.head ? '#3A2A22' : dk(c.hc || HAIR.dark, .25), { k: 'hair', cast: false }));
    // cheeks
    const ch = hitFront(head, s * (EX + .005), EY - ER - .035); hg.add(place(mesh(new THREE.CircleGeometry(.036, 32), blushMat(), { cast: false }), ch, .003));
    if (c.freckles) { const r3 = seeded(31 + s); for (let i = 0; i < 6; i++) hg.add(place(mesh(sph(.004, 8, 6), dk(skin, .3), { cast: false, s: [1, 1, .4] }), hitFront(head, s * (EX - .03 + r3() * .07), EY - .06 - r3() * .04), .001)); }
  });
  // mouth
  const MY = -D.h * .4, mw = kid ? .05 : .056;
  const lipLine = (curve, w = mw, th = .0045) => { const pts = [-1, -.5, 0, .5, 1].map(k => { const q = hitFront(head, k * w, MY + curve * k * k); return q.p.addScaledVector(q.n, .002); }); hg.add(mesh(taper(pts, t => { const q = Math.pow(Math.sin(Math.PI * t), .35); return [th * q + .001, .0035 * q + .001]; }, { up: (t, P) => P.clone().normalize(), steps: 20, seg: 8 }), dk(lip, .25), { cast: false })); };
  if (e === 'open' || e === 'happy') {
    const w = e === 'happy' ? .06 : .045, hgt = e === 'happy' ? .045 : .05, sh = new THREE.Shape();
    sh.moveTo(-w, 0); sh.quadraticCurveTo(0, .012, w, 0); sh.quadraticCurveTo(w * .8, -hgt * 1.2, 0, -hgt); sh.quadraticCurveTo(-w * .8, -hgt * 1.2, -w, 0);
    const teeth = new THREE.Shape(); teeth.moveTo(-w * .8, .001); teeth.quadraticCurveTo(0, .012, w * .8, .001); teeth.lineTo(w * .7, -.012); teeth.quadraticCurveTo(0, -.006, -w * .7, -.012); teeth.closePath();
    const q = hitFront(head, 0, MY + .01), m = group(mesh(new THREE.ShapeGeometry(sh, 24), '#4A1A22', { cast: false, ds: true }), mesh(new THREE.ShapeGeometry(teeth, 16), '#FBFAF7', { p: [0, 0, .0006], cast: false, ds: true }), mesh(sph(1, 20, 12), C.co400, { p: [0, -hgt * .72, .001], s: [w * .55, hgt * .3, .004], cast: false }));
    m.add(mesh(taper([...Array(17)].map((_, i) => { const a = i / 16; const x = -w + 2 * w * a; return V3(x, .012 * (1 - (x / w) ** 2), .001); }).concat([V3(w * .8, -hgt * .7, .001), V3(0, -hgt * 1.04, .001), V3(-w * .8, -hgt * .7, .001)]), () => [.0045, .004], { closed: true, steps: 60, seg: 6 }), lip, { cast: false }));
    hg.add(place(m, q, .0015));
  } else if (e === 'sleep') lipLine(.004, mw * .5);
  else lipLine(.016);
  // beard & stubble
  if (c.beard) {
    // soft weights: the shell sinks under the skin at its edges, so the border is smooth rather than jagged
    const A = u => Math.abs(azOf(u));
    const jaw = u => smooth(-.12, -.3, u.y) * smooth(1.85, 1.6, A(u));
    const side = u => smooth(1.0, 1.2, A(u)) * smooth(1.85, 1.62, A(u)) * smooth(.28, .1, u.y);
    const hole = u => u.z > .45 ? smooth(.34, .24, Math.abs(u.x)) * smooth(-.66, -.56, u.y) * smooth(-.26, -.33, u.y) : 0;
    const wB = u => Math.max(jaw(u), side(u)) * (1 - hole(u));
    const bcol = c.hc || HAIR.black;
    if (c.beard === 'stubble') hg.add(mesh(shell(head.geometry, u => wB(u) > .02, u => -.001 + .004 * wB(u)), M(bcol, { op: .35, r: .9, k: 'hair' })));
    else {
      const nz = bumps(5, 30, .005, .15);
      hg.add(mesh(shell(head.geometry, u => wB(u) > .01, u => -.003 + wB(u) * (.02 + .024 * smooth(-.4, -.95, u.y) + nz(u))), bcol, { k: 'hair', r: .7 }));
      const wm = u => u.z > .5 ? smooth(.36, .26, Math.abs(u.x)) * smooth(-.38, -.33, u.y) * smooth(-.18, -.24, u.y) : 0;
      hg.add(mesh(shell(head.geometry, u => wm(u) > .01, u => -.003 + .022 * wm(u)), bcol, { k: 'hair', r: .7 }));
    }
  }
  // headwear
  if (c.head === 'hijab' || c.head === 'ghutra') {
    const hij = c.head === 'hijab', cloth = hij ? c.hcol : (c.gcol || ROBE_C), ow = hij ? .64 : .58, oh = hij ? .76 : .72;
    const face = u => u.z > 0 && (u.x / (ow * .9)) ** 2 + ((u.y + .03) / (oh * .9)) ** 2 < 1;
    const nz = bumps(hij ? 3 : 9, 26, .012, .3);
    const peak = u => hij ? 0 : .06 * Math.exp(-u.distanceToSquared(V3(0, .62, .78)) / .05);
    hg.add(mesh(shell(head.geometry, u => !face(u), u => .042 + .03 * smooth(.2, 1, u.y) * (hij ? 1 : .6) + nz(u) + peak(u) + .02 * smooth(-.6, -1, u.y)), cloth, { k: 'fab', ds: true }));
    const edge = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, ux = ow * .97 * Math.cos(a), uy = -.03 + oh * .97 * Math.sin(a), uz = Math.sqrt(Math.max(.04, 1 - ux * ux - uy * uy)); const q = hitDir(head, V3(ux, uy, uz)); edge.push(q.p.addScaledVector(q.n, .04 + (hij ? 0 : peak(V3(ux, uy, uz).normalize())))); }
    hg.add(mesh(taper(edge, () => [.03, .022], { closed: true, steps: 80, seg: 10 }), hij ? dk(cloth, .08) : C.n200, { k: 'fab' }));
    if (hij) {
      const pin = hitDir(head, V3(-.55, -.5, .55)); hg.add(mesh(sph(.016, 16, 12), '#FFF8EE', { p: pin.p.addScaledVector(pin.n, .065).toArray(), k: 'gloss', r: .2 }));
    } else {
      // agal: two cords that follow the crown, with tails
      [.7, .6].forEach((uy, k) => { const pts = []; for (let i = 0; i < 36; i++) { const az = i / 36 * TAU, u = dirAt(az, uy + .05 * Math.cos(az)), q = hitDir(head, u); pts.push(q.p.addScaledVector(q.n, .042 + .03 * smooth(.2, 1, u.y) * .6 + nz(u) + peak(u) + .012)); } hg.add(mesh(taper(pts, () => [.019, .019], { closed: true, steps: 90, seg: 10 }), C.ink, { k: 'fab', r: .5 })); });
      [-1, 1].forEach(s => { const q = hitDir(head, dirAt(Math.PI + s * .12, .45)), a = q.p.addScaledVector(q.n, .07); hg.add(tube([a, a.clone().add(V3(s * .01, -.12, -.03)), a.clone().add(V3(s * .015, -.3, -.02))], .006, C.ink), mesh(cyl(.012, .006, .04, 10), C.ink, { p: a.clone().add(V3(s * .015, -.32, -.02)).toArray() })); });
    }
  }
  if (c.hat === 'cap') {
    const k = c.hatc || C.sky600, capP = u => u.y > .36 - .22 * Math.min(1, Math.abs(azOf(u)) / 2.2);
    hg.add(mesh(shell(head.geometry, capP, u => .045 + .01 * smooth(.4, 1, u.y)), k, { k: 'fab', ds: true }));
    for (let i = 0; i < 6; i++) { const az = i / 6 * TAU + .26, pts = [.96, .8, .62, .46].map(uy => { const q = hitDir(head, dirAt(az, uy)); return q.p.addScaledVector(q.n, .047 + .01 * smooth(.4, 1, uy)); }); hg.add(tube(pts, .0035, dk(k, .2), { cast: false })); }
    const top = hitDir(head, V3(0, 1, 0)); hg.add(mesh(cyl(.018, .02, .012, 16), dk(k, .15), { p: top.p.addScaledVector(top.n, .058).toArray(), k: 'fab' }));
    const fr = hitDir(head, dirAt(0, .38)), brim = mesh(cyl(.17, .17, .012, 40, false), dk(k, .08), { k: 'fab' });
    brim.geometry = new THREE.CylinderGeometry(.16, .16, .012, 40, 1, false, -Math.PI / 2, Math.PI); brim.position.copy(fr.p).addScaledVector(fr.n, .04).add(V3(0, -.005, -.02)); brim.rotation.x = .22; brim.scale.set(1.2, 1, 1.05); hg.add(brim);
    hg.add(place(mesh(rbox(.06, .035, .006, .004), C.white, { k: 'fab' }), hitDir(head, dirAt(0, .62)), .05));
  }
  if (c.hat === 'sunhat') {
    const hc = c.hatc || C.sky500, top = hitDir(head, V3(0, 1, -.15)), base = top.p.clone().add(V3(0, -.07, 0));
    const hat = group(mesh(loft([{ y: 0, w: .29, d: .29 }, { y: .08, w: .27, d: .26 }, { y: .14, w: .22, d: .21 }, { y: .16, w: .1, d: .1 }, { y: .165, w: 0, d: 0 }], { seg: 48, uRep: 6, vRep: 2 }), C.straw, { k: 'knit' }), mesh(loft([{ y: .015, w: .292, d: .292 }, { y: .065, w: .282, d: .282 }], { seg: 48 }), hc, { k: 'fab', ds: true }));
    const br = new THREE.CylinderGeometry(.56, .56, .014, 72, 6, false); const bp = br.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), z = bp.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x); bp.setY(i, bp.getY(i) + .025 * Math.sin(a * 7) * (r / .56) ** 2 - .05 * (r / .56) ** 2); } br.computeVertexNormals();
    hat.add(mesh(br, C.straw, { k: 'knit', ds: true }));
    hat.position.copy(base); hat.rotation.x = -.22; hg.add(hat);
  }
  if (c.glasses || c.sunglasses) {
    const gc = c.sunglasses ? C.n800 : '#2B2420';
    [-1, 1].forEach(s => {
      const h = hitFront(head, s * EX, EY), fz = h.p.z + ER * .75, sh = new THREE.Shape(); const W2 = ER * 1.25, H2 = ER * 1.0, r = ER * .45;
      sh.moveTo(-W2 + r, -H2); sh.lineTo(W2 - r, -H2); sh.quadraticCurveTo(W2, -H2, W2, -H2 + r); sh.lineTo(W2, H2 - r); sh.quadraticCurveTo(W2, H2, W2 - r, H2); sh.lineTo(-W2 + r, H2); sh.quadraticCurveTo(-W2, H2, -W2, H2 - r); sh.lineTo(-W2, -H2 + r); sh.quadraticCurveTo(-W2, -H2, -W2 + r, -H2);
      const hole = new THREE.Path(); const w3 = W2 - .008, h3 = H2 - .008, r3 = r - .006; hole.moveTo(-w3 + r3, -h3); hole.lineTo(w3 - r3, -h3); hole.quadraticCurveTo(w3, -h3, w3, -h3 + r3); hole.lineTo(w3, h3 - r3); hole.quadraticCurveTo(w3, h3, w3 - r3, h3); hole.lineTo(-w3 + r3, h3); hole.quadraticCurveTo(-w3, h3, -w3, h3 - r3); hole.lineTo(-w3, -h3 + r3); hole.quadraticCurveTo(-w3, -h3, -w3 + r3, -h3); sh.holes.push(hole);
      const fg = new THREE.ExtrudeGeometry(sh, { depth: .006, bevelEnabled: true, bevelThickness: .002, bevelSize: .002, bevelSegments: 2, curveSegments: 8 });
      const f = mesh(fg, gc, { p: [s * EX, EY, fz], rot: [0, s * .12, 0], k: 'gloss' }); hg.add(f);
      if (c.sunglasses) hg.add(mesh(new THREE.ShapeGeometry(new THREE.Shape(hole.getPoints(8)), 12), M(C.n800, { op: .9, r: .05 }), { p: [s * EX, EY, fz + .003], rot: [0, s * .12, 0], cast: false }));
      const ear = hitDir(head, V3(s, .05, -.1)); hg.add(tube([V3(s * (EX + W2 * .95), EY + H2 * .4, fz - .003), V3(s * (EX + W2 + .02), EY + H2 * .35, fz - .06), ear.p.addScaledVector(ear.n, .006)], .004, gc));
    });
    hg.add(tube([V3(-EX + ER * 1.2, EY + ER * .3, hitFront(head, 0, EY).p.z + .03), V3(0, EY + ER * .45, hitFront(head, 0, EY).p.z + .035), V3(EX - ER * 1.2, EY + ER * .3, hitFront(head, 0, EY).p.z + .03)], .0045, gc));
  }
  if (!covered) hairFor(c, hg, head, D);
  return { hg, lids, D };
}

// ---------- body ----------
function torsoSecs(c, g = 0) {
  const f = !!c.fem, b = c.belly ? .035 : 0, kid = !!c.kid ? .012 : 0;
  return [
    { y: .93, w: (f ? .212 : .205) + g, d: .152 + g, n: 2.2 },
    { y: 1.12, w: (f ? .168 : .193) + g + kid, d: .14 + b + g + kid, z: b * .6, n: 2.2 },
    { y: 1.3, w: (f ? .178 : .2) + g + kid, d: .146 + b + g, z: .006 + b * .5, n: 2.3 },
    { y: 1.46, w: (f ? .198 : .226) + g, d: (f ? .162 : .156) + g, z: .016, n: 2.4 },
    { y: 1.59, w: (f ? .212 : .248) + g, d: .14 + g, z: .006, n: 2.8 },
    { y: 1.67, w: (f ? .165 : .195) + g, d: .108 + g, n: 2.4 },
    { y: 1.72, w: .082 + g, d: .074 + g },
    { y: 1.74, w: .066 + g * .5, d: .064 + g * .5 },
  ];
}
const SHOULDER = c => (c.fem ? .2 : .232);
function shoeFor(c, s, root, robe) {
  const col = c.shoes, light = new THREE.Color(col).getHSL({}).l > .75, x = s * .095;
  const dress = c.outfit === 'suit' || (c.outfit === 'jacket' && c.sl > .6 && c.bottom === 'skirt');
  const plan = (h, wid, ht, zc) => [{ y: -.085, w: .006, d: .006, z: zc }, { y: -.075, w: wid * .62, d: ht * .7, z: zc }, { y: -.045, w: wid * .9, d: ht, z: zc - .004 }, { y: .03, w: wid, d: ht, z: zc - .002 }, { y: .1, w: wid * 1.05, d: ht * .8, z: zc + .008 }, { y: .145, w: wid * .9, d: ht * .6, z: zc + .014 }, { y: .168, w: wid * .55, d: ht * .45, z: zc + .016 }, { y: .176, w: .004, d: .004, z: zc + .016 }];
  const S = (secs, colr, o = {}) => { const m = mesh(loft(secs, { rotX: Math.PI / 2, seg: 36, sub: 4 }), colr, o); m.position.set(x, 0, .02); m.rotation.y = s * .06; root.add(m); return m; };
  if (robe) {
    S(plan(0, .05, .011, -.011), c.kandoora ? '#5A3A26' : dk(col, .25), { k: 'leather' });
    if (c.kandoora) { S(plan(0, .043, .022, -.034).map(q => ({ ...q, y: q.y * .9 + .01 })), c.skin, { k: 'skin' }); root.add(mesh(tor(.042, .012, Math.PI, 8, 20), col, { p: [x, .03, .07], s: [1, .8, 1], k: 'leather' })); }
    else S(plan(0, .047, .028, -.04), col, { k: 'leather' });
    return;
  }
  const sole = dress ? dk(col, .4) : light ? C.n200 : '#F4F0EA';
  S(plan(0, .062, .014, -.014), sole, { r: .7 });
  S(plan(0, .056, .05, -.058), col, { k: dress ? 'gloss' : 'leather', r: dress ? .25 : .55 });
  if (!dress) {
    for (let i = 0; i < 3; i++) root.add(mesh(rbox(.05, .006, .012, .003), light ? C.n300 : C.white, { p: [x, .103 - i * .008, .045 + i * .026], rot: [-.35, s * .06, 0], cast: false }));
    root.add(mesh(taper([V3(x + s * .056, .035, -.05), V3(x + s * .059, .045, .02), V3(x + s * .05, .04, .09)], () => [.009, .002], { up: () => V3(s, 0, 0), steps: 10, seg: 6 }), light ? C.sky500 : lt(col, .4), { cast: false }));
  }
}
function legsFor(c, root) {
  const robe = c.outfit === 'robe'; if (robe) return;
  const bareFull = c.outfit === 'dress' || c.bottom === 'skirt', shorts = c.bottom === 'shorts' && c.outfit !== 'dress';
  const pk = c.pants === DENIM ? 'denim' : 'fab';
  [-1, 1].forEach(s => {
    const x = s * .095, leg = [{ y: 1.0, w: .1, d: .105, x }, { y: .78, w: .087, d: .09, x }, { y: .57, w: .066, d: .072, x, z: .008 }, { y: .4, w: .068, d: .074, x, z: -.01 }, { y: .2, w: .05, d: .052, x }, { y: .08, w: .046, d: .048, x }];
    if (bareFull || shorts) root.add(mesh(loft(leg, { seg: 32 }), c.skin, { k: 'skin' }));
    else { const pl = leg.map(q => ({ ...q, w: Math.max(q.w + .012, .074), d: Math.max(q.d + .012, .076) })).filter(q => q.y > .1); pl.push({ y: .12, w: .074, d: .076, x }); root.add(mesh(loft(pl, { seg: 32, vRep: 3 }), c.pants, { k: pk, ds: true })); root.add(ringOn(pl.map(q => ({ ...q, z: 0 })).map(q => ({ ...q, w: q.w, d: q.d })), .14, .01, c.pants === DENIM ? lt(DENIM, .25) : dk(c.pants, .1), { k: pk, cast: false }).translateX(x)); }
    if (bareFull || shorts) root.add(mesh(loft([{ y: .16, w: .052, d: .054, x }, { y: .1, w: .049, d: .051, x }], { seg: 24 }), '#FFFFFF', { k: 'knit', ds: true })); // socks
    if (shorts) { const sl = [{ y: 1.02, w: .115, d: .118, x }, { y: .8, w: .108, d: .108, x }, { y: .72, w: .106, d: .104, x }]; root.add(mesh(loft(sl, { seg: 32 }), c.pants, { k: pk, ds: true })); }
    shoeFor(c, s, root, false);
  });
  if (!bareFull) root.add(mesh(loft([{ y: .84, w: .16, d: .12 }, { y: .92, w: .19, d: .135 }, { y: .99, w: .188, d: .132 }, { y: 1.02, w: .17, d: .12 }], { seg: 40 }), c.pants, { k: pk }));
  else if (c.outfit !== 'dress') root.add(mesh(loft([{ y: .9, w: .17, d: .12 }, { y: 1.0, w: .185, d: .13 }], { seg: 40 }), c.pants, { k: 'fab' }));
}
function bodyFor(c, root, upper) {
  const robe = c.outfit === 'robe', t = c.top;
  legsFor(c, root);
  const TS = torsoSecs(c);
  if (robe) {
    [-1, 1].forEach(s => shoeFor(c, s, root, true));
    const f = !!c.fem, R = [{ y: .03, w: f ? .3 : .28, d: f ? .27 : .24, n: 2.1 }, { y: .1, w: f ? .3 : .275, d: f ? .265 : .235 }, { y: .6, w: f ? .27 : .25, d: f ? .23 : .2 }, ...TS.slice(1).map(q => ({ ...q, w: q.w + .008, d: q.d + .008 }))];
    root.add(mesh(loft(R, { folds: { n: c.kandoora ? 9 : 12, amp: c.kandoora ? .035 : .06, top: 1.05, bot: .03 }, seg: 72, vRep: 4, uRep: 2 }), t, { k: 'fab', ds: true }));
    if (c.kandoora) {
      upper.add(tube([V3(0, 1.71, .085), V3(.006, 1.6, .152), V3(-.004, 1.45, .17)], .0045, dk(t, .16)), mesh(cyl(.016, .007, .06, 12), dk(t, .16), { p: [-.004, 1.42, .17], k: 'fab' }));
      upper.add(ringOn(TS, 1.715, .013, lt(t, .1), { k: 'fab', out: .006 }));
      [1.63, 1.57].forEach(y => upper.add(mesh(sph(.007, 10, 8), dk(t, .12), { p: [.018, y, .157], cast: false })));
    } else {
      root.add(tube([V3(0, .04, .278), V3(0, .55, .245), V3(0, 1.05, .172), V3(0, 1.45, .18), V3(0, 1.66, .118)], .012, c.trim || lt(t, .25), { k: 'fab', up: () => V3(0, 0, 1) }));
      [1.38, 1.26].forEach(y => root.add(mesh(sph(.01, 10, 8), C.gold, { p: [0, y, .18], m: .7, r: .25, cast: false })));
    }
  } else {
    const shirtC = c.outfit === 'jacket' ? (c.top2 || '#FFFFFF') : t, tk = c.outfit === 'hoodie' ? 'knit' : 'fab';
    upper.add(mesh(loft(TS, { seg: 56, uRep: 2, vRep: 2 }), shirtC, { k: tk, ds: true }));
    if (c.outfit === 'tee' || c.outfit === 'dress' || c.outfit === 'hoodie') {
      upper.add(ringOn(TS, 1.735, .012, dk(t, .12), { k: tk, out: .002 }));
      if (c.outfit !== 'dress') upper.add(ringOn(TS, .94, .012, dk(t, .08), { k: tk }));
    }
    if (c.outfit === 'dress') {
      const SK = [{ y: 1.14, w: .172, d: .144, z: .002 }, { y: 1.0, w: .23, d: .2 }, { y: .8, w: .29, d: .25 }, { y: .64, w: .32, d: .28 }, { y: .62, w: .318, d: .278 }];
      upper.add(mesh(loft(SK, { folds: { n: 11, amp: .07, top: 1.0, bot: .62 }, seg: 72 }), c.top2 || t, { k: 'fab', ds: true }));
      upper.add(ringOn(TS, 1.13, .016, dk(t, .15), { k: 'fab', wk: 1.6, out: .006 }));
      upper.add(mesh(sph(1, 16, 12), dk(t, .15), { p: [-.1, 1.13, .14], s: [.04, .022, .016], rot: [0, 0, .3], k: 'fab' }), mesh(sph(1, 16, 12), dk(t, .15), { p: [-.04, 1.13, .15], s: [.04, .022, .016], rot: [0, 0, -.3], k: 'fab' }), mesh(sph(.012, 10, 8), dk(t, .25), { p: [-.07, 1.13, .155], k: 'fab' }));
      [-1, 1].forEach(s => upper.add(mesh(sph(1, 20, 14), '#FFFFFF', { p: [s * .045, 1.72, .07], s: [.05, .012, .035], rot: [-.5, 0, -s * .35], k: 'fab' })));
    }
    if (c.outfit === 'jacket' || c.outfit === 'suit') {
      const suit = c.outfit === 'suit', JS = torsoSecs(c, .016).slice(0, 7).map(q => ({ ...q }));
      JS[0] = { ...JS[0], y: .88, w: JS[0].w + .01 };
      upper.add(mesh(loft(JS, suit ? { seg: 56 } : { seg: 56, a0: Math.PI + .3, a1: Math.PI - .3 + TAU }), t, { k: 'fab', ds: true }));
      if (suit) {
        const v = new THREE.Shape(); v.moveTo(-.07, 0); v.lineTo(.07, 0); v.lineTo(0, -.3); v.closePath();
        upper.add(mesh(new THREE.ShapeGeometry(v), '#F4F6F8', { p: [0, 1.71, .135], rot: [-.32, 0, 0], k: 'fab', cast: false }));
        upper.add(mesh(sph(1, 16, 12), c.tie || C.co500, { p: [0, 1.675, .145], s: [.022, .018, .014], k: 'fab' }), mesh(taper([V3(0, 1.66, .147), V3(0, 1.55, .175), V3(0, 1.43, .192)], t2 => [.014 + .01 * t2, .004], { up: () => V3(0, .3, 1), steps: 10, seg: 6 }), c.tie || C.co500, { k: 'fab' }));
        [-1, 1].forEach(s => { upper.add(mesh(taper([V3(s * .075, 1.72, .1), V3(s * .06, 1.6, .17), V3(s * .02, 1.42, .19)], t2 => [.024 * Math.sin(Math.PI * (.2 + t2 * .8)) + .004, .004], { up: () => V3(s * .3, 0, 1), steps: 14, seg: 6 }), lt(t, .1), { k: 'fab' })); upper.add(mesh(rbox(.07, .008, .02, .004), dk(t, .25), { p: [s * .13, 1.04, .155], rot: [0, s * .55, 0], cast: false })); });
        [1.33, 1.2].forEach(y => upper.add(mesh(sph(.009, 12, 10), lt(t, .3), { p: [0, y, .185], k: 'gloss' })));
        upper.add(mesh(extrude(shape([[-.03, 0], [.03, 0], [.018, .03], [0, .02], [-.018, .03]]), .004, .002), C.co400, { p: [-.135, 1.5, .178], rot: [0, -.5, 0] }));
      } else {
        [-1, 1].forEach(s => { upper.add(mesh(taper([V3(s * .08, 1.73, .09), V3(s * .095, 1.6, .17), V3(s * .1, 1.4, .19)], t2 => [.028 * Math.sin(Math.PI * (.15 + t2 * .85)) + .004, .004], { up: () => V3(s * .4, 0, 1), steps: 14, seg: 6 }), dk(t, .06), { k: 'fab' })); upper.add(mesh(rbox(.075, .01, .018, .004), dk(t, .15), { p: [s * .135, 1.08, .16], rot: [0, s * .55, 0], cast: false })); upper.add(mesh(sph(1, 14, 10), '#FFFFFF', { p: [s * .05, 1.735, .07], s: [.04, .01, .03], rot: [-.6, 0, -s * .5], k: 'fab' })); });
        [1.3, 1.16].forEach(y => upper.add(mesh(sph(.008, 10, 8), dk(t, .3), { p: [.11, y, .17], k: 'gloss', cast: false })));
      }
    }
    if (c.outfit === 'hoodie') {
      upper.add(mesh(taper([V3(-.12, 1.7, .04), V3(-.13, 1.79, -.09), V3(0, 1.82, -.16), V3(.13, 1.79, -.09), V3(.12, 1.7, .04)], t2 => [.05 * Math.sin(Math.PI * (.08 + t2 * .84)) + .015, .035], { steps: 30 }), dk(t, .06), { k: 'knit' }));
      [-1, 1].forEach(s => upper.add(tube([V3(s * .035, 1.72, .1), V3(s * .038, 1.62, .155), V3(s * .04, 1.52, .17)], .004, lt(t, .65)), mesh(cyl(.006, .005, .018, 8), C.n300, { p: [s * .04, 1.505, .17], m: .5, r: .3 })));
      const pk = new THREE.Shape(); pk.moveTo(-.13, 0); pk.lineTo(.13, 0); pk.lineTo(.1, .13); pk.lineTo(-.1, .13); pk.closePath();
      upper.add(mesh(new THREE.ExtrudeGeometry(pk, { depth: .01, bevelEnabled: true, bevelSize: .006, bevelThickness: .004, bevelSegments: 2 }), dk(t, .05), { p: [0, 1.04, .145], rot: [-.05, 0, 0], k: 'knit' }));
      upper.add(ringOn(TS, .965, .016, dk(t, .1), { k: 'knit' }));
    }
    if (c.outfit === 'tee' && c.print) upper.add(mesh(extrude(starShape(.035, .015), .006, .003), c.print, { p: [0, 1.45, .175] }));
  }
  if (c.bottom === 'skirt' && c.outfit !== 'dress') upper.add(mesh(loft([{ y: 1.08, w: .19, d: .145 }, { y: .9, w: .23, d: .19 }, { y: .68, w: .27, d: .23 }, { y: .66, w: .268, d: .228 }], { folds: { n: 12, amp: .05, top: .95, bot: .66 }, seg: 72 }), c.pants, { k: 'fab', ds: true }));
  upper.add(mesh(loft([{ y: 1.66, w: .058, d: .058, z: .005 }, { y: 1.82, w: .052, d: .054, z: .012 }, { y: 1.97, w: .05, d: .05, z: .015 }], { seg: 28 }), c.skin, { k: 'skin' }));
  // accessories
  const a = c.acc || [];
  if (a.includes('backpack')) {
    const b = c.bp || C.sky600, dd = dk(b, .25);
    upper.add(mesh(rbox(.34, .4, .17, .07), b, { p: [0, 1.4, -.25], k: 'fab' }), mesh(rbox(.24, .15, .06, .03), dk(b, .1), { p: [0, 1.28, -.35], k: 'fab' }), mesh(tor(.04, .01, Math.PI), dd, { p: [0, 1.61, -.25], k: 'fab' }));
    upper.add(mesh(taper([V3(-.15, 1.55, -.34), V3(0, 1.6, -.345), V3(.15, 1.55, -.34)], () => [.003, .003], { steps: 12, seg: 5 }), dd, { cast: false }), mesh(rbox(.2, .005, .006, .002), dd, { p: [0, 1.345, -.381], cast: false }), mesh(rbox(.015, .03, .012, .005), C.n300, { p: [.09, 1.335, -.384], m: .6, r: .3 }));
    [-1, 1].forEach(s => { upper.add(mesh(taper([V3(s * .11, 1.56, -.17), V3(s * .13, 1.69, -.02), V3(s * .13, 1.6, .15), V3(s * .12, 1.36, .19)], () => [.022, .006], { up: (t2, P) => V3(P.x * .2, 0, P.z).normalize(), steps: 24, seg: 6 }), dd, { k: 'fab' })); upper.add(mesh(rbox(.06, .16, .09, .03), dk(b, .08), { p: [s * .19, 1.32, -.25], k: 'fab' })); });
  }
  if (a.includes('crossbody')) { const bc = c.bagc || C.co400; upper.add(mesh(taper([V3(.13, 1.68, -.03), V3(.08, 1.6, .15), V3(-.06, 1.35, .19), V3(-.17, 1.13, .17)], () => [.008, .003], { up: (t2, P) => V3(P.x * .3, 0, 1), steps: 24, seg: 6 }), dk(bc, .35), { k: 'leather' }), mesh(rbox(.15, .12, .055, .02), bc, { p: [-.21, 1.05, .14], rot: [0, -.55, 0], k: 'leather' }), mesh(rbox(.155, .065, .02, .012), dk(bc, .12), { p: [-.2, 1.08, .17], rot: [-.08, -.55, 0], k: 'leather' }), mesh(sph(.01), C.gold, { p: [-.19, 1.05, .18], m: .8, r: .2 })); }
  if (a.includes('lanyard')) upper.add(tube([V3(-.06, 1.72, .07), V3(-.05, 1.6, .16), V3(-.012, 1.43, .19)], .005, C.co500), tube([V3(.06, 1.72, .07), V3(.05, 1.6, .16), V3(.012, 1.43, .19)], .005, C.co500), mesh(rbox(.09, .12, .008, .006), C.white, { p: [0, 1.36, .195] }), mesh(rbox(.09, .032, .01, .006), C.sky500, { p: [0, 1.405, .196] }), mesh(sph(.015, 14, 10), C.n300, { p: [-.02, 1.35, .2], s: [1, 1, .3] }), mesh(rbox(.035, .007, .004, .002), C.n300, { p: [.02, 1.35, .2] }));
  if (a.includes('pillow')) upper.add(mesh(taper([V3(-.13, 1.67, .1), V3(-.15, 1.74, -.05), V3(0, 1.77, -.14), V3(.15, 1.74, -.05), V3(.13, 1.67, .1)], t2 => [.055 * Math.sin(Math.PI * (.1 + t2 * .8)) + .02, .05 * Math.sin(Math.PI * (.1 + t2 * .8)) + .02], { steps: 30, seg: 14 }), C.sky300, { k: 'knit' }));
  if (a.includes('scarf')) { const s = c.scarf || C.co400; upper.add(mesh(taper(ellipsePts(0, 1.73, .005, .085, .08, 20, .02), () => [.04, .03], { closed: true, steps: 50, seg: 10 }), s, { k: 'knit' }), mesh(taper([V3(.05, 1.72, .1), V3(.07, 1.6, .17), V3(.065, 1.4, .19)], t2 => [.035, .008], { up: () => V3(0, 0, 1), steps: 14, seg: 6 }), s, { k: 'knit' })); for (let i = 0; i < 4; i++) upper.add(mesh(cyl(.003, .003, .03, 5), s, { p: [.045 + i * .013, 1.385, .19] })); }
  if (c.head === 'hijab') upper.add(mesh(loft([{ y: 1.99, w: .17, d: .17, z: .0 }, { y: 1.86, w: .2, d: .2, z: .01 }, { y: 1.72, w: .3, d: .24 }, { y: 1.58, w: (c.fem ? .3 : .32), d: .25 }, { y: 1.42, w: .31, d: .24 }], { folds: { n: 9, amp: .06, top: 1.75, bot: 1.42 }, seg: 72 }), c.hcol, { k: 'fab', ds: true }));
  if (c.head === 'ghutra') {
    const gc = c.gcol || ROBE_C;
    upper.add(mesh(loft([{ y: 2.15, w: .24, d: .14, z: -.1 }, { y: 1.85, w: .27, d: .15, z: -.12 }, { y: 1.55, w: .29, d: .14, z: -.14 }, { y: 1.3, w: .29, d: .12, z: -.15 }], { a0: -1.7, a1: 1.7, folds: { n: 6, amp: .06, top: 1.85, bot: 1.3 }, seg: 48 }), gc, { k: 'fab', ds: true }));
    [-1, 1].forEach(s => upper.add(mesh(taper([V3(s * .2, 2.02, .06), V3(s * .22, 1.82, .1), V3(s * .2, 1.6, .17), V3(s * .17, 1.38, .19)], t2 => [.05 + .015 * t2, .012], { up: (t2, P) => V3(s * .15, 0, 1), steps: 20, seg: 8 }), gc, { k: 'fab' })));
  }
}

function armFor(c, side, upper, ph) {
  const s = side === 'R' ? 1 : -1, kind = c[side] || 'down', [sx, sz, ex, ez] = POSE[kind];
  const long = (c.sl ?? .45) > .6, sleeve = c.sleeveC || c.top, sk = c.outfit === 'hoodie' ? 'knit' : 'fab', robe = c.outfit === 'robe';
  const sh = new THREE.Group(); sh.position.set(s * (SHOULDER(c) + (robe ? .008 : 0)), 1.575, 0); upper.add(sh);
  const UA = [{ y: .075, w: 0, d: 0 }, { y: .06, w: .05, d: .05 }, { y: .0, w: .068, d: .066 }, { y: -.16, w: .062, d: .062 }, { y: -.36, w: .05, d: .052 }, { y: -.4, w: .048, d: .05 }];
  const FA = [{ y: .03, w: .046, d: .048 }, { y: -.07, w: .053, d: .05 }, { y: -.26, w: .038, d: .034 }, { y: -.3, w: .036, d: .032 }];
  if (long) {
    sh.add(mesh(loft(UA.map(q => ({ ...q, w: q.w && q.w + .012, d: q.d && q.d + .012 })), { seg: 28, vRep: 2 }), sleeve, { k: sk }));
  } else {
    sh.add(mesh(loft(UA, { seg: 28 }), c.skin, { k: 'skin' }));
    const SL = [{ y: .085, w: 0, d: 0 }, { y: .068, w: .06, d: .06 }, { y: .0, w: .083, d: .08 }, { y: -.15, w: .08, d: .078 }, { y: -.16, w: .078, d: .076 }];
    sh.add(mesh(loft(SL, { seg: 28 }), sleeve, { k: sk, ds: true }), ringOn(SL, -.155, .008, dk(sleeve, .1), { k: sk, cast: false }));
  }
  const el = new THREE.Group(); el.position.y = -.38; sh.add(el);
  el.add(mesh(loft(long ? FA.map(q => ({ ...q, w: q.w + .012, d: q.d + .012 })) : FA, { seg: 24 }), long ? sleeve : c.skin, { k: long ? sk : 'skin' }));
  if (long) {
    const cuffC = c.outfit === 'suit' ? dk(sleeve, .15) : robe ? (c.trim || lt(sleeve, .15)) : dk(sleeve, .1);
    el.add(ringOn(FA.map(q => ({ ...q, w: q.w + .012, d: q.d + .012 })), -.27, .009, cuffC, { k: sk, cast: false }));
    if (c.outfit === 'suit' || c.outfit === 'jacket') el.add(mesh(cyl(.043, .043, .025, 20), '#FFFFFF', { p: [0, -.305, 0], k: 'fab' }));
  }
  if (c.watch === side) el.add(mesh(tor(.038, .008, TAU, 8, 24), C.n700, { p: [0, -.27, 0], rot: [Math.PI / 2, 0, 0], k: 'leather' }), mesh(cyl(.018, .018, .01, 20), C.n300, { p: [0, -.27, .04], rot: [Math.PI / 2, 0, 0], m: .7, r: .25 }));
  // hand: palm, four fingers and a thumb
  const hand = new THREE.Group(); hand.position.y = -.3; el.add(hand);
  const sk2 = c.skin;
  hand.add(mesh(rbox(.036, .075, .068, .016), sk2, { p: [0, -.045, 0], k: 'skin' }));
  [.025, .009, -.008, -.024].forEach((z, i) => { const f = group(mesh(cap(.0095, [.034, .042, .04, .03][i], 8), sk2, { p: [0, -.024, 0], k: 'skin' })); f.position.set(0, -.08, z); f.rotation.set((i - 1.5) * -.06, 0, -s * .35); hand.add(f); });
  const th = group(mesh(cap(.011, .03, 8), sk2, { p: [0, -.02, 0], k: 'skin' })); th.position.set(-s * .012, -.03, .036); th.rotation.set(-.8, 0, -s * .35); hand.add(th);
  const grip = new THREE.Group(); grip.position.y = -.07; hand.add(grip);
  sh.rotation.set(sx, 0, s * sz); el.rotation.set(ex, 0, s * ez);
  const base = [sh.rotation.x, sh.rotation.z, el.rotation.x];
  if (c.wave === side) anim(t => { sh.rotation.z = base[1] + s * .2 * S1(t, ph, 2); el.rotation.x = base[2] - .25 * (1 + S1(t, ph + .1, 2)) * .5; });
  else if (c.lift === side) anim(t => { sh.rotation.x = base[0] - .1 * S1(t, ph); });
  else anim(t => { sh.rotation.z = base[1] + s * .02 * S1(t, ph); });
  return { sh, hand: grip, kind };
}

// ---------- character ----------
export function character(c0, ph) {
  const c = { sl: .45, expr: 'smile', acc: [], shoes: WHITE_SHOE, ...c0 };
  const root = new THREE.Group(), upper = new THREE.Group(); root.add(upper);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), blobMat()); blob.rotation.x = -Math.PI / 2; blob.position.y = .003; blob.userData.noFit = true; root.add(blob);
  bodyFor(c, root, upper);
  const { hg, lids, D } = headFor(c, upper);
  if (c.kid) { hg.scale.setScalar(1.22); hg.position.y += .06; }
  const arms = { L: armFor(c, 'L', upper, ph), R: armFor(c, 'R', upper, ph) };
  root.updateMatrixWorld(true);
  const ground = new THREE.Group(); root.add(ground);
  ['L', 'R'].forEach(side => {
    const p = c['p' + side]; if (!p) return;
    const hand = arms[side].hand;
    if (p === 'suitcase') {
      const hp = hand.getWorldPosition(new THREE.Vector3()), col = c.casec || C.sky500, H = Math.max(.5, hp.y - .02);
      const cs = group(mesh(rbox(.36, .5, .22, .06), col, { p: [0, .31, 0], k: 'gloss' }), mesh(rbox(.37, .025, .23, .01), dk(col, .15), { p: [0, .31, 0], k: 'gloss' }), ...[-1, 1].map(k => mesh(cyl(.01, .01, H - .55, 8), C.n400, { p: [k * .06, .55 + (H - .55) / 2, 0], m: .7, r: .25 })), mesh(rbox(.16, .03, .04, .015), C.n700, { p: [0, H, 0], k: 'leather' }), col === C.co400 ? null : mesh(rbox(.06, .085, .016, .008), C.co400, { p: [.09, .42, .113] }));
      [-.085, 0, .085].forEach(x => cs.add(mesh(rbox(.04, .4, .016, .008), lt(col, .1), { p: [x, .31, .108], k: 'gloss', cast: false })));
      [-1, 1].forEach(kx => [-1, 1].forEach(kz => { cs.add(mesh(rbox(.05, .05, .05, .018), C.n700, { p: [kx * .16, .085, kz * .09] })); cs.add(group(mesh(cyl(.026, .026, .026, 14), C.n800, { p: [kx * .14, .026, kz * .08], rot: [0, 0, Math.PI / 2], r: .4 }), mesh(cyl(.01, .01, .03, 8), C.n300, { p: [kx * .14, .026, kz * .08], rot: [0, 0, Math.PI / 2], m: .6 }))); }));
      cs.add(mesh(tor(.04, .01, Math.PI, 6, 16), C.n700, { p: [side === 'R' ? .185 : -.185, .36, 0], rot: [0, Math.PI / 2, Math.PI / 2] }));
      cs.add(tube([V3(.04, H - .01, .025), V3(.09, H - .07, .08), V3(.12, H - .14, .09)], .004, C.n500), mesh(rbox(.075, .11, .01, .006), C.co400, { p: [.13, H - .19, .095], rot: [0, 0, -.2], k: 'leather' }), mesh(rbox(.05, .04, .012, .004), C.white, { p: [.13, H - .2, .1], rot: [0, 0, -.2], cast: false }));
      cs.position.set(hp.x + (side === 'R' ? .05 : -.05), 0, hp.z); cs.rotation.y = side === 'R' ? -.15 : .15; ground.add(cs);
      return;
    }
    const pr = PROPS[p](c, ph);
    pr.quaternion.copy(hand.getWorldQuaternion(new THREE.Quaternion()).invert());
    pr.scale.setScalar(.72); hand.add(pr);
  });
  if (c.center) {
    const { g, off } = CENTER[c.center]();
    const a = arms.L.hand.getWorldPosition(new THREE.Vector3()), b = arms.R.hand.getWorldPosition(new THREE.Vector3());
    g.scale.setScalar(.78); g.position.copy(a.add(b).multiplyScalar(.5)).add(new THREE.Vector3(...off).multiplyScalar(.7));
    upper.add(g);
  }
  if (c.ground === 'openSuitcase') {
    const col = c.casec || C.sky500;
    ground.add(group(mesh(rbox(.95, .24, .6, .06), col, { p: [0, .13, .62], k: 'gloss' }), mesh(rbox(.85, .05, .5, .02), dk(col, .3), { p: [0, .26, .62] }), mesh(rbox(.26, .1, .2, .04), C.co300, { p: [-.24, .29, .62], k: 'knit' }), mesh(rbox(.26, .1, .22, .04), C.white, { p: [.06, .3, .59], k: 'fab' }), mesh(rbox(.22, .09, .2, .04), C.sky200, { p: [.3, .29, .67], k: 'fab' }), mesh(rbox(.95, .6, .08, .06), dk(col, .08), { p: [0, .5, .29], rot: [-.25, 0, 0], k: 'gloss' })));
  }
  const blinkAt = (ph * 7.3) % 1;
  anim(t => {
    upper.position.y = .012 * S1(t, ph);
    upper.scale.set(1 + .005 * S1(t, ph), 1 + .008 * S1(t, ph), 1);
    hg.rotation.z = .05 * S1(t, ph + .15); hg.rotation.y = .06 * S1(t, ph + .4); hg.rotation.x = .025 * S1(t, ph + .3, 2);
    const blink = OPTS.blink && Math.abs(((t - blinkAt + 1) % 1)) < .07;
    lids.forEach(l => l.up.rotation.x = blink ? Math.max(l.ub, .75) : l.ub);
  });
  if (c.ground !== 'openSuitcase') ground.children.forEach(cs => anim(t => cs.rotation.z = .01 * S1(t, ph + .2)));
  return root;
}

