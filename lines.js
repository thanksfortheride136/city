/* City-wide rides. The first ride snakes past every zone and around the edge of the board. The second ride links the two main streets.
   Each entry: [kind of track, track height in feet, how many vehicles, speed in feet per second, draw(q, i, P)]. Vehicles are drawn in real feet and face +x. */
const wh = (q, L, x = .35, r = 1.4, w = 6) => [-x, x].forEach(k => lay(q, F(r), F(w), '#22282c', F(k * L), F(r), 0, 'z', 10));
const cars3 = (q, n, L, h, w, c, gap = 2) => times(n, i => { const x = (i - (n - 1) / 2) * (L + gap); fb(q, L, h, w, i && i < n - 1 ? c : c, x, 1.4, 0); fb(q, L * .88, h * .42, w + .5, '#cfeaf5', x, 1.4 + h * .45, 0); fb(q, L * .9, .8, w * .8, '#ffffff', x, 1.4 + h, 0); });
const man = (q, x, y, c) => { fc(q, 1, 4, c, x, y, 0, 1.4); fs(q, 1.2, '#c98d62', x, y + 5, 0); };
const hull = (q, L, w, c) => { fb(q, L, 2.6, w, c, 0, .4, 0); const m = fk(q, w * .7, L * .3, c, L * .5, .4, 0, 4); m.rotation.z = -1.57; m.position.y = F(1.7); m.scale.x = .5; };
const RIDE = {
  bus: ['street', 0, 9, 34, (q, i) => { fb(q, 38, 8.6, 8, RB[i % 6], 0, 1.4, 0); fb(q, 34, 3.4, 8.5, '#cfeaf5', 0, 5.4, 0); fb(q, 30, .8, 6, '#22506b', 0, 10, 0); wh(q, 38, .32, 1.8, 8.4); }],
  auto: ['street', 0, 16, 36, (q, i) => { fb(q, 15, 3.4, 6, RB[i % 6], 0, 1.2, 0); fb(q, 9, 3, 5.6, '#cfeaf5', -.6, 4.6, 0); wh(q, 15, .3, 1.4, 6.3); }],
  pod: ['street', 0, 14, 30, (q, i) => { fb(q, 11, 7, 6.4, i % 2 ? '#ffffff' : RB[i % 6], 0, 1.2, 0); fb(q, 9, 3.6, 6.8, '#cfeaf5', 0, 4, 0); wh(q, 11, .3, 1.3, 6.5); }],
  bubblecar: ['street', 0, 16, 28, (q, i) => { fb(q, 9, 2.6, 6, RB[i % 6], 0, 1, 0); fd(q, 3.6, '#cfeaf5', 0, 3.4, 0); wh(q, 9, .3, 1.2, 6.2); }],
  tram: ['rail', 0, 6, 36, (q, i) => cars3(q, 3, 30, 10, 8, RB[i % 6])], straddle: ['rail', 0, 6, 30, (q, i) => { fb(q, 40, 9, 13, RB[i % 6], 0, 14, 0); fb(q, 37, 3.6, 13.5, '#cfeaf5', 0, 18, 0); for (const z of [-6, 6]) fb(q, 38, 14, 1.2, RB[i % 6], 0, 1, z); }],
  mono: ['beam', 26, 6, 60, (q, i) => cars3(q, 3, 34, 11, 9, i % 2 ? '#ffffff' : RB[i % 6])], maglev: ['beam', 26, 5, 95, (q, i) => { cars3(q, 3, 40, 10, 9, '#ffffff'); fb(q, 126, 1.4, 9.8, '#2b8fd6', 0, 3, 0); fs(q, 5, '#2b8fd6', 63, 6, 0); }],
  coaster: ['beam', 30, 6, 70, (q, i) => times(5, k => { fb(q, 9, 4, 6, RB[(i + k) % 6], (k - 2) * 10.5, 1, 0); man(q, (k - 2) * 10.5, 4, RB[(k + 3) % 6]); })],
  hyper: ['tube', 22, 5, 120, (q, i) => { lay(q, F(4.4), F(60), i % 2 ? '#e8432c' : '#ffffff', 0, F(5), 0, 'x', 12); for (const s of [-30, 30]) fs(q, 4.4, '#2b8fd6', s, 5, 0); }], mail: ['tube', 14, 14, 80, (q, i) => { lay(q, F(3.4), F(14), RB[i % 6], 0, F(5), 0, 'x', 12); }],
  gond: ['cable', 46, 14, 20, (q, i) => { fb(q, 11, 9, 8, RB[i % 6], 0, -14, 0); fb(q, 11.4, 4, 8.4, '#cfeaf5', 0, -10, 0); fb(q, .9, 5, .9, '#22282c', 0, -5, 0); fb(q, 5, 1.2, 1.4, '#22282c', 0, -.6, 0); }], zip: ['cable', 36, 12, 34, (q, i) => { fbar(q, [0, 0, 0], [0, -7, 0], .3, '#22282c'); man(q, 0, -13, RB[i % 6]); fb(q, 4, 1, 1, '#ffb81c', 0, -.5, 0); }],
  walkway: ['deck', 24, 20, 7, (q, i) => times(3, k => man(q, (k - 1) * 4, 0, RB[(i + k) % 6]))], skybike: ['deck', 26, 16, 20, (q, i) => { fb(q, 6, .8, .8, dark, 0, 1.6, 0); wh(q, 6, .45, 1.4, .6); man(q, -.4, 2.4, RB[i % 6]); }],
  bike: ['path', 0, 18, 20, (q, i) => { fb(q, 6, .8, .9, RB[i % 6], 0, 1.8, 0); wh(q, 6, .45, 1.5, .7); man(q, -.6, 2.4, RB[(i + 2) % 6]); }], cargo: ['path', 0, 14, 16, (q, i) => { fb(q, 6, 5, 4, RB[i % 6], 4, 1.2, 0); fb(q, 6, .8, .8, dark, -2, 1.8, 0); wh(q, 11, .4, 1.5, 4); man(q, -3, 2.4, RB[(i + 2) % 6]); }],
  scoot: ['path', 0, 18, 18, (q, i) => { fb(q, 4.6, .6, 1.2, dark, 0, .7, 0); fb(q, .5, 5, .5, RB[i % 6], 2, 1, 0); man(q, -.4, 1.3, RB[(i + 1) % 6]); }], foot: ['path', 0, 14, 8, (q, i) => times(5, k => man(q, (k - 2) * 4, .4, RB[(i + k) % 6]))],
  cart: ['path', 0, 9, 14, (q, i) => { fb(q, 10, 4, 6, '#8a5a35', -5, 2, 0); wh(q, 10, .3, 2, 6.4); blob(q, 3, '#6d4526', 8, 5, 0, 1.6, .9, .8); fs(q, 1.8, '#6d4526', 13, 8, 0); for (const x of [5.5, 10.5]) fb(q, 1, 3.4, 2.6, '#4a2f1c', x, 0, 0); }], sled: ['snow', 0, 14, 22, (q, i) => { fb(q, 11, 1.6, 4.4, RB[i % 6], 0, 1, 0); for (const z of [-2, 2]) fb(q, 13, .6, .6, dark, 0, .3, z); man(q, -1, 2.6, RB[(i + 2) % 6]); man(q, 3, 2.6, RB[(i + 4) % 6]); }],
  sail: ['path', 0, 9, 28, (q, i) => { fb(q, 13, 1, 2, dark, 0, 1.4, 0); wh(q, 13, .4, 1.4, 7); fc(q, .4, 20, '#ffffff', 1, 2, 0); fb(q, 9, 13, .5, RB[i % 6], -3.6, 6, 0); }], skate: ['ice', 0, 18, 18, (q, i) => { man(q, 0, .6, RB[i % 6]); fb(q, 3, .4, .8, dark, 0, .2, 0); }],
  ferry: ['water', 0, 8, 18, (q, i) => { hull(q, 26, 8, '#ffffff'); fb(q, 15, 5, 6, RB[i % 6], -2, 3, 0); fb(q, 13, 2, 6.4, '#cfeaf5', -2, 4.6, 0); }], kayak: ['water', 0, 15, 12, (q, i) => { hull(q, 13, 3, RB[i % 6]); man(q, 0, 2, RB[(i + 3) % 6]); fbar(q, [0, 6, -5], [1, 4, 5], .4, wood); }], swan: ['water', 0, 12, 10, (q, i) => { blob(q, 4, '#ffffff', 0, 2.4, 0, 1.5, .8, .9); fbar(q, [5, 3, 0], [6.5, 10, 0], .9, '#ffffff'); fs(q, 1.5, '#ffffff', 7, 10.4, 0); fb(q, 1.8, .7, .8, '#ff8f3b', 9, 9.8, 0); }],
  subm: ['water', 0, 8, 18, (q, i) => { lay(q, F(3.6), F(20), '#ffd21f', 0, F(2), 0, 'x', 12); fb(q, 5, 5, 3, '#ffd21f', 0, 4, 0); fbar(q, [1, 8, 0], [1, 12, 0], .5, dark); }], fly: ['air', 78, 7, 45, (q, i) => { fb(q, 14, 5, 8, RB[i % 6], 0, 0, 0); fb(q, 10, 2.4, 8.4, '#cfeaf5', 1, 2, 0); for (const x of [-9, 9]) for (const z of [-7, 7]) fc(q, 4.2, .8, dark, x, 5.4, z); }],
  blimp: ['air', 120, 4, 22, (q, i) => { blob(q, 13, RB[i % 6], 0, 8, 0, 2.3, .9, .9); fb(q, 14, 5, 6, '#ffffff', 0, -9, 0); fb(q, 9, 12, 1, '#ffffff', -26, 3, 0); }]
};
const RIDEOF = {road: 'bus', mono: 'mono', bike: 'bike', tube: 'mail', ferry: 'ferry', tram: 'tram', pod: 'pod', air: 'fly', blimp: 'blimp', bridge: 'walkway', bubblecar: 'bubblecar', bus2: 'straddle', cargo: 'cargo', cargoair: 'mail', dirt: 'cart', double: 'auto', elevcar: 'auto', flyfer: 'fly', gond: 'gond', hyper: 'hyper', kick: 'skate', maglev2: 'maglev', paddle: 'kayak', quiet: 'foot', robotaxi: 'auto', roller: 'coaster', ropeb: 'walkway', sail2: 'sail', scoot: 'scoot', sled: 'sled', slide: 'foot', stairs: 'foot', stilt: 'skybike', sub: 'subm', swan: 'swan', tele: 'hyper', turtle2: 'foot', vine: 'zip', walk: 'foot', zip: 'zip'};
/* Center lines on the board, in inches. */
function linePaths(plan) {
  const P = (PLANS[plan] || PLANS.hms)[1], E = 24.65, B = -9.6;
  if (P.startsWith('ave')) { const f = P.includes('F'), M = f ? -.3 : 3.4; return [{ring: 1, pts: [[-E, M], [E, M], [E, B], [-E, B]], wide: [1, 0, 0, 0]}, {pts: f ? [[-9.15, 12], [-9.15, M], [9.15, M], [9.15, 12]] : [[-9.15, B + .5], [-9.15, M], [9.15, M], [9.15, B + .5]], wide: [1, 1, 1]}]; }
  const [a, b] = colsOf(P.toLowerCase()).roads, Z = 12.12; return [{pts: [[-E, B], [-E, Z], [a, Z], [a, B], [b, B], [b, Z], [E, Z], [E, B]], wide: [0, 0, 1, 0, 1, 0, 0]}, {pts: [[a, B + .5], [a, Z], [b, Z], [b, B + .5]], wide: [1, 0, 1]}];
}
/* One closed loop per ride: out on the right side, back on the other side. */
function lanes(path, wideOff) {
  const p = path.pts, n = p.length, off = i => path.wide[i] ? wideOff : .18, seg = path.ring ? n : n - 1, dirs = times(seg, i => { const a = p[i], b = p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; });
  const right = (i, s) => [-dirs[i][1] * s * off(i), dirs[i][0] * s * off(i)], add2 = (a, ...v) => v.reduce((q, w) => [q[0] + w[0], q[1] + w[1]], a);
  if (path.ring) return [1, -1].map(s => { const L = p.map((q, i) => add2(q, right(i, s), right((i + seg - 1) % seg, s))); return s > 0 ? L : L.reverse(); });
  const side = s => p.map((q, i) => i === 0 ? add2(q, right(0, s)) : i === n - 1 ? add2(q, right(seg - 1, s)) : add2(q, right(i - 1, s), right(i, s))); return [[...side(1), ...side(-1).reverse()]];
}
function along2(L) {   // position on a closed loop
  const n = L.length, D = L.map((a, i) => { const b = L[(i + 1) % n]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }), T0 = D.reduce((a, b) => a + b, 0);
  return {len: T0, at(u) { u = ((u % T0) + T0) % T0; let i = 0; while (u > D[i] && i < n - 1) u -= D[i++]; const a = L[i], b = L[(i + 1) % n], k = D[i] ? u / D[i] : 0; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }};
}
function cityLines(p, b, mergeIt) {   // draws both rides and returns their animations
  FT = b.scales[0].ft; const out = [], P = PALS[b.m.pal][1], paths = linePaths(b.m.plan), want = [['go1', .3, paths[0]], ['go2', .75, paths[1]]].map(([g, o, path]) => { const it = b.items.find(i => i.g === g); return it && RIDE[RIDEOF[it.k.slice(2)]] && {r: RIDE[RIDEOF[it.k.slice(2)]], o, path}; });
  const Y = .92, st = grp(p); if (FT > 24 || FT < 16) { FT = 20; return out; }
  const strip = (a, c, w, h, y, col) => { const L = Math.hypot(c[0] - a[0], c[1] - a[1]), m = box(st, L + w, h, w, col, (a[0] + c[0]) / 2, y, (a[1] + c[1]) / 2); m.rotation.y = -Math.atan2(c[1] - a[1], c[0] - a[0]); return m; };
  const done = new Set(), legs = path => path.pts.map((a, i) => [a, path.pts[(i + 1) % path.pts.length], path.wide[i]]).slice(0, path.ring ? undefined : -1);
  want.forEach((w, wi) => {
    if (!w) return; const [kind, h0, n, v, draw] = w.r, clash = wi && want[0] && h0 && want[0].r[1] && Math.abs(want[0].r[1] - h0) < 24, h = h0 + (clash ? 26 : 0), top = F(h), loops = lanes(w.path, w.o), S2 = {water: '#2f9fd0', path: '#4fb39b', snow: '#ffffff', ice: '#cdeaf7'}[kind];
    legs(w.path).forEach(([a, c, wide]) => {   // the ground under the ride
      const key = [a, c].map(String).sort().join(); if (wide || done.has(key)) return; done.add(key); strip(a, c, .7, .06, Y - .1, h ? '#d9dfe1' : S2 || '#464e54'); const N = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 4); if (a[1] === c[1] && a[1] < -9) times(N + 1, i => box(st, .25, .85, .25, '#b9bdbd', a[0] + (c[0] - a[0]) * i / N, 0, a[1])); });
    loops.forEach(L => L.forEach((a, i) => {   // tracks
      const c = L[(i + 1) % L.length], len = Math.hypot(c[0] - a[0], c[1] - a[1]); if (len < .1) return;
      if (S2 && len > 2) strip(a, c, Math.min(.34, w.o), .03, Y, S2); if (kind === 'rail') for (const s of [-.11, .11]) { const nx = -(c[1] - a[1]) / len * s, nz = (c[0] - a[0]) / len * s; strip([a[0] + nx, a[1] + nz], [c[0] + nx, c[1] + nz], .035, .04, Y, '#dfe5e8'); }
      if (kind === 'beam') strip(a, c, .17, .14, Y + top - .14, '#e9edee'); if (kind === 'deck') strip(a, c, .4, .07, Y + top - .07, '#a9d07e'); if (kind === 'tube') { const m = lay(st, F(6), len, clear('#a9dff0', .35), (a[0] + c[0]) / 2, Y + top + F(5), (a[1] + c[1]) / 2, 'x', 12); m.rotation.y = 0; if (Math.abs(c[1] - a[1]) > Math.abs(c[0] - a[0])) { m.parent.remove(m); lay(st, F(6), len, clear('#a9dff0', .35), (a[0] + c[0]) / 2, Y + top + F(5), (a[1] + c[1]) / 2, 'z', 12); } } if (kind === 'cable') strip(a, c, .035, .035, Y + top, '#22282c'); }));
    if (h && kind !== 'air') legs(w.path).forEach(([a, c, wide]) => { const L = Math.hypot(c[0] - a[0], c[1] - a[1]), N = Math.max(1, Math.round(L / (kind === 'cable' ? 5.4 : 3.6))), o = wide ? w.o : .18; times(N + 1, i => { const x = a[0] + (c[0] - a[0]) * i / N, z = a[1] + (c[1] - a[1]) * i / N; if (wi && !wide) return; cyl(st, .055, .09, top - .08, '#cfd6d9', x, Y - .06, z, 8); const v2 = a[0] === c[0]; box(st, v2 ? o * 2 + .1 : .1, .08, v2 ? .1 : o * 2 + .1, '#cfd6d9', x, Y + top - .2, z); }); });
    loops.forEach((L, li) => { const A = along2(L), m = Math.max(2, Math.round(n / loops.length)); times(m, i => { const g = new T.Group(); draw(g, i + li, P); mergeIt(g); g.userData.live = true; p.add(g); const f = t => { const u = t * F(v) + (i + (kind === 'air' ? .3 : 0)) / m * A.len, q = A.at(u), a = A.at(u - .3), c = A.at(u + .3); g.position.set(q[0], Y + top + .03, q[1]); if (Math.hypot(c[0] - a[0], c[1] - a[1]) > .05) g.rotation.y = -Math.atan2(c[1] - a[1], c[0] - a[0]); }; f(0); out.push(f); }); });
  });
  if (want.some(Boolean)) lineStops(st, b); FT = 20; return out;
}
/* A stop next to each kind of zone, on the sidewalk. */
function lineStops(q, b) {
  const P = (PLANS[b.m.plan] || PLANS.hms)[1], put1 = (t, c, x, z, ax) => { const g = grp(q, x, .92, z, ax ? 0 : Math.PI / 2); for (const s of [-6, 6]) fc(g, .5, 10, '#5a666b', s, 0, 0); fb(g, 17, 1, 4, c, 0, 10, 0); fb(g, 10, 1.4, 1.6, wood, 0, 0, 0); const s = grp(q, x, .92, z); fc(s, .4, 19, '#5a666b', 0, 0, 0); tag3(s, t, .95, 0, F(17), 0, '#22506b'); };
  if (P.startsWith('ave')) { const f = P.includes('F'), m = P.includes('M') ? -1 : 1, z = f ? -.3 : 3.4; put1('HOMES', HOME, -17.3 * m, z - (f ? -.98 : .98), 1); put1('WORK', WORK, 17.3 * m, z - (f ? -.98 : .98), 1); put1('SHOPS', SHOP, 4.7 * m, z + (f ? -.98 : .98), 1); return; }
  const C = colsOf(P.toLowerCase()), side = x => { const r = C.roads.reduce((a, c) => Math.abs(c - x) < Math.abs(a - x) ? c : a); return r + Math.sign(x - r) * .98; }, fz = (k, z) => P.includes(k) ? 2.8 - z : z;
  put1('HOMES', HOME, side(C.h), fz('H', -1.9)); put1('SHOPS', SHOP, side(C.s), fz('S', 3)); put1('WORK', WORK, side(C.s), fz('S', -4.6));
}
