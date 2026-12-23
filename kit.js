/* ---------- 3D toolkit. One unit = one real inch. The board is 50 x 25. ---------- */
const T = window.THREE, KRAFT = '#c9995f';
let FT = 20;                    // feet in real life for each inch of model
let ambient = [];               // things that always move a little
const nightMats = [], mats = {}, still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const mat = c => c && c.isMaterial || Array.isArray(c) ? c : (mats[c] = mats[c] || new T.MeshLambertMaterial({color: c}));
const clear = (c, o = .42) => mats[c + o] = mats[c + o] || new T.MeshPhongMaterial({color: c, transparent: true, opacity: o, shininess: 90, depthWrite: false});
const shiny = c => mats['s' + c] = mats['s' + c] || new T.MeshPhongMaterial({color: c, shininess: 70, specular: '#999999'});
function lamp(c) { const k = 'l' + c; if (!mats[k]) { mats[k] = new T.MeshLambertMaterial({color: c, emissive: c, emissiveIntensity: 0}); nightMats.push(mats[k]); } return mats[k]; }

function add(p, geo, c, x = 0, y = 0, z = 0) {
  if (CRAFT.on) return CRAFT.shape(p, geo, c, x, y, z);
  const m = new T.Mesh(geo, mat(c)); m.position.set(x, y, z);
  m.castShadow = !(m.material.transparent); m.receiveShadow = true; p.add(m); return m;
}
const box = (p, w, h, d, c, x = 0, y = 0, z = 0) => add(p, new T.BoxGeometry(w, h, d), c, x, y + h / 2, z);
const cyl = (p, a, b, h, c, x = 0, y = 0, z = 0, n = 20) => add(p, new T.CylinderGeometry(a, b, h, n), c, x, y + h / 2, z);
const ball = (p, r, c, x, y, z) => add(p, new T.SphereGeometry(r, 14, 10), c, x, y, z);
const dome = (p, r, c, x, y, z) => add(p, new T.SphereGeometry(r, 20, 10, 0, 7, 0, Math.PI / 2), c, x, y, z);
function grp(p, x = 0, y = 0, z = 0, ry = 0) { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; }
function live(...a) { const g = grp(...a); g.userData.live = true; return g; }   // moving groups are never merged
function bar(p, a, b, r, c) {   // a stick between two points
  const A = new T.Vector3(...a), B = new T.Vector3(...b), m = add(p, new T.CylinderGeometry(r, r, A.distanceTo(B), 8), c);
  m.position.copy(A).lerp(B, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return m;
}
const slab = (p, w, h, d, top, x = 0, y = 0, z = 0, side = KRAFT) => box(p, w, h, d, [side, side, top, side, side, side].map(mat), x, y, z);

const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; };
function facade(col, win, nx, ny) {
  const k = ['f', col, win, nx, ny].join(); if (mats[k]) return mats[k];
  const W = nx * 26, H = ny * 32, each = (g, f) => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) f(i * 26 + 6, j * 32 + 7, i, j); };
  const map = canvasTex(W, H, g => { g.fillStyle = col; g.fillRect(0, 0, W, H); each(g, (x, y) => { g.fillStyle = win; g.fillRect(x, y, 14, 18); g.fillStyle = '#ffffff55'; g.fillRect(x, y, 14, 5); }); });
  const em = canvasTex(W, H, g => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); each(g, (x, y, i, j) => { if ((i * 7 + j * 5 + nx) % 4) { g.fillStyle = '#ffd98a'; g.fillRect(x, y, 14, 18); } }); });
  mats[k] = new T.MeshLambertMaterial({map, emissiveMap: em, emissive: '#ffffff', emissiveIntensity: 0}); nightMats.push(mats[k]); return mats[k];
}
function solarMat() {
  return mats.solar = mats.solar || new T.MeshPhongMaterial({shininess: 80, side: T.DoubleSide, map: canvasTex(128, 128, g => {
    g.fillStyle = '#1d4796'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#a9c9f5'; g.lineWidth = 3;
    for (let i = 0; i <= 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } })});
}
function bldg(p, w, h, d, c, x, y, z, o = {}) {
  const n = v => Math.max(1, Math.min(30, Math.round(v * FT / 10))), ny = n(h), win = o.win || '#335a6b', top = mat(o.roof || KRAFT);
  const s = facade(c, win, n(d), ny), f = facade(c, win, n(w), ny);
  const m = box(p, w, h, d, [s, s, top, top, f, f], x, y, z);
  if (o.solar) box(p, w * .8, .12, d * .8, solarMat(), x, y + h + .15, z);
  if (!o.solar && !o.green && w > 1.2) { box(p, .4, .22, .3, '#c3ced2', x - w * .22, y + h, z); cyl(p, .14, .14, .3, '#e9edee', x + w * .24, y + h, z + d * .1, 10); }
  if (o.green) { box(p, w * .9, .3, d * .9, '#62b04c', x, y + h, z); ball(p, .4, '#3f8f3b', x - w * .25, y + h + .5, z); ball(p, .32, '#4fa344', x + w * .22, y + h + .45, z); }
  return m;
}
function sign(p, text, w, h, x, y, z, bg = '#ffffff', fg = '#10242b', ry = 0) {
  const k = 'sg' + text + bg; mats[k] = mats[k] || new T.MeshLambertMaterial({map: canvasTex(256, Math.round(256 * h / w), (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let s = H * .72; do { g.font = `800 ${s}px Lexend, sans-serif`; s -= 2; } while (g.measureText(text).width > W * .9); g.fillText(text, W / 2, H / 2 + 2); })});
  const m = add(p, new T.BoxGeometry(w, h, .12), [mat(bg), mat(bg), mat(bg), mat(bg), mats[k], mat(bg)], x, y, z); m.rotation.y = ry; return m;
}
function prism(p, w, h, d, c, x, y, z) {
  const s = new T.Shape([[-d / 2, 0], [d / 2, 0], [0, h]].map(q => new T.Vector2(...q))), g = new T.ExtrudeGeometry(s, {depth: w, bevelEnabled: false});
  g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); return add(p, g, c, x, y, z);
}
function house(p, x, y, z, c, ry = 0, o = {}) {   // a small block of true-size houses
  const g = grp(p, x, y, z, ry), n = Math.max(1, Math.round(FT / 10)), a = 2.8 / n, b = 2.5 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) house1(g, (i - (n - 1) / 2) * a, 0, (j - (n - 1) / 2) * b, i + j ? HUES[(i * 3 + j * 2 + c.charCodeAt(2)) % HUES.length] : c, 0, o);
  return g;
}
const HUES = ['#ffd76b', '#ff8f6b', '#fff3da', '#7cc6e8', '#d8c7ff', '#9fdcd6'];
function house1(p, x, y, z, c, ry = 0, o = {}) {
  const g = grp(p, x, y, z, ry), H = o.h || 1.2; g.scale.setScalar(10 / FT);
  box(g, 2.3, H, 1.9, c); prism(g, 2.6, 1, 2.3, o.roof || '#8c4a3a', 0, H, 0);
  box(g, .45, .75, .08, '#4c342a', 0, 0, .96); box(g, .45, .4, .08, lamp('#ffe3a0'), -.72, H * .4, .96); box(g, .45, .4, .08, lamp('#ffe3a0'), .72, H * .4, .96);
  if (o.solar !== 0) { const s = box(g, 1.9, .08, 1, solarMat(), 0, 0, 0); s.position.set(0, H + .58, .62); s.rotation.x = Math.atan(1 / 1.15); }
  return g;
}
function tree(p, x, y, z, s = 1, c = '#4a9e42') { if (FT > 14 && s > 0) { [[-.4, .25], [.42, .1], [0, -.42]].forEach(([a, b], i) => tree(p, x + a * s, y, z + b * s, -s * (1 - i * .12), c)); return; } s = Math.abs(s) * 10 / FT; cyl(p, .1 * s, .13 * s, 1 * s, '#8a5a35', x, y, z, 7); ball(p, .72 * s, c, x, y + 1.4 * s, z); }
function pine(p, x, y, z, s = 1, c = '#2f7a4b', snow) { if (FT > 14 && s > 0) { [[-.36, .2], [.36, .12], [0, -.36]].forEach(([a, b], i) => pine(p, x + a * s, y, z + b * s, -s * (1 - i * .12), c, snow)); return; } s = Math.abs(s) * 10 / FT; cyl(p, .1 * s, .12 * s, .5 * s, '#7a4e2c', x, y, z, 6); add(p, new T.ConeGeometry(.75 * s, 1.5 * s, 9), c, x, y + 1.2 * s, z); add(p, new T.ConeGeometry(.52 * s, 1.2 * s, 9), snow || c, x, y + 1.95 * s, z); }
function palm(p, x, y, z, s = 1) { s *= 10 / FT; bar(p, [x, y, z], [x + .3 * s, y + 2.4 * s, z], .1, '#9a6b3d'); for (let i = 0; i < 6; i++) { const l = box(p, 1.3 * s, .06, .34, '#3f9b52'); l.position.set(x + .3 * s + Math.cos(i * 1.047) * .55 * s, y + 2.35 * s, z + Math.sin(i * 1.047) * .55 * s); l.rotation.set(0, -i * 1.047, -.35); } }
function peg(p, x, y, z, c) { const s = 10 / FT, n = FT > 14 ? 3 : 1; for (let i = 0; i < n; i++) { const X = x + i * .3 - (n - 1) * .15, Z = z + (i % 2) * .2; cyl(p, .1 * s, .14 * s, .4 * s, i ? HUES[(i + c.charCodeAt(1)) % 4] : c, X, y, Z, 7); add(p, new T.SphereGeometry(.13 * s, 8, 6), ['#c98d62', '#8d5a3a', '#e9b48c'][i % 3], X, y + .5 * s, Z); } }
function wheelie(p, x, y, z, c) { const s = 10 / FT; box(p, .3 * s, .06 * s, .3 * s, '#22282c', x, y + .16 * s, z); box(p, .06 * s, .3 * s, .3 * s, '#22282c', x - .15 * s, y + .16 * s, z); for (const i of [-1, 1]) { const w = add(p, new T.TorusGeometry(.17 * s, .03 * s, 5, 14), '#5a666b', x - .03, y + .17 * s, z + i * .17 * s); } cyl(p, .09 * s, .12 * s, .3 * s, c, x, y + .2 * s, z, 7); ball(p, .12 * s, '#8d5a3a', x, y + .6 * s, z); }
function road(p, x1, z1, x2, z2, y, w = 2.2, cars = 1) {   // 12 ft lanes, 4 ft sidewalks, and bike lanes in the space that is left
  const L = Math.hypot(x2 - x1, z2 - z1), g = grp(p, (x1 + x2) / 2, y, (z1 + z2) / 2, -Math.atan2(z2 - z1, x2 - x1)), f = v => v / FT, full = w * FT >= 31, ln = f(12), sw = f(4), bk = full ? Math.max(0, w / 2 - ln - sw) : 0;
  box(g, L, .05, w, '#464e54'); const step = Math.max(.7, f(24));
  for (let i = -L / 2 + step / 2; i < L / 2 - .2; i += step) box(g, step * .45, .02, Math.max(.05, f(1)), '#ffe07a', i, .05, 0);
  if (full) for (const s of [-1, 1]) { box(g, L, .1, sw, '#d9dfe1', 0, 0, s * (w / 2 - sw / 2)); if (bk > .04) box(g, L, .02, bk, '#4fb39b', 0, .05, s * (ln + bk / 2)); }
  if (cars) for (let i = -L / 2 + 2.2, k = 0; i < L / 2 - 1.5; i += 3.1 + (k % 3) * .9, k++) { const s = k % 2 ? 1 : -1, c = grp(g, i, .06, s * ln / 2); box(c, f(15), f(2.6), f(6), ['#e8432c', '#2b8fd6', '#ffffff', '#58b947', '#8d86f5'][k % 5], 0, f(.8), 0); box(c, f(8), f(2.2), f(5.4), '#cfeaf5', -f(.6), f(3.2), 0); }
  if (full) for (let i = -2; i <= 2; i++) box(g, f(2) * 1.2, .02, ln * 1.8, '#ffffff', L * .22 + i * f(4), .055, 0);
}
function bottle(p, x, y, z, h, r = 1.5, tint = '#a9dff0', cap = '#2f9e5b', inside = '#ffffff') {   // a soda bottle turned into a tower
  const f = 10 / FT; for (let i = 0; i < h - .4 * f; i += f) { cyl(p, r * .86, r * .86, .12 * f, inside, x, y + i, z); cyl(p, r * .5, r * .5, .62 * f, lamp('#ffe9b5'), x, y + i + .12 * f, z, 10); }
  cyl(p, r, r, h, clear(tint), x, y, z, 24); cyl(p, r * .3, r, r * .9, clear(tint), x, y + h, z, 24); cyl(p, r * .34, r * .34, .5, cap, x, y + h + r * .9, z, 14);
}
function can(p, x, y, z, h, r, c, band) { cyl(p, r, r, h, shiny(c), x, y, z, 26); for (let i = .5; i < h; i += .7) { const t = add(p, new T.TorusGeometry(r, .05, 6, 26), shiny('#dfe5e8'), x, y + i, z); t.rotation.x = Math.PI / 2; } if (band) cyl(p, r + .04, r + .04, .8, band, x, y + h * .45, z, 26); }
function aa(p, x, y, z, s = 1) { cyl(p, .5 * s, .5 * s, 2.3 * s, '#22282c', x, y, z, 16); cyl(p, .51 * s, .51 * s, .8 * s, shiny('#d98a3d'), x, y + 1.5 * s, z, 16); cyl(p, .18 * s, .18 * s, .22 * s, shiny('#d8dee0'), x, y + 2.3 * s, z, 10); }
function turbine(p, x, y, z, h = 6, r = 2, ry = 0) {
  cyl(p, .1, .2, h, '#ffffff', x, y, z, 10); const g = live(p, x, y + h, z, ry); ball(g, .24, '#e8432c', 0, 0, .22); const s = grp(g, 0, 0, .25);
  for (let i = 0; i < 3; i++) { const a = grp(s); a.rotation.z = i * 2.094; box(a, .32, r, .07, '#ffffff', 0, .1, 0); }
  ambient.push(t => s.rotation.z = -t * 1.5 - x); return s;
}
function panels(p, x, y, z, nx, nz, s = 1.9) { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const X = x + i * (s + .3), Z = z + j * (s + .2); cyl(p, .07, .07, .7, '#8b969b', X, y, Z, 6); const m = box(p, s, .09, s * .8, solarMat()); m.position.set(X, y + .85, Z); m.rotation.x = .5; } }
function bus(p, c = '#ffb81c', L = 3) { const g = grp(p); g.scale.setScalar(10 / FT); box(g, L, .95, 1.05, c, 0, .22, 0); box(g, L * .82, .36, 1.08, lamp('#cfeaf5'), 0, .68, 0); box(g, L * .6, .08, .7, solarMat(), 0, 1.18, 0); for (const i of [-1, 1]) for (const j of [-1, 1]) { const w = cyl(g, .24, .24, .14, '#23292d', 0, 0, 0, 12); w.rotation.x = Math.PI / 2; w.position.set(i * L * .32, .24, j * .52); } return g; }
function boat(p, c = '#ffffff') { const g = grp(p); g.scale.setScalar(10 / FT); box(g, 2.8, .45, 1.2, c); box(g, 1.5, .6, .9, lamp('#cfeaf5'), -.2, .45, 0); box(g, 1.6, .08, 1, solarMat(), -.2, 1.06, 0); return g; }
function works(p, w, d, h, c, x, y, z, name) { // factory with saw-tooth solar roof
  bldg(p, w, h, d, c, x, y, z, {roof: '#7d8a90'}); const n = Math.round(w / 1.8);
  for (let i = 0; i < n; i++) { const m = box(p, w / n * .95, .1, d * .9, solarMat()); m.position.set(x - w / 2 + (i + .5) * w / n, y + h + .45, z); m.rotation.z = .5; }
  if (name) sign(p, name, Math.min(w * .8, 4.4), .8, x, y + h * .6, z + d / 2 + .08, '#5b5bd6', '#ffffff');
}
const blobR = (t, n) => (1 + .1 * Math.sin(3 * t + n) + .06 * Math.sin(5 * t + 2 * n)) / 1.16;
function hill(p, cx, cz, rx, rz, n, cols, o = {}) {   // stacked cardboard contour layers
  const H = o.h || 1.3, y0 = o.y || .8, dx = o.dx || 0, dz = o.dz || 0, st = o.step || .105, seed = o.seed || 1;
  const at = (k, t, f = 0) => { const q = j => { const s = (1 - j * st) * blobR(t, seed); return [cx + dx * j + Math.cos(t) * rx * s, cz + dz * j + Math.sin(t) * rz * s]; }, a = q(k), b = q(k + 1); return [a[0] + (b[0] - a[0]) * f, y0 + (k + 1) * H, a[1] + (b[1] - a[1]) * f]; };
  for (let k = 0; k < n; k++) {
    const s = new T.Shape(); for (let i = 0; i <= 48; i++) { const q = at(k, i / 48 * Math.PI * 2); i ? s.lineTo(q[0], -q[2]) : s.moveTo(q[0], -q[2]); }
    const g = new T.ExtrudeGeometry(s, {depth: H, bevelEnabled: false}); g.rotateX(-Math.PI / 2); add(p, g, [mat(cols[Math.min(k, cols.length - 1)]), mat(k % 2 ? '#b98a52' : KRAFT)], 0, y0 + k * H, 0);
  }
  return at;
}
const sm = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };

/* ---------- Moving parts. Each returns {set(t), loop, sec} with t from 0 to 1. ---------- */
const MOVES = {
  gate(p, o = {}) {
    const w = o.w || 7.2; for (const s of [-1, 1]) { box(p, 1.8, 8.6, 1.3, '#f4f6f6', 0, 0, s * (w / 2 + .65)); box(p, 2, .5, 1.5, '#e8432c', 0, 8.6, s * (w / 2 + .65)); }
    box(p, 1, .8, w + 1, '#e8432c', 0, 8.6, 0);
    const g = live(p), pl = live(p, 0, 9.4, 0); box(g, .5, 3.9, w - .1, '#ff9d2e'); for (let i = 0; i < 4; i++) box(g, .56, .25, w - .1, '#e8432c', 0, .3 + i, 0);
    const wh = cyl(pl, .7, .7, .3, '#10242b'); wh.rotation.z = Math.PI / 2; wh.position.set(0, .1, 0); box(pl, .36, 1, .16, '#ffd21f', 0, -.4, 0);
    return {sec: 7, set: t => { const k = sm(0, 1, t); g.position.y = 4.4 * (1 - k); pl.rotation.x = k * 9; if (o.also) o.also(k); }};
  },
  flower(p, o = {}) {
    const h = o.h || 7, L = o.L || 6; cyl(p, .55, .95, h, KRAFT, 0, 0, 0); cyl(p, 1.1, 1.1, .5, '#e8432c', 0, h, 0); const P = [];
    for (let i = 0; i < 8; i++) { const a = live(p, 0, h + .35, 0, i * Math.PI / 4), g = grp(a, .8, 0, 0); box(g, L * .62, .12, 2.5, solarMat(), L * .31, 0, 0); const tip = box(g, L * .38, .12, 1.7, solarMat(), L * .81, 0, 0); tip.position.y += .001; box(g, L, .1, .2, '#ffb81c', L / 2, -.1, 0); P.push(g); }
    ball(p, .75, lamp('#ffd21f'), 0, h + .8, 0);
    return {sec: 8, set: t => { const k = sm(0, 1, t); P.forEach(g => g.rotation.z = 1.38 - k * 1.28); }};
  },
  gondola(p, o = {}) {
    const A = o.a || [-6, 7.5, -2], B = o.b || [6, 4, 2], r = .9, dx = B[0] - A[0], dz = B[2] - A[2], L = Math.hypot(dx, dz), u = [dx / L, dz / L], n = [-u[1], u[0]], tot = 2 * L + 2 * Math.PI * r;
    const pos = s => { s = ((s % 1) + 1) % 1 * tot; let f, off, ex = 0; const arc = Math.PI * r;
      if (s < L) { f = s / L; off = r; } else if (s < L + arc) { const a = (s - L) / r; f = 1; off = r * Math.cos(a); ex = r * Math.sin(a); }
      else if (s < 2 * L + arc) { f = 1 - (s - L - arc) / L; off = -r; } else { const a = (s - 2 * L - arc) / r; f = 0; off = -r * Math.cos(a); ex = -r * Math.sin(a); }
      return [A[0] + dx * f + n[0] * off + u[0] * ex, A[1] + (B[1] - A[1]) * f, A[2] + dz * f + n[1] * off + u[1] * ex]; };
    for (const s of [-1, 1]) bar(p, [A[0] + n[0] * r * s, A[1], A[2] + n[1] * r * s], [B[0] + n[0] * r * s, B[1], B[2] + n[1] * r * s], .05, '#20282c');
    const W = [[A, o.ya || 0], [B, o.yb || 0]].map(([q, y]) => { cyl(p, .3, .45, q[1] - y, '#f4f6f6', q[0], y, q[2]); const g = live(p, q[0], q[1] - .12, q[2]); cyl(g, r, r, .24, '#e8432c'); box(g, r * 1.5, .06, .2, '#ffd21f', 0, .24, 0); return g; });
    const N = o.n || 6, C = []; for (let i = 0; i < N; i++) { const g = live(p, 0, 0, 0, -Math.atan2(dz, dx)); box(g, .07, .7, .07, '#20282c', 0, -.7, 0); box(g, 1.2, .9, .9, ['#e8432c', '#ffd21f', '#2b8fd6'][i % 3], 0, -1.6, 0); box(g, 1.24, .4, .94, lamp('#d9f1fa'), 0, -1.25, 0); C.push(g); }
    return {sec: 26, loop: 1, set: t => { C.forEach((g, i) => g.position.set(...pos(t + i / N))); W.forEach(w => w.rotation.y = -t * tot / r); }};
  },
  bridge(p, o = {}) { // opens over water that runs along z
    const L = o.L || 3.1, y = o.y || 0, leaves = [];
    for (const s of [-1, 1]) { for (const z of [-1.5, 1.5]) { box(p, .7, 4.6, .6, '#f4f6f6', s * (L + .3), 0, z); box(p, .8, .3, .7, '#2b8fd6', s * (L + .3), 4.6, z); }
      const g = live(p, s * L, y, 0); box(g, L, .25, 2.3, '#e8432c', -s * L / 2, -.2, 0); box(g, L - .1, .05, 1.8, '#464e54', -s * L / 2, .06, 0); for (const z of [-1.1, 1.1]) box(g, L, .3, .08, '#ffffff', -s * L / 2, .05, z); leaves.push([g, s]); }
    const b = live(p, 0, o.wy || .3, 0, Math.PI / 2); boat(b, '#ffd21f');
    return {sec: 9, set: t => { const k = sm(0, .45, t); leaves.forEach(([g, s]) => g.rotation.z = -s * k * 1.15); b.position.z = (o.far || 5.5) - sm(.45, 1, t) * 2 * (o.far || 5.5); }};
  },
  farm(p, o = {}) {
    const h = o.h || 12, r = o.r || 3.6; cyl(p, r + .5, r + .7, .6, '#f4f6f6'); cyl(p, .4, .4, h, KRAFT, 0, .6, 0); const g = live(p, 0, .8, 0), n = Math.floor((h - 1) / 1.5);
    for (let i = 0; i < n; i++) { const a = grp(g, 0, i * 1.5, 0, i * .62), R = r - i * .12; const d = add(a, new T.CylinderGeometry(R, R, .28, 26, 1, false, 0, 4.5), '#ffffff', 0, .14, 0); d.castShadow = true;
      for (let j = 0; j < 9; j++) { const q = .25 + j * .5; ball(a, .42, ['#58b947', '#8fd14f', '#e8432c', '#3f9b52'][(j + i) % 4 === 2 && i % 2 ? 2 : (j + i) % 2 ? 0 : 1], Math.sin(q) * (R - .6), .5, Math.cos(q) * (R - .6)); if (j % 2) ball(a, .34, '#3f9b52', Math.sin(q) * (R - 1.6), .45, Math.cos(q) * (R - 1.6)); } }
    cyl(p, .3, r * .75, 1.2, clear('#bfeaf2'), 0, h + .4, 0); cyl(p, .7, .7, .3, '#2b8fd6', 0, h + .2, 0);
    return {sec: 14, loop: 1, set: t => g.rotation.y = t * Math.PI * 2};
  },
  tilt(p, o = {}) {
    const n = o.n || 3, W = 4, D = 4.4, y = o.y || 2.4, G = [], S = [], piles = [];
    for (const x of [-n * 2.2 - .2, n * 2.2 + .2]) box(p, .3, y, .5, '#e8432c', x, 0, 0); const ax = cyl(p, .12, .12, n * 4.4 + 1, '#ffb81c', 0, 0, 0, 8); ax.rotation.z = Math.PI / 2; ax.position.set(0, y, 0);
    for (let i = 0; i < n; i++) { const g = live(p, (i - (n - 1) / 2) * 4.35, y, 0); box(g, W, .16, D, solarMat(), 0, .1, 0); const s = box(g, W - .2, .45, D - .2, '#ffffff', 0, .26, 0); const q = live(p, (i - (n - 1) / 2) * 4.35, o.py || 0, o.pz || 3.1); const m = add(q, new T.SphereGeometry(1, 14, 8, 0, 7, 0, 1.57), '#ffffff'); m.scale.set(1.9, .9, .8); G.push(g); S.push(s); piles.push(q); }
    return {sec: 8, set: t => G.forEach((g, i) => { const k = sm(0, .55, t), s = sm(.35 + i * .06, .8 + i * .06, t); g.rotation.x = .12 + k * .85; S[i].scale.z = Math.max(.001, 1 - s); S[i].position.z = s * D / 2; S[i].visible = s < .99; piles[i].scale.setScalar(Math.max(.001, s)); })};
  },
  gears(p) {
    const R = [], X = [-4.6, 0, 4.6]; X.forEach((x, i) => { const h = [7, 9, 7][i]; cyl(p, .14, .24, h, '#ffffff', x, 0, -.5); const g = live(p, x, h, 0); for (let j = 0; j < 3; j++) { const a = grp(g); a.rotation.z = j * 2.094 + i; box(a, .55, 3, .08, ['#e8432c', '#ffd21f', '#2b8fd6'][i], 0, .1, 0); } ball(g, .3, '#10242b', 0, 0, .1); R.push([g, 1]);
      const q = live(p, x, 2.5, .3); const d = cyl(q, 2.1, 2.1, .3, ['#ff9d2e', '#58b947', '#ff9d2e'][i], 0, 0, 0, 24); d.rotation.x = Math.PI / 2; d.position.set(0, 0, 0); for (let j = 0; j < 12; j++) { const e = box(q, .45, .5, .3, KRAFT); const a = j * Math.PI / 6; e.position.set(Math.cos(a) * 2.2, Math.sin(a) * 2.2, 0); e.rotation.z = a - Math.PI / 2; } R.push([q, i % 2 ? -1 : 1]); });
    return {sec: 8, loop: 1, set: t => R.forEach(([g, s]) => g.rotation.z = s * t * Math.PI * 2)};
  },
  wheel(p, o = {}) {
    const r = o.r || 3.4, y = r + .5; for (const z of [-1.2, 1.2]) for (const s of [-1, 1]) bar(p, [s * r * .7, 0, z], [0, y, z], .14, '#f4f6f6');
    const g = live(p, 0, y, 0); for (const z of [-.8, .8]) add(g, new T.TorusGeometry(r, .12, 8, 40), KRAFT, 0, 0, z);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, c = [Math.cos(a) * r, Math.sin(a) * r]; bar(g, [0, 0, -.8], [...c, -.8], .07, '#ffffff'); bar(g, [0, 0, .8], [...c, .8], .07, '#ffffff'); const b = cyl(g, .42, .42, 1.5, i % 2 ? clear('#7cc9ea', .7) : shiny('#5ab56b')); b.rotation.x = Math.PI / 2; b.position.set(...c, 0); }
    const ax = cyl(g, .3, .3, 2.6, '#e8432c'); ax.rotation.x = Math.PI / 2; ax.position.set(0, 0, 0);
    if (o.pool !== 0) box(p, r * 2 + 2, .5, 3, clear('#3aa8d8', .75));
    return {sec: 10, loop: 1, set: t => g.rotation.z = -t * Math.PI * 2};
  },
  lift(p) {
    const h = 10; for (const x of [-1.1, 1.1]) for (const z of [-1, 1]) box(p, .2, h, .2, '#f4f6f6', x, 0, z); box(p, 2.6, .4, 2.4, '#e8432c', 0, h, 0);
    for (const s of [-1, 1]) { bldg(p, 4, 7, 3.6, s < 0 ? '#ffd76b' : '#7cc6e8', s * 3.4, 0, 0, {green: 1}); box(p, .9, .16, 1.4, KRAFT, s * 1.55, 6.8, 0); box(p, .9, .16, 1.4, KRAFT, s * 1.55, 3.4, 0); }
    const g = live(p), w = live(p, 0, h + .8, 0); box(g, 1.8, 1.7, 1.7, clear('#7cc9ea', .6)); box(g, 1.9, .12, 1.8, '#ffb81c'); box(g, 1.9, .12, 1.8, '#ffb81c', 0, 1.7, 0); wheelie(g, 0, .12, .2, '#e8432c');
    const q = cyl(w, .6, .6, .3, '#10242b'); q.rotation.x = Math.PI / 2; q.position.set(0, .2, 0); box(w, .9, .14, .36, '#ffd21f', 0, .14, 0); bar(p, [0, 1, 0], [0, h, 0], .03, '#20282c');
    return {sec: 9, set: t => { const k = sm(0, 1, t); g.position.y = k * 7; w.rotation.z = -k * 12; }};
  },
  dome(p) {
    const r = 5, S = []; cyl(p, r + .5, r + .7, .4, '#f4f6f6', 0, 0, 0, 40); cyl(p, r - .1, r - .1, .06, '#58b947', 0, .4, 0, 40); [[-2, 1], [1.4, 2], [2.4, -1.6], [-1.4, -2]].forEach(([x, z]) => tree(p, x, .45, z, 1)); peg(p, .4, .46, .4, '#e8432c'); box(p, 2.4, .5, 1, '#ffb81c', -.4, .45, -.2);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const g = live(p, 0, .4, 0), R = r - i * .1, m = add(g, new T.SphereGeometry(R, 6, 18, 0, Math.PI / 7, 0, Math.PI), clear(i % 2 ? '#9fe3dc' : '#7cc9ea', .55)); m.rotation.z = Math.PI / 2; m.material.side = T.DoubleSide; const e = add(g, new T.TorusGeometry(R, .09, 6, 30, Math.PI), '#ffffff'); S.push([g, s, i]); }
    return {sec: 9, set: t => { const k = sm(0, 1, t); S.forEach(([g, s, i]) => { g.rotation.x = s * (Math.PI / 2 - k * (i + 1) * .37); }); }};
  },
  train(p) {
    const r = 5.2, m = add(p, new T.TorusGeometry(r, .22, 8, 60), '#f4f6f6', 0, 2.4, 0); m.rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) cyl(p, .14, .2, 2.4, '#d7dde0', Math.cos(i * .785) * r, 0, Math.sin(i * .785) * r, 10);
    const g = live(p, 0, 2.6, 0); for (let i = 0; i < 5; i++) { const a = grp(g, 0, 0, 0, i * .3), b = grp(a, 0, 0, r); box(b, 1.4, .8, .8, i % 4 ? '#ffffff' : '#e8432c'); box(b, 1.42, .3, .82, lamp('#cfeaf5'), 0, .36, 0); box(b, 1, .06, .5, solarMat(), 0, .82, 0); }
    cyl(p, 2.8, 2.8, .1, '#58b947', 0, 0, 0, 30); bldg(p, 2, 4, 2, '#ff9fb9', -.6, .1, -.4, {green: 1}); bldg(p, 1.4, 2.6, 1.6, '#ffe08a', 1.4, .1, .5, {solar: 1}); peg(p, -.4, .1, 1.6, '#2b8fd6');
    return {sec: 12, loop: 1, set: t => g.rotation.y = t * Math.PI * 2};
  },
  wall(p, o = {}) {   // two halves of a wall fold down into one street. West side is .4 inch higher.
    const w = 6.4, L = 4.8, yw = o.yw ?? 1.2, ye = o.ye ?? .8, top = 7.6, tip = Math.PI / 2 + Math.asin((yw - ye) / L);
    box(p, 2.2, yw, w, '#d7cbb8'); box(p, 2.2, .04, 2.2, '#464e54', 0, yw, 0); const wh = [], ropes = [];
    for (const s of [-1, 1]) { box(p, 2.6, top, 1, '#f4f6f6', 0, 0, s * (w / 2 + .5)); box(p, 2.8, .4, 1.2, '#e8432c', 0, top, s * (w / 2 + .5)); const q = live(p, 0, top + .6, s * (w / 2 + .5)); const d = cyl(q, .6, .6, .4, '#10242b'); d.rotation.x = Math.PI / 2; d.position.set(0, .1, 0); box(q, .9, .16, .46, '#ffd21f', 0, .02, 0); wh.push(q); }
    box(p, 1.5, .2, w + .2, '#d9a066', 0, 6.42, 0); for (const x of [-.7, .7]) box(p, .06, .35, w, '#ffffff', x, 6.6, 0);
    const half = s => { const g = live(p, s * 1.1, yw, 0), i = -s; box(g, .2, L, w, '#e9d3ad', i * .1); box(g, .04, L, 2.2, '#464e54', i * .21); for (let j = 0; j < 3; j++) box(g, .03, .7, .12, '#ffe07a', i * .24, .5 + j * 1.5); for (const z of [-1, 1]) { box(g, .06, L, 1, '#d9dfe1', i * .22, 0, z * 1.7); box(g, .06, L, .8, '#4fb39b', i * .21, 0, z * 2.7); }
      ['#e8432c', '#ffb81c', '#58b947', '#2b8fd6', '#ff7fa8'].forEach((c, j) => box(g, .05, 1.2 + (j * 3 % 5) * .7, 1.15, c, s * .02, .1, -2.5 + j * 1.25)); for (const z of [-1, 1]) { const r = live(p); box(r, .05, 1, .05, '#20282c', 0, -.5, 0); ropes.push([r, s, z * (w / 2 - .1)]); } return g; };
    const W = half(-1), E = half(1), up = new T.Vector3(0, 1, 0), d = new T.Vector3();
    return {sec: 9, set: t => { const k = sm(0, 1, t), a = k * Math.PI / 2, b = k * tip; W.rotation.z = a; E.rotation.z = -b; wh.forEach(q => q.rotation.z = -k * 9);
      ropes.forEach(([r, s, z]) => { const q = s < 0 ? a : b, x1 = s * (1.1 + Math.sin(q) * L), y1 = yw + Math.cos(q) * L, x0 = s * 1.1, y0 = top; d.set(x1 - x0, y1 - y0, 0); r.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); r.scale.y = d.length(); r.quaternion.setFromUnitVectors(up, d.normalize()); }); }};
  },
  crane(p) {
    cyl(p, 1.5, 1.8, .6, '#f4f6f6'); box(p, .6, 8, .6, '#ffb81c', 0, .6, 0); const g = live(p, 0, 8.6, 0), c = live(g, 5, 0, 0); box(g, 7.6, .4, .4, '#ffb81c', 2.4, 0, 0); box(g, 1.2, 1, 1, '#22282c', -1.6, -.3, 0); box(g, 1, .8, .9, lamp('#cfeaf5'), .4, -.7, 0);
    const rope = box(c, .06, 1, .06, '#20282c'), load = box(c, 1.9, .9, .9, '#e8432c'); [[-4.6, 2.4], [-4.6, -2.4], [4.4, -3.6]].forEach(([x, z], i) => { for (let j = 0; j < 3 - i % 2; j++) box(p, 2, .9, 1, HUES[(i + j * 2) % 6], x, j * .92, z); });
    return {sec: 11, set: t => { const k = sm(.35, .75, t), d = 1 + 5.6 * (1 - sm(0, .3, t)) * 1 + 5 * sm(.8, 1, t), L = Math.min(6.4, d); g.rotation.y = -k * 2.4; rope.scale.y = L; rope.position.y = -L / 2; load.position.y = -L - .45; }};
  }
};

