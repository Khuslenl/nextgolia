// THE 3D COUNTRY. The real land comes from terrain.js. The state of the game sets
// everything here: grass color, smog, the city, the mine, what is built and the weather.
// If a phone can't do 3D, makeWorld returns null and the flat
// map from map.js is shown instead.
const SCALE = 4.6; // map units in one 3D unit. A smaller number makes a bigger country with smaller buildings.
const BIG = 7 / SCALE; // how much bigger than the first map. Distances that were set by eye there are multiplied by it.
const wx = (x) => (x - 400) / SCALE, wz = (y) => (y - 205) / SCALE; // map units to 3D units

// Where things stand: the middle of each region, and the map position of each building slot.
// The short game uses the first few slots of each region, the Vision 2050 mode uses more.
// The towns are the real centers of the provinces (country/mongolia-land.js), and every place to build is in a real province.
const REGION_AT = { west: [172, 186], north: [356, 126], center: [476, 172], east: [628, 180], south: [446, 280] };
const SITES = {
  west: [[128, 186], [242, 236], [118, 112], [88, 150], [254, 184], [196, 254]],
  north: [[430, 110], [296, 124], [414, 144], [352, 168], [476, 106], [374, 130], [270, 100]],
  center: [[444, 162], [506, 166], [448, 190], [498, 194], [474, 142], [430, 178], [478, 204], [522, 180], [456, 208]],
  east: [[584, 182], [676, 178], [638, 226], [548, 170], [700, 150], [602, 224]],
  south: [[434, 326], [566, 266], [386, 222], [474, 256], [528, 312], [316, 246]],
};
const CITY = [473, 170], MINE = [472, 339];
// The railway from Russia to China, and the coal line in the south, are there from the start. The other two are built by the player.
const RAILS = [
  [[463, 84], [456, 92], [450, 116], [462, 137], [474, 171], [488, 192], [507, 223], [549, 274], [591, 315]],
  [[488, 192], [526, 196], [562, 194], [612, 184], [653, 168], [674, 122]],
  [[453, 122], [424, 136], [382, 158], [344, 187], [327, 226], [274, 232], [222, 220], [164, 204], [114, 170]],
  [[439, 316], [452, 336], [472, 354], [487, 360]],
];
const RAIL_TO = [null, 'east', 'west', null];
// Lines of power poles from the city, and the water pipe to the south.
const POLES = { west: [[456, 178], [375, 222], [327, 233], [222, 227], [118, 174]], east: [[492, 172], [562, 187], [653, 160]], south: [[472, 184], [458, 240], [414, 314]] };
const PIPE = [[376, 194], [418, 232], [440, 280], [440, 312]];
// Where the label of each railway, power line and pipe floats.
const LINE_AT = { 'rail-west': [274, 232], 'rail-east': [612, 184], 'grid-west': [290, 236], 'grid-east': [600, 176], 'grid-south': [452, 250], 'water-south': [418, 232] };
const TOWNS = Object.fromEntries(Object.entries(TERRAIN.provinces).filter(([k]) => k !== 'ub').map(([k, p]) => [k, p.town]));
// What the camera looks at: [map x, map y, half of the width that must fit].
const VIEWS = {
  all: [402, 204, 51, 30], plan: [402, 206, 51, 44], start: [410, 206, 56, 36], city: [476, 172, 12, 9], mine: [472, 334, 13, 9], steppe: [316, 254, 16, 11], camel: [338, 236, 14, 10],
  end: [420, 210, 55, 36], drought: [220, 220, 24, 14], border: [556, 290, 17, 12], trend: [240, 230, 18, 12],
  west: [168, 190, 21, 15], north: [372, 126, 20, 14], center: [476, 174, 13, 10], east: [632, 186, 19, 14], south: [440, 282, 25, 16],
};
const INK = { oxide: '#8e3f45', copper: '#cc7a43', yellow: '#dfa948', white: '#f1efea', dark: '#2c3247', steel: '#7486ad', steel2: '#b3b8c8', brick: '#b4533f', green: '#4a9272', blue: '#4775b5', wood: '#7b5d4c', fur: '#c9955c', cream: '#e6dccb', glass: '#8fc3dc' };
// The colors of the logo's arrow, from its start to its tip.
const DAWN = ['#cf3266', '#e54572', '#f45662', '#ff6854', '#ff7f4b', '#ff9746', '#ffb047', '#ffc93d', '#ffe98a'];
// The night sky: top, middle, and the glow at the horizon. Clean air gives a clear dawn.
const SKIES = {
  clean: ['#070b1c', '#101a3c', '#22305e'], dirty: ['#070b1c', '#1a1b38', '#383048'], dzud: ['#101a4a', '#3a56a8', '#a9c0e8'], blackout: ['#03061a', '#060a24', '#0c1238'], crash: ['#0a0e2a', '#24163e', '#5e2348'],
  boom: ['#0c1030', '#30234e', '#7c4a44'], drought: ['#120f2a', '#4a2c3a', '#a06a4c'], border: ['#0a0f2c', '#1f2752', '#4d517e'], trend: ['#0a0e30', '#2a2360', '#6b4a78'], video: ['#0a0e30', '#242b74', '#6e5a80'],
  dust: ['#2a1a26', '#6e4630', '#b98a5c'], flood: ['#0a1230', '#1f3260', '#4d6f9f'], fire: ['#140a1a', '#4a1c26', '#a5522f'], gray: ['#0a0f2c', '#232a50', '#4c4f78'],
};

// How the map is drawn, from prettiest to fastest. The game moves along this list by itself.
// px: most points drawn, in millions. dpr: sharpness. idle: pictures a second when nothing big moves.
const LOOKS = [
  { px: 2.6, dpr: 1.5, shade: true, idle: 30 }, { px: 1.5, dpr: 1.25, shade: true, idle: 30 }, { px: 1, dpr: 1, shade: false, idle: 24 },
  { px: 0.55, dpr: 0.8, shade: false, idle: 15 }, { px: 0.28, dpr: 0.6, shade: false, idle: 5 },
];
// level: where to start on that list. learned: called when the game settles on another place.
function makeWorld(canvas, level = 0, learned = () => {}) {
  let gl, weak = false;
  // Without a graphics chip, everything is drawn by the main processor. Start with the fastest look.
  { const probe = document.createElement('canvas').getContext('webgl2'), info = probe && probe.getExtension('WEBGL_debug_renderer_info');
    if (probe) { weak = /swiftshader|llvmpipe|software|basic render/i.test(String(probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER))); const lose = probe.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } }
  if (weak) level = LOOKS.length - 1;
  try { gl = new THREE.WebGLRenderer({ canvas, antialias: level < 3, alpha: true, powerPreference: 'high-performance' }); } catch { return null; }
  const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c);
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (t) => 1 - Math.pow(1 - t, 4);
  let still = false, calm = 0; // calm: pictures still to draw when nothing moves

  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 1, 400);
  gl.shadowMap.enabled = true; gl.shadowMap.type = 0; /* hard edges: far cheaper, and they suit the flat shapes */ gl.shadowMap.autoUpdate = false;
  const sky = new THREE.HemisphereLight('#dfe8ff', '#5a5470', 1.75), sun = new THREE.DirectionalLight('#ffe6c4', 2.9);
  sun.position.set(-52 * BIG, 46 * BIG, 30 * BIG); sun.castShadow = LOOKS[level].shade; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -64 * BIG, right: 64 * BIG, top: 48 * BIG, bottom: -48 * BIG, near: 1, far: 175 * BIG });
  sun.shadow.bias = -0.0007; sun.shadow.normalBias = 0.09;
  scene.add(sky, sun);

  // ---------- Making shapes ----------
  // Joins colored boxes, tubes and balls into one mesh. Each part: [shape, color, size, position, turn].
  const SHAPE = {
    box: (s) => new THREE.BoxGeometry(...s), tube: (s) => new THREE.CylinderGeometry(s[0], s[1], s[2], s[3] || 8),
    ball: (s) => new THREE.IcosahedronGeometry(s[0], s[1] === undefined ? 1 : s[1]), ring: (s) => new THREE.TorusGeometry(s[0], s[1], 5, 14),
    roof: (s) => { // a pitched roof: width, height, depth
      const [w, h, d] = s, a = w / 2, b = d / 2, g = new THREE.BufferGeometry();
      const p = [[-a, 0, b], [a, 0, b], [0, h, b], [a, 0, -b], [-a, 0, -b], [0, h, -b]], f = [0, 1, 2, 3, 4, 5, 1, 3, 5, 1, 5, 2, 4, 0, 2, 4, 2, 5];
      g.setAttribute('position', new THREE.Float32BufferAttribute(f.flatMap((i) => p[i]), 3)); return g;
    },
  };
  const paint = new THREE.MeshLambertMaterial({ vertexColors: true });
  function build(parts, material = paint) {
    const pos = [], col = [], v = V(0, 0, 0), e = new THREE.Euler();
    for (const [shape, color, size, at = [0, 0, 0], turn = [0, 0, 0]] of parts) {
      let g = SHAPE[shape](size); if (g.index) g = g.toNonIndexed();
      const a = g.attributes.position, c = C(INK[color] || color); e.set(...turn);
      for (let i = 0; i < a.count; i++) { const f = 0.86 + ((Math.floor(i / 3) * 0.618 + col.length * 0.0007) % 1) * 0.3; v.fromBufferAttribute(a, i).applyEuler(e); pos.push(v.x + at[0], v.y + at[1], v.z + at[2]); col.push(c.r * f, c.g * f, c.b * f); } // every triangle has its own shade
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, material); m.castShadow = m.receiveShadow = true; return m;
  }
  const group = (...items) => { const g = new THREE.Group(); g.add(...items); return g; };
  const gerParts = (x, z, s = 1, door = 'copper') => [['tube', 'white', [0.62 * s, 0.62 * s, 0.5 * s, 8], [x, 0.25 * s, z]], ['tube', 'blue', [0.7 * s, 0.7 * s, 0.09 * s, 8], [x, 0.5 * s, z]], ['tube', 'white', [0.16 * s, 0.68 * s, 0.36 * s, 8], [x, 0.71 * s, z]], ['tube', 'brick', [0.1 * s, 0.18 * s, 0.12 * s, 6], [x, 0.94 * s, z]], ['box', door, [0.26 * s, 0.38 * s, 0.1 * s], [x, 0.2 * s, z + 0.6 * s]]];
  const animal = (body, head, x, z, s, turn = 0) => {
    const c = Math.cos(turn), n = Math.sin(turn), at = (px, py, pz) => [x + (px * c + pz * n) * s, py * s, z + (pz * c - px * n) * s], t = [0, turn, 0];
    return [['box', body, [0.62 * s, 0.36 * s, 0.3 * s], at(0, 0.46, 0), t], ['box', head, [0.24 * s, 0.22 * s, 0.2 * s], at(0.42, 0.68, 0), t], ['box', head, [0.09 * s, 0.32 * s, 0.24 * s], at(0.22, 0.16, 0), t], ['box', head, [0.09 * s, 0.32 * s, 0.24 * s], at(-0.22, 0.16, 0), t]];
  };
  function camel(hat) {
    const c = 'fur', d = '#a56c34';
    return build([['box', c, [2.2, 0.9, 0.9], [0, 1.9, 0]], ['ball', d, [0.52], [-0.5, 2.5, 0]], ['ball', d, [0.52], [0.5, 2.5, 0]],
      ...[[-0.85, 0.3], [-0.85, -0.3], [0.85, 0.3], [0.85, -0.3]].map(([x, z]) => ['box', c, [0.24, 1.6, 0.24], [x, 0.8, z]]),
      ['box', c, [0.42, 1.6, 0.42], [1.4, 2.6, 0], [0, 0, -0.5]], ['box', c, [0.95, 0.5, 0.5], [2, 3.3, 0]], ['box', d, [0.3, 0.32, 0.52], [2.45, 3.2, 0]], ['box', 'dark', [0.08, 0.1, 0.54], [2.05, 3.4, 0]], ['box', d, [0.5, 0.14, 0.14], [-1.3, 1.9, 0], [0, 0, 0.9]],
      ...(hat ? [['tube', 'brick', [0.72, 0.72, 0.1, 12], [1.95, 3.62, 0]], ['tube', 'brick', [0.32, 0.4, 0.42, 10], [1.95, 3.86, 0]], ['tube', 'yellow', [0.42, 0.42, 0.1, 10], [1.95, 3.7, 0]]] : [])]);
  }
  const spinners = [], smokers = [];
  function turbine(x, z, h, s) {
    const g = group(build([['tube', 'white', [0.09, 0.17, h, 8], [0, h / 2, 0]], ['box', 'white', [0.3, 0.28, 0.6], [0, h, 0.05]]]));
    const b = build([0, 1, 2].flatMap((i) => { const a = i * Math.PI * 2 / 3; return [['box', 'white', [0.2, h * 0.52, 0.06], [Math.sin(a) * h * 0.27, Math.cos(a) * h * 0.27, 0], [0, 0, -a]], ['box', 'copper', [0.2, 0.3, 0.07], [Math.sin(a) * h * 0.5, Math.cos(a) * h * 0.5, 0], [0, 0, -a]]]; }));
    b.position.set(0, h, 0.42); b.castShadow = false; b.userData.speed = s; g.add(b); g.position.set(x, 0, z); return g;
  }
  const MODELS = {
    cashmere: () => group(build([['box', 'cream', [3.4, 1.3, 2.2], [-0.3, 0.65, 0]],
      ...[-1.45, -0.3, 0.85].flatMap((x) => [['roof', 'blue', [1.14, 0.6, 2.24], [x, 1.3, 0]]]), ...[-1.4, -0.6, 0.2, 0.9].map((x) => ['box', 'yellow', [0.42, 0.4, 0.06], [x, 0.75, 1.11]]),
      ['ball', 'white', [0.85, 1], [2, 0.8, 0.7]], ['ring', '#e4d3b4', [0.86, 0.07], [2, 0.8, 0.7], [0.5, 0.3, 0]], ['ring', '#e4d3b4', [0.86, 0.07], [2, 0.8, 0.7], [1.2, 0.9, 0]], ['tube', 'brick', [0.07, 0.07, 2.4, 6], [2.1, 1.3, 0.6], [0.3, 0, 0.6]],
      ...animal('white', 'cream', 2.2, -1, 1), ...animal('white', 'cream', -0.8, 1.9, 1, 2.6)])),
    copper: () => group(build([['box', 'steel', [2.6, 1.2, 2], [-0.4, 0.6, 0]], ['roof', 'dark', [2.8, 0.7, 2.1], [-0.4, 1.2, 0]], ['box', 'steel2', [1.2, 1.9, 1.4], [1.3, 0.95, 0.1]],
      ...[[-1, -0.6, 4], [0.1, -0.7, 4.8]].flatMap(([x, z, h]) => [['tube', 'white', [0.24, 0.38, h, 10], [x, h / 2, z]], ['tube', 'brick', [0.27, 0.29, 0.5, 10], [x, h - 0.5, z]], ['tube', 'brick', [0.3, 0.32, 0.4, 10], [x, h - 1.5, z]]]),
      ['box', '#ff8a2b', [1.5, 0.55, 0.08], [-0.5, 0.42, 1.01]], ...[0, 1, 2].map((i) => ['box', 'copper', [0.7, 0.2, 0.34], [1.3 + (i % 2) * 0.15, 0.12 + i * 0.22, 1.35]])])),
    meat: () => group(build([['box', 'brick', [2.4, 1.4, 1.8], [-0.4, 0.7, 0]], ['roof', 'white', [2.7, 0.9, 2], [-0.4, 1.4, 0]], ['box', 'white', [0.8, 0.95, 0.06], [-0.4, 0.5, 0.92]], ['box', 'brick', [0.1, 1.1, 0.08], [-0.4, 0.5, 0.94], [0, 0, 0.7]], ['tube', 'steel2', [0.55, 0.55, 2.2, 12], [1.4, 1.1, -0.3]], ['ball', 'steel2', [0.55, 1], [1.4, 2.2, -0.3]],
      ...animal(INK.wood, 'dark', 1.6, 1.2, 1.5, 0.3), ...animal('white', 'wood', -0.4, 2, 1.4, 2.9), ...[-2, -1, 0, 1, 2].map((x) => ['box', 'wood', [0.1, 0.5, 0.1], [x, 0.25, 2.9]]), ['box', 'wood', [4.1, 0.09, 0.07], [0, 0.4, 2.9]]])),
    wind: () => group(turbine(-1.2, 0, 4.6, 1.5), turbine(1.1, 0.7, 3.8, 1.9), turbine(0.3, -1.5, 5.2, 1.2)),
    refinery: () => group(build([['tube', 'white', [0.42, 0.42, 3.2, 10], [-1.4, 1.6, -0.4]], ['tube', 'steel2', [0.3, 0.3, 4.1, 10], [-0.5, 2.05, -0.5]], ['tube', 'brick', [0.44, 0.44, 0.3, 10], [-1.4, 2.5, -0.4]], ['tube', 'yellow', [0.32, 0.32, 0.3, 10], [-0.5, 3, -0.5]],
      ['tube', 'yellow', [0.95, 0.95, 1.1, 14], [1.1, 0.55, -0.5]], ['tube', 'white', [0.8, 0.8, 0.8, 14], [0.7, 0.4, 1.2]], ['tube', 'copper', [0.1, 0.1, 2.4, 6], [0.2, 0.9, -0.5], [0, 0, Math.PI / 2]], ['box', 'dark', [1.5, 0.7, 0.9], [-1.1, 0.35, 1]], ['tube', 'copper', [0.02, 0.2, 0.55, 6], [-0.5, 4.35, -0.5]]])),
    heating: () => group(build([[-1.2, 0.4, 'copper'], [0.5, -0.5, 'yellow'], [0.9, 1.3, 'copper'], [-0.8, -1.4, 'yellow']].flatMap(([x, z, c]) => [['box', 'white', [1.15, 0.9, 1], [x, 0.45, z]], ['roof', 'green', [1.4, 0.6, 1.2], [x, 0.9, z]], ...[-0.36, -0.12, 0.12, 0.36].map((i) => ['box', c, [0.13, 0.55, 0.12], [x + i, 0.4, z + 0.53]])]))),
    schools: () => group(build([['box', 'yellow', [3.6, 1.3, 1.4], [0, 0.65, 0]], ['box', 'cream', [1.2, 2.3, 1.6], [0, 1.15, 0.05]], ['roof', 'blue', [1.5, 0.8, 1.8], [0, 2.3, 0.05]], ['box', 'blue', [0.5, 0.8, 0.06], [0, 0.4, 0.87]], ['tube', 'blue', [0.32, 0.32, 0.08, 12], [0, 1.65, 0.86], [Math.PI / 2, 0, 0]], ...[-1.4, -0.95, 0.95, 1.4].map((x) => ['box', 'blue', [0.28, 0.5, 0.06], [x, 0.7, 0.71]]),
      ['tube', 'dark', [0.04, 0.04, 1.6, 5], [0, 3.7, 0]], ['box', 'brick', [0.8, 0.45, 0.05], [0.42, 4.2, 0]], ...[0, 1, 2, 3, 4, 5].map((i) => ['box', 'steel', [1.7, 0.36, 0.28], [2.1, 0.75, 1.4], [0, 0, i * Math.PI / 6]]), ['tube', 'white', [0.3, 0.3, 0.34, 10], [2.1, 0.75, 1.4], [Math.PI / 2, 0, 0]]])),
    tourism: () => { const c = camel(false); c.scale.setScalar(0.62); c.position.set(1.5, 0, 0.9); return group(build([...gerParts(-1.2, 0, 1.5, 'blue'), ...gerParts(0.6, -1.2, 1.4, 'copper'), ...gerParts(-0.2, 1.7, 1.1, 'yellow'), ['tube', 'dark', [0.04, 0.04, 1.9, 5], [-2.3, 0.95, 1]], ['box', 'yellow', [0.7, 0.4, 0.05], [-1.95, 1.7, 1]]]), c); },
    rail: () => group(build([['box', 'wood', [5, 0.12, 1.3], [0, 0.06, 0]], ['box', 'steel2', [5, 0.12, 0.12], [0, 0.18, 0.4]], ['box', 'steel2', [5, 0.12, 0.12], [0, 0.18, -0.4]]]), (() => { const t = engineCar(); t.scale.setScalar(1.5); t.position.set(0.9, 0.2, 0); const w = wagon(); w.scale.setScalar(1.5); w.position.set(-1.4, 0.2, 0); return group(t, w); })()),
  };
  const tree = (x, z, s = 1) => [['tube', 'wood', [0.08 * s, 0.1 * s, 0.6 * s, 5], [x, 0.3 * s, z]], ['tube', 'green', [0.02, 0.5 * s, 1.1 * s, 7], [x, 1.05 * s, z]], ['tube', '#3fa36c', [0.02, 0.36 * s, 0.8 * s, 7], [x, 1.55 * s, z]]];
  const fence = (w, z) => [...Array.from({ length: 6 }, (_, i) => ['box', 'wood', [0.1, 0.55, 0.1], [-w / 2 + i * w / 5, 0.27, z]]), ['box', 'wood', [w, 0.09, 0.07], [0, 0.42, z]]];
  Object.assign(MODELS, {
    solar: () => group(build([-1.1, 0.35, 1.8].flatMap((z) => [-1.5, 0, 1.5].flatMap((x) => [['box', 'blue', [1.35, 0.08, 1], [x, 0.75, z], [0.6, 0, 0]], ['box', 'glass', [1.2, 0.09, 0.06], [x, 0.77, z], [0.6, 0, 0]], ['box', 'steel2', [0.1, 0.7, 0.1], [x, 0.35, z]]])))),
    insulation: () => group(build([[-1.3, 0, 1.25], [0.9, -0.9, 1.1], [0.7, 1.4, 1.2]].flatMap(([x, z, k]) => [...gerParts(x, z, k * 1.2), ['tube', 'green', [0.68 * k * 1.2, 0.7 * k * 1.2, 0.36 * k * 1.2, 10], [x, 0.24 * k, z]], ['box', 'copper', [0.3 * k, 0.4 * k, 0.1], [x, 0.22 * k, z + 0.86 * k]]]))),
    pasture: () => group(build([...fence(4.4, 1.9), ...fence(4.4, -1.7), ['box', '#6fbf3a', [4.2, 0.12, 3.4], [0, 0.06, 0.1]], ...animal('white', 'cream', -1, 0.5, 1.2, 0.4), ...animal('white', 'dark', 1, -0.5, 1.2, 2), ...animal('white', 'cream', 0.6, 1.1, 1.1, 3)])),
    rescue: () => group(build([['box', 'white', [2.8, 1.2, 1.8], [-0.4, 0.6, 0]], ['box', 'brick', [2.9, 0.22, 1.9], [-0.4, 1.3, 0]], ['box', 'brick', [0.26, 0.9, 0.08], [-0.4, 0.7, 0.93]], ['box', 'brick', [0.9, 0.26, 0.08], [-0.4, 0.7, 0.93]], ['tube', 'yellow', [1, 1, 0.1, 16], [1.9, 0.07, 0.9]], ['box', 'dark', [0.5, 0.05, 0.12], [1.9, 0.14, 0.9]], ['box', 'brick', [0.8, 0.5, 1.3], [0.2, 0.4, 2]], ['box', 'glass', [0.7, 0.3, 0.3], [0.2, 0.6, 2.5]]])),
    office: () => group(build([['box', 'cream', [3.8, 0.3, 2.4], [0, 0.15, 0]], ['box', 'white', [3.2, 1.5, 1.6], [0, 1, -0.2]], ...[-1.3, -0.65, 0, 0.65, 1.3].map((x) => ['tube', 'cream', [0.13, 0.15, 1.5, 8], [x, 1.05, 0.85]]), ['roof', 'copper', [3.8, 0.8, 2.3], [0, 1.8, 0.1]], ['box', 'blue', [0.6, 0.95, 0.06], [0, 0.75, 0.62]]])),
    culture: () => group(build([['tube', 'cream', [2.1, 2.2, 0.25, 8], [0, 0.12, 0]], ['tube', 'white', [1.4, 1.5, 1.2, 8], [0, 0.85, 0]], ['tube', 'copper', [0.5, 1.9, 0.6, 8], [0, 1.7, 0]], ['tube', 'white', [0.7, 0.75, 0.6, 8], [0, 2.1, 0]], ['tube', 'copper', [0.1, 1, 0.55, 8], [0, 2.65, 0]], ['ball', 'yellow', [0.2], [0, 3.05, 0]], ['box', 'brick', [0.6, 0.85, 0.1], [0, 0.7, 1.4]]])),
    battery: () => group(build([['box', 'dark', [3.4, 1.4, 2], [-0.2, 0.7, 0]], ['box', 'copper', [3.45, 0.2, 2.05], [-0.2, 1.2, 0]], ...[-1.2, -0.2, 0.8].flatMap((x) => [['tube', 'green', [0.36, 0.36, 1.2, 12], [x, 2, 0]], ['tube', 'yellow', [0.37, 0.37, 0.3, 12], [x, 2.3, 0]], ['tube', 'steel2', [0.14, 0.14, 0.2, 8], [x, 2.7, 0]]]), ['box', 'yellow', [0.7, 0.8, 0.06], [-0.2, 0.5, 1.02]]])),
    greencity: () => group(build([[-1.5, -0.6, 2.4], [0, -1, 3.3], [1.4, -0.4, 2.7]].flatMap(([x, z, h]) => [['box', 'white', [1.1, h, 1.1], [x, h / 2, z]], ...Array.from({ length: Math.floor(h / 0.6) }, (_, i) => ['box', 'green', [1.18, 0.16, 1.18], [x, 0.5 + i * 0.6, z]])]).concat(tree(-1.7, 1.2, 0.9), tree(-0.5, 1.4), tree(0.7, 1.2, 0.9), tree(1.8, 1.4, 0.8)))),
    park: () => { const c = camel(false); c.scale.setScalar(0.45); c.position.set(0.2, 0.1, 1.3); return group(build([['box', '#6fbf3a', [4.4, 0.14, 3.8], [0, 0.07, 0]], ...tree(-1.7, -1.1, 1.3), ...tree(-0.6, -1.4, 1.1), ...tree(1.7, -1.2, 1.3), ...tree(-1.8, 0.6), ...gerParts(0.6, -0.4, 1.2, 'blue'), ['tube', 'lake', [0.7, 0.7, 0.16, 12], [1.6, 0.1, 0.9]]].map((q) => (q[1] === 'lake' ? [q[0], '#1d8fe0', ...q.slice(2)] : q))), c); },
    techpark: () => group(build([['tube', 'glass', [1.3, 1.5, 1, 14], [-0.9, 0.5, 0.3]], ['ball', 'glass', [1.3, 1], [-0.9, 0.9, 0.3]], ['box', 'steel', [1.3, 2.9, 1.2], [1.2, 1.45, -0.4]], ...[0.6, 1.2, 1.8, 2.4].map((y) => ['box', 'yellow', [1.34, 0.18, 1.24], [1.2, y, -0.4]]), ['tube', 'dark', [0.04, 0.04, 1.4, 5], [1.2, 3.5, -0.4]], ['ball', 'copper', [0.18], [1.2, 4.2, -0.4]]])),
    brand: () => group(build([['box', 'white', [3, 1.7, 1.6], [0, 0.85, -0.2]], ['box', 'brick', [3.2, 0.3, 0.7], [0, 1.75, 0.6]], ['box', 'glass', [2.4, 0.9, 0.06], [0, 0.65, 0.62]], ['box', 'copper', [0.7, 0.55, 0.25], [-0.6, 0.7, 0.75]], ['box', 'blue', [0.7, 0.55, 0.25], [0.5, 0.7, 0.75]], ['ball', 'yellow', [0.45, 1], [0, 2.4, 0]], ['ring', 'copper', [0.46, 0.06], [0, 2.4, 0], [0.5, 0.3, 0]]])),
    coldtrain: () => { const t = engineCar(); t.scale.setScalar(1.35); t.position.set(1.3, 0.1, 1.1); return group(build([['box', 'steel2', [3.4, 1.5, 1.7], [-0.2, 0.75, -0.7]], ['roof', 'blue', [3.6, 0.6, 1.9], [-0.2, 1.5, -0.7]], ['box', 'white', [1.7, 0.75, 0.75], [-1.2, 0.6, 1.1]], ['box', 'blue', [1.72, 0.14, 0.77], [-1.2, 0.7, 1.1]], ['box', 'steel', [5, 0.08, 0.9], [0, 0.04, 1.1]]]), t); },
    water: () => group(build([['tube', 'blue', [1, 1, 1, 12], [0, 2.4, 0]], ['tube', 'white', [0.1, 1.15, 0.5, 12], [0, 3.1, 0]], ...[[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].map(([x, z]) => ['box', 'steel', [0.14, 2, 0.14], [x, 1, z]]), ['box', 'blue', [2.2, 0.25, 0.25], [1.2, 0.3, 0]]])),
    grid: () => group(build([-1.6, 1.6].flatMap((x) => [['box', 'dark', [0.16, 3.2, 0.16], [x, 1.6, 0]], ['box', 'dark', [0.14, 0.12, 1.6], [x, 2.9, 0]]]).concat([-0.7, 0.7].map((z) => ['box', 'yellow', [3.4, 0.09, 0.09], [0, 2.95, z]])))),
  });
  // The Vision 2050 mode. First its buildings, then a small picture for each national project.
  const paper = (x, y, z, w, h, c = 'white') => ['box', c, [w, h, 0.08], [x, y, z]];
  Object.assign(MODELS, {
    hospital: () => group(build([['box', 'white', [3.4, 1.5, 1.7], [0, 0.75, 0]], ['box', 'cream', [1.5, 2.6, 1.8], [0, 1.3, 0]], ['box', 'blue', [3.5, 0.16, 1.8], [0, 1.5, 0]], ['box', 'brick', [0.28, 0.9, 0.08], [0, 1.95, 0.95]], ['box', 'brick', [0.9, 0.28, 0.08], [0, 1.95, 0.95]], ...[-1.35, -0.95, 0.95, 1.35].map((x) => ['box', 'glass', [0.26, 0.5, 0.06], [x, 0.8, 0.87]]), ['box', 'white', [1, 0.5, 0.5], [1.5, 0.35, 1.7]], ['box', 'brick', [1.02, 0.12, 0.52], [1.5, 0.35, 1.7]]])),
    housing: () => group(build([[-1.5, 0.2, 'copper', 2.2], [0, -0.3, 'yellow', 2.9], [1.5, 0.2, 'glass', 2.2]].flatMap(([x, z, c, h]) => [['box', 'white', [1.2, h, 1.2], [x, h / 2, z]], ['roof', c, [1.4, 0.6, 1.4], [x, h, z]], ...[0.6, 1.2, 1.8].flatMap((y) => [-0.3, 0.3].map((d) => ['box', c, [0.26, 0.32, 0.06], [x + d, y, z + 0.61]]))]).concat(tree(-0.8, 1.5, 0.7), tree(0.9, 1.6, 0.7)))),
    sports: () => group(build([['box', 'green', [4.4, 0.14, 2.8], [0, 0.07, 0.4]], ['box', 'white', [0.08, 0.16, 2.6], [0, 0.08, 0.4]], ['tube', 'white', [0.55, 0.55, 0.16, 14], [0, 0.081, 0.4]], ['tube', 'green', [0.47, 0.47, 0.17, 14], [0, 0.082, 0.4]], ...[-2, 2].flatMap((x) => [['box', 'white', [0.08, 0.8, 0.08], [x, 0.4, -0.1]], ['box', 'white', [0.08, 0.8, 0.08], [x, 0.4, 0.9]], ['box', 'white', [0.08, 0.08, 1.1], [x, 0.8, 0.4]]]), ...[0, 1, 2].map((i) => ['box', ['copper', 'yellow', 'brick'][i], [4, 0.36, 0.4], [0, 0.2 + i * 0.34, -1.3 - i * 0.4]]), ['ball', 'copper', [0.3], [0.8, 0.42, 1]]])),
    farm: () => group(build([-1.4, 0, 1.4].flatMap((x) => [['tube', 'glass', [0.62, 0.62, 2.8, 8], [x, 0.4, 0], [Math.PI / 2, 0, 0]], ['box', 'white', [0.1, 0.1, 2.9], [x, 1.02, 0]], ['box', 'green', [0.8, 0.5, 0.1], [x, 0.3, 1.42]]]).concat([-1.6, -0.5, 0.6, 1.7].flatMap((x) => [['box', 'wood', [0.8, 0.12, 0.5], [x, 0.06, 2.1]], ['ball', 'green', [0.2], [x - 0.2, 0.24, 2.1]], ['ball', 'brick', [0.17], [x + 0.2, 0.22, 2.1]]])))),
    port: () => group(build([['box', 'steel2', [4.4, 0.12, 3], [0, 0.06, 0.2]], ...[[-1.4, 0.35, 0.9, 'copper'], [-1.4, 0.9, 0.9, 'blue'], [-0.1, 0.35, 0.9, 'green'], [-0.1, 0.35, 0, 'yellow'], [-1.4, 0.35, 0, 'brick'], [-1.4, 0.9, 0, 'yellow']].map(([x, y, z, c]) => ['box', c, [1.2, 0.5, 0.6], [x, y, z]]), ['box', 'yellow', [0.16, 2.8, 0.16], [1.1, 1.4, 1.2]], ['box', 'yellow', [0.16, 2.8, 0.16], [1.1, 1.4, -0.8]], ['box', 'yellow', [3.8, 0.18, 0.18], [-0.1, 2.8, 0.2]], ['box', 'dark', [0.05, 0.9, 0.05], [-0.4, 2.3, 0.2]], ['box', 'copper', [1, 0.4, 0.5], [-0.4, 1.75, 0.2]]])),
    guard: () => group(build([['box', 'steel', [2.4, 1, 1.4], [-0.7, 0.5, 0]], ['roof', 'green', [2.7, 0.6, 1.7], [-0.7, 1, 0]], ...[[1.1, -0.3], [1.7, -0.3], [1.1, 0.3], [1.7, 0.3]].map(([x, z]) => ['box', 'wood', [0.1, 2, 0.1], [x, 1, z]]), ['box', 'cream', [1, 0.7, 1], [1.4, 2.2, 0]], ['roof', 'green', [1.2, 0.5, 1.2], [1.4, 2.55, 0]], ['tube', 'dark', [0.04, 0.04, 2.6, 5], [-2.1, 1.3, 1.1]], ['box', 'brick', [0.8, 0.45, 0.05], [-1.7, 2.3, 1.1]], ...fence(4.6, 1.8)])),
    reservoir: () => group(build([['tube', 'blue', [1.9, 1.9, 0.4, 8], [0, 0.3, -0.4]], ['tube', 'glass', [1.6, 1.6, 0.44, 8], [0, 0.31, -0.4]], ['box', 'cream', [4.4, 1.2, 0.5], [0, 0.6, 1.3]], ...[-1.2, 0, 1.2].map((x) => ['box', 'glass', [0.4, 1, 0.12], [x, 0.5, 1.6]]), ...[-1.8, -0.6, 0.6, 1.8].map((x) => ['box', 'white', [0.3, 1.6, 0.7], [x, 0.8, 1.35]]), ...tree(-2, -1.4, 0.8), ...tree(2, -1.3, 0.9)])),
    satellite: () => group(build([[-1.7, -0.8, 2.2, 'blue'], [-0.6, -1.1, 3.4, 'glass'], [0.6, -1, 2.8, 'copper'], [1.7, -0.7, 2, 'yellow'], [-1.2, 0.5, 1.5, 'copper'], [1.2, 0.6, 1.7, 'blue']].flatMap(([x, z, h, c]) => [['box', 'white', [0.85, h, 0.85], [x, h / 2, z]], ...Array.from({ length: Math.floor(h / 0.5) }, (_, i) => ['box', c, [0.89, 0.2, 0.89], [x, 0.35 + i * 0.5, z]])]).concat([['tube', 'dark', [2.4, 2.4, 0.06, 16], [0, 0.03, 0]], ['tube', 'green', [2.1, 2.1, 0.08, 16], [0, 0.04, 0]]], tree(0, 0.9, 0.9), tree(-0.2, 1.7, 0.7)))),
    script: () => group(build([['box', 'wood', [0.3, 3, 0.3], [-1.4, 1.5, 0]], ['box', 'wood', [0.3, 3, 0.3], [1.4, 1.5, 0]], ['box', 'cream', [2.6, 2.7, 0.14], [0, 1.6, 0]], ...[-0.8, 0, 0.8].flatMap((x, i) => [['box', 'dark', [0.13, 2.1, 0.08], [x, 1.6, 0.1]], ...[0, 1, 2, 3].map((k) => ['box', 'dark', [0.34, 0.12, 0.08], [x + (k % 2 ? 0.14 : -0.14), 0.9 + k * 0.46 + i * 0.06, 0.1], [0, 0, k % 2 ? 0.5 : -0.5]])])])),
    research: () => group(build([['box', 'brick', [2.6, 0.5, 1.8], [0, 0.25, 0]], ['box', 'blue', [2.4, 0.5, 1.7], [0.1, 0.75, 0], [0, 0.15, 0]], ['box', 'yellow', [2.5, 0.5, 1.7], [-0.05, 1.25, 0], [0, -0.12, 0]], ['tube', 'copper', [0.1, 0.1, 1.2, 8], [0.7, 2.1, 0], [0, 0, 0.5]], ['ring', 'copper', [0.6, 0.11], [0.1, 2.8, 0], [0, 0, 0]], ['tube', 'glass', [0.52, 0.52, 0.06, 14], [0.1, 2.8, 0], [Math.PI / 2, 0, 0]]])),
    diaspora: () => group(build([['ball', 'blue', [1.3, 1], [0, 1.4, 0]], ['ball', 'green', [0.75, 0], [-0.5, 1.7, 0.75]], ['ball', 'green', [0.6, 0], [0.7, 1, 0.8]], ['ring', 'yellow', [1.9, 0.06], [0, 1.4, 0], [1.2, 0.3, 0]], ['box', 'white', [1.1, 0.24, 0.24], [1.3, 2.5, 0.8], [0, 0, 0.5]], ['box', 'copper', [0.3, 0.08, 1.2], [1.3, 2.5, 0.8], [0, 0, 0.5]], ['box', 'copper', [0.1, 0.4, 0.08], [0.85, 2.45, 0.8], [0, 0, 0.5]]])),
    kinder: () => group(build([['box', 'yellow', [2.8, 1.1, 1.6], [0, 0.55, -0.4]], ['roof', 'brick', [3.1, 0.8, 1.9], [0, 1.1, -0.4]], ...[-0.9, 0.9].map((x) => ['box', 'glass', [0.5, 0.5, 0.06], [x, 0.6, 0.42]]), ['box', 'blue', [0.5, 0.8, 0.06], [0, 0.4, 0.42]], ['box', 'green', [0.6, 0.6, 0.6], [-1.3, 0.3, 1.3]], ['box', 'copper', [0.6, 0.6, 0.6], [-0.6, 0.3, 1.4], [0, 0.4, 0]], ['box', 'blue', [0.6, 0.6, 0.6], [-0.95, 0.9, 1.35], [0, 0.2, 0]], ['ball', 'brick', [0.38], [1.2, 0.38, 1.3]]])),
    startup: () => group(build([['tube', 'white', [0.55, 0.7, 1.9, 8], [0, 1.7, 0]], ['tube', 'copper', [0.02, 0.55, 0.9, 8], [0, 3.1, 0]], ['tube', 'glass', [0.26, 0.26, 0.1, 10], [0, 2.1, 0.58], [Math.PI / 2, 0, 0]], ...[0, 2.1, 4.2].map((a) => ['box', 'blue', [0.12, 0.9, 0.7], [Math.sin(a) * 0.8, 1, Math.cos(a) * 0.8], [0, a, 0]]), ['tube', 'yellow', [0.45, 0.05, 0.8, 8], [0, 0.4, 0]]])),
    loans: () => group(build([...[0, 1, 2, 3].map((i) => ['tube', i % 2 ? 'copper' : 'yellow', [0.7, 0.7, 0.3, 14], [-1, 0.15 + i * 0.32, 0.5]]), ...[0, 1].map((i) => ['tube', i % 2 ? 'copper' : 'yellow', [0.7, 0.7, 0.3, 14], [0.6, 0.15 + i * 0.32, 0.9]]), ['box', 'white', [1.4, 1, 1.1], [0.9, 0.5, -0.8]], ['roof', 'brick', [1.7, 0.7, 1.4], [0.9, 1, -0.8]], ['box', 'blue', [0.35, 0.6, 0.06], [0.9, 0.3, -0.22]]])),
    missions: () => group(build([['box', 'white', [2.6, 1.3, 1.5], [0, 0.65, -0.3]], ['box', 'dark', [2.8, 0.14, 1.7], [0, 1.37, -0.3]], ['box', 'glass', [2.1, 0.5, 0.06], [0, 0.8, 0.47]], ['ball', 'blue', [0.62, 1], [0, 2.1, -0.3]], ['tube', 'yellow', [0.75, 0.75, 0.06, 16], [0, 2.1, -0.3], [0.4, 0, 0.3]],
      ...['copper', 'yellow', 'green'].flatMap((c, i) => [['tube', 'steel2', [0.04, 0.04, 2.3, 6], [-1.7 + i * 1.7, 1.15, 1.1]], ['box', c, [0.75, 0.42, 0.04], [-1.3 + i * 1.7, 2.05, 1.1]]])])),
    exchange: () => group(build([['box', 'dark', [4, 0.2, 1.8], [0, 0.1, 0]], ...[0.8, 1.3, 1.1, 2, 2.7].map((h, i) => ['box', ['blue', 'glass', 'green', 'yellow', 'copper'][i], [0.55, h, 0.7], [-1.5 + i * 0.75, 0.2 + h / 2, 0]]), ['box', 'white', [3.4, 0.12, 0.12], [-0.1, 2.4, 0.6], [0, 0, 0.5]], ['tube', 'white', [0.01, 0.3, 0.5, 4], [1.5, 3.3, 0.6], [0, 0, -1.07]]])),
    fund: () => group(build([['box', 'steel', [2.8, 2.3, 1.6], [0, 1.15, -0.2]], ['box', 'steel2', [2.4, 1.9, 0.1], [0, 1.15, 0.64]], ['tube', 'yellow', [0.6, 0.6, 0.16, 8], [0, 1.2, 0.75], [Math.PI / 2, 0, 0]], ...[0, 1, 2].map((i) => ['box', 'yellow', [0.1, 1.5, 0.1], [0, 1.2, 0.86], [0, 0, i * Math.PI / 3]]), ...[-1.4, -0.6, 0.2, 1, 1.6].map((x, i) => ['box', i % 2 ? 'copper' : 'yellow', [0.65, 0.28, 0.4], [x, 0.14, 1.4]])])),
    emongolia: () => group(build([['box', 'dark', [1.7, 3, 0.24], [0, 1.6, 0], [-0.12, 0, 0]], ['box', 'glass', [1.45, 2.5, 0.1], [0, 1.62, 0.12], [-0.12, 0, 0]], ...[0, 1, 2].flatMap((i) => [0, 1].map((j) => ['box', ['copper', 'yellow', 'green', 'blue', 'brick', 'white'][i * 2 + j], [0.46, 0.46, 0.1], [-0.32 + j * 0.64, 0.95 + i * 0.66, 0.26 - (0.95 + i * 0.66 - 1.6) * 0.12], [-0.12, 0, 0]]))])),
    civil: () => group(build([['box', 'wood', [3, 0.16, 1.2], [0, 1, 0]], ['box', 'wood', [0.16, 1, 1.1], [-1.3, 0.5, 0]], ['box', 'wood', [0.16, 1, 1.1], [1.3, 0.5, 0]], paper(-0.8, 1.5, -0.1, 0.7, 0.9), ['box', 'dark', [1.1, 0.7, 0.08], [0.5, 1.5, 0]], ['box', 'glass', [0.95, 0.55, 0.09], [0.5, 1.5, 0.02]], ['tube', 'brick', [0.24, 0.24, 0.3, 10], [-0.2, 1.24, 0.3]], ['ball', 'cream', [0.36, 1], [0, 2.5, -0.9]], ['tube', 'blue', [0.35, 0.65, 0.9, 8], [0, 1.8, -0.9]]])),
    justice: () => group(build([['tube', 'cream', [0.9, 1.1, 0.3, 8], [0, 0.15, 0]], ['tube', 'yellow', [0.1, 0.16, 2.8, 8], [0, 1.6, 0]], ['box', 'yellow', [3.2, 0.12, 0.12], [0, 2.8, 0]], ...[-1.5, 1.5].flatMap((x) => [['box', 'cream', [0.04, 1, 0.04], [x, 2.3, 0]], ['tube', 'copper', [0.65, 0.35, 0.25, 10], [x, 1.7, 0]]]), ['ball', 'copper', [0.24], [0, 3.05, 0]]])),
    cyber: () => group(build([['box', 'yellow', [2.3, 1.7, 0.9], [0, 0.95, 0]], ['ring', 'steel2', [0.75, 0.17], [0, 1.9, 0]], ['tube', 'dark', [0.26, 0.26, 0.1, 10], [0, 1.1, 0.46], [Math.PI / 2, 0, 0]], ['box', 'dark', [0.16, 0.55, 0.1], [0, 0.8, 0.46]], ...[-1.6, 1.6].flatMap((x) => [['box', 'dark', [0.6, 1.7, 0.8], [x, 0.85, -0.2]], ...[0.4, 0.8, 1.2].map((y) => ['box', 'glass', [0.46, 0.1, 0.06], [x, y, 0.22]])])])),
    restore: () => group(build([['tube', 'oxide', [2.1, 1.7, 0.35, 8], [0, 0.17, 0]], ['tube', 'copper', [1.6, 1.3, 0.38, 8], [0, 0.19, 0]], ['tube', 'green', [1.1, 0.9, 0.42, 8], [0, 0.21, 0]], ...tree(0, 0, 1.4), ...tree(-1, 0.6, 0.8), ...tree(1, 0.5, 0.9), ...tree(0.3, 1.1, 0.7)])),
    buses: () => group(build([['box', 'green', [3.4, 1.2, 1.2], [0, 0.95, 0]], ['box', 'glass', [3.1, 0.5, 1.24], [0, 1.15, 0]], ['box', 'white', [3.42, 0.12, 1.22], [0, 1.6, 0]], ['box', 'glass', [0.06, 0.6, 1], [1.71, 1.1, 0]], ...[-1.1, 1.1].flatMap((x) => [0.6, -0.6].map((z) => ['tube', 'dark', [0.32, 0.32, 0.2, 10], [x, 0.32, z], [Math.PI / 2, 0, 0]])), ['box', 'yellow', [0.7, 0.16, 0.5], [-0.8, 1.75, 0]]])),
  });
  // Wild animals, found on the map where the land is healthy. Four legs, a body, a head and what makes each one special.
  const legs = (c, x, z, h, w = 0.2) => [[x, z], [x, -z], [-x, z], [-x, -z]].map(([a, b]) => ['box', c, [w, h, w], [a, h / 2, b]]);
  const WILD = {
    leopard: () => build([...legs('#d9d4ea', 0.9, 0.3, 0.8, 0.26), ['box', '#ece8f8', [2.4, 0.85, 0.85], [0, 1.1, 0]], ['box', '#ffffff', [0.8, 0.75, 0.8], [1.5, 1.5, 0]], ['box', '#c9bfe6', [0.35, 0.32, 0.45], [1.95, 1.35, 0]], ...[0.25, -0.25].flatMap((z) => [['box', '#5a4a86', [0.2, 0.25, 0.16], [1.35, 1.95, z * 1.1]], ['box', 'dark', [0.06, 0.12, 0.12], [1.92, 1.62, z]]]),
      ['tube', '#ece8f8', [0.2, 0.24, 1.7, 7], [-1.8, 1.45, 0], [0, 0, 0.95]], ['ball', '#5a4a86', [0.26, 0], [-2.5, 1.95, 0]], ...[[-0.8, 0.2], [-0.3, -0.2], [0.2, 0.22], [0.7, -0.18]].flatMap(([x, z]) => [['box', '#5a4a86', [0.26, 0.05, 0.22], [x, 1.54, z]], ['box', '#5a4a86', [0.24, 0.22, 0.05], [x + 0.1, 1.2, 0.44]]])]),
    saiga: () => build([...legs('#e6c79a', 0.75, 0.26, 1.1, 0.16), ['box', '#ffd9a0', [2, 0.85, 0.75], [0, 1.45, 0]], ['box', '#ffe9c4', [1.7, 0.2, 0.6], [0, 1, 0]], ['box', '#ffd9a0', [0.42, 0.9, 0.42], [1.05, 1.95, 0], [0, 0, -0.45]], ['box', '#ffd9a0', [0.75, 0.55, 0.5], [1.45, 2.4, 0]], ['tube', '#d99a6a', [0.2, 0.32, 0.55, 7], [1.95, 2.15, 0], [0, 0, 0.5]], ['box', 'dark', [0.08, 0.12, 0.54], [1.5, 2.5, 0]], ...[0.16, -0.16].map((z) => ['tube', 'copper', [0.03, 0.1, 1, 6], [1.2, 3.1, z], [0, 0, 0.18]])]),
    taimen: () => build([['tube', 'blue', [2, 2, 0.18, 10], [0, 0.09, 0]], ['tube', 'glass', [1.6, 1.6, 0.2, 10], [0, 0.1, 0]], ['tube', '#c8483a', [0.55, 0.42, 1.6, 8], [0.25, 1.45, 0], [0, 0, -1]], ['tube', '#a83a4e', [0.42, 0.14, 1, 8], [-0.85, 0.75, 0], [0, 0, -1]], ['tube', '#8f8ae0', [0.12, 0.55, 0.85, 8], [1.25, 2.1, 0], [0, 0, -1]], ['box', '#ff7a5c', [0.14, 1.05, 0.16], [-1.35, 0.5, 0], [0, 0, 0.5]], ['box', '#ff7a5c', [0.75, 0.42, 0.12], [0, 1.95, 0], [0, 0, 0.55]], ...[0.38, -0.38].map((z) => ['box', '#ffffff', [0.18, 0.18, 0.1], [1.15, 2.2, z]]), ...[0.44, -0.44].map((z) => ['box', 'dark', [0.09, 0.1, 0.1], [1.17, 2.2, z]])]),
    takhi: () => build([...legs('#5a3a3a', 0.8, 0.28, 1.1, 0.22), ['box', '#e0a35a', [2.2, 1, 0.9], [0, 1.55, 0]], ['box', '#f6dcae', [1.8, 0.2, 0.75], [0, 1.05, 0]], ['box', '#e0a35a', [0.6, 1.3, 0.55], [1.15, 2.2, 0], [0, 0, -0.55]], ['box', '#e0a35a', [1, 0.55, 0.5], [1.75, 2.7, 0], [0, 0, -0.3]], ['box', '#ffffff', [0.3, 0.42, 0.52], [2.2, 2.55, 0], [0, 0, -0.3]], ['box', '#3a2030', [0.9, 0.42, 0.18], [1, 2.75, 0], [0, 0, 0.95]], ['box', '#3a2030', [0.24, 1.2, 0.24], [-1.25, 1.35, 0], [0, 0, -0.3]]]),
    gazelle: () => build([...legs('#ffe0b0', 0.65, 0.22, 1.2, 0.13), ['box', '#f0a860', [1.8, 0.7, 0.6], [0, 1.5, 0]], ['box', '#ffffff', [1.6, 0.22, 0.5], [0, 1.12, 0]], ['ball', '#ffffff', [0.33, 0], [-0.95, 1.55, 0]], ['box', '#f0a860', [0.32, 0.95, 0.32], [0.95, 2.05, 0], [0, 0, -0.35]], ['box', '#f0a860', [0.65, 0.42, 0.38], [1.35, 2.55, 0]], ['box', 'dark', [0.07, 0.1, 0.42], [1.4, 2.62, 0]], ...[0.13, -0.13].map((z) => ['tube', '#3a2a5a', [0.03, 0.09, 0.75, 6], [1.1, 3.05, z], [0, 0, 0.35]])]),
    camel: () => { const c = camel(false); c.scale.setScalar(0.92); return group(c); },
    bear: () => build([...legs('#7a4a3a', 0.85, 0.4, 0.85, 0.42), ['box', '#a8683f', [2.3, 1.3, 1.25], [0, 1.4, 0]], ['ball', '#b87848', [0.72, 1], [0.6, 1.9, 0]], ['box', '#a8683f', [0.95, 0.9, 0.95], [1.5, 1.85, 0]], ['box', '#e8c79a', [0.45, 0.42, 0.5], [2.1, 1.65, 0]], ['box', 'dark', [0.14, 0.16, 0.24], [2.33, 1.78, 0]], ...[0.4, -0.4].flatMap((z) => [['ball', '#7a4a3a', [0.22, 0], [1.35, 2.42, z]], ['box', 'dark', [0.06, 0.13, 0.13], [1.99, 2.05, z * 0.55]]])]),
  };
  function engineCar() { return build([['box', 'yellow', [1.3, 0.55, 0.6], [0, 0.42, 0]], ['box', 'blue', [0.5, 0.45, 0.62], [-0.38, 0.86, 0]], ['box', 'glass', [0.3, 0.22, 0.64], [-0.36, 0.92, 0]], ['box', 'dark', [1.3, 0.16, 0.5], [0, 0.1, 0]], ['box', 'brick', [0.12, 0.3, 0.62], [0.65, 0.3, 0]]]); }
  function wagon() { return build([['box', 'copper', [1.25, 0.5, 0.58], [0, 0.42, 0]], ['box', 'dark', [1.25, 0.16, 0.46], [0, 0.1, 0]], ['box', 'oxide', [1.05, 0.12, 0.42], [0, 0.68, 0]]]); }
  function scaffold() { // a building site, shown until a project is ready
    const p = []; for (const x of [-1.3, 0, 1.3]) for (const z of [-1, 1]) p.push(['box', 'yellow', [0.12, 2.2, 0.12], [x, 1.1, z]]);
    for (const y of [0.7, 1.45, 2.2]) for (const z of [-1, 1]) p.push(['box', 'yellow', [2.8, 0.1, 0.1], [0, y, z]]);
    p.push(['box', 'wood', [2.6, 0.08, 2], [0, 0.74, 0]], ['box', 'cream', [2, 0.5, 1.6], [0, 0.25, 0]], ['box', 'copper', [0.2, 5, 0.2], [1.9, 2.5, -0.9]], ['box', 'copper', [4.2, 0.18, 0.18], [0.6, 4.9, -0.9]], ['box', 'dark', [0.05, 1.6, 0.05], [-1, 4.1, -0.9]], ['box', 'dark', [0.5, 0.35, 0.5], [-1, 3.2, -0.9]], ['box', 'dark', [0.6, 0.5, 0.5], [2.5, 4.7, -0.9]]);
    return build(p);
  }

  // ---------- The land ----------
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const flats = [[...CITY, 17], [...MINE, 24], ...Object.values(SITES).flat().map(([x, y]) => [x, y, 9]), ...Object.values(TOWNS).map(([x, y]) => [x, y, 7])];
  const country = makeLand({ flats, mine: MINE, coarse: level >= 3, wx, wz }), { heightAt } = country; scene.add(country.group);
  const regionAt = (x, y) => { const k = provinceAt(x, y); return k && TERRAIN.provinces[k].r; };
  // Railways follow the ground.
  const curves = RAILS.map((r) => { const flat = new THREE.CatmullRomCurve3(r.map(([x, y]) => V(wx(x), 0, wz(y)))), pts = flat.getSpacedPoints(Math.round(flat.getLength() / 1.6)); pts.forEach((p) => { p.y = heightAt(p.x * SCALE + 400, p.z * SCALE + 205); }); for (let n = 0; n < 3; n++) pts.forEach((p, i) => { if (i && i < pts.length - 1) p.y = Math.max(p.y, (pts[i - 1].y + pts[i + 1].y) / 2); }); return new THREE.CatmullRomCurve3(pts); });
  const M = new THREE.Matrix4(), tmp = C('#fff');

  // ---------- The city, the mine, the rails and the animals ----------
  const put = (obj, x, y, lift = 0) => { obj.position.set(wx(x), heightAt(x, y) + lift, wz(y)); scene.add(obj); return obj; };
  const windows = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (hash(i, j + 3) > 0.3) { g.fillStyle = hash(j, i) > 0.5 ? '#ffd45a' : '#ffb03a'; g.fillRect(i * 8 + 2, j * 8 + 2, 4, 5); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const towers = [];
  // Streets with room for the two landmarks and the building places. The middle is built first.
  const taken = [[3, 1, 4.5], [-8, 6, 5], ...SITES.center.map(([x, y]) => [x - CITY[0], y - CITY[1], 10])], spots = [];
  for (let i = -5; i <= 5; i++) for (let j = -3; j <= 3; j++) { const x = i * 3.5 + (j % 2) * 0.9, z = j * 3.5; if ((x / 17.5) ** 2 + (z / 10.5) ** 2 < 1 && !taken.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) spots.push([x, z, 1.1 + hash(i, j) * 1.5 + 1.1 * Math.exp(-((x / 8) ** 2)), Math.hypot(x, z * 1.4) + hash(j, i) * 5]); }
  spots.sort((a, b) => a[3] - b[3]);
  const shades = ['#d6d0c8', '#8fa0bd', '#c78e6c', '#a9adc4', '#7d97b5', '#ece8e2'];
  spots.forEach(([x, z, h], i) => {
    const g = new THREE.BoxGeometry(0.52, h, 0.52); g.translate(0, h / 2, 0); const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * (k >= 8 && k < 16 ? 0 : 0.75), uv.getY(k) * (k >= 8 && k < 16 ? 0 : h * 0.8));
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: shades[i % 6], emissive: '#ffffff', emissiveMap: windows, emissiveIntensity: 0.6 })); m.castShadow = m.receiveShadow = true;
    put(m, CITY[0] + x, CITY[1] + z); m.userData = { at: i / spots.length, grow: 0, to: 0 }; towers.push(m);
  });
  // The two landmarks from the logo: the glass sail and the temple.
  function sail() {
    const rows = [[-1.48, -0.25, 0], [-1.43, -0.23, 1.24], [-1.28, -0.15, 2.48], [-1, 0, 3.72], [-0.52, 0.23, 4.96], [0.1, 0.4, 5.9]], colors = ['#3d5f8c', '#4c79a6', '#6496ba', '#82b2cc', '#b3d6dc'], pos = [], col = [];
    const face = (hex, f, ...q) => { const c = C(hex); for (const v of q) { pos.push(...v); col.push(c.r * f, c.g * f, c.b * f); } };
    for (let i = 0; i < 5; i++) { const [a, b, y] = rows[i], [c, d, z] = rows[i + 1], L = [a, y, 0], N = [b, y, 0.6], E = [0.62, y, 0], l = [c, z, 0], n = [d, z, 0.6 - (i === 4 ? 0.5 : 0)], e = [0.62, z, 0], B = [0, y, -0.55], m = [0.1, z, -0.55];
      face(colors[i], 1, L, N, l); face(colors[i], 1.35, l, N, n); face(colors[i], 0.72, N, E, e); face(colors[i], 0.8, N, e, n); face(colors[i], 0.6, E, B, m); face(colors[i], 0.6, E, m, e); face(colors[i], 0.7, B, L, l); face(colors[i], 0.7, B, l, m); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#123a66', emissiveIntensity: 0.2 })); m.castShadow = true; return m;
  }
  const tall = put(sail(), CITY[0] + 3, CITY[1] + 1); tall.scale.setScalar(0.72);
  const temple = put(build([['tube', 'white', [1, 1.25, 1.1, 4], [0, 0.55, 0], [0, Math.PI / 4, 0]], ['box', 'brick', [0.5, 0.65, 0.1], [0, 0.32, 0.85]], ['tube', 'yellow', [0.75, 1.5, 0.3, 4], [0, 1.2, 0], [0, Math.PI / 4, 0]], ['box', 'brick', [1.15, 0.6, 1.15], [0, 1.6, 0]], ['tube', 'green', [0.6, 1.35, 0.4, 4], [0, 2.05, 0], [0, Math.PI / 4, 0]], ['box', 'brick', [0.8, 0.45, 0.8], [0, 2.4, 0]], ['tube', 'green', [0.05, 1.15, 0.75, 4], [0, 2.95, 0], [0, Math.PI / 4, 0]], ['tube', 'yellow', [0.01, 0.09, 0.5, 5], [0, 3.5, 0]]]), CITY[0] - 8, CITY[1] + 6.5); temple.scale.setScalar(0.62);
  const gers = []; { const list = []; for (let i = 0; i < 46; i++) { const a = 1.9 + i * 0.101 + (i % 2) * 0.06, r = 18 + (i % 4) * 3.4, x = CITY[0] + Math.cos(a) * r, y = CITY[1] + 1 + Math.sin(-a) * r * 0.62, h = heightAt(x, y); if (SITES.center.some(([p, q]) => Math.hypot(p - x, q - y) < 8)) continue; list.push(...gerParts(wx(x), wz(y), 0.6).map(([k, c, z, at]) => [k, c, z, [at[0], at[1] + h, at[2]]])); gers.push([wx(x), wz(y), h]); } scene.add(build(list)); }
  // A town in the middle of every province, bigger where more people live. It grows and shrinks with the region.
  const towns = { ger: build(gerParts(0, 0, 1.05, 'brick')), house: build([['box', 'white', [1.3, 0.8, 1], [0, 0.4, 0]], ['roof', 'brick', [1.6, 0.6, 1.3], [0, 0.8, 0]], ['box', 'blue', [0.28, 0.45, 0.06], [0, 0.23, 0.52]]]) }, homes = [];
  for (const at in TOWNS) for (let i = 0; i < 18; i++) { const a = i * 2.4, q = 2.1 * Math.sqrt(i + 0.3), x = TOWNS[at][0] + Math.cos(a) * q, y = TOWNS[at][1] + Math.sin(a) * q * 0.85; homes.push({ at, i, x, y, h: heightAt(x, y), kind: i % 3 === 1 ? 'house' : 'ger' }); }
  for (const k in towns) { const m = new THREE.InstancedMesh(towns[k].geometry, paint, homes.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); towns[k] = m; }
  function settle(full) { // full: how many homes each town shows
    for (const k in towns) { let n = 0; for (const o of homes) if (o.kind === k && o.i < full[o.at]) towns[k].setMatrixAt(n++, M.makeRotationY(hash(o.i, 5) * 0.8 - 0.4).scale(V(0.5, 0.5, 0.5)).setPosition(wx(o.x), o.h, wz(o.y))); towns[k].count = n; towns[k].instanceMatrix.needsUpdate = true; }
  }
  // The forests of the north. Where the grass dies, the forest gets thinner too.
  const woods = (() => {
    const each = level < 3 ? 2 : 1, list = country.wooded.flatMap((f) => Array.from({ length: each }, (_, k) => ({ f, k }))).sort((a, b) => hash(a.f.x, a.k) - hash(b.f.x, b.k)).slice(0, level < 3 ? 3600 : 700);
    const m = new THREE.InstancedMesh(build([['tube', '#2c6a50', [0.01, 0.3, 0.95, 5], [0, 0.45, 0]]]).geometry, paint, list.length); m.castShadow = level < 2; m.receiveShadow = true; m.frustumCulled = false;
    list.forEach(({ f, k }, i) => { const x = f.x + (hash(f.x, k) - 0.5) * 2.4, y = f.y + (hash(k, f.y) - 0.5) * 2.4, z = 0.55 + hash(f.y, k) * 0.5; m.setMatrixAt(i, M.makeScale(z, z * 1.1, z).setPosition(wx(x), heightAt(x, y), wz(y))); }); scene.add(m); m.userData.all = list.length; return m;
  })();
  // A few clouds high above, so the country looks as big as it is.
  const CLOUDS = [[90, 96, 1.1], [236, 60, 0.9], [420, 58, 1], [560, 92, 1.2], [730, 120, 0.9], [60, 262, 1], [250, 330, 1.1], [640, 320, 1.2], [776, 236, 0.8]];
  const soft_ = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.45, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const mist = (color, opacity) => new THREE.Sprite(new THREE.SpriteMaterial({ map: soft_, color, opacity, transparent: true, depthWrite: false }));
  const clouds = new THREE.Group(); for (let i = 0; i < CLOUDS.length * 4; i++) clouds.add(mist('#cfd8f2', 0.34)); scene.add(clouds);
  const pitTruck = build([['box', 'yellow', [1.5, 0.6, 1], [-0.2, 0.75, 0]], ['box', 'yellow', [0.5, 0.75, 0.9], [0.8, 0.75, 0]], ['box', 'glass', [0.08, 0.32, 0.7], [1.06, 0.9, 0]], ['box', 'copper', [1.2, 0.35, 0.8], [-0.25, 1.15, 0]], ...[[-0.6, 0.45], [-0.6, -0.45], [0.7, 0.45], [0.7, -0.45]].map(([x, z]) => ['tube', 'dark', [0.34, 0.34, 0.26, 10], [x, 0.34, z], [Math.PI / 2, 0, 0]])]); pitTruck.scale.setScalar(0.6); scene.add(pitTruck);
  put(build([['box', 'yellow', [0.24, 3.4, 0.24], [0, 1.7, 0]], ['box', 'yellow', [3.4, 0.22, 0.22], [1, 3.3, 0], [0, 0, 0.35]], ['box', 'dark', [1, 0.7, 0.9], [-0.2, 0.5, 0]], ['box', 'copper', [0.6, 0.5, 0.5], [2.5, 2.7, 0]], ['box', 'dark', [0.05, 1.1, 0.05], [2.5, 3.4, 0]]]), 494, 330).scale.setScalar(0.8);

  const rails = curves.map((c, i) => {
    const n = Math.round(c.getLength() / 0.75), parts = [];
    for (let k = 0; k <= n; k++) { const u = k / n, p = c.getPointAt(u), d = c.getTangentAt(u), a = Math.atan2(-d.z, d.x); parts.push(['box', 'wood', [0.2, 0.07, 0.8], [p.x, p.y + 0.1, p.z], [0, a, 0]], ['box', i % 3 ? 'yellow' : 'steel2', [0.8, 0.1, 0.1], [p.x + Math.sin(a) * 0.27, p.y + 0.16, p.z + Math.cos(a) * 0.27], [0, a, 0]], ['box', i % 3 ? 'yellow' : 'steel2', [0.8, 0.1, 0.1], [p.x - Math.sin(a) * 0.27, p.y + 0.16, p.z - Math.cos(a) * 0.27], [0, a, 0]]); }
    const track = build(parts); track.castShadow = false; scene.add(track);
    const cars = [engineCar(), ...Array.from({ length: i === 3 ? 3 : 6 }, wagon)]; cars.forEach((m) => { m.castShadow = false; m.scale.setScalar(0.85); scene.add(m); });
    return { c, len: c.getLength(), track, cars, on: i % 3 === 0, speed: 3.4 + i * 0.7 };
  });
  // Animals: eight in each region, shown as the herds grow.
  const goats = []; for (const at of ['west', 'north', 'east', 'south']) for (let i = 0; i < 14; i++) {
    const [cx, cy] = REGION_AT[at], m = build(animal('white', i % 4 ? 'cream' : 'wood', 0, 0, 0.8)), a = i * 2.4 + 0.4, q = 14 + hash(i, cx) * 34; let x = cx + Math.cos(a) * q * 1.7, y = cy + Math.sin(a) * q * 0.75; if (regionAt(x, y) !== at || Math.hypot(x - MINE[0], y - MINE[1]) < 26) { x = cx + Math.cos(a) * q * 0.5; y = cy + Math.sin(a) * q * 0.35; } // inside the region, not in the mine
    m.userData = { at, i, p: hash(i, 3) * 6 }; put(m, x, y); m.userData.y = m.position.y; m.rotation.y = hash(i, 4) * 6; goats.push(m);
  }
  const star = put(camel(true), 330, 262); star.scale.setScalar(1.4); star.rotation.y = 0.35; star.visible = false;
  const crates = [0, 1, 2].map((i) => { const m = build([['box', 'copper', [1.1, 0.5, 0.6], [0, 0.25, 0]], ['box', '#ffa56a', [0.9, 0.08, 0.4], [0, 0.52, 0]]]); put(m, 444 + i * 9, 304 + (i % 2) * 6); m.rotation.y = i; return m; });

  const wild = {};
  for (const id in MOMENTS.animals) { const m = put(WILD[id](), ...MOMENTS.animals[id].at); m.scale.setScalar(1.25); m.rotation.y = -0.5 + hash(id.length, 9); m.visible = false; m.userData = { p: hash(id.length, 2) * 6, y: m.position.y, turn: m.rotation.y }; wild[id] = m; }

  // Building slots are empty until something is built there.
  const sites = [];
  for (const at in SITES) SITES[at].forEach(([x, y], i) => { const site = put(scaffold(), x, y); site.visible = false; sites.push({ at, i, x, y, site, id: null, state: 'off' }); });
  // Power poles with a wire, and a pipe with little pumps.
  const poles = {};
  for (const at in POLES) {
    const c = new THREE.CatmullRomCurve3(POLES[at].map(([x, y]) => V(wx(x), 0, wz(y)))), n = Math.round(c.getLength() / 3), list = [];
    for (let k = 0; k <= n; k++) { const p = c.getPointAt(k / n); p.y = heightAt(p.x * SCALE + 400, p.z * SCALE + 205); list.push(['box', 'dark', [0.13, 2.6, 0.13], [p.x, p.y + 1.3, p.z]], ['box', 'dark', [0.12, 0.1, 1.1], [p.x, p.y + 2.4, p.z]]);
      if (k) { const q = c.getPointAt((k - 1) / n); q.y = heightAt(q.x * SCALE + 400, q.z * SCALE + 205); const d = p.clone().sub(q), len = d.length(); for (const o of [-0.45, 0.45]) list.push(['box', 'yellow', [len, 0.07, 0.07], [(p.x + q.x) / 2, (p.y + q.y) / 2 + 2.45, (p.z + q.z) / 2 + o], [0, Math.atan2(-d.z, d.x), Math.asin(d.y / len)]]); } }
    poles[at] = build(list); poles[at].visible = false; scene.add(poles[at]);
  }
  const pipe = (() => { const c = new THREE.CatmullRomCurve3(PIPE.map(([x, y]) => V(wx(x), 0, wz(y)))), n = Math.round(c.getLength() / 1.1), list = [];
    for (let k = 1; k <= n; k++) { const p = c.getPointAt(k / n), q = c.getPointAt((k - 1) / n); for (const v of [p, q]) v.y = heightAt(v.x * SCALE + 400, v.z * SCALE + 205) + 0.35; const d = p.clone().sub(q), len = d.length(); list.push(['box', 'blue', [len + 0.1, 0.3, 0.3], [(p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2], [0, Math.atan2(-d.z, d.x), Math.asin(d.y / len)]]); }
    const m = build(list); m.visible = false; scene.add(m); return m; })();

  // Smoke: solid little balls that rise, swell and shrink away.
  const puffGeo = new THREE.IcosahedronGeometry(1, 1), puffs = new THREE.InstancedMesh(puffGeo, new THREE.MeshLambertMaterial({ color: '#9a8f92', flatShading: true, transparent: true, opacity: 0.5 }), 140); puffs.frustumCulled = false; scene.add(puffs);
  const smog = new THREE.Group(), cityHigh = heightAt(...CITY); for (let i = 0; i < 22; i++) smog.add(mist('#6d5a52', 0.5)); scene.add(smog); // soft brown smoke over the city
  const chip = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(16, 3); g.lineTo(30, 28); g.lineTo(3, 24); g.fill(); return new THREE.CanvasTexture(c); })();
  const flakes = (() => { const n = 1800, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = (hash(i, 1) - 0.5) * 184; a[i * 3 + 1] = hash(i, 2) * 26; a[i * 3 + 2] = (hash(i, 3) - 0.5) * 106; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 0.55, map: chip, transparent: true, alphaTest: 0.4 })); p.visible = false; p.frustumCulled = false; scene.add(p); return p; })();
  const nuggets = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.42), new THREE.MeshLambertMaterial({ color: '#ffc93d', emissive: '#a04a00', flatShading: true }), 60); nuggets.visible = false; nuggets.frustumCulled = false; scene.add(nuggets);

  // ---------- Effects ----------
  // Behind everything: a night sky of triangles that glimmer, with small stars.
  const back = new THREE.Scene(), flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const skyU = { uTop: { value: C('#0b1030') }, uMid: { value: C('#26309a') }, uLow: { value: C('#ff7a5c') }, uTime: { value: 0 }, uFlash: { value: 0 }, uEdge: { value: -0.3 }, uStars: { value: 1 } }, skyTo = [C('#0b1030'), C('#26309a'), C('#ff7a5c')];
  { const nx = 13, ny = 11, pos = [], mid = [], seed = [], at = (i, j) => [-1.02 + (i + (j % 2) * 0.5 - 0.25 + (hash(i, j) - 0.5) * 0.7) / (nx - 0.5) * 2.04, j === 0 ? -1.02 : j === ny ? 1.02 : -1 + (j + (hash(j, i) - 0.5) * 0.6) / ny * 2];
    const edge = (p, i) => (i === 0 ? [-1.05, p[1]] : i === nx ? [1.05, p[1]] : p), add = (a, b, c, k) => { const x = (a[0] + b[0] + c[0]) / 3, y = (a[1] + b[1] + c[1]) / 3; for (const p of [a, b, c]) { pos.push(p[0], p[1], 0); mid.push(x, y); seed.push(k); } };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = edge(at(i, j), i), b = edge(at(i + 1, j), i + 1), c = edge(at(i, j + 1), i), d = edge(at(i + 1, j + 1), i + 1); if (j % 2) { add(a, b, c, hash(i, j)); add(b, d, c, hash(i + 40, j)); } else { add(a, d, c, hash(i, j)); add(a, b, d, hash(i + 40, j)); } }
    for (let i = 0; i < 60; i++) { const x = hash(i, 11) * 2 - 1, y = 1 - hash(i, 12) ** 1.4 * 1.3, z = 0.003 + hash(i, 13) * 0.004; add([x, y + z * 1.6], [x - z, y - z], [x + z, y - z], 2 + hash(i, 14)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('mid', new THREE.Float32BufferAttribute(mid, 2)); g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1));
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: skyU, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'attribute vec2 mid; attribute float seed; varying vec2 vMid; varying float vSeed; void main() { vMid = mid; vSeed = seed; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `varying vec2 vMid; varying float vSeed; uniform vec3 uTop, uMid, uLow; uniform float uTime, uFlash, uEdge, uStars;
        void main() { if (vSeed > 1.5 && uStars < .5) discard; float s = fract(vSeed), h = clamp((vMid.y - uEdge) / (1.05 - uEdge), 0., 1.), glim = sin(uTime*(.35 + s*.5) + s*40.);
          h = clamp(h + (s - .5)*.16, 0., 1.); vec3 c = h < .4 ? mix(uLow, uMid, smoothstep(0., .4, h)) : mix(uMid, uTop, smoothstep(.4, .85, h));
          c = mix(vec3(.012, .02, .06), c, smoothstep(uEdge - .5, uEdge - .05, vMid.y)); c *= .84 + s*.34 + glim*.05; if (vSeed > 1.5) c = mix(c, vec3(1., .93, .8), (.35 + .65*(.5 + .5*sin(uTime*(1. + s*2.) + s*50.)))*smoothstep(.3, .6, h));
          c += uFlash*vec3(.35, .4, .8)*(.4 + s); gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }` })); m.frustumCulled = false; back.add(m); }

  // The logo's arrow. It runs behind the country, turns, and climbs. grow goes from 0 to 1.
  const arrow = { tall: 1, now: 0, from: 0, to: 0, t: 1, len: 1, mesh: null, head: null, steps: 46, curve: new THREE.CatmullRomCurve3([[-44, -5.5], [-20, -6.5], [2, -6], [15, -3], [23, 3.5], [26, 12], [26.5, 21]].map(([x, y]) => V(x * BIG, y * BIG, -29 * BIG))) };
  { const pos = [], col = [], n = arrow.steps, rim = []; for (let i = 0; i <= n; i++) { const p = arrow.curve.getPointAt(i / n), d = arrow.curve.getTangentAt(i / n), w = 2.7 * BIG; rim.push([[p.x - d.y * w, p.y + d.x * w, p.z], [p.x + d.y * w, p.y - d.x * w, p.z]]); }
    const tri = (k, f, ...q) => { const u = k * 7.4, c = C(DAWN[Math.floor(u)]).lerp(C(DAWN[Math.floor(u) + 1]), u % 1).multiplyScalar(f); for (const v of q) { pos.push(...v); col.push(c.r, c.g, c.b); } };
    for (let i = 0; i < n; i++) { const [a, b] = rim[i], [c, d] = rim[i + 1]; if (i % 2) { tri(i / n, 1.12, a, b, c); tri(i / n, 0.8, b, d, c); } else { tri(i / n, 1.02, a, b, d); tri(i / n, 0.88, a, d, c); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = arrow.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.frustumCulled = false; scene.add(m);
    const h = new THREE.BufferGeometry(), a = C('#ffe98a'), b = C('#ff9a3c'); h.setAttribute('position', new THREE.Float32BufferAttribute([-6, 0, 0, 0.4, 0, 0, 0, 9, 0, 0.4, 0, 0, 6, 0, 0, 0, 9, 0], 3)); h.setAttribute('color', new THREE.Float32BufferAttribute([a, a, a, b, b, b].flatMap((c) => [c.r, c.g, c.b]), 3));
    arrow.head = new THREE.Mesh(h, m.material); arrow.head.frustumCulled = false; scene.add(arrow.head); }
  function growArrow(dt) {
    const a = arrow; if (a.t < 1) { a.t = still ? 1 : Math.min(1, a.t + dt / a.len); a.now = lerp(a.from, a.to, a.t * a.t * (3 - 2 * a.t)); }
    const n = Math.round(a.now * a.steps), u = n / a.steps, on = a.now > 0.02; a.mesh.visible = a.head.visible = on; if (!on) return;
    a.mesh.geometry.setDrawRange(0, n * 6); const p = a.curve.getPointAt(u), d = a.curve.getTangentAt(u); const low = -6 * BIG * (1 - a.tall); a.mesh.scale.y = a.tall; a.mesh.position.y = low; a.head.position.set(p.x, p.y * a.tall + low, p.z); a.head.rotation.z = Math.atan2(-d.x, d.y); a.head.scale.setScalar(0.85 * BIG);
  }

  // Triangles that fly out when something is built, and a beam of light over it.
  const bits = [], MAXBITS = 320, bitMesh = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.5), new THREE.MeshBasicMaterial(), MAXBITS); bitMesh.frustumCulled = false; bitMesh.count = 0; bitMesh.setColorAt(0, C('#fff')); scene.add(bitMesh);
  const beams = []; const beamGeo = new THREE.CylinderGeometry(1.3, 2.1, 16, 6, 1, true).translate(0, 8, 0);
  { const a = beamGeo.attributes.position, c = new Float32Array(a.count * 3), h = C('#ffc93d'); for (let i = 0; i < a.count; i++) { const f = a.getY(i) > 8 ? 0 : 0.75; c.set([h.r * f, h.g * f, h.b * f], i * 3); } beamGeo.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  function burst(x, y, z, n = 36, colors = DAWN, power = 1, wait = 0) {
    if (still) return;
    for (let i = 0; i < n && bits.length < MAXBITS; i++) { const a = Math.random() * 6.283, q = (1.5 + Math.random() * 4) * power; bits.push({ x, y: y + 0.6, z, vx: Math.cos(a) * q, vy: (5 + Math.random() * 8) * power, vz: Math.sin(a) * q, t: -wait, life: 0.9 + Math.random() * 0.8, s: 0.5 + Math.random() * 0.9, spin: Math.random() * 9, c: C(colors[Math.floor(Math.random() * colors.length)]) }); }
    wake();
  }
  function beam(x, y, z, wait = 0) { if (still) return; const m = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.set(x, y, z); m.visible = false; m.userData.t = -wait; scene.add(m); beams.push(m); }
  const euler = new THREE.Euler(), quat = new THREE.Quaternion(), spot = V(0, 0, 0), size = V(1, 1, 1);
  function flyBits(dt) {
    for (let i = bits.length - 1; i >= 0; i--) if ((bits[i].t += dt) > bits[i].life) bits.splice(i, 1);
    bitMesh.count = bits.length;
    bits.forEach((b, i) => { const on = b.t > 0; if (on) { b.vy -= 17 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; } const k = on ? b.s * Math.min(1, (1 - b.t / b.life) * 2.2) : 0.0001; M.compose(spot.set(b.x, b.y, b.z), quat.setFromEuler(euler.set(b.t * b.spin, b.spin, b.t * 5)), size.setScalar(k)); bitMesh.setMatrixAt(i, M); bitMesh.setColorAt(i, b.c); });
    if (bits.length) { bitMesh.instanceMatrix.needsUpdate = true; bitMesh.instanceColor.needsUpdate = true; }
    for (let i = beams.length - 1; i >= 0; i--) { const m = beams[i], k = (m.userData.t += dt) / 1.1; m.visible = k > 0; if (k > 1) { scene.remove(m); m.material.dispose(); beams.splice(i, 1); } else if (k > 0) { m.scale.set(1.2 - k * 0.9, Math.min(1, k * 5), 1.2 - k * 0.9); m.material.opacity = 1 - k * k; m.rotation.y = k * 2; } }
  }

  // ---------- Changing with the game ----------
  let ghost = null, picked = null, hop = null, wave = null, dirty = 0.5, dirtyTo = 0.5, snowTo = 0, night = 0, nightTo = 0, grey = 0, greyTo = 0, event = null, last = '', shadowFor = 2;
  // The ground around a point moves like water.
  function ripple(x, y, high = 0.5) { if (!still) country.ripple(x, y, high); hop = 1.6; wake(); }
  const reach = (v, to, dt, s = 2.5) => (still ? to : v + (to - v) * Math.min(1, dt * s));
  // glow: when a project waits to be placed, the regions where it could go stay bright.
  function update(s, engine, ev, turn, chosen = null, glow = null, layer = null) {
    event = ev; snowTo = ev === 'dzud' ? 1 : 0; nightTo = ev === 'blackout' ? 1 : 0; greyTo = ['crash', 'border', 'gray', 'flood'].includes(ev) ? 1 : 0;
    const grass = Object.fromEntries(Object.keys(s.land).map((r) => [r, clamp((s.land[r].grass - 15) / 60) * (ev === 'drought' || ev === 'fire' ? 0.55 : ev === 'dust' ? 0.75 : 1)]));
    dirtyTo = clamp((78 - s.m.air) / 62);
    (SKIES[ev] || SKIES.clean).forEach((c, i) => { skyTo[i].set(c); if (!SKIES[ev]) skyTo[i].lerp(tmp.set(SKIES.dirty[i]), dirtyTo); });
    if (still) [skyU.uTop, skyU.uMid, skyU.uLow].forEach((u, i) => u.value.copy(skyTo[i]));
    if (chosen !== picked) { picked = chosen; }
    const seam = clamp(s.ore / engine.eco.ore), key = [...Object.values(grass).map((g) => Math.round(g * 40)), snowTo, Math.round(seam * 20), chosen, glow && glow.join('+'), layer && Object.keys(TERRAIN.provinces).map(layer).join('')].join();
    let origin = null;
    for (const slot of sites) {
      const b = s.built.filter((x) => x.at === slot.at && !engine.free(x.id))[slot.i], id = b ? b.id : null, st = !b ? 'off' : (b.from < s.turn || (b.from <= s.turn && !b.isNew)) ? 'on' : 'site';
      if (id !== slot.id) { if (slot.done) scene.remove(slot.done); slot.done = null; slot.id = id; if (id) { slot.done = put(MODELS[id](), slot.x, slot.y); slot.done.traverse((o) => { if (o.userData.speed) spinners.push(o); }); } slot.state = 'off'; }
      if (st !== slot.state) { slot.state = st; slot.at0 = 0; slot.wait = st === 'off' || still ? 0 : 0.35 * Math.random(); if (st !== 'off') { origin = [slot.x, slot.y]; if (last) { const q = [wx(slot.x), heightAt(slot.x, slot.y), wz(slot.y)]; burst(...q, st === 'on' ? 34 : 20, DAWN, st === 'on' ? 1 : 0.7, slot.wait); beam(...q, slot.wait); } } shadowFor = 1.6; }
      slot.site.visible = st === 'site'; if (slot.done) slot.done.visible = st === 'on';
    }
    const line = (id, at) => s.built.some((b) => b.id === id && b.at === at);
    rails.forEach((r, i) => { if (i) { r.on = line('rail', RAIL_TO[i]); r.track.visible = r.on; const runs = r.on && s.built.some((b) => b.id === 'rail' && b.at === RAIL_TO[i] && b.from <= s.turn); r.cars.forEach((c) => { c.visible = runs; }); } });
    for (const at in poles) poles[at].visible = line('grid', at);
    pipe.visible = line('water', 'south');
    if (key !== last) {
      const first = !last; last = key;
      const from = ev === 'dzud' ? [90, 120] : origin || CITY, calmly = first || still || !!chosen || !!glow || !!layer;
      country.dig(clamp(1 - s.ore / engine.eco.ore) * 1.4);
      country.paint({ grass: Object.fromEntries(Object.entries(TERRAIN.provinces).map(([k, p]) => [k, clamp(grass[p.r] + (hash(p.town[0], p.town[1]) - 0.5) * 0.16)])), snow: snowTo, layer, quick: first || still, start: calmly ? null : from,
        on: glow ? (k) => glow.includes(TERRAIN.provinces[k].r) : chosen ? (k) => TERRAIN.provinces[k].r === chosen : undefined }); wave = 2.6;
    }
    const rich = clamp(0.42 + Math.log(s.m.income / 7000) / 2.6);
    towers.forEach((m) => { m.userData.to = m.userData.at <= rich ? 1 : 0; });
    goats.forEach((m) => { m.visible = m.userData.i < s.land[m.userData.at].herd * 1.8 + (ev === 'trend' ? 3 : 0) && ev !== 'video'; });
    settle(Object.fromEntries(Object.keys(TOWNS).map((k) => { const at = TERRAIN.provinces[k].r, who = PROVINCES[k].people; return [k, Math.round((2 + who / 11) * (at in s.land ? s.land[at].people / engine.regions[at].people : 1))]; }))); woods.count = Math.round(woods.userData.all * clamp(0.35 + grass.north * 0.8));
    star.visible = ev === 'video'; nuggets.visible = ev === 'boom'; crates.forEach((m, i) => { m.visible = ev === 'crash' || ev === 'boom' || ev === 'border' || i < 1; });
    shadowFor = Math.max(shadowFor, 1.6); wake();
  }

  // ---------- Things to touch ----------
  // Everything on the map that answers a tap: what it is, where it stands, and how big it is for a finger.
  const jumps = [], LAKE = [322, 60], PEAK = [108, 205];
  function things() {
    const list = [], add = (kind, o, high, r, x = {}) => list.push({ kind, o, p: V(o.position.x, o.position.y + high, o.position.z), r, ...x }), spotOf = (kind, [x, y], h, r, z = {}) => list.push({ kind, p: V(wx(x), h + heightAt(x, y), wz(y)), r, ...z });
    goats.forEach((o) => { if (o.visible) add('goat', o, 0.7, 1.4, { at: o.userData.at, lives: true }); });
    for (const id in wild) if (wild[id].visible) add('wild', wild[id], 1.7, 3, { id, lives: true });
    for (const s of sites) if (s.state !== 'off') add('site', s.state === 'on' ? s.done : s.site, 1.8, 3.4, { id: s.id, at: s.at, slot: s.i, done: s.state === 'on' });
    rails.forEach((r, i) => { if (r.on && r.cars[0].visible) add('train', r.cars[1], 0.6, 2.4, { id: i, lives: true }); });
    add('truck', pitTruck, 0.5, 1.2, { lives: true }); spotOf('mine', MINE, -0.6, 4); add('sail', tall, 2, 1.4); add('temple', temple, 1, 1.2);
    spotOf('tower', [CITY[0] - 3, CITY[1] - 3], 1.2, 1.8); gers.forEach(([x, z, h], i) => { if (i % 2) list.push({ kind: 'ger', p: V(x, 0.7 + h, z), r: 1.5 }); });
    spotOf('lake', LAKE, 0.2, 3); spotOf('peak', PEAK, 0.4, 4); if (star.visible) add('camel', star, 2, 3);
    return list;
  }
  // The thing nearest to a point of the screen, or null.
  function thingAt(px, py) {
    cam.updateMatrixWorld(); const box = canvas.getBoundingClientRect(), side = V(1, 0, 0).applyQuaternion(cam.quaternion); let best = null, far = 1;
    for (const x of things()) { const a = x.p.clone().project(cam), b = x.p.clone().addScaledVector(side, x.r).project(cam), size = Math.max(15, (b.x - a.x) / 2 * W), d = Math.hypot((a.x + 1) / 2 * W + box.left - px, (1 - a.y) / 2 * H + box.top - py) / size; if (d < far) { far = d; best = x; } }
    return best;
  }
  // It jumps, and the ground around it moves. Goats do it together.
  function poke(x) {
    const all = x.kind === 'goat' ? goats.filter((o) => o.visible && o.userData.at === x.at) : x.o ? [x.o] : [];
    if (!still) for (const o of all) if (!jumps.some((j) => j.o === o)) jumps.push({ o, t: o === x.o ? 0 : -Math.random() * 0.35, y: o.position.y, high: x.kind === 'site' || x.kind === 'sail' || x.kind === 'temple' ? 0.7 : 1.5, lives: !!x.lives });
    ripple(x.p.x * SCALE + 400, x.p.z * SCALE + 205); burst(x.p.x, x.p.y, x.p.z, 9, ['#ffc93d', '#ffe98a', '#4bf2b8'], 0.5);
  }
  // Before it is built: the project floats over the place where it would stand.
  const glass = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.78, emissive: '#5a3a10' });
  function float(id, at) {
    if (ghost && ghost.id === id && ghost.at === at) return; if (ghost) { scene.remove(ghost.model); ghost = null; }
    const slot = id && MODELS[id] && sites.find((s) => s.at === at && s.state === 'off'); wake(); if (!slot) return;
    const model = MODELS[id](); model.traverse((o) => { if (o.isMesh) { o.material = glass; o.castShadow = false; } }); put(model, slot.x, slot.y); model.scale.setScalar(1.1); ghost = { id, at, model, y: model.position.y }; ripple(slot.x, slot.y);
  }

  // ---------- The camera ----------
  const eye = { x: 0, z: 0, r: 40, el: 0.62, az: 0 }, goal = { ...eye }, pan = { x: 0, z: 0, zoom: 1, turn: 0 }, soft = { zoom: 1, turn: 0, x: 0, y: 0 }, leanTo = { x: 0, y: 0 };
  let inset = { top: 0, bottom: 0, left: 0 }, W = 1, H = 1, trip = null, viewName = 'all', away = false;
  const shown = { top: 0, bottom: 0, left: 0 };
  // visit: only a look around. The view of the screen stays the same, and home() goes back to it.
  function focus(name, quick, visit = false) {
    if (!visit) viewName = name; away = visit;
    const tall = W < H * 0.9; let v = VIEWS[name];
    if (!v) v = VIEWS.all;
    skyU.uStars.value = name === 'start' || name === 'end' ? 1 : 0;
    Object.assign(goal, { x: wx(v[0]) + (tall && v[2] > 48 ? 3 : 0), z: wz(v[1]), r: (tall ? v[3] : v[2]) * BIG * (v[2] > 40 ? 1 : 0.86), el: name === 'start' ? 0.66 : v[2] > 40 ? (tall ? 1.04 : 1) : 0.74, az: v[2] > 40 ? 0 : (v[0] - 400) / 1400 });
    pan.x = pan.z = 0; pan.zoom = 1; pan.turn = 0;
    trip = still || quick ? null : { t: 0, from: { ...eye }, len: Math.abs(eye.r - goal.r) + Math.hypot(eye.x - goal.x, eye.z - goal.z) > 14 * BIG ? 1.5 : 0.95 };
    if (!trip) Object.assign(eye, goal); if (still || quick) { soft.zoom = 1; soft.turn = 0; } wake();
  }
  const moved = () => away || Math.abs(pan.x) + Math.abs(pan.z) > 0.5 || Math.abs(pan.zoom - 1) > 0.02 || Math.abs(pan.turn) > 0.02;
  function aim(time) {
    const sway = still ? 0 : Math.sin(time * 0.17) * 0.05, r = eye.r * soft.zoom, az = eye.az + sway + soft.turn + soft.x * 0.07, el = eye.el - soft.y * 0.035, tan = Math.tan(cam.fov * Math.PI / 360);
    const freeH = Math.max(120, H - shown.top - shown.bottom), px = Math.min((W - shown.left) * 0.98, freeH * 2.15);
    const d = 2 * r * H / (2 * tan * px), tx = eye.x + pan.x, tz = eye.z + pan.z;
    cam.position.set(tx + Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, tz + Math.cos(az) * Math.cos(el) * d); cam.lookAt(tx, 0.4, tz);
    cam.setViewOffset(W, H, -shown.left / 2, H / 2 - (shown.top + freeH * 0.52), W, H); cam.far = d + 220; cam.near = Math.max(1, d - 140); cam.updateProjectionMatrix();
  }
  // Drag to look around, pinch or scroll to zoom.
  // Two fingers, the right mouse button or the Shift key turn it.
  const fingers = new Map(); let gap = 0, slant = null, tap = null, onTap = null, onMove = null;
  canvas.addEventListener('pointerdown', (e) => { fingers.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); gap = 0; slant = null; tap = fingers.size === 1 ? [e.clientX, e.clientY] : null; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointermove', (e) => {
    const f = fingers.get(e.pointerId); if (!f) return;
    const k = 2 * eye.r * pan.zoom / Math.min(W, 1400);
    if (fingers.size === 1 && (e.shiftKey || e.buttons === 2)) turn((e.clientX - f[0]) * -0.006);
    else if (fingers.size === 1) { const a = eye.az + soft.turn, dx = (e.clientX - f[0]) * k, dz = (e.clientY - f[1]) * k * 1.4; pan.x = clamp(pan.x - dx * Math.cos(a) - dz * Math.sin(a), -52 * BIG - eye.x, 52 * BIG - eye.x); pan.z = clamp(pan.z + dx * Math.sin(a) - dz * Math.cos(a), -24 * BIG - eye.z, 24 * BIG - eye.z); }
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size === 2) { const [a, b] = [...fingers.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom(gap / g); gap = g; const w = Math.atan2(a[1] - b[1], a[0] - b[0]); if (slant !== null) { const d = Math.atan2(Math.sin(w - slant), Math.cos(w - slant)); turn(d); } slant = w; } wake();
  });
  // Which region is under this point of the screen. exact: which province.
  function pick(px, py, exact) {
    const box = canvas.getBoundingClientRect(), ray = new THREE.Raycaster(), hit = V(0, 0, 0);
    ray.setFromCamera(new THREE.Vector2((px - box.left) / W * 2 - 1, 1 - (py - box.top) / H * 2), cam);
    let x = 0, y = 0, high = 1; for (let i = 0; i < 4; i++) { if (!ray.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), -high), hit)) return null; x = hit.x * SCALE + 400; y = hit.z * SCALE + 205; if (inCountry(x, y)) high = heightAt(x, y); }
    return inCountry(x, y) ? (exact ? provinceAt(x, y) : regionAt(x, y)) : null;
  }
  // A tap on the land picks that region.
  canvas.addEventListener('pointerup', (e) => {
    if (!tap || !onTap || Math.hypot(e.clientX - tap[0], e.clientY - tap[1]) > 9) return;
    if (e.button === 0) onTap(pick(e.clientX, e.clientY), e, pick(e.clientX, e.clientY, true));
  });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, (e) => { fingers.delete(e.pointerId); gap = 0; slant = null; });
  const turn = (d) => { pan.turn = clamp(pan.turn + d, -Math.PI * 0.75, Math.PI * 0.75); wake(); };
  const zoom = (f) => { pan.zoom = clamp(pan.zoom * f, 7 / eye.r, 62 * BIG / eye.r); wake(); };
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.0012)); }, { passive: false });

  // Points on the land that labels hold on to.
  const PINS = [...Object.entries(REGION_AT).map(([k, [x, y]]) => [k, x, y, k === 'center' ? 5 : 3]), ['mine', ...MINE, 1.2],
    ...Object.entries(SITES).flatMap(([at, list]) => list.map(([x, y], i) => [`${at}-${i}`, x, y, 0.6])), ...Object.entries(LINE_AT).map(([k, [x, y]]) => [k, x, y, 0.8]), ...Object.entries(MOMENTS.animals).map(([k, { at }]) => ['wild-' + k, ...at, 3]),
    ...Object.entries(TERRAIN.provinces).map(([k, p]) => ['prov-' + k, ...p.town, 0.9])].map(([k, x, y, h]) => [k, x, y, h + heightAt(x, y)]);

  // ---------- Every frame ----------
  function frame(time, dt) {
    if (trip) { trip.t += dt / trip.len; const k = trip.t >= 1 ? 1 : trip.t < 0.5 ? 8 * trip.t ** 4 : 1 - (-2 * trip.t + 2) ** 4 / 2; for (const n in eye) eye[n] = lerp(trip.from[n], goal[n], k); if (trip.t >= 1) trip = null; }
    for (const n of ['zoom', 'turn']) soft[n] = reach(soft[n], pan[n], dt, 12); for (const n of ['x', 'y']) soft[n] = reach(soft[n], leanTo[n], dt, 3);
    shown.top = reach(shown.top, inset.top, dt, 6); shown.bottom = reach(shown.bottom, inset.bottom, dt, 6); shown.left = reach(shown.left, inset.left, dt, 6);
    if (country.tick(dt)) shadowFor = Math.max(shadowFor, 0.05); if (wave && (wave -= dt) <= 0) wave = null; if (hop && (hop -= dt) <= 0) hop = null;
    [skyU.uTop, skyU.uMid, skyU.uLow].forEach((u, i) => u.value.lerp(skyTo[i], still ? 1 : Math.min(1, dt * 2.2)));
    skyU.uTime.value = time; skyU.uEdge.value = Math.max(-0.9, (shown.bottom / H) * 2 - 1 + 0.12);
    skyU.uFlash.value = still || event !== 'blackout' ? 0 : Math.max(0, skyU.uFlash.value - dt * 3); if (!still && event === 'blackout' && Math.random() < dt * 0.35) skyU.uFlash.value = 0.7;
    if (!still && event === 'crash' && Math.random() < dt * 5) burst(wx(MINE[0]) + (Math.random() - 0.5) * 8, 6, wz(MINE[1]) + (Math.random() - 0.5) * 6, 3, ['#ff5a4d', '#cf3266'], 0.35);
    growArrow(dt); flyBits(dt);
    dirty = reach(dirty, dirtyTo, dt, 1.6); night = reach(night, nightTo, dt); grey = reach(grey, greyTo, dt);
    sky.intensity = lerp(1.75, 0.8, night); sun.intensity = lerp(2.9, 0.4, night) * (1 - grey * 0.35); sky.color.set('#dfe8ff').lerp(tmp.set('#5a78d8'), night);
    towers.forEach((m, i) => { const u = m.userData; u.grow = reach(u.grow, u.to, dt, 2); m.scale.set(1.25, Math.max(0.02, u.grow * 1.25), 1.25); m.visible = u.grow > 0.03; m.material.emissiveIntensity = night > 0.5 ? (Math.sin(time * 9 + i * 7) > (i % 3 ? 0.6 : -0.7) || still ? (i % 3 ? 0.08 : 1.3) : 0) : 0.42; });
    for (const s of sites) if (s.state !== 'off') { s.at0 += dt; const o = s.state === 'on' ? s.done : s.site, k = still ? 1 : clamp((s.at0 - s.wait) / 0.55); if (o) { const b = k === 1 ? 1 : k === 0 ? 0.001 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, z = s.state === 'on' ? 1.02 : 0.85; o.scale.set(z * (0.5 + 0.5 * b), z * b, z * (0.5 + 0.5 * b)); } }
    if (!still) spinners.forEach((b) => { b.rotation.z = -time * b.userData.speed * (event === 'blackout' ? 0.3 : 1); });
    const slow = event === 'blackout' || event === 'crash' ? 0.35 : event === 'boom' ? 2 : 1;
    rails.forEach((r) => { if (!r.on) return; const L = r.len - 9, trip = still ? L * 0.6 : (time * r.speed) % (L * 2), back = trip > L, d = back ? L * 2 - trip : trip; r.cars.forEach((c, i) => { const u = clamp((back ? d + i * 1.28 : d + 8 - i * 1.28) / r.len, 0, 1), p = r.c.getPointAt(u), g = r.c.getTangentAt(u); c.position.set(p.x, p.y + 0.16, p.z); c.rotation.y = Math.atan2(-g.z, g.x) + (back ? Math.PI : 0); }); });
    { const a = still ? 0.6 : time * 0.35 * slow, x = MINE[0] + Math.cos(a) * 12, y = MINE[1] + Math.sin(a) * 12; pitTruck.position.set(wx(x), reach(pitTruck.position.y, country.floor(x, y), dt, 5), wz(y)); pitTruck.rotation.y = -a - Math.PI / 2; }
    if (!still) goats.forEach((g) => { g.rotation.x = Math.max(0, Math.sin(time * 0.8 + g.userData.p)) * 0.16; g.position.y = g.userData.y + Math.max(0, Math.sin(time * 6 + g.userData.p) - 0.94) * 2; });
    if (!still) for (const k in wild) { const m = wild[k], u = m.userData; if (m.visible) { m.position.y = u.y + Math.max(0, Math.sin(time * 3 + u.p) - 0.8) * 1.6; m.rotation.y = u.turn + Math.sin(time * 0.4 + u.p) * 0.5; } }
    for (let i = jumps.length - 1; i >= 0; i--) {
      const j = jumps[i]; j.t += dt; const k = clamp(j.t / 0.62), o = j.o, up = Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) * j.high;
      if (!j.lives) o.position.y = j.y + (k < 1 ? up : 0); else o.position.y += k > 0 && k < 1 ? up : 0;
      if (k >= 1 || still) { if (!j.lives) o.position.y = j.y; jumps.splice(i, 1); }
    }
    if (ghost) ghost.model.position.y = ghost.y + 0.7 + (still ? 0 : Math.sin(time * 4) * 0.22);
    if (star.visible && !still) { star.position.y = heightAt(330, 262) + Math.abs(Math.sin(time * 2.2)) * 0.35; star.rotation.z = Math.sin(time * 2.2) * 0.05; }

    { const open = event && event !== 'trend' && event !== 'video' && event !== 'boom' ? 0.6 : 1, high = clamp((eye.r * pan.zoom - 34) / 16); clouds.visible = high > 0; clouds.children.forEach((c, n) => { const i = n >> 2, k = n % 4, [x, y, z] = CLOUDS[i], far = still ? 0 : ((time * 0.8 + i * 40) % 60) - 30, q = z * (k === 1 ? 10 : 7.4 - k * 0.6) * open; c.position.set(wx(x) + far + (k - 1.4) * 3.4 * z, 10 + (i % 3) * 1.2 + (k % 2) * 0.4, wz(y) + (k % 2) * 1.6); c.scale.set(q * 1.7, q * 0.62, 1); c.material.opacity = 0.3 * high; }); }
    smokers.length = 0; const heat = clamp(dirty * 1.3);
    gers.forEach((g, i) => { if (i % 2 === 0) smokers.push([g[0], 0.7 + g[2], g[1], heat * 0.6, i]); });
    sites.forEach((s, i) => { if (s.state === 'on' && s.id === 'copper') { const h = heightAt(s.x, s.y); smokers.push([wx(s.x) - 1, 4.2 + h, wz(s.y) - 0.6, 1.4, 3 + i], [wx(s.x) + 0.1, 5 + h, wz(s.y) - 0.7, 1.4, 8 + i]); } });
    for (let i = 0; i < 140; i++) { const s = smokers[i % smokers.length], n = Math.floor(i / smokers.length), k = ((still ? 0 : time * 0.16) + n / 7 + s[4] * 0.13) % 1, z = n < 7 ? s[3] * 0.62 * Math.sin(k * Math.PI) ** 0.7 : 0; M.makeScale(z, z, z).setPosition(s[0] + k * k * 2.2, s[1] + k * 3.4, s[2] + Math.sin(k * 5 + i) * 0.2); puffs.setMatrixAt(i, M); }
    puffs.instanceMatrix.needsUpdate = true;
smog.children.forEach((c, i) => { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 22), z = 3.2 + hash(i, 5) * 2.4 + dirty * 2.4; c.position.set(wx(CITY[0]) + Math.cos(a) * q * 5.4 + (still ? 0 : Math.sin(time * 0.2 + i) * 0.4), cityHigh + 0.9 + hash(i, 6) * 1.5, wz(CITY[1]) + Math.sin(a) * q * 3); c.scale.set(z * 1.6, z * 0.7, 1); c.material.opacity = 0.5 * clamp(dirty * 1.6 - i / 22 * 0.7); }); smog.visible = dirty > 0.03;
    // Drifting chips: snow, dust, rain or sparks from a fire. On other days a few sparks rise.
    { const snow = event === 'dzud', storm = event === 'dust', rain = event === 'flood', fire = event === 'fire', dust = event === 'drought' || storm, g = flakes.geometry, a = g.attributes.position, n = snow || storm || rain ? 1800 : fire ? 800 : dust ? 520 : 90; g.setDrawRange(0, n); flakes.visible = event !== 'blackout';
      flakes.material.color.set(snow ? '#ffffff' : rain ? '#9fd0ff' : fire ? '#ff7a2c' : dust ? '#ffb65c' : '#ffc93d'); flakes.material.size = snow ? 0.7 : dust ? 0.65 : 0.5;
      if (!still) { for (let i = 0; i < n; i++) { let y = a.getY(i) + dt * (rain ? -(22 + (i % 7)) : snow ? -(5 + (i % 5)) : dust ? Math.sin(time + i) * 0.8 : fire ? 2 + (i % 5) : 0.5 + (i % 4) * 0.25); if (y < 0) y += 26; if (y > 26) y -= 26; a.setY(i, y); let x = a.getX(i) + dt * (snow ? 7 : storm ? 26 : dust ? 11 : rain ? 3 : fire ? 5 : Math.sin(time * 0.5 + i) * 0.6); if (x > 92) x -= 184; a.setX(i, x); } a.needsUpdate = true; } }
    if (nuggets.visible) { const e = new THREE.Euler(), q = new THREE.Quaternion(), p = V(0, 0, 0), u = V(1, 1, 1); for (let i = 0; i < 60; i++) { const k = ((still ? 0 : time * 0.42) + i / 60) % 1, a = i * 2.4, w = 1 + hash(i, 7) * 4.6; p.set(wx(MINE[0]) + Math.cos(a) * w * k, -1 + 34 * k * (1 - k) * (0.6 + hash(i, 8) * 0.5), wz(MINE[1]) + Math.sin(a) * w * k); q.setFromEuler(e.set(k * 9 + i, i, k * 5)); M.compose(p, q, u); nuggets.setMatrixAt(i, M); } nuggets.instanceMatrix.needsUpdate = true; }
    aim(time);
    if (onMove) { cam.updateMatrixWorld(); const out = {}; for (const [k, x, y, h] of PINS) { const p = V(wx(x), h, wz(y)).project(cam); out[k] = [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; } onMove(out); }
    if (shadowFor > 0) { const n = shadowFor; shadowFor -= dt; if (LOOKS[level].shade && (++shadeTurn % 3 === 0 || (n > 0 && shadowFor <= 0))) gl.shadowMap.needsUpdate = true; }
    gl.clear(); gl.render(back, flatCam); gl.clearDepth(); gl.render(scene, cam);
  }
  function sharpness() { const look = LOOKS[level]; gl.setPixelRatio(Math.min(devicePixelRatio || 1, look.dpr, Math.sqrt(look.px * 1e6 / (W * H)))); gl.setSize(W, H, false); calm = 4; } // a new size wipes the picture, so draw again
  function resize() { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; sharpness(); focus(viewName, true); }
  let raf = 0, before = 0, drawn = 0, clock = 0, busyTo = 0, shadeTurn = 0;
  // Watch how long pictures take. Too slow: go down the list, two or more places at once if it is very slow.
  let ticks = [], tried = null, rest = 0;
  function setLook(n) { level = Math.max(0, Math.min(LOOKS.length - 1, n)); if (sun.castShadow !== LOOKS[level].shade) { sun.castShadow = LOOKS[level].shade; shadowFor = 1; } sharpness(); ticks = []; rest = 3; }
  function watch(ms) {
    if (rest > 0) { rest--; return; } // the first pictures after a change are always slow
    ticks.push(ms); const total = ticks.reduce((a, b) => a + b, 0);
    if (ticks.length < 3 || (ticks.length < 24 && total < 700)) return;
    const row = [...ticks].sort((a, b) => a - b), mid = total / row.length, even = row[row.length >> 3] > 30 && row[row.length - 1 - (row.length >> 3)] < 37; ticks = [];
    // A phone that saves power shows exactly 30 pictures a second, whatever is drawn. Then keep the pretty look.
    if (tried && tried.even && even) { const back = tried.level; tried = { fixed: true }; setLook(back); return; }
    if (tried && tried.fixed) { if (mid < 60) return; tried = null; }
    if (mid > 27 && level < LOOKS.length - 1) { tried = { even, level }; setLook(level + (mid > 120 ? 4 : mid > 60 ? 2 : 1)); learned(level); } else tried = null;
  }
  function loop(ms) {
    raf = requestAnimationFrame(loop); const real = ms - before; before = ms; if (real > 0) watch(real);
    const moving = ms < busyTo || trip || wave || hop || bits.length || beams.length || arrow.t < 1, covered = document.querySelector('dialog[open],body.full');
    if (still && !moving && calm <= 0) { cancelAnimationFrame(raf); raf = 0; return; }
    // When nothing big moves, or a page covers the map, draw less often. It keeps the device cool.
    if (ms - drawn < 1000 / (covered ? 4 : moving ? 200 : LOOKS[level].idle) - 4) return;
    const dt = Math.min(0.2, (ms - drawn) / 1000 || 0.016); drawn = ms; clock += dt; calm--;
    frame(still ? 0 : clock, dt);
  }
  function wake() { calm = 4; const now = performance.now(); busyTo = now + (still ? 0 : 900); if (!raf && !document.hidden) { before = drawn = now; ticks = []; rest = 2; raf = requestAnimationFrame(loop); } }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else wake(); });

  // Small pictures of each project, taken from the 3D models.
  function photos() {
    const w = 320, h = 230, out = {}, stage = new THREE.Scene(), lens = new THREE.PerspectiveCamera(26, w / h, 1, 60), l = new THREE.DirectionalLight('#ffe9cf', 2.9);
    l.position.set(-5, 9, 7); stage.add(new THREE.HemisphereLight('#e8ecff', '#7a5ab8', 2), l); gl.setPixelRatio(1); gl.setSize(w, h, false);
    const tall = { wind: 5.6, refinery: 4.8, copper: 4.6, schools: 3.8, greencity: 3.4, techpark: 3.8, water: 3.4, grid: 3.2, culture: 3.2 };
    const all = { ...MODELS, ...Object.fromEntries(Object.keys(WILD).map((k) => ['wild_' + k, WILD[k]])) };
    for (const id in all) { const m = all[id](), top = tall[id] || (id.startsWith('wild_') ? 2.9 : 2.6), d = Math.max(id.startsWith('wild_') ? 8 : 9.6, top * 3.5); stage.add(m); lens.position.set(d * 0.42, top / 2 + d * 0.42, d * 0.84); lens.lookAt(0.1, top * 0.42, 0); gl.render(stage, lens); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(canvas, 0, 0); out[id] = c.toDataURL('image/png'); stage.remove(m); }
    return out;
  }
  const pictures = photos(); gl.autoClear = false;
  addEventListener('resize', resize); resize();
  // The page gave the map more or less room.
  const fit = () => { if (canvas.clientWidth && (canvas.clientWidth !== W || canvas.clientHeight !== H)) resize(); };
  return { fit, update, focus, pictures, pick, thingAt, poke, float, turn, zoom, moved,
    home() { focus(viewName); }, visit(at) { focus(at, false, true); }, ripple: (at) => ripple(...(REGION_AT[at] || MINE)),
    // The mouse makes the country lean a little. It never asks for more pictures by itself.
    lean(x, y) { leanTo.x = still ? 0 : x; leanTo.y = still ? 0 : y; },
    siteProvince: (at, i) => (SITES[at] && SITES[at][i] ? provinceAt(...SITES[at][i]) : null), wake,
    look: () => level, listen(tapped, moved) { onTap = tapped; onMove = moved; wake(); }, inset(top, bottom, left = 0, quick = false) { inset = { top, bottom, left }; if (quick) Object.assign(shown, inset); wake(); }, still(v) { still = v; wake(); },
    // Send the arrow to a height from 0 to 1, in some seconds. tall: less than 1 makes it lower, to keep it clear of a headline.
    arrow(to, len = 1.6, from, tall = 1) { Object.assign(arrow, { from: from ?? arrow.now, to, t: 0, len }); arrow.tall = tall; if (from !== undefined) arrow.now = from; wake(); },
    // Which wild animals stand on the map.
    animals(ids) { for (const k in wild) { const on = ids.includes(k); if (on && !wild[k].visible && last) { const p = wild[k].position; burst(p.x, p.y, p.z, 16, ['#4bf2b8', '#ffc93d'], 0.6); } wild[k].visible = on; } wake(); },
    // A picture of the country as it is now: w x h points.
    photo(w, h, view = 'end') {
      const was = { ...eye }, old = { ...shown }, zoomed = pan.zoom, name = viewName, watcher = onMove, c = document.createElement('canvas'), size0 = [W, H]; c.width = w; c.height = h;
      onMove = null; const keep = { ...inset }; inset = { top: 0, bottom: 0, left: 0 }; Object.assign(shown, inset); W = w; H = h; focus(view, true); gl.setPixelRatio(1); gl.setSize(w, h, false); if (wave) wave.t = 99; frame(still ? 0 : clock, 0.0001);
      c.getContext('2d').drawImage(canvas, 0, 0, w, h); [W, H] = size0; inset = keep; Object.assign(shown, old); Object.assign(eye, was); soft.zoom = pan.zoom = zoomed; viewName = name; onMove = watcher; sharpness(); wake(); return c;
    },
    sky: () => ({ dirty: dirtyTo, event }) };
}
