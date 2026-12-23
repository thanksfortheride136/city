/* "Realistic photo": rebuilds the city out of recyclables, then renders one still picture with soft window light.
   CRAFT.on is only true while the photo is being made. add() in kit.js sends every shape through CRAFT.shape. */
const CRAFT = {on: false};
{
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7), rep = t => { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
let G1, G2, env, cache = {};
const tex = () => {
  if (G1) return; G1 = {value: rep(canvasTex(512, 512, (g, w, h) => {   // red: fibers, green: soft blotches, blue: brush strokes
    const d = g.createImageData(w, h), grid = n => { const a = Array.from({length: n * n}, rnd), sm = t => t * t * (3 - 2 * t); return (x, y) => { x = x * n / w; y = y * n / h; const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j), q = (e, f) => a[(f % n) * n + e % n]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; }; }, a = grid(8), b = grid(21), c = grid(64), f = grid(200);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; d.data[i] = 255 * (.4 * rnd() + .6 * f(x, y)); d.data[i + 1] = 255 * (.5 * a(x, y) + .32 * b(x, y) + .18 * c(x, y)); d.data[i + 2] = 255 * (.55 * c(x / 10, y) + .45 * f(x / 12, y)); d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }))};
  G2 = {value: rep(canvasTex(1024, 1024, (g, w, h) => {   // newspaper, with made-up lines instead of words
    g.fillStyle = '#e6e0d0'; g.fillRect(0, 0, w, h); for (let c = 0; c < 4; c++) { let y = 12; while (y < h - 20) { const x = c * 256 + 12, r = rnd(); if (r < .05 && y < h - 190) { g.fillStyle = '#96918a'; g.fillRect(x, y, 230, 130); g.fillStyle = '#6f6b66'; g.beginPath(); g.arc(x + 70, y + 76, 40, 0, 7); g.fill(); g.fillStyle = '#c4beb2'; g.fillRect(x + 120, y + 30, 90, 70); y += 146; } else if (r < .13) { g.fillStyle = '#24221f'; for (let q = x; q < x + 200;) { const l = 24 + rnd() * 44; g.fillRect(q, y, Math.min(l, x + 226 - q), 17); q += l + 9; } y += 30; } else { g.fillStyle = '#57534d'; for (let q = x; q < x + 216;) { const l = 7 + rnd() * 24; g.fillRect(q, y, Math.min(l, x + 228 - q), 5); q += l + 6; } y += 13; } } } }))};
};
const HEAD = `varying vec3 vCp; varying vec3 vCn; varying vec2 vCu; uniform float uKind; uniform float uSeed; uniform sampler2D uG1; uniform sampler2D uG2; float cR = .8, cM = 0., cH = 0., cEnv = 1.;
float g1(vec2 p){ return texture2D(uG1, p).g; } float wr(vec2 p){ float a = abs(g1(p) - .5), b = abs(g1(p.yx * 1.9 + .37) - .5), c = abs(g1(p * 4.1 + .11) - .5); return 1. - (a * 1.1 + b * .7 + c * .4) * 2.; }`;
const BODY = `
  {
    vec3 dx = dFdx(vCp), dy = dFdy(vCp), fn = normalize(cross(dx, dy) + 1e-9), an = abs(vCn); vec2 q = an.y > .62 ? vCp.xz : an.x > an.z ? vCp.zy : vCp.xy; q += uSeed * 7.3;
    vec3 n1 = texture2D(uG1, q * .21).rgb, n2 = texture2D(uG1, q * .047 + .3).rgb; vec3 c = pow(max(diffuseColor.rgb, 0.), vec3(2.2)), kraft = vec3(.43, .245, .115);
    vec3 ga = cross(dy, fn), gb = cross(fn, dx); float det = dot(dx, ga); vec2 ux = dFdx(vCu), uy = dFdy(vCu); vec2 gl = vec2(length(ga * ux.x + gb * uy.x), length(ga * ux.y + gb * uy.y)) / max(abs(det), 1e-12); vec2 sz = 1. / max(gl, 1e-4), ed = min(vCu, 1. - vCu) * sz;   // face size and distance to its edges, in inches
    float flat1 = step(.995, max(an.x, max(an.y, an.z))) * step(0., min(ed.x, ed.y)), e = mix(9., min(ed.x, ed.y), flat1), rag = n1.r * .03 + n2.b * .02, edge = 1. - smoothstep(.0, .05, e - rag + .012);
    bool thin = flat1 > .5 && min(sz.x, sz.y) < .3 && min(sz.x, sz.y) > .055 && max(sz.x, sz.y) > .8 && an.y < .5; bool stackd = uKind > 8.5 && uKind < 9.5 && an.y < .5;
    if ((thin && (uKind < 1.5 || uKind > 7.5 && uKind < 9.5 || uKind > 4.5 && uKind < 5.5)) || stackd) {   // the cut edge of corrugated cardboard
      float layer = stackd ? fract(vCp.y / .19) : (sz.y < sz.x ? vCu.y : vCu.x), run = an.x > an.z ? vCp.z : vCp.x, id = stackd ? floor(vCp.y / .19) : 0.; if (!stackd && sz.x < sz.y) run = vCp.y;
      float wave = .5 + .33 * sin(run * 21. + id * 1.9 + n2.g * 3.), d = abs(layer - wave), wall = min(layer, 1. - layer); float solid = max(1. - smoothstep(.07, .17, d), 1. - smoothstep(.05, .12, wall)); c = kraft * (.75 + .5 * n1.r) * mix(.2, 1.08, solid); cH = solid * .03; cR = .95;
    } else if (uKind < 1.5 || uKind > 8.5 && uKind < 9.5) { float fl = sin(q.x * 25.) * .5 + .5; c = mix(kraft, c, uKind > 8.5 ? .0 : .42) * (.72 + .36 * n1.r + .22 * n2.g) * (.95 + .07 * fl); c *= 1. - .3 * step(.86, n1.r) ; c = mix(c, kraft * 1.35, edge * .5); cH = fl * .0035 + n1.r * .004; cR = .92; }
    else if (uKind < 2.5) { vec3 p = pow(texture2D(uG2, q * .125).rgb, vec3(2.2)); c = p * (.82 + .3 * n2.g) * mix(vec3(1.), c / max(max(c.r, max(c.g, c.b)), .01), .25); cH = wr(q * .045) * .03 + n1.r * .003; cR = .85; }
    else if (uKind < 3.5) { cH = wr(q * .1) * .055 + wr(q * .27 + .4) * .018; c = mix(vec3(.86, .87, .89), c * 1.3, .22); cR = .2 + .16 * n1.r; cM = 1.; cEnv = 1.; }
    else if (uKind < 4.5) { float w = wr(q * vec2(.05, .11)); cH = w * .035; c = mix(c, vec3(.9), .25); cR = .09; diffuseColor.a = clamp(diffuseColor.a * .72 + smoothstep(.72, .95, w) * .2 + edge * .3, .12, .9); cEnv = 1.5; }
    else if (uKind < 5.5) { float f = texture2D(uG1, q * .75).r; c *= vec3(1.02, .92, .78) * (.5 + .62 * f + .32 * n2.g); c = mix(c, c.ggg * vec3(1.05, 1., .7), .1); cH = f * .016 + n1.g * .02; cR = .97; }
    else if (uKind < 6.5) { vec2 p = vec2(vCp.x, vCp.y); float pl = floor(p.y / 7.), g = texture2D(uG1, p * vec2(.006, .05) + pl * .37).b, k = texture2D(uG1, p * vec2(.012, .16) + pl * .11).r, gap = smoothstep(.0, .08, abs(fract(p.y / 7.) - .5) * 7. - 3.42); c = mix(vec3(.2, .105, .05), vec3(.42, .25, .135), g * .75 + k * .3) * (.85 + .25 * fract(pl * .618)) * (1. - gap * .75); cH = k * .006 - gap * .03; cR = .42 + .25 * k; cEnv = .8; }
    else if (uKind < 7.5) { c = c * (.8 + .22 * n1.r + .18 * n2.g); c = mix(c, kraft * 1.3, edge * .55); cH = n2.g * .012 + n1.r * .002; cR = .68; }
    else if (uKind < 8.5) { float st = texture2D(uG1, q * vec2(.06, .21) + n2.g * .06).b, w = smoothstep(.64, .72, n2.g * .66 + n1.r * .26 + st * .12); c *= .74 + .36 * st + .2 * n2.g; c = mix(c, vec3(dot(c, vec3(.33))), .1); c = mix(c, kraft * (.8 + .4 * n1.r), max(edge * .8, w * .8)); cH = st * .016 + sin(q.x * 25.) * .0018 + n1.r * .003 - edge * .012; cR = .62 + .2 * n1.r; }
    else if (uKind < 10.5) { float w = wr(q * .13 + uSeed); c *= .45 + .75 * w * w + .15 * n1.r; cH = w * .05; cR = .82; }
    else if (uKind < 11.5) { float s = step(.5, fract(vCu.x + vCu.y * sz.y * 1.7)); c = mix(vec3(.86, .85, .81), c, s) * (.92 + .1 * n1.r); cR = .5; }
    else if (uKind < 12.5) { c *= .92 + .14 * n1.r; cH = n1.r * .0015; cR = .26; cEnv = 1.2; }
    else if (uKind < 13.5) { float w = wr(q * .055), w2 = wr(q * .15 + .2); cH = w * .075 + w2 * .02; c = c * (.55 + .7 * w); diffuseColor.a = 1.; cR = .08; cEnv = 1.7; }
    else if (uKind < 14.5) { c = mix(c, vec3(.03), .35) * (.75 + .6 * n1.r); c = mix(c, vec3(.32), .18 * smoothstep(.62, .78, n2.g)); cH = n1.r * .004; cR = .9; }
    else { c = mix(vec3(.36, .34, .3), c, .3) * (.6 + .55 * n1.r + .3 * n2.g); c = mix(c, vec3(.12, .14, .22), .5 * step(.83, n1.r) * n2.r); cH = n1.r * .02 + n2.g * .03; cR = .98; }
    diffuseColor.rgb = c;
  }`;
const patch = function (s) {
  Object.assign(s.uniforms, {uG1: G1, uG2: G2, uKind: {value: this.userData.k}, uSeed: {value: this.userData.seed}});
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCp; varying vec3 vCn; varying vec2 vCu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCp = position; vCn = normal; vCu = uv; transformed += .03 * sin(position.yzx * 1.25 + position.zxy * .7);');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <color_fragment>', BODY).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = cR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = cM;')
    .replace('#include <normal_fragment_maps>', `{ vec3 P = -vViewPosition, sx = dFdx(P), sy = dFdy(P), R1 = cross(sy, normal), R2 = cross(normal, sx); float dt = dot(sx, R1) * faceDirection; vec3 gr = sign(dt) * (dFdx(cH) * R1 + dFdy(cH) * R2); normal = normalize(abs(dt) * normal - gr * 1.0); }`)
    .replace('#include <lights_fragment_end>', '#ifdef USE_ENVMAP\nradiance *= cEnv;\n#endif\n#include <lights_fragment_end>');
};
const hueOf = c => { const q = {}; c.getHSL(q); return [q.h * 360, q.s, q.l]; };
function kindOf(m, geo) {   // which recyclable fits this color and shape
  const p = geo.parameters || {}, t = geo.type, [h, s, l] = hueOf(m.color), round = /Cylinder|Cone/.test(t), r = Math.max(p.radiusTop || 0, p.radiusBottom || p.radius || 0), H = p.height || 0;
  if (m.userData.k) return m.userData.k; if (m.map) return 7; if (m.transparent) return h > 175 && h < 225 && s > .4 && l < .72 && m.opacity > .55 ? 13 : 4; if (m.emissive && m.emissive.getHex() && t === 'SphereGeometry') return 12;
  if (t === 'SphereGeometry' && p.radius < .14) return 12; if (round && r < .13 && H > .7 && !(h > 15 && h < 48 && s < .7)) return s < .2 && l < .62 ? 3 : 11; if (round && r > .16 && r < 1.1 && H < r * 1.5 && p.radialSegments > 11) return 12;
  if (h > 180 && h < 222 && s > .45 && l < .6 && t === 'BoxGeometry' && H < .4) return 13; if (m.isMeshPhongMaterial) return 3; if (m.color.getHexString() === 'c9995f') return 9;
  if (s < .17 || l > .955) return l < .36 ? 14 : l > .87 ? (t === 'BoxGeometry' && (Math.round((p.width + p.depth * 3 + H) * 40) % 3) ? 8 : t === 'BoxGeometry' ? 2 : round ? 8 : 10) : round || /Torus/.test(t) ? 3 : l < .45 ? 14 : 15;
  if (h > 68 && h < 172) return /Sphere|Cone/.test(t) ? 10 : 5; if (h > 18 && h < 48 && (s < .62 || l < .42)) return 1; return /Sphere/.test(t) ? 10 : 8;
}
function photoMat(m, k) {
  if (m.userData.photo || m.isMeshBasicMaterial || m.isLineBasicMaterial) return m; const id = m.uuid + k; if (cache[id]) return cache[id]; tex();
  const n = new T.MeshStandardMaterial({color: m.color.clone(), map: m.map || null, transparent: m.transparent && k !== 13, opacity: m.opacity, side: m.side, depthWrite: k === 13 || m.depthWrite, envMap: env, envMapIntensity: k === 3 ? 1.25 : k === 4 || k === 12 || k === 13 ? 1 : .22}); n.defines.USE_UV = '';
  if (m.emissive) { n.emissive = m.emissive.clone(); n.emissiveMap = m.emissiveMap || null; n.emissiveIntensity = (m.emissiveIntensity || 0) * 1.4; } n.userData = {photo: 1, k, seed: (Object.keys(cache).length * .37) % 1}; n.onBeforeCompile = patch; n.customProgramCacheKey = () => 'photo'; return cache[id] = n;
}
const crumple = (g, r, a) => { const P = g.attributes.position, v = new T.Vector3(), s = rnd() * 9; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const f = Math.sin(v.x / r * 5 + s) * Math.cos(v.y / r * 6 - s) + Math.sin(v.z / r * 7.3 + v.x / r * 4 + s * 2) + .8 * Math.sin(v.y / r * 11 + v.z / r * 9.1); const k = 1 + a * f; P.setXYZ(i, v.x * k, v.y * k, v.z * k); } const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q; };
/* Swap plain shapes for the thing you would really use. */
CRAFT.shape = (p, geo, c, x, y, z) => {
  const M = mat(c), q = geo.parameters || {}, one = Array.isArray(M) ? null : M, k = one ? kindOf(one, geo) : 0; let g = geo; const rims = [];
  if (one && geo.type === 'SphereGeometry' && k === 10 && q.radius > .12) { g = new T.SphereGeometry(q.radius, 16, 11, q.phiStart, q.phiLength, q.thetaStart, q.thetaLength); g = crumple(g, q.radius, q.thetaLength < 3 ? .025 : .075); }
  else if (one && geo.type === 'ConeGeometry' && k === 10 && q.radius > .12) g = crumple(new T.ConeGeometry(q.radius, q.height, 14, 5), q.radius, .06);
  else if (k === 12 && geo.type === 'CylinderGeometry' && q.radialSegments > 11 && q.height > .08) {   // a bottle cap with ridges and a rounded lip
    const r = (q.radiusTop + q.radiusBottom) / 2, h = q.height, n = 72, b = Math.min(.06, h * .25), V = []; const ring1 = (R1, Y, t) => times(n + 1, i => { const a = i / n * TAU, e = R1 - (t && i % 2 ? .045 * Math.min(1, r) : 0); return [Math.cos(a) * e, Y, Math.sin(a) * e]; }), rows = [ring1(r, -h / 2, 1), ring1(r, h / 2 - b, 1), ring1(r - b * .35, h / 2 - b * .3), ring1(r - b, h / 2), ring1(r * .8, h / 2 - .008), ring1(.001, h / 2 - .008)];
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const A = rows[j][i], B = rows[j][i + 1], C2 = rows[j + 1][i], D = rows[j + 1][i + 1]; V.push(...A, ...C2, ...B, ...B, ...C2, ...D); } g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(V.length / 3 * 2).fill(.5), 2)); g.computeVertexNormals();
  } else if (one && geo.type === 'CylinderGeometry' && !one.transparent && q.height > 1.3 && q.radiusTop > .28 && Math.abs(q.radiusTop - q.radiusBottom) < .1 * q.radiusTop) { for (const s of [-1, 1]) { const e = new T.Mesh(new T.TorusGeometry(q.radiusTop * 1.005, Math.min(.05, q.radiusTop * .07), 7, 40), photoMat(mat('#d8dee0'), 3)); e.position.y = s * (q.height / 2 - .04); e.rotation.x = Math.PI / 2; e.castShadow = e.receiveShadow = true; rims.push(e); } }
  if (!g.attributes.uv) g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2).fill(.5), 2));
  const o = new T.Mesh(g, one ? photoMat(one, k) : M.map(e => photoMat(e, kindOf(e, geo)))); o.position.set(x, y, z); o.castShadow = !(one && one.transparent && k !== 13); o.receiveShadow = true; if (rims.length) o.add(...rims); p.add(o); return o;
};
CRAFT.convert = root => root.traverse(o => { if (!o.isMesh || Array.isArray(o.material)) return; const m = o.material; if (!m.userData.photo && !m.isMeshBasicMaterial && m.color) { if (!o.geometry.attributes.uv) o.geometry.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(o.geometry.attributes.position.count * 2).fill(.5), 2)); o.material = photoMat(m, kindOf(m, o.geometry)); } });
CRAFT.props = p => {   // things left on the desk, at their real size
  const y = -.6, a = grp(p, 32, y, 8, .5); cyl(a, .17, .17, 6.2, '#ffb81c', 0, 0, 0, 6).rotation.x = Math.PI / 2; a.children.forEach(o => o.position.y = .17); const tip = cone(a, .17, .6, '#e0b48a', 0, 0, 3.4, 10); tip.rotation.x = Math.PI / 2; tip.position.y = .17; const rub = cyl(a, .17, .17, .5, '#ff9fcb', 0, 0, -3.35, 12); rub.rotation.x = Math.PI / 2; rub.position.y = .17;
  const r = grp(p, -8, y, 17.4, .04); box(r, 12, .1, 1.1, '#e0b48a'); times(49, i => box(r, .025, .012, i % 4 ? .2 : .42, '#22282c', -6 + i * .25, .1, -.55 + (i % 4 ? .1 : .21)));
  const t = grp(p, -31.5, y, 5); const ro = add(t, new T.TorusGeometry(1.35, .34, 12, 48), '#d9b98a', 0, .36, 0); ro.rotation.x = Math.PI / 2; ro.scale.z = 1.3; [['#e8432c', 30.6, -4], ['#2b8fd6', 32.4, -5.6], ['#ffffff', 14, 17.6], ['#2f9e5b', 15.6, 18.6]].forEach(([c, x, z]) => cyl(p, .58, .58, .5, c, x, y, z, 30)); const s = grp(p, -30.8, y, -4, .3); lay(s, .32, 5, '#e8432c', 0, .32, 0, 'z', 16); lay(s, .34, 1.7, '#22282c', 0, .32, 3.3, 'z', 16);
};
const ACES = `uniform sampler2D t; uniform float n; uniform float ex; varying vec2 u; float h(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
void main(){ vec3 c = texture2D(t, u).rgb * ex; c = mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777) * c; c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .432951) + .238081); c = mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602) * c; c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.14); c = mix(c, c * c * (3. - 2. * c), .28); vec2 v = u - .5; c *= 1. - dot(v, v) * .42; c += (h(u * 913.) - .5) * .014; gl_FragColor = vec4(c, 1.); }`;
const quadV = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
CRAFT.studio = R => {   // a bright window and a lamp, seen only in reflections
  if (env) return; const s = new T.Scene(), b = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; s.add(new T.Mesh(new T.BoxGeometry(40, 24, 40), new T.MeshBasicMaterial({color: '#6b6259', side: T.BackSide})));
  b('#eaf3ff', 9, 9, 11, -17, 7, 6); b('#eaf3ff', 8, 6, 11, -15, 7, -8); b('#fff0d8', 5, 9, 5, 4, 11, 2); b('#ffe0b8', 1.4, 14, 9, 17, 4, 2); b('#3a2b20', 1, 40, 40, 0, -11, 0); const g = new T.PMREMGenerator(R); env = g.fromScene(s, .03).texture; g.dispose();
};
/* Many quick renders, each with the light and camera moved a little, averaged into one soft picture. */
CRAFT.shoot = ({R, scene, cam, target, sun, hemi, table, dark, onStep, onDone}) => {
  const sz = R.getDrawingBufferSize(new T.Vector2()), W = sz.x, H = sz.y, o = {minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat}, A = new T.WebGLRenderTarget(W, H, {...o, type: T.HalfFloatType}), F2 = {...o, minFilter: T.NearestFilter, magFilter: T.NearestFilter, type: T.FloatType, depthBuffer: false}; let P = [new T.WebGLRenderTarget(W, H, F2), new T.WebGLRenderTarget(W, H, F2)];
  const qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), mix = new T.ShaderMaterial({uniforms: {a: {value: null}, b: {value: null}, k: {value: 1}}, vertexShader: quadV, fragmentShader: 'uniform sampler2D a; uniform sampler2D b; uniform float k; varying vec2 u; void main(){ vec4 n = min(texture2D(b, u), vec4(12.)); gl_FragColor = k > .999 ? n : mix(texture2D(a, u), n, k); }', depthTest: false, depthWrite: false}), out = new T.ShaderMaterial({uniforms: {t: {value: null}, n: {value: 1}, ex: {value: dark ? 1.5 : 1}}, vertexShader: quadV, fragmentShader: ACES, depthTest: false, depthWrite: false}), quad = new T.Mesh(new T.PlaneGeometry(2, 2), mix); quad.frustumCulled = false; qs.add(quad);
  const dome1 = new T.DirectionalLight('#dfeaff', 1); dome1.castShadow = true; dome1.shadow.mapSize.set(2048, 2048); dome1.shadow.bias = -.0008; dome1.shadow.normalBias = .035; Object.assign(dome1.shadow.camera, {left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 140}); scene.add(dome1);
  const keep = {sp: sun.position.clone(), si: sun.intensity, sc: sun.color.clone(), hi: hemi.intensity, hc: hemi.color.clone(), hg: hemi.groundColor.clone(), cp: cam.position.clone(), cq: cam.quaternion.clone(), bg: scene.background, fog: scene.fog}, right = new T.Vector3(), up = new T.Vector3(), base = keep.cp.clone(), dist = base.distanceTo(target), S0 = new T.Vector3(-34, 38, 26), halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  sun.color.set(dark ? '#7fa2e8' : '#ffe2b8'); hemi.color.set(dark ? '#33486e' : '#cfd8e6'); hemi.groundColor.set(dark ? '#20190f' : '#a37a52'); hemi.intensity = dark ? .06 : .2; const bg = new T.Color(dark ? '#0b0d12' : '#6f655a').convertSRGBToLinear(); scene.background = bg; scene.fog = new T.Fog(bg, Math.max(70, dist - 30), Math.max(230, dist + 130));
  let i = 0, stop = false, spent = 0, last = performance.now(); const N = 320, lens = Math.min(.42, dist * .0052);
  const show = () => { quad.material = out; out.uniforms.t.value = P[0].texture; R.setRenderTarget(null); R.render(qs, qc); };
  const step = () => {
    if (stop) return; const now = performance.now(); spent += Math.min(1500, now - last); last = now; const t0 = now;
    do { i++; const a = halton(i, 2), b = halton(i, 3), c = halton(i, 5), d = halton(i, 7), e = halton(i, 11), f = halton(i, 13);
      sun.position.copy(S0).add(new T.Vector3((a - .5) * 12, (b - .5) * 8, (a * b * 4 - 1) * 5)); sun.intensity = dark ? .22 : 2.1; const y = .06 + .94 * c, r = Math.sqrt(1 - Math.min(1, y * y)), th = d * TAU; dome1.position.set(Math.cos(th) * r * 62, y * 62, Math.sin(th) * r * 62); dome1.intensity = dark ? .3 : 1.75; dome1.color.set(dark ? '#5f7cc0' : Math.cos(th) < 0 ? '#dce9ff' : '#fff0dc');
      cam.position.copy(base); cam.quaternion.copy(keep.cq); cam.updateMatrixWorld(); right.setFromMatrixColumn(cam.matrixWorld, 0); up.setFromMatrixColumn(cam.matrixWorld, 1); const lr = Math.sqrt(e) * lens, la = f * TAU; cam.position.addScaledVector(right, Math.cos(la) * lr).addScaledVector(up, Math.sin(la) * lr); cam.lookAt(target); cam.setViewOffset(W, H, a - .5, b - .5, W, H);
      R.shadowMap.autoUpdate = true; R.setRenderTarget(A); R.render(scene, cam); quad.material = mix; mix.uniforms.a.value = P[0].texture; mix.uniforms.b.value = A.texture; mix.uniforms.k.value = 1 / i; R.setRenderTarget(P[1]); R.render(qs, qc); P.reverse(); } while (i < N && performance.now() - t0 < 24 && i > 3);
    show(); onStep(Math.min(1, Math.max(i / N, spent / 13000 * Math.min(1, i / 36)))); if (i < N && !(i >= 36 && spent > 13000)) requestAnimationFrame(step); else { restore(); onDone(i); }
  };
  let back = false; const restore = () => { if (back) return; back = true; cam.clearViewOffset(); cam.position.copy(keep.cp); cam.quaternion.copy(keep.cq); sun.position.copy(keep.sp); sun.intensity = keep.si; sun.color.copy(keep.sc); hemi.intensity = keep.hi; hemi.color.copy(keep.hc); hemi.groundColor.copy(keep.hg); scene.background = keep.bg; scene.fog = keep.fog; scene.remove(dome1); dome1.shadow.map && dome1.shadow.map.dispose(); R.setRenderTarget(null); };
  requestAnimationFrame(step); return {show, get n() { return i; }, stop() { stop = true; restore(); A.dispose(); P.forEach(q => q.dispose()); }};
};
CRAFT.mat = photoMat;
CRAFT.clear = () => { Object.values(cache).forEach(m => m.dispose()); cache = {}; };
}
