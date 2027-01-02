// THE LAND of the 3D map: Mongolia's real mountains, lakes, rivers and borders, as small triangles.
// The data is in country/mongolia-land.js. scene.js puts the cities, railways and projects on it.
// Everything that moves (colors changing, a ripple, the mine getting deeper) runs on the graphics chip.
const mapRings = {}, ringOf = (list) => list.reduce((out, i) => { const a = i < 0 ? TERRAIN.arcs[~i].slice().reverse() : TERRAIN.arcs[i]; return out.concat(out.length ? a.slice(1) : a); }, []);
for (const k in TERRAIN.provinces) mapRings[k] = TERRAIN.provinces[k].arcs.map(ringOf);
const inRing = (ring, x, y) => { let r = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [c, d] = ring[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };
const boxOf = (ring) => ring.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
const provinceBoxes = Object.fromEntries(Object.entries(mapRings).map(([k, rings]) => [k, rings.map(boxOf)]));
// The province at a point of the map, or null outside the country. The capital lies inside its neighbor, so small ones go first.
const PROVINCE_ORDER = Object.keys(mapRings).sort((a, b) => { const size = (k) => { const [x, y, X, Y] = provinceBoxes[k][0]; return (X - x) * (Y - y); }; return size(a) - size(b); });
const provinceAt = (x, y) => PROVINCE_ORDER.find((k) => mapRings[k].some((ring, i) => { const b = provinceBoxes[k][i]; return x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && inRing(ring, x, y); })) || null;
const BORDER = LAND.slice(1, -1).split('L').map((p) => p.split(' ').map(Number)), BORDER_BOX = boxOf(BORDER);
const inCountry = (x, y) => x > BORDER_BOX[0] && x < BORDER_BOX[2] && y > BORDER_BOX[1] && y < BORDER_BOX[3] && inRing(BORDER, x, y);

// flats: [x, y, radius] of places that need level ground. mine: its middle. coarse: fewer triangles.
function makeLand({ flats, mine, coarse, wx, wz }) {
  const C = (c) => new THREE.Color(c), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const blot = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = (t) => t * t * (3 - 2 * t); return lerp(lerp(hash(i, j), hash(i + 1, j), s(u)), lerp(hash(i, j + 1), hash(i + 1, j + 1), s(u)), s(v)); }; // soft spots
  const read = (g) => { const s = atob(g.data), out = new Float32Array(s.length); for (let i = 0; i < s.length; i++) out[i] = 300 + 16 * s.charCodeAt(i); return out; };
  const fine = read(TERRAIN.fine), wide = read(TERRAIN.wide), group = new THREE.Group();
  const sample = (g, data, x, y) => { const u = clamp((x - g.x) / g.step, 0, g.w - 1.001), v = clamp((y - g.y) / g.step, 0, g.h - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * g.w + i; return lerp(lerp(data[k], data[k + 1], a), lerp(data[k + g.w], data[k + g.w + 1], a), b); };
  const meters = (x, y) => sample(TERRAIN.fine, fine, x, y);
  const high = (m) => (m - 950) / 1000 * 1.9 + 0.35 + Math.max(0, m - 2300) / 1000 * 0.5; // heights are stretched about 25 times, or the country would look flat
  const base = flats.map(([x, y, r]) => [x, y, r, high(meters(x, y))]);
  const lakes = TERRAIN.lakes.map((ring) => ({ ring, box: boxOf(ring), y: Math.min(...ring.map(([x, y]) => high(meters(x, y)))) - 0.02 }));
  const lakeAt = (x, y) => lakes.find((l) => x >= l.box[0] && x <= l.box[2] && y >= l.box[1] && y <= l.box[3] && inRing(l.ring, x, y));
  function heightAt(x, y) {
    let h = high(meters(x, y)), w = 0, to = 0;
    for (const [a, b, r, m] of base) { const dx = x - a, dy = y - b; if (Math.abs(dx) < r * 1.7 && Math.abs(dy) < r * 1.7) { const k = 1 - smooth(r * 0.75, r * 1.7, Math.hypot(dx, dy)); if (k > 0) { w += k; to += k * m; } } }
    if (w) h = lerp(h, to / w, Math.min(1, w));
    const l = lakeAt(x, y); return l ? l.y - 0.12 : h;
  }

  // ---------- The country ----------
  const S = coarse ? 5 : 2.5, X0 = Math.floor(BORDER_BOX[0]) - S * 2, Y0 = Math.floor(BORDER_BOX[1]) - S * 2, NX = Math.ceil((BORDER_BOX[2] - X0) / S) + 3, NY = Math.ceil((BORDER_BOX[3] - Y0) / S) + 3;
  const px = (i, j) => X0 + (i + (j % 2) * 0.5) * S, py = (j) => Y0 + j * S, inOut = new Float32Array(NX * NY), H = new Float32Array(NX * NY);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { inOut[j * NX + i] = inCountry(px(i, j), py(j)) ? 1 : -1; H[j * NX + i] = heightAt(px(i, j), py(j)); }
  // Next to the border: how far away it is, so the edge can be cut exactly there.
  const away = (x, y) => { let d = 1e9; for (let i = 0, j = BORDER.length - 1; i < BORDER.length; j = i++) { const [a, b] = BORDER[j], [c, e] = BORDER[i], ux = c - a, uy = e - b, t = clamp(((x - a) * ux + (y - b) * uy) / (ux * ux + uy * uy || 1)); d = Math.min(d, (x - a - ux * t) ** 2 + (y - b - uy * t) ** 2); } return Math.sqrt(d); };
  const sign0 = inOut.slice(); for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i, s = sign0[k]; if ([k - 1, k + 1, k - NX, k + NX, k - NX - 1, k - NX + 1, k + NX - 1, k + NX + 1].some((q) => sign0[q] !== s)) inOut[k] = s * Math.max(0.02, away(px(i, j), py(j))); }
  const pos = [], tri = [], wall = [];
  const add = (a, b, c) => { pos.push(...a, ...b, ...c); const x = (a[0] + b[0] + c[0]) / 3, y = (a[2] + b[2] + c[2]) / 3; tri.push([x, y, a, b, c]); };
  function cell(list) { // three corners: [x, height, y, inside]
    const inside = list.filter((p) => p[3] > 0).length; if (!inside) return; if (inside === 3) return add(...list);
    const out = [], cut = []; list.forEach((p, i) => { const q = list[(i + 1) % 3]; if (p[3] > 0) out.push(p); if ((p[3] > 0) !== (q[3] > 0)) { const t = p[3] / (p[3] - q[3]), m = [0, 1, 2].map((n) => lerp(p[n], q[n], t)); out.push(m); cut.push(m); } });
    for (let i = 2; i < out.length; i++) add(out[0], out[i - 1], out[i]); if (cut.length === 2) wall.push(cut);
  }
  for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const at = (a, b) => { const k = b * NX + a; return [px(a, b), H[k], py(b), inOut[k]]; }, a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); if (j % 2) { cell([a, c, d]); cell([a, d, b]); } else { cell([a, c, b]); cell([b, c, d]); } }
  const n = tri.length, P = new Float32Array(pos.length), from = new Float32Array(pos.length), to = new Float32Array(pos.length), wait = new Float32Array(pos.length / 3);
  // What each triangle is like: its province, how dry it is, how much forest, how steep.
  const facts = tri.map(([x, y, a, b, c], i) => {
    for (const [k, p] of [[0, a], [1, b], [2, c]]) { P[i * 9 + k * 3] = wx(p[0]); P[i * 9 + k * 3 + 1] = p[1]; P[i * 9 + k * 3 + 2] = wz(p[2]); }
    const m = meters(x, y), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const len = Math.hypot(nx, ny, nz) * (ny < 0 ? -1 : 1) || 1; nx /= len; ny /= len; nz /= len;
    const lon = (x + 2052.63) / 23.6235, lat = (1823.71 - y) / 34.5238, r = hash(Math.round(x * 3), Math.round(y * 3)), near = (a, b, p, q) => Math.exp(-(((lon - a) / p) ** 2) - ((lat - b) / q) ** 2);
    // Where it rains: the north, and the high Khangai, Khentii and Khuvsgul. Dry: the Gobi and the basin of the great lakes.
    const wet = clamp(smooth(43.6, 48.6, lat) + 0.3 * near(100, 47.4, 3, 0.9) + 0.22 * near(115.5, 47.5, 4, 1.5) - 0.85 * near(93.3, 48.7, 2.3, 1.5) - 0.3 * near(109, 45.6, 4, 1) + (r - 0.5) * 0.05 + (blot(x / 26, y / 20) - 0.5) * 0.34 + (m - 1500) / 9000);
    const wood = clamp((1.25 * near(100.2, 50.7, 2.6, 1.3) + near(101.4, 48.3, 3.2, 0.75) * 0.75 + 1.2 * near(108.6, 48.7, 2.3, 0.9) + 0.8 * near(104.6, 49.6, 2.6, 0.7) + 0.5 * near(97.8, 48.9, 1.6, 0.8)) * smooth(850, 1350, m) * (1 - smooth(2150, 2650, m)) * (0.6 + r * 0.7) - 0.12);
    return { x, y, m, r, blot: smooth(0.3, 0.75, blot(x / 17 + 9, y / 13)), wet, wood, prov: provinceAt(x, y), steep: 1 - Math.abs(ny), light: clamp(1 + (-nx * 0.95 - nz * 0.5) * 5.5, 0.55, 1.45) };
  });
  { let last = 'tuv'; for (const f of facts) f.prov = last = f.prov || last; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(from, 3)); geo.setAttribute('aTo', new THREE.BufferAttribute(to, 3)); geo.setAttribute('aWait', new THREE.BufferAttribute(wait, 1));
  geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  const U = { uT: { value: 9 }, uRip: { value: new THREE.Vector4(0, 0, 9, 0) }, uDug: { value: 0 }, uMine: { value: new THREE.Vector2(wx(mine[0]), wz(mine[1])) } }, PIT = 4.2;
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aTo; attribute float aWait; uniform float uT, uDug; uniform vec4 uRip; uniform vec2 uMine;')
      .replace('#include <color_vertex>', '#include <color_vertex>\nfloat kk = clamp((uT - aWait) / .6, 0., 1.); vColor.rgb = mix(color.rgb, aTo, kk * kk * (3. - 2. * kk));')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float rd = distance(position.xz, uRip.xy), rk = clamp((uRip.z - rd / 55.) / .4, 0., 1.); transformed.y += sin(rk * 3.1416) * uRip.w * exp(-rd / 16.);
        float md = distance(position.xz, uMine) / ${PIT.toFixed(1)}; if (md < 1.) transformed.y -= (.35 + floor((1. - md) * 5.) / 5.) * (.7 + uDug);`);
  };
  const land = new THREE.Mesh(geo, mat); land.castShadow = land.receiveShadow = true; land.frustumCulled = false; group.add(land);

  // ---------- The edge, the borders, the water and the neighbors ----------
  const flatMat = (o = {}) => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, ...o });
  const mesh = (p, c, m, size = 3) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, size)); const o = new THREE.Mesh(g, m); o.frustumCulled = false; group.add(o); return o; };
  { const p = [], c = [], top = C('#6a5648'), low = C('#0b1030'), DEEP = -3.4; for (const [a, b] of wall) { const A = [wx(a[0]), a[1], wz(a[2])], B = [wx(b[0]), b[1], wz(b[2])], shade = 0.7 + 0.5 * Math.abs(B[0] - A[0]) / (Math.hypot(B[0] - A[0], B[2] - A[2]) || 1); for (const [q, y, k] of [[A, A[1], top], [B, B[1], top], [B, DEEP, low], [A, A[1], top], [B, DEEP, low], [A, DEEP, low]]) { p.push(q[0], y, q[2]); c.push(k.r * shade, k.g * shade, k.b * shade); } } mesh(p, c, flatMat()); }
  // A band that follows the ground: rivers and borders.
  function band(p, points, width, lift, closed) {
    const path = []; for (let i = 0; i + 1 < points.length; i++) { const [a, b] = points[i], [c, d] = points[i + 1], k = Math.max(1, Math.round(Math.hypot(c - a, d - b) / 3)); for (let t = 0; t < k; t++) path.push([lerp(a, c, t / k), lerp(b, d, t / k)]); } path.push(points[points.length - 1]);
    const at = path.map(([x, y]) => [wx(x), heightAt(x, y) + lift, wz(y)]), side = at.map((q, i) => { const a = at[Math.max(0, i - 1)], b = at[Math.min(at.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1; return [-dz / l * width / 2, dx / l * width / 2]; });
    for (let i = 0; i + 1 < at.length; i++) { const [a, b] = [at[i], at[i + 1]], [s, t] = [side[i], side[i + 1]], A = [a[0] + s[0], a[1], a[2] + s[1]], B = [a[0] - s[0], a[1], a[2] - s[1]], D = [b[0] + t[0], b[1], b[2] + t[1]], E = [b[0] - t[0], b[1], b[2] - t[1]]; p.push(...A, ...B, ...D, ...B, ...E, ...D); }
  }
  const strip = (lines, width, lift, color, o = {}) => { const p = []; for (const l of lines) band(p, l, width, lift); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, ...o })); m.frustumCulled = false; m.renderOrder = 2; group.add(m); return m; };
  strip(TERRAIN.rivers, 0.3, 0.05, '#3f7fae');
  const owner = {}; for (const k in TERRAIN.provinces) for (const a of TERRAIN.provinces[k].arcs.flat()) (owner[a < 0 ? ~a : a] ||= []).push(TERRAIN.provinces[k].r);
  const between = TERRAIN.arcs.filter((_, i) => owner[i] && owner[i].length === 2 && owner[i][0] === owner[i][1]), regional = TERRAIN.arcs.filter((_, i) => owner[i] && owner[i].length === 2 && owner[i][0] !== owner[i][1]);
  const lines = strip(between, 0.16, 0.07, '#0b1030', { transparent: true, opacity: 0.34 }), thick = strip(regional, 0.26, 0.08, '#fff3dc', { transparent: true, opacity: 0.5 });
  strip([[...BORDER, BORDER[0]]], 0.34, 0.06, '#ffe9c4');
  const water = new THREE.MeshLambertMaterial({ color: '#2f7fb5', emissive: '#0d3a63', emissiveIntensity: 0.6 });
  for (const l of lakes) { const s = new THREE.Shape(l.ring.map(([x, y]) => new THREE.Vector2(wx(x), -wz(y)))), g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, water); m.position.y = l.y + 0.04; m.receiveShadow = true; m.frustumCulled = false; group.add(m); }
  { // Russia and China: the same real land, dark, so Mongolia stands out. It fades into the night.
    const W = TERRAIN.wide, p = [], c = [], low = C('#0d1338'), mid = C('#1d2660'), top = C('#4a4f94'), q = C('#000'), h = new Float32Array(W.w * W.h);
    for (let j = 0; j < W.h; j++) for (let i = 0; i < W.w; i++) { const x = W.x + i * W.step, y = W.y + j * W.step; h[j * W.w + i] = inCountry(x, y) ? -3.2 : Math.max(-3, high(wide[j * W.w + i]) - 1.7 - 1.4 * (1 - smooth(0, 26, away(x, y)))); }
    for (let j = 0; j < W.h - 1; j++) for (let i = 0; i < W.w - 1; i++) {
      const at = (a, b) => [W.x + a * W.step, h[b * W.w + a], W.y + b * W.step, wide[b * W.w + a]], a = at(i, j), b = at(i + 1, j), d = at(i, j + 1), e = at(i + 1, j + 1);
      for (const t of (i + j) % 2 ? [[a, d, e], [a, e, b]] : [[a, d, b], [b, d, e]]) {
        const m = (t[0][3] + t[1][3] + t[2][3]) / 3, slope = (t[0][1] + t[1][1] - 2 * t[2][1]) * 0.12 + (t[2][0] > t[0][0] ? 1 : -1) * (t[2][1] - t[0][1]) * 0.1, f = clamp(1 + slope, 0.55, 1.6); q.copy(low).lerp(mid, smooth(300, 1500, m)).lerp(top, smooth(1700, 4200, m) * 0.75);
        for (const v of t) { const edge = smooth(1, 0.42, Math.max(Math.abs(v[0] - 400) / 640, v[2] < 200 ? (200 - v[2]) / 330 : (v[2] - 200) / 300)); p.push(wx(v[0]), v[1], wz(v[2])); c.push(q.r * f, q.g * f, q.b * f, edge); }
      }
    }
    const m = mesh(p, c, flatMat({ transparent: true, depthWrite: true }), 4); m.renderOrder = -1;
  }

  // ---------- Colors ----------
  const K = Object.fromEntries(Object.entries({ snow: '#f4f6fc', forest: '#2f6150', forestBad: '#75705a', good: '#7f9a5c', mid: '#aeaa70', bad: '#a38762', sand: '#cbb081', sand2: '#b98d62', rock: '#8a7c78', rock2: '#6c6474', pit: '#a8523f', pit2: '#e08a4e' }).map(([k, v]) => [k, C(v)])), tmp = C('#000'), out = C('#000');
  // grass: how healthy each province's grass is, 0 to 1. on(province): true if it stays bright. layer: a color for a province, or null.
  function paint({ grass, snow = 0, on = () => true, layer = null, start = null, quick = false }) {
    if (U.uT.value > 2) from.set(to); else for (let i = 0; i < from.length; i++) { const k = clamp((U.uT.value - wait[(i / 3) | 0]) / 0.6); from[i] += (to[i] - from[i]) * k * k * (3 - 2 * k); }
    const map = layer && Object.fromEntries(Object.keys(TERRAIN.provinces).map((k) => [k, C(layer(k))]));
    for (let i = 0; i < n; i++) {
      const f = facts[i], g = clamp(grass[f.prov] - 0.22 + f.wet * 0.5), pit = 1 - Math.hypot(f.x - mine[0], f.y - mine[1]) / (PIT * 4.6);
      if (pit > 0) out.copy(K.pit).lerp(K.pit2, Math.floor(pit * 5) % 2 ? 0.75 : 0.1);
      else {
        g < 0.5 ? out.copy(K.bad).lerp(K.mid, g * 2) : out.copy(K.mid).lerp(K.good, g * 2 - 1);
        out.lerp(tmp.copy(K.sand).lerp(K.sand2, f.blot), smooth(0.4, 0.05, f.wet) * 0.9);
        out.lerp(tmp.copy(K.forestBad).lerp(K.forest, clamp(grass[f.prov] * 1.5)), f.wood * 0.9);
        out.lerp(f.r > 0.5 ? K.rock : K.rock2, clamp(smooth(2250, 2900, f.m) * 0.85 + smooth(0.1, 0.3, f.steep) * 0.4));
        out.lerp(K.snow, smooth(2950, 3350, f.m + f.r * 260));
        out.lerp(K.snow, snow * (0.74 + f.r * 0.2));
      }
      if (map) out.copy(map[f.prov]);
      out.multiplyScalar((0.96 + f.r * 0.08) * (map ? 0.72 + f.light * 0.42 : f.light) * (on(f.prov) ? 1 : 0.36));
      const w = quick || !start ? 0 : Math.hypot(f.x - start[0], f.y - start[1]) / 480; for (let v = 0; v < 3; v++) { const k = i * 9 + v * 3; to[k] = out.r; to[k + 1] = out.g; to[k + 2] = out.b; wait[i * 3 + v] = w; }
    }
    for (const a of ['color', 'aTo', 'aWait']) geo.attributes[a].needsUpdate = true; U.uT.value = quick ? 9 : 0;
    lines.material.opacity = map ? 0.75 : 0.34;
  }
  return {
    group, heightAt, paint, wooded: facts.filter((f) => f.wood > 0.42),
    // The floor of the mine, so the trucks stand on it.
    floor: (x, y) => { const d = Math.hypot(wx(x) - U.uMine.value.x, wz(y) - U.uMine.value.y) / PIT; return heightAt(x, y) - (d < 1 ? (0.35 + Math.floor((1 - d) * 5) / 5) * (0.7 + U.uDug.value) : 0); },
    ripple(x, y, high = 0.5) { U.uRip.value.set(wx(x), wz(y), 0, high); }, dig(v) { U.uDug.value = v; },
    // Returns true while something is still changing.
    tick(dt) { U.uT.value += dt; U.uRip.value.z += dt; return U.uT.value < 2.6 || U.uRip.value.z < 1.6; },
  };
}
