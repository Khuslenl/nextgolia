// THE 3D COUNTRY, in the style of the logo: bright triangles in front of a night sky.
// Mongolia is about 4,000 six-sided blocks. The state of the game sets
// everything here: grass color, smog, the city, the mine, what is built and the weather.
// It uses LAND from map.js. If a phone can't do 3D, makeWorld returns null and the flat
// map from map.js is shown instead.
const SCALE = 4.6; // map units in one 3D unit. A smaller number makes a bigger country with smaller buildings.
const BIG = 7 / SCALE; // how much bigger than the first map. Distances that were set by eye there are multiplied by it.
const wx = (x) => (x - 400) / SCALE, wz = (y) => (y - 205) / SCALE; // map units to 3D units

// Where things stand: the middle of each region, and the map position of each building slot.
// The short game uses the first few slots of each region, the Vision 2050 mode uses more.
const REGION_AT = { west: [150, 214], north: [322, 128], center: [478, 176], east: [662, 182], south: [440, 306] };
const SITES = {
  west: [[122, 186], [194, 206], [238, 250], [150, 212], [126, 240], [174, 240]],
  north: [[256, 116], [352, 98], [390, 142], [322, 128], [298, 156], [346, 156], [294, 104]],
  center: [[418, 150], [540, 142], [416, 206], [546, 208], [448, 242], [484, 108], [510, 220], [506, 132], [454, 216]],
  east: [[632, 164], [696, 184], [610, 236], [658, 188], [666, 144], [662, 232]],
  south: [[404, 318], [342, 290], [544, 338], [580, 272], [438, 296], [398, 284]],
};
const CITY = [478, 176], MINE = [476, 330];
// The old railway runs north to south. The other two are built by the player.
const RAILS = [
  [[455, 96], [446, 122], [456, 150], [462, 196], [498, 236], [540, 278], [586, 308]],
  [[478, 178], [540, 176], [586, 200], [650, 208], [708, 220]],
  [[450, 178], [400, 178], [330, 186], [262, 178], [190, 178], [98, 172]],
];
const RAIL_TO = [null, 'east', 'west'];
// Lines of power poles from the city, and the water pipe to the south.
const POLES = { west: [[440, 190], [340, 214], [160, 232]], east: [[510, 170], [580, 180], [664, 200]], south: [[470, 200], [440, 262], [436, 300]] };
const PIPE = [[322, 100], [350, 190], [384, 262], [420, 310]];
// Where the label of each railway, power line and pipe floats.
const LINE_AT = { 'rail-west': [262, 178], 'rail-east': [586, 200], 'grid-west': [206, 228], 'grid-east': [612, 186], 'grid-south': [450, 248], 'water-south': [374, 250] };
// Rivers, lakes besides the big one in the north, and the town of each region. The land is real, simplified.
const RIVERS = [[[190, 150], [236, 140], [276, 135], [322, 143], [372, 128], [410, 114], [436, 84]], [[566, 130], [574, 160], [604, 184], [630, 185], [648, 169], [682, 165], [736, 154]]];
const LAKES = [[322, 78, 8.5, 22], [142, 138, 13, 10], [104, 208, 9, 7]]; // middle and size
const TOWNS = { west: [214, 232], north: [374, 104], east: [634, 262], south: [476, 272] };
// What the camera looks at: [map x, map y, half of the width that must fit].
const VIEWS = {
  all: [404, 212, 50, 29], plan: [404, 214, 50, 45], start: [408, 212, 52, 36], city: [478, 178, 15, 11], mine: [476, 322, 16, 11], steppe: [316, 254, 16, 11], camel: [338, 222, 16, 11],
  end: [432, 214, 52, 38], drought: [220, 220, 24, 14], border: [540, 290, 18, 12], trend: [240, 230, 18, 12],
  west: [180, 216, 17, 13], north: [326, 128, 17, 13], center: [480, 174, 17, 13], east: [654, 192, 17, 13], south: [460, 304, 20, 14],
};
const INK = { oxide: '#cf3266', copper: '#ff8a3c', yellow: '#ffc93d', white: '#ffffff', dark: '#252c78', steel: '#626fff', steel2: '#b9b4ec', brick: '#ff5a4d', green: '#1fce96', blue: '#2f7bff', wood: '#a04a7c', fur: '#ffae5b', cream: '#e6e0f7', glass: '#51dcee' };
// The colors of the logo's arrow, from its start to its tip.
const DAWN = ['#cf3266', '#e54572', '#f45662', '#ff6854', '#ff7f4b', '#ff9746', '#ffb047', '#ffc93d', '#ffe98a'];
// The night sky: top, middle, and the glow at the horizon. Clean air gives a clear dawn.
const SKIES = {
  clean: ['#0b1030', '#26309a', '#ff7a5c'], dirty: ['#0b1030', '#33265e', '#a8505e'], dzud: ['#101a4a', '#4667c4', '#d8ecff'], blackout: ['#03061a', '#070c2a', '#141b4a'], crash: ['#0b1030', '#3a1a4c', '#cf3266'],
  boom: ['#1a1040', '#8a2f5c', '#ffc93d'], drought: ['#1f1236', '#8f3f3c', '#ffb047'], border: ['#0b1030', '#2c3365', '#8a86b8'], trend: ['#120f3c', '#5a2a8a', '#ff8fa0'], video: ['#0e1140', '#3b3bc0', '#ff9a6a'],
  dust: ['#4a2430', '#b8602f', '#ffb65c'], flood: ['#0a1230', '#27407c', '#6f9fd8'], fire: ['#1a0a1e', '#7a2030', '#ff6a2c'], gray: ['#0b1030', '#30365f', '#8f7fa8'],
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
  const sky = new THREE.HemisphereLight('#e8ecff', '#7a5ab8', 1.9), sun = new THREE.DirectionalLight('#ffe9cf', 2.7);
  sun.position.set(-44 * BIG, 57 * BIG, 34 * BIG); sun.castShadow = LOOKS[level].shade; sun.shadow.mapSize.set(2048, 2048);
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
  // The statue of the player: a person who points at the future, on a high stone. Or a goat.
  const STATUES = {
    gold: 'yellow', stone: 'cream', half: 'steel2', goat: 'yellow',
  };
  function statue(kind) {
    const c = STATUES[kind], base = [['box', 'steel', [2.6, 0.5, 2.6], [0, 0.25, 0]], ['box', 'steel2', [2, 1.5, 2], [0, 1.2, 0]], ['box', 'copper', [1.2, 0.5, 0.06], [0, 1.25, 1.02]]];
    if (kind === 'goat') return build([...base, ...animal(INK[c], '#ffe98a', 0, 0, 3).map(([a, b, q, at, turn]) => [a, b, q, [at[0], at[1] + 1.9, at[2]], turn]), ...[0.2, -0.2].map((z) => ['tube', 'copper', [0.05, 0.16, 1, 6], [1.1, 4.6, z], [0, 0, 0.5]])]);
    const legsOnly = [['box', c, [0.42, 1.5, 0.5], [-0.3, 2.7, 0]], ['box', c, [0.42, 1.5, 0.5], [0.3, 2.7, 0]]];
    if (kind === 'half') return build([...base, ...legsOnly, ['box', 'yellow', [0.1, 4.6, 0.1], [1.4, 2.5, 1.1]], ['box', 'yellow', [0.1, 4.6, 0.1], [-1.4, 2.5, 1.1]], ['box', 'yellow', [3, 0.1, 0.1], [0, 4.4, 1.1]], ['box', 'yellow', [3, 0.1, 0.1], [0, 3.1, 1.1]], ['box', 'wood', [2.8, 0.08, 0.7], [0, 3.2, 1.2]]]);
    return build([...base, ...legsOnly, ['box', c, [1.5, 1.6, 0.8], [0, 4.1, 0]], ['tube', c, [0.75, 1.05, 1.5, 8], [0, 3.3, 0]], ['ball', c, [0.52, 1], [0, 5.35, 0]], ['tube', c, [0.05, 0.6, 0.5, 8], [0, 5.9, 0]], ['box', c, [0.36, 1.5, 0.4], [-0.95, 3.9, 0]], ['box', c, [1.7, 0.36, 0.4], [1.4, 5, 0], [0, 0, 0.5]], ...(kind === 'gold' ? [['tube', 'copper', [0, 0.55, 0.9, 4], [2.35, 5.65, 0], [0, 0, -0.9]]] : [])]);
  }
  function engineCar() { return build([['box', 'yellow', [1.3, 0.55, 0.6], [0, 0.42, 0]], ['box', 'blue', [0.5, 0.45, 0.62], [-0.38, 0.86, 0]], ['box', 'glass', [0.3, 0.22, 0.64], [-0.36, 0.92, 0]], ['box', 'dark', [1.3, 0.16, 0.5], [0, 0.1, 0]], ['box', 'brick', [0.12, 0.3, 0.62], [0.65, 0.3, 0]]]); }
  function wagon() { return build([['box', 'copper', [1.25, 0.5, 0.58], [0, 0.42, 0]], ['box', 'dark', [1.25, 0.16, 0.46], [0, 0.1, 0]], ['box', 'oxide', [1.05, 0.12, 0.42], [0, 0.68, 0]]]); }
  function scaffold() { // a building site, shown until a project is ready
    const p = []; for (const x of [-1.3, 0, 1.3]) for (const z of [-1, 1]) p.push(['box', 'yellow', [0.12, 2.2, 0.12], [x, 1.1, z]]);
    for (const y of [0.7, 1.45, 2.2]) for (const z of [-1, 1]) p.push(['box', 'yellow', [2.8, 0.1, 0.1], [0, y, z]]);
    p.push(['box', 'wood', [2.6, 0.08, 2], [0, 0.74, 0]], ['box', 'cream', [2, 0.5, 1.6], [0, 0.25, 0]], ['box', 'copper', [0.2, 5, 0.2], [1.9, 2.5, -0.9]], ['box', 'copper', [4.2, 0.18, 0.18], [0.6, 4.9, -0.9]], ['box', 'dark', [0.05, 1.6, 0.05], [-1, 4.1, -0.9]], ['box', 'dark', [0.5, 0.35, 0.5], [-1, 3.2, -0.9]], ['box', 'dark', [0.6, 0.5, 0.5], [2.5, 4.7, -0.9]]);
    return build(p);
  }

  // ---------- The land ----------
  const pts = []; { const n = document.createElementNS('http://www.w3.org/2000/svg', 'path'); n.setAttribute('d', LAND); const L = n.getTotalLength(); for (let i = 0; i < 420; i++) { const p = n.getPointAtLength(L * i / 420); pts.push([p.x, p.y]); } }
  const inside = (x, y) => { let r = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, d] = pts[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = (t) => t * t * (3 - 2 * t); return lerp(lerp(hash(i, j), hash(i + 1, j), s(u)), lerp(hash(i, j + 1), hash(i + 1, j + 1), s(u)), s(v)); };
  const curves = RAILS.map((r) => new THREE.CatmullRomCurve3(r.map(([x, y]) => V(wx(x), 0, wz(y)))));
  const railPts = curves.flatMap((c) => c.getSpacedPoints(90).map((p) => [p.x * SCALE + 400, p.z * SCALE + 205]));
  const flat = [[...CITY, 44], [...MINE, 42], [330, 262, 22], ...Object.values(SITES).flat().map(([x, y]) => [x, y, 21]), ...Object.values(TOWNS).map(([x, y]) => [x, y, 19]), ...railPts.map(([x, y]) => [x, y, 9])];
  const segment = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)); return [Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t), t]; };
  function ground(x, y) {
    const rough = noise(x / 16, y / 16) * 0.65 + noise(x / 6 + 9, y / 6) * 0.35;
    const [d1, t1] = segment(x, y, [48, 142], [212, 268]), [d2, t2] = segment(x, y, [212, 268], [392, 362]);
    let m = 5.4 * Math.exp(-((d1 / 36) ** 2)) * (1 - 0.15 * t1) + 1.9 * Math.exp(-((d2 / 24) ** 2)) * (1 - 0.4 * t2);
    m += 2.8 * Math.exp(-(((x - 300) / 62) ** 2 + ((y - 170) / 34) ** 2)) + 2.6 * Math.exp(-(((x - 572) / 50) ** 2 + ((y - 128) / 30) ** 2)) + 3 * Math.exp(-(((x - 288) / 36) ** 2 + ((y - 62) / 28) ** 2));
    m *= 1.45; const dune = clamp((y - 288) / 40) * Math.max(0, Math.sin((x * 0.8 + y * 1.9 + noise(x / 20, y / 20) * 26) / 8)) * 1.15; // sand hills in the Gobi
    let f = 1; for (const [a, b, r] of flat) { const d = Math.hypot(x - a, y - b); if (d < r * 1.5) f = Math.min(f, clamp((d - r * 0.75) / (r * 0.75))); }
    return (0.25 + rough * 0.7 + dune + m * (0.35 + rough * 0.95)) * f + 0.18 * (1 - f);
  }
  // Every place belongs to the region whose middle is nearest. The mine is in the south.
  const regionAt = (x, y) => { let b = null, d = 1e9; for (const k in REGION_AT) { const [a, c] = REGION_AT[k], e = Math.hypot((x - a) * (k === 'center' ? 1.7 : 1), (y - c) * 1.5); if (e < d) { d = e; b = k; } } return b; };
  const R = level < 3 ? 1 : 1.3, DEEP = 6.6, tiles = [], streams = RIVERS.map((r) => new THREE.CatmullRomCurve3(r.map(([x, y]) => V(x, 0, y))).getSpacedPoints(60));
  for (let row = 0, y = 20; y < 392; row++, y += R * 1.5 * SCALE) for (let x = 14 + (row % 2) * R * 0.866 * SCALE; x < 790; x += R * 1.732 * SCALE) {
    if (!inside(x, y)) continue;
    const lake = LAKES.some(([a, b, c, d]) => ((x - a) / c) ** 2 + ((y - b) / d) ** 2 < 1) || streams.some((r) => r.some((p) => Math.hypot(p.x - x, p.z - y) < R * SCALE * 0.88)), pit = Math.hypot(x - MINE[0], (y - MINE[1]) * 1.25);
    tiles.push({ x, y, at: regionAt(x, y), h: lake ? 0.02 : ground(x, y), lake, pit: pit < 36 ? 1 - pit / 36 : 0, r: hash(x, y), c: C('#999'), a: C('#999'), b: C('#999'), y0: 0, y1: 0, now: 0 });
  }
  const heightAt = (x, y) => { let b = tiles[0], d = 1e9; for (const t of tiles) { const e = (t.x - x) ** 2 + (t.y - y) ** 2; if (e < d) { d = e; b = t; } } return b.h; };
  // The top of each block is six triangles with their own shades, like the facets in the logo.
  const hexGeo = new THREE.CylinderGeometry(R * 1.005, R * 1.005, 1, 6).toNonIndexed(); hexGeo.translate(0, 0.5, 0);
  { const a = hexGeo.attributes.position, c = new Float32Array(a.count * 3).fill(1), light = [1.13, 0.99, 0.86, 0.92, 1.03, 1.08]; let n = 0;
    for (let i = 0; i < a.count; i += 3) if (a.getY(i) > 0.9 && a.getY(i + 1) > 0.9 && a.getY(i + 2) > 0.9) { const f = light[n++ % 6]; for (let k = i; k < i + 3; k++) { c.fill(f, k * 3, k * 3 + 3); if (Math.hypot(a.getX(k), a.getZ(k)) < 0.01) a.setY(k, 1.035); } }
    hexGeo.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  hexGeo.computeVertexNormals();
  const uSeam = { value: 1 }, hexMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  // Below the surface, blocks show layers of rock and the copper that is left.
  hexMat.onBeforeCompile = (s) => {
    s.uniforms.uSeam = uSeam;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = (instanceMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uSeam;').replace('#include <color_fragment>', `#include <color_fragment>
      if (vAt.y < -.12) {
        // The ground runs through the arrow's colors, from magenta in the west to gold in the east.
        float t = clamp((vAt.x + 76.) / 152., 0., 1.);
        vec3 k = t < .35 ? mix(vec3(.62,.03,.13), vec3(.92,.09,.12), t/.35) : t < .7 ? mix(vec3(.92,.09,.12), vec3(1.,.25,.05), (t-.35)/.35) : mix(vec3(1.,.25,.05), vec3(1.,.52,.05), (t-.7)/.3);
        vec2 g = vec2(vAt.x*.42 + vAt.z*.17, vAt.y*.62); vec2 c = floor(g), f = fract(g);
        float up = step(f.x, mod(c.x + c.y, 2.) < .5 ? f.y : 1. - f.y), n = fract(sin(dot(c + up*.37, vec2(12.99,78.23)))*43758.5);
        k *= .62 + n*.62; k *= mix(1., .22, smoothstep(-.6, -6.6, vAt.y));
        float half_ = .12 + .75*uSeam; if (abs(vAt.y + 3.4 + (n - .5)*.18) < half_) k = mix(vec3(1.,.5,.04), vec3(1.,.8,.22), n);
        diffuseColor.rgb = k; }`);
  };
  const land = new THREE.InstancedMesh(hexGeo, hexMat, tiles.length); land.castShadow = land.receiveShadow = true; land.frustumCulled = false; scene.add(land);
  const M = new THREE.Matrix4();
  function place(t, i, y) { t.now = y; const a = Math.floor(t.r * 6) * Math.PI / 3, c = Math.cos(a), n = Math.sin(a); M.set(c, 0, n, wx(t.x), 0, y + DEEP, 0, -DEEP, -n, 0, c, wz(t.y), 0, 0, 0, 1); land.setMatrixAt(i, M); }

  const P = Object.fromEntries(Object.entries({ snow: '#ffffff', forest: '#0f9a80', forestBad: '#8a6a7a', good: '#2bdc9c', mid: '#e0cc4c', bad: '#c97650', sand: '#ffbe42', sand2: '#ff9d45', rock: '#6d7bff', rock2: '#3f59ea', lake: '#26d3e6', pit: '#d8386c' }).map(([k, v]) => [k, C(v)]));
  const tmp = C('#fff');
  function tint(t, grass, snow, out) {
    if (t.lake) return out.copy(P.lake).lerp(P.snow, snow * 0.6);
    if (t.pit > 0.05) return out.copy(P.pit).multiplyScalar(0.8 + t.r * 0.3);
    grass < 0.5 ? out.copy(P.bad).lerp(P.mid, grass * 2) : out.copy(P.mid).lerp(P.good, grass * 2 - 1);
    const n = t.y + (noise(t.x / 30, t.y / 30) - 0.5) * 60;
    out.lerp(tmp.copy(P.forestBad).lerp(P.forest, clamp(grass * 1.4)), clamp((150 - n) / 34) * 0.9);
    out.lerp(t.r > 0.5 ? P.sand : P.sand2, clamp((n - 236) / 60));
    if (t.h > 2.4 && n < 262) out.lerp(t.r > 0.5 ? P.rock : P.rock2, clamp((t.h - 2.4) * 1.1));
    if (t.h > 5.7 + t.r * 0.8) out.copy(P.snow);
    out.multiplyScalar(0.9 + t.r * 0.18);
    return out.lerp(P.snow, snow * (0.72 + t.r * 0.28));
  }

  // ---------- The city, the mine, the rails and the animals ----------
  const put = (obj, x, y, lift = 0) => { obj.position.set(wx(x), heightAt(x, y) + lift, wz(y)); scene.add(obj); return obj; };
  const windows = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (hash(i, j + 3) > 0.3) { g.fillStyle = hash(j, i) > 0.5 ? '#ffd45a' : '#ffb03a'; g.fillRect(i * 8 + 2, j * 8 + 2, 4, 5); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const towers = [];
  // Streets with room for the two landmarks, the statue and the building places. The middle is built first.
  const taken = [[6, 2, 9], [-16, 14, 10], [24, 20, 9], ...SITES.center.map(([x, y]) => [x - CITY[0], y - CITY[1], 15])], spots = [];
  for (let i = -5; i <= 5; i++) for (let j = -3; j <= 3; j++) { const x = i * 6.8 + (j % 2) * 1.6, z = j * 7; if ((x / 33) ** 2 + (z / 21) ** 2 < 1 && !taken.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) spots.push([x, z, 2 + hash(i, j) * 2.6 + 1.6 * Math.exp(-((x / 15) ** 2)), Math.hypot(x, z * 1.4) + hash(j, i) * 9]); }
  spots.sort((a, b) => a[3] - b[3]);
  const shades = ['#c9bfe6', '#2f7bff', '#ff7a45', '#626fff', '#26a8e6', '#ece8fa'];
  spots.forEach(([x, z, h], i) => {
    const g = new THREE.BoxGeometry(0.95, h, 0.95); g.translate(0, h / 2, 0); const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * (k >= 8 && k < 16 ? 0 : 0.75), uv.getY(k) * (k >= 8 && k < 16 ? 0 : h * 0.8));
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: shades[i % 6], emissive: '#ffffff', emissiveMap: windows, emissiveIntensity: 0.6 })); m.castShadow = m.receiveShadow = true;
    put(m, CITY[0] + x, CITY[1] + z); m.userData = { at: i / spots.length, grow: 0, to: 0 }; towers.push(m);
  });
  // The two landmarks from the logo: the glass sail and the temple.
  function sail() {
    const rows = [[-1.48, -0.25, 0], [-1.43, -0.23, 1.24], [-1.28, -0.15, 2.48], [-1, 0, 3.72], [-0.52, 0.23, 4.96], [0.1, 0.4, 5.9]], colors = ['#3b4bff', '#2f7bff', '#1fa8ff', '#26d3e6', '#8df5c4'], pos = [], col = [];
    const face = (hex, f, ...q) => { const c = C(hex); for (const v of q) { pos.push(...v); col.push(c.r * f, c.g * f, c.b * f); } };
    for (let i = 0; i < 5; i++) { const [a, b, y] = rows[i], [c, d, z] = rows[i + 1], L = [a, y, 0], N = [b, y, 0.6], E = [0.62, y, 0], l = [c, z, 0], n = [d, z, 0.6 - (i === 4 ? 0.5 : 0)], e = [0.62, z, 0], B = [0, y, -0.55], m = [0.1, z, -0.55];
      face(colors[i], 1, L, N, l); face(colors[i], 1.35, l, N, n); face(colors[i], 0.72, N, E, e); face(colors[i], 0.8, N, e, n); face(colors[i], 0.6, E, B, m); face(colors[i], 0.6, E, m, e); face(colors[i], 0.7, B, L, l); face(colors[i], 0.7, B, l, m); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#1c3cff', emissiveIntensity: 0.22 })); m.castShadow = true; return m;
  }
  const tall = put(sail(), CITY[0] + 6, CITY[1] + 2); tall.scale.setScalar(1.5);
  const temple = put(build([['tube', 'white', [1, 1.25, 1.1, 4], [0, 0.55, 0], [0, Math.PI / 4, 0]], ['box', 'brick', [0.5, 0.65, 0.1], [0, 0.32, 0.85]], ['tube', 'yellow', [0.75, 1.5, 0.3, 4], [0, 1.2, 0], [0, Math.PI / 4, 0]], ['box', 'brick', [1.15, 0.6, 1.15], [0, 1.6, 0]], ['tube', 'green', [0.6, 1.35, 0.4, 4], [0, 2.05, 0], [0, Math.PI / 4, 0]], ['box', 'brick', [0.8, 0.45, 0.8], [0, 2.4, 0]], ['tube', 'green', [0.05, 1.15, 0.75, 4], [0, 2.95, 0], [0, Math.PI / 4, 0]], ['tube', 'yellow', [0.01, 0.09, 0.5, 5], [0, 3.5, 0]]]), CITY[0] - 16, CITY[1] + 14); temple.scale.setScalar(1.3);
  const gers = []; { const list = []; for (let i = 0; i < 34; i++) { const a = 1.9 + i * 0.137 + (i % 2) * 0.06, r = 34 + (i % 4) * 7, x = CITY[0] + Math.cos(a) * r, y = CITY[1] + 6 + Math.sin(-a) * r * 0.7, h = heightAt(x, y); if (SITES.center.some(([p, q]) => Math.hypot(p - x, q - y) < 15)) continue; list.push(...gerParts(wx(x), wz(y), 1.15).map(([k, c, z, at]) => [k, c, z, [at[0], at[1] + h, at[2]]])); gers.push([wx(x), wz(y), h]); } scene.add(build(list)); }
  // A town in every other region. It has more homes when more people stay there.
  const towns = { ger: build(gerParts(0, 0, 1.05, 'brick')), house: build([['box', 'white', [1.3, 0.8, 1], [0, 0.4, 0]], ['roof', 'brick', [1.6, 0.6, 1.3], [0, 0.8, 0]], ['box', 'blue', [0.28, 0.45, 0.06], [0, 0.23, 0.52]]]) }, homes = [];
  for (const at in TOWNS) for (let i = 0; i < 16; i++) { const a = i * 2.4, q = 6.4 * Math.sqrt(i + 0.3), x = TOWNS[at][0] + Math.cos(a) * q, y = TOWNS[at][1] + Math.sin(a) * q * 0.85; homes.push({ at, i, x, y, h: heightAt(x, y), kind: i % 3 === 1 ? 'house' : 'ger' }); }
  for (const k in towns) { const m = new THREE.InstancedMesh(towns[k].geometry, paint, homes.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); towns[k] = m; }
  function settle(full) { // full: how many homes each town shows
    for (const k in towns) { let n = 0; for (const o of homes) if (o.kind === k && o.i < full[o.at]) towns[k].setMatrixAt(n++, M.makeRotationY(hash(o.i, 5) * 0.8 - 0.4).setPosition(wx(o.x), o.h, wz(o.y))); towns[k].count = n; towns[k].instanceMatrix.needsUpdate = true; }
  }
  // The forests of the north. Where the grass dies, the forest gets thinner too.
  const woods = (() => {
    const free = tiles.filter((t) => { const n = t.y + (noise(t.x / 30, t.y / 30) - 0.5) * 60; return !t.lake && n < 136 && t.h < 4.6 && t.x > 190 && !flat.some(([a, b, r]) => Math.hypot(t.x - a, t.y - b) < r * 0.8); }).sort((a, b) => a.r - b.r), list = free.flatMap((t) => (level < 3 ? [0, 1] : [0]).map((k) => ({ t, k }))).sort((a, b) => hash(a.t.x, a.k) - hash(b.t.x, b.k)).slice(0, level < 3 ? 520 : 170);
    const m = new THREE.InstancedMesh(build([['tube', 'wood', [0.09, 0.12, 0.5, 4], [0, 0.25, 0]], ['tube', '#12a886', [0.02, 0.58, 1.2, 5], [0, 1.05, 0]], ['tube', '#1fc79a', [0.01, 0.4, 0.95, 5], [0, 1.7, 0]]]).geometry, paint, list.length); m.castShadow = true; m.frustumCulled = false;
    list.forEach(({ t, k }, i) => { const z = 0.75 + hash(t.y, k) * 0.65; m.setMatrixAt(i, M.makeRotationY(t.r * 6).scale(V(z, z * 1.1, z)).setPosition(wx(t.x) + (k - 0.5) * 0.9, t.h, wz(t.y) + (hash(k, t.x) - 0.5) * 1.1)); }); scene.add(m); m.userData.all = list.length; return m;
  })();
  // A few clouds high above, so the country looks as big as it is.
  const CLOUDS = [[90, 96, 1.1], [236, 60, 0.9], [420, 58, 1], [560, 92, 1.2], [730, 120, 0.9], [60, 262, 1], [250, 330, 1.1], [640, 320, 1.2], [776, 236, 0.8]];
  const clouds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#e9ecff', flatShading: true, transparent: true, opacity: 0.9 }), CLOUDS.length * 4); clouds.frustumCulled = false; scene.add(clouds);
  const pitTruck = build([['box', 'yellow', [1.5, 0.6, 1], [-0.2, 0.75, 0]], ['box', 'yellow', [0.5, 0.75, 0.9], [0.8, 0.75, 0]], ['box', 'glass', [0.08, 0.32, 0.7], [1.06, 0.9, 0]], ['box', 'copper', [1.2, 0.35, 0.8], [-0.25, 1.15, 0]], ...[[-0.6, 0.45], [-0.6, -0.45], [0.7, 0.45], [0.7, -0.45]].map(([x, z]) => ['tube', 'dark', [0.34, 0.34, 0.26, 10], [x, 0.34, z], [Math.PI / 2, 0, 0]])]); scene.add(pitTruck);
  // The blocks under the truck's road around the mine, so it drives on the ground.
  const road = Array.from({ length: 48 }, (_, i) => { const a = i * Math.PI / 24, x = MINE[0] + Math.cos(a) * 4.6 * SCALE, y = MINE[1] + Math.sin(a) * 4.6 * 0.8 * SCALE; return tiles.reduce((b, t) => ((t.x - x) ** 2 + (t.y - y) ** 2 < (b.x - x) ** 2 + (b.y - y) ** 2 ? t : b)); });
  put(build([['box', 'yellow', [0.24, 3.4, 0.24], [0, 1.7, 0]], ['box', 'yellow', [3.4, 0.22, 0.22], [1, 3.3, 0], [0, 0, 0.35]], ['box', 'dark', [1, 0.7, 0.9], [-0.2, 0.5, 0]], ['box', 'copper', [0.6, 0.5, 0.5], [2.5, 2.7, 0]], ['box', 'dark', [0.05, 1.1, 0.05], [2.5, 3.4, 0]]]), 512, 318).scale.setScalar(1.25);

  const rails = curves.map((c, i) => {
    const n = Math.round(c.getLength() / 0.75), parts = [];
    for (let k = 0; k <= n; k++) { const u = k / n, p = c.getPointAt(u), d = c.getTangentAt(u), a = Math.atan2(-d.z, d.x); parts.push(['box', 'wood', [0.2, 0.07, 0.95], [p.x, 0.27, p.z], [0, a, 0]], ['box', i ? 'yellow' : 'steel2', [0.8, 0.1, 0.1], [p.x + Math.sin(a) * 0.27, 0.33, p.z + Math.cos(a) * 0.27], [0, a, 0]], ['box', i ? 'yellow' : 'steel2', [0.8, 0.1, 0.1], [p.x - Math.sin(a) * 0.27, 0.33, p.z - Math.cos(a) * 0.27], [0, a, 0]]); }
    const track = build(parts); track.castShadow = false; scene.add(track);
    const cars = [engineCar(), ...Array.from({ length: 6 }, wagon)]; cars.forEach((m) => { m.castShadow = false; m.scale.setScalar(1.3); scene.add(m); });
    return { c, len: c.getLength(), track, cars, on: i === 0, speed: 3.4 + i * 0.7 };
  });
  // Animals: eight in each region, shown as the herds grow.
  const goats = []; for (const at of ['west', 'north', 'east', 'south']) for (let i = 0; i < 14; i++) {
    const [cx, cy] = REGION_AT[at], m = build(animal('white', i % 4 ? 'cream' : 'wood', 0, 0, 1.6)), a = i * 2.4, q = 22 + hash(i, cx) * 34; let x = cx + Math.cos(a) * q * 1.3, y = cy + Math.sin(a) * q * 0.7; if (Math.hypot(x - MINE[0], (y - MINE[1]) * 1.25) < 42) x -= 84; // not in the mine
    m.userData = { at, i, p: hash(i, 3) * 6 }; put(m, x, y); m.userData.y = m.position.y; m.rotation.y = hash(i, 4) * 6; goats.push(m);
  }
  const star = put(camel(true), 330, 262); star.scale.setScalar(2); star.rotation.y = 0.35; star.visible = false;
  const crates = [0, 1, 2].map((i) => { const m = build([['box', 'copper', [1.1, 0.5, 0.6], [0, 0.25, 0]], ['box', '#ffa56a', [0.9, 0.08, 0.4], [0, 0.52, 0]]]); put(m, 444 + i * 9, 304 + (i % 2) * 6); m.rotation.y = i; return m; });

  const wild = {};
  for (const id in MOMENTS.animals) { const m = put(WILD[id](), ...MOMENTS.animals[id].at); m.scale.setScalar(1.25); m.rotation.y = -0.5 + hash(id.length, 9); m.visible = false; m.userData = { p: hash(id.length, 2) * 6, y: m.position.y, turn: m.rotation.y }; wild[id] = m; }
  let monument = null;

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
  const puffGeo = new THREE.IcosahedronGeometry(1, 1), puffs = new THREE.InstancedMesh(puffGeo, new THREE.MeshLambertMaterial({ color: '#7a6d9c', flatShading: true, transparent: true, opacity: 0.8 }), 140); puffs.frustumCulled = false; scene.add(puffs);
  const smog = new THREE.InstancedMesh(puffGeo, new THREE.MeshLambertMaterial({ color: '#6b5674', flatShading: true, transparent: true, opacity: 0.62 }), 34); smog.frustumCulled = false; scene.add(smog);
  const chip = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(16, 3); g.lineTo(30, 28); g.lineTo(3, 24); g.fill(); return new THREE.CanvasTexture(c); })();
  const flakes = (() => { const n = 1800, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = (hash(i, 1) - 0.5) * 184; a[i * 3 + 1] = hash(i, 2) * 26; a[i * 3 + 2] = (hash(i, 3) - 0.5) * 106; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 0.55, map: chip, transparent: true, alphaTest: 0.4 })); p.visible = false; p.frustumCulled = false; scene.add(p); return p; })();
  const nuggets = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.42), new THREE.MeshLambertMaterial({ color: '#ffc93d', emissive: '#a04a00', flatShading: true }), 60); nuggets.visible = false; nuggets.frustumCulled = false; scene.add(nuggets);

  // ---------- Effects ----------
  // Behind everything: a night sky of triangles that glimmer, with small stars.
  const back = new THREE.Scene(), flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const skyU = { uTop: { value: C('#0b1030') }, uMid: { value: C('#26309a') }, uLow: { value: C('#ff7a5c') }, uTime: { value: 0 }, uFlash: { value: 0 }, uEdge: { value: -0.3 } }, skyTo = [C('#0b1030'), C('#26309a'), C('#ff7a5c')];
  { const nx = 13, ny = 11, pos = [], mid = [], seed = [], at = (i, j) => [-1.02 + (i + (j % 2) * 0.5 - 0.25 + (hash(i, j) - 0.5) * 0.7) / (nx - 0.5) * 2.04, j === 0 ? -1.02 : j === ny ? 1.02 : -1 + (j + (hash(j, i) - 0.5) * 0.6) / ny * 2];
    const edge = (p, i) => (i === 0 ? [-1.05, p[1]] : i === nx ? [1.05, p[1]] : p), add = (a, b, c, k) => { const x = (a[0] + b[0] + c[0]) / 3, y = (a[1] + b[1] + c[1]) / 3; for (const p of [a, b, c]) { pos.push(p[0], p[1], 0); mid.push(x, y); seed.push(k); } };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = edge(at(i, j), i), b = edge(at(i + 1, j), i + 1), c = edge(at(i, j + 1), i), d = edge(at(i + 1, j + 1), i + 1); if (j % 2) { add(a, b, c, hash(i, j)); add(b, d, c, hash(i + 40, j)); } else { add(a, d, c, hash(i, j)); add(a, b, d, hash(i + 40, j)); } }
    for (let i = 0; i < 60; i++) { const x = hash(i, 11) * 2 - 1, y = 1 - hash(i, 12) ** 1.4 * 1.3, z = 0.003 + hash(i, 13) * 0.004; add([x, y + z * 1.6], [x - z, y - z], [x + z, y - z], 2 + hash(i, 14)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('mid', new THREE.Float32BufferAttribute(mid, 2)); g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1));
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: skyU, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'attribute vec2 mid; attribute float seed; varying vec2 vMid; varying float vSeed; void main() { vMid = mid; vSeed = seed; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `varying vec2 vMid; varying float vSeed; uniform vec3 uTop, uMid, uLow; uniform float uTime, uFlash, uEdge;
        void main() { float s = fract(vSeed), h = clamp((vMid.y - uEdge) / (1.05 - uEdge), 0., 1.), glim = sin(uTime*(.35 + s*.5) + s*40.);
          h = clamp(h + (s - .5)*.16, 0., 1.); vec3 c = h < .4 ? mix(uLow, uMid, smoothstep(0., .4, h)) : mix(uMid, uTop, smoothstep(.4, .85, h));
          c *= .84 + s*.34 + glim*.05; if (vSeed > 1.5) c = mix(c, vec3(1., .93, .8), (.35 + .65*(.5 + .5*sin(uTime*(1. + s*2.) + s*50.)))*smoothstep(.3, .6, h));
          c += uFlash*vec3(.35, .4, .8)*(.4 + s); gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }` })); m.frustumCulled = false; back.add(m); }

  // The logo's arrow. It runs behind the country, turns, and climbs. grow goes from 0 to 1.
  const arrow = { now: 0, from: 0, to: 0, t: 1, len: 1, mesh: null, head: null, steps: 46, curve: new THREE.CatmullRomCurve3([[-44, -5.5], [-20, -6.5], [2, -6], [15, -3], [23, 3.5], [26, 12], [26.5, 21]].map(([x, y]) => V(x * BIG, y * BIG, -29 * BIG))) };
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
    a.mesh.geometry.setDrawRange(0, n * 6); const p = a.curve.getPointAt(u), d = a.curve.getTangentAt(u); a.head.position.copy(p); a.head.rotation.z = Math.atan2(-d.x, d.y); a.head.scale.setScalar(0.85 * BIG);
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
  // The blocks around a point go up and down like water. Only the ones in this region, if it is named.
  function ripple(x, y, far = 46, at = null) {
    if (hop) for (const [i] of hop.list) place(tiles[i], i, tiles[i].y1);
    const list = []; tiles.forEach((t, i) => { const d = Math.hypot(t.x - x, t.y - y); if (d < far && (!at || t.at === at)) list.push([i, d]); });
    hop = { list, t: 0, high: far < 100 ? 0.8 : 1 }; wake();
  }
  const reach = (v, to, dt, s = 2.5) => (still ? to : v + (to - v) * Math.min(1, dt * s));
  // glow: when a project waits to be placed, the regions where it could go stay bright.
  function update(s, engine, ev, turn, chosen = null, glow = null) {
    event = ev; snowTo = ev === 'dzud' ? 1 : 0; nightTo = ev === 'blackout' ? 1 : 0; greyTo = ['crash', 'border', 'gray', 'flood'].includes(ev) ? 1 : 0;
    const grass = Object.fromEntries(Object.keys(s.land).map((r) => [r, clamp((s.land[r].grass - 15) / 60) * (ev === 'drought' || ev === 'fire' ? 0.55 : ev === 'dust' ? 0.75 : 1)]));
    dirtyTo = clamp((78 - s.m.air) / 62);
    (SKIES[ev] || SKIES.clean).forEach((c, i) => { skyTo[i].set(c); if (!SKIES[ev]) skyTo[i].lerp(tmp.set(SKIES.dirty[i]), dirtyTo); });
    if (still) [skyU.uTop, skyU.uMid, skyU.uLow].forEach((u, i) => u.value.copy(skyTo[i]));
    if (chosen !== picked) { picked = chosen; if (chosen) ripple(...REGION_AT[chosen], 400, chosen); }
    const seam = clamp(s.ore / engine.eco.ore), key = [...Object.values(grass).map((g) => Math.round(g * 40)), snowTo, Math.round(seam * 20), chosen, glow && glow.join('+')].join();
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
      const from = ev === 'dzud' ? [90, 120] : origin || CITY, dug = clamp(1 - s.ore / engine.eco.ore) * 5;
      tiles.forEach((t) => { t.a.copy(t.c); tint(t, grass[t.at], snowTo, t.b); if (glow ? !glow.includes(t.at) : chosen && t.at !== chosen) t.b.multiplyScalar(0.4); t.y0 = t.now; t.y1 = t.pit ? -0.05 - (Math.ceil(t.pit * 6) / 6) * (2.4 + dug * 0.6) : t.h; t.d = chosen || glow ? 0 : Math.hypot(t.x - from[0], t.y - from[1]) / 620; });
      wave = { t: first || still ? 9 : 0, seam0: uSeam.value, seam, calm: !!chosen || !!glow || !origin };
    }
    const rich = clamp(0.42 + Math.log(s.m.income / 7000) / 2.6);
    towers.forEach((m) => { m.userData.to = m.userData.at <= rich ? 1 : 0; });
    goats.forEach((m) => { m.visible = m.userData.i < s.land[m.userData.at].herd * 1.8 + (ev === 'trend' ? 3 : 0) && ev !== 'video'; });
    settle(Object.fromEntries(Object.keys(TOWNS).map((at) => [at, Math.round(s.land[at].people / engine.regions[at].people * 11)]))); woods.count = Math.round(woods.userData.all * clamp(0.35 + grass.north * 0.8));
    star.visible = ev === 'video'; nuggets.visible = ev === 'boom'; crates.forEach((m, i) => { m.visible = ev === 'crash' || ev === 'boom' || ev === 'border' || i < 1; });
    shadowFor = Math.max(shadowFor, 1.6); wake();
  }

  // ---------- Things to touch ----------
  // Everything on the map that answers a tap: what it is, where it stands, and how big it is for a finger.
  const jumps = [], LAKE = [322, 78], PEAK = [96, 178];
  function things() {
    const list = [], add = (kind, o, high, r, x = {}) => list.push({ kind, o, p: V(o.position.x, o.position.y + high, o.position.z), r, ...x }), spotOf = (kind, [x, y], h, r, z = {}) => list.push({ kind, p: V(wx(x), h, wz(y)), r, ...z });
    goats.forEach((o) => { if (o.visible) add('goat', o, 0.7, 1.4, { at: o.userData.at, lives: true }); });
    for (const id in wild) if (wild[id].visible) add('wild', wild[id], 1.7, 3, { id, lives: true });
    for (const s of sites) if (s.state !== 'off') add('site', s.state === 'on' ? s.done : s.site, 1.8, 3.4, { id: s.id, at: s.at, slot: s.i, done: s.state === 'on' });
    rails.forEach((r, i) => { if (r.on && r.cars[0].visible) add('train', r.cars[1], 0.6, 2.4, { id: i, lives: true }); });
    add('truck', pitTruck, 0.5, 1.4, { lives: true }); spotOf('mine', MINE, -0.6, 5); add('sail', tall, 4, 2.4); add('temple', temple, 2, 2.2);
    spotOf('tower', [CITY[0] - 6, CITY[1] - 6], 2, 3.4); gers.forEach(([x, z, h], i) => { if (i % 2) list.push({ kind: 'ger', p: V(x, 0.7 + h, z), r: 1.5 }); });
    spotOf('lake', LAKE, 0.2, 3.6); spotOf('peak', PEAK, 6, 5); if (monument) add('statue', monument, 4, 2.4); if (star.visible) add('camel', star, 2, 3);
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
    const model = MODELS[id](); model.traverse((o) => { if (o.isMesh) { o.material = glass; o.castShadow = false; } }); put(model, slot.x, slot.y); model.scale.setScalar(1.6); ghost = { id, at, model, y: model.position.y }; ripple(slot.x, slot.y, 34);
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
    Object.assign(goal, { x: wx(v[0]) + (tall && v[2] > 48 ? 3 : 0), z: wz(v[1]), r: (tall ? v[3] : v[2]) * BIG * (v[2] > 40 ? 1 : 0.86), el: name === 'mine' ? 0.72 : v[2] > 40 ? (tall ? (v[3] > 45 ? 0.98 : 0.74) : 0.62) : 0.56, az: v[2] > 40 ? 0 : (v[0] - 400) / 1400 });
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
  // Which region is under this point of the screen.
  function pick(px, py) {
    const box = canvas.getBoundingClientRect(), ray = new THREE.Raycaster(), hit = V(0, 0, 0);
    ray.setFromCamera(new THREE.Vector2((px - box.left) / W * 2 - 1, 1 - (py - box.top) / H * 2), cam);
    if (!ray.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), 0), hit)) return null;
    const x = hit.x * SCALE + 400, y = hit.z * SCALE + 205; return inside(x, y) ? regionAt(x, y) : null;
  }
  // A tap on the land picks that region.
  canvas.addEventListener('pointerup', (e) => {
    if (!tap || !onTap || Math.hypot(e.clientX - tap[0], e.clientY - tap[1]) > 9) return;
    if (e.button === 0) onTap(pick(e.clientX, e.clientY), e);
  });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, (e) => { fingers.delete(e.pointerId); gap = 0; slant = null; });
  const turn = (d) => { pan.turn = clamp(pan.turn + d, -Math.PI * 0.75, Math.PI * 0.75); wake(); };
  const zoom = (f) => { pan.zoom = clamp(pan.zoom * f, 7 / eye.r, 62 * BIG / eye.r); wake(); };
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.0012)); }, { passive: false });

  // Points on the land that labels hold on to.
  const PINS = [...Object.entries(REGION_AT).map(([k, [x, y]]) => [k, x, y, k === 'center' ? 9 : 5]), ['mine', ...MINE, 1.2],
    ...Object.entries(SITES).flatMap(([at, list]) => list.map(([x, y], i) => [`${at}-${i}`, x, y, 0.6])), ...Object.entries(LINE_AT).map(([k, [x, y]]) => [k, x, y, 0.8]), ...Object.entries(MOMENTS.animals).map(([k, { at }]) => ['wild-' + k, ...at, 4.4])];

  // ---------- Every frame ----------
  function frame(time, dt) {
    if (trip) { trip.t += dt / trip.len; const k = trip.t >= 1 ? 1 : trip.t < 0.5 ? 8 * trip.t ** 4 : 1 - (-2 * trip.t + 2) ** 4 / 2; for (const n in eye) eye[n] = lerp(trip.from[n], goal[n], k); if (trip.t >= 1) trip = null; }
    for (const n of ['zoom', 'turn']) soft[n] = reach(soft[n], pan[n], dt, 12); for (const n of ['x', 'y']) soft[n] = reach(soft[n], leanTo[n], dt, 3);
    shown.top = reach(shown.top, inset.top, dt, 6); shown.bottom = reach(shown.bottom, inset.bottom, dt, 6); shown.left = reach(shown.left, inset.left, dt, 6);
    if (wave) {
      wave.t += dt; let busy = false;
      tiles.forEach((t, i) => { const k = clamp((wave.t - t.d * 1.3) / 0.55), e = k * k * (3 - 2 * k); if (k < 1) busy = true; t.c.copy(t.a).lerp(t.b, e); land.setColorAt(i, t.c); place(t, i, lerp(t.y0, t.y1, e) + (!wave.calm && k > 0 && k < 1 ? Math.sin(k * Math.PI) * 0.42 : 0)); });
      uSeam.value = lerp(wave.seam0, wave.seam, clamp(wave.t / 1.4)); land.instanceMatrix.needsUpdate = true; land.instanceColor.needsUpdate = true; shadowFor = Math.max(shadowFor, 0.1); if (!busy) wave = null;
    }
    // The place you touch answers with a ripple.
    if (hop && !wave) { hop.t += dt; const busy = hop.t < 1.1 && !still; for (const [i, d] of hop.list) { const t = tiles[i], k = clamp((hop.t - d / 240) / 0.4); place(t, i, t.y1 + (busy ? Math.sin(k * Math.PI) * 0.55 * hop.high : 0)); } land.instanceMatrix.needsUpdate = true; if (!busy) hop = null; }
    [skyU.uTop, skyU.uMid, skyU.uLow].forEach((u, i) => u.value.lerp(skyTo[i], still ? 1 : Math.min(1, dt * 2.2)));
    skyU.uTime.value = time; skyU.uEdge.value = Math.max(-0.9, (shown.bottom / H) * 2 - 1 + 0.12);
    skyU.uFlash.value = still || event !== 'blackout' ? 0 : Math.max(0, skyU.uFlash.value - dt * 3); if (!still && event === 'blackout' && Math.random() < dt * 0.35) skyU.uFlash.value = 0.7;
    if (!still && event === 'crash' && Math.random() < dt * 5) burst(wx(MINE[0]) + (Math.random() - 0.5) * 8, 6, wz(MINE[1]) + (Math.random() - 0.5) * 6, 3, ['#ff5a4d', '#cf3266'], 0.35);
    growArrow(dt); flyBits(dt);
    dirty = reach(dirty, dirtyTo, dt, 1.6); night = reach(night, nightTo, dt); grey = reach(grey, greyTo, dt);
    sky.intensity = lerp(1.9, 0.9, night); sun.intensity = lerp(2.7, 0.4, night) * (1 - grey * 0.35); sky.color.set('#e8ecff').lerp(tmp.set('#5a78d8'), night);
    towers.forEach((m, i) => { const u = m.userData; u.grow = reach(u.grow, u.to, dt, 2); m.scale.set(1.25, Math.max(0.02, u.grow * 1.25), 1.25); m.visible = u.grow > 0.03; m.material.emissiveIntensity = night > 0.5 ? (Math.sin(time * 9 + i * 7) > (i % 3 ? 0.6 : -0.7) || still ? (i % 3 ? 0.08 : 1.3) : 0) : 0.42; });
    for (const s of sites) if (s.state !== 'off') { s.at0 += dt; const o = s.state === 'on' ? s.done : s.site, k = still ? 1 : clamp((s.at0 - s.wait) / 0.55); if (o) { const b = k === 1 ? 1 : k === 0 ? 0.001 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, z = s.state === 'on' ? 1.55 : 1.25; o.scale.set(z * (0.5 + 0.5 * b), z * b, z * (0.5 + 0.5 * b)); } }
    if (!still) spinners.forEach((b) => { b.rotation.z = -time * b.userData.speed * (event === 'blackout' ? 0.3 : 1); });
    const slow = event === 'blackout' || event === 'crash' ? 0.35 : event === 'boom' ? 2 : 1;
    rails.forEach((r) => { if (!r.on) return; const L = r.len - 14, trip = still ? L * 0.6 : (time * r.speed) % (L * 2), back = trip > L, d = back ? L * 2 - trip : trip; r.cars.forEach((c, i) => { const u = clamp((back ? d + i * 1.95 : d + 12 - i * 1.95) / r.len, 0, 1), p = r.c.getPointAt(u), g = r.c.getTangentAt(u); c.position.set(p.x, 0.38, p.z); c.rotation.y = Math.atan2(-g.z, g.x) + (back ? Math.PI : 0); }); });
    { const a = still ? 0.6 : time * 0.35 * slow, rr = 4.6, x = Math.cos(a) * rr, z = Math.sin(a) * rr * 0.8, step = road[((Math.round(a / Math.PI * 24) % 48) + 48) % 48]; pitTruck.position.set(wx(MINE[0]) + x, reach(pitTruck.position.y, step ? step.now : 0, dt, 5), wz(MINE[1]) + z); pitTruck.rotation.y = -a - Math.PI / 2; }
    if (!still) goats.forEach((g) => { g.rotation.x = Math.max(0, Math.sin(time * 0.8 + g.userData.p)) * 0.16; g.position.y = g.userData.y + Math.max(0, Math.sin(time * 6 + g.userData.p) - 0.94) * 2; });
    if (!still) for (const k in wild) { const m = wild[k], u = m.userData; if (m.visible) { m.position.y = u.y + Math.max(0, Math.sin(time * 3 + u.p) - 0.8) * 1.6; m.rotation.y = u.turn + Math.sin(time * 0.4 + u.p) * 0.5; } }
    for (let i = jumps.length - 1; i >= 0; i--) {
      const j = jumps[i]; j.t += dt; const k = clamp(j.t / 0.62), o = j.o, up = Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) * j.high;
      if (!j.lives) o.position.y = j.y + (k < 1 ? up : 0); else o.position.y += k > 0 && k < 1 ? up : 0;
      if (k >= 1 || still) { if (!j.lives) o.position.y = j.y; jumps.splice(i, 1); }
    }
    if (ghost) ghost.model.position.y = ghost.y + 0.7 + (still ? 0 : Math.sin(time * 4) * 0.22);
    if (star.visible && !still) { star.position.y = 0.25 + Math.abs(Math.sin(time * 2.2)) * 0.35; star.rotation.z = Math.sin(time * 2.2) * 0.05; }

    { let n = 0; const open = event && event !== 'trend' && event !== 'video' && event !== 'boom' ? 0.6 : 1, high = clamp((eye.r * pan.zoom - 34) / 16); clouds.visible = high > 0; CLOUDS.forEach(([x, y, z], i) => { const far = still ? 0 : ((time * 1.1 + i * 40) % 60) - 30; for (let k = 0; k < 4; k++) { const q = z * (k === 1 ? 2.7 : 1.9 - k * 0.15) * open * high; M.makeScale(q * 1.6, q * 0.62, q).setPosition(wx(x) + far + (k - 1.4) * 2.7 * z, 13 + (i % 3) * 1.4, wz(y) + (k % 2) * 1.2); clouds.setMatrixAt(n++, M); } }); clouds.instanceMatrix.needsUpdate = true; }
    smokers.length = 0; const heat = clamp(dirty * 1.3);
    gers.forEach((g, i) => { if (i % 2 === 0) smokers.push([g[0], 1.3 + g[2], g[1], heat, i]); });
    sites.forEach((s, i) => { if (s.state === 'on' && s.id === 'copper') smokers.push([wx(s.x) - 1.5, 6.4, wz(s.y) - 0.9, 2, 3 + i], [wx(s.x) + 0.15, 7.6, wz(s.y) - 1, 2, 8 + i]); });
    for (let i = 0; i < 140; i++) { const s = smokers[i % smokers.length], n = Math.floor(i / smokers.length), k = ((still ? 0 : time * 0.16) + n / 7 + s[4] * 0.13) % 1, z = n < 7 ? s[3] * 0.62 * Math.sin(k * Math.PI) ** 0.7 : 0; M.makeScale(z, z, z).setPosition(s[0] + k * k * 2.2, s[1] + k * 3.4, s[2] + Math.sin(k * 5 + i) * 0.2); puffs.setMatrixAt(i, M); }
    puffs.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 34; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 34), z = (1.4 + hash(i, 5) * 1.7) * clamp(dirty * 1.75 - i / 34 * 0.75) * (1 + (still ? 0 : Math.sin(time * 0.5 + i) * 0.06)); M.makeScale(z * 1.5, z * 0.72, z).setPosition(wx(CITY[0]) + Math.cos(a) * q * 9.8, 4.6 + hash(i, 6) * 2.6, wz(CITY[1]) + Math.sin(a) * q * 5.4); smog.setMatrixAt(i, M); }
    smog.instanceMatrix.needsUpdate = true; smog.visible = dirty > 0.03;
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
    const moving = ms < busyTo || trip || wave || hop || bits.length || beams.length || arrow.t < 1, covered = document.querySelector('dialog[open]');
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
    const all = { ...MODELS, ...Object.fromEntries(Object.keys(WILD).map((k) => ['wild_' + k, WILD[k]])), ...Object.fromEntries(Object.keys(STATUES).map((k) => ['statue_' + k, () => statue(k)])) };
    for (const id in all) { const m = all[id](), top = tall[id] || (id.startsWith('statue_') ? 6.4 : id.startsWith('wild_') ? 2.9 : 2.6), d = Math.max(id.startsWith('wild_') ? 8 : 9.6, top * (id.startsWith('statue_') ? 2.5 : 3.5)); stage.add(m); lens.position.set(d * 0.42, top / 2 + d * 0.42, d * 0.84); lens.lookAt(0.1, top * 0.42, 0); gl.render(stage, lens); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(canvas, 0, 0); out[id] = c.toDataURL('image/png'); stage.remove(m); }
    return out;
  }
  const pictures = photos(); gl.autoClear = false;
  addEventListener('resize', resize); resize();
  // The page gave the map more or less room.
  const fit = () => { if (canvas.clientWidth && (canvas.clientWidth !== W || canvas.clientHeight !== H)) resize(); };
  return { fit, update, focus, pictures, pick, thingAt, poke, float, turn, zoom, moved,
    home() { focus(viewName); }, visit(at) { focus(at, false, true); }, ripple: (at) => ripple(...(REGION_AT[at] || MINE), 70),
    // The mouse makes the country lean a little. It never asks for more pictures by itself.
    lean(x, y) { leanTo.x = still ? 0 : x; leanTo.y = still ? 0 : y; },
    look: () => level, listen(tapped, moved) { onTap = tapped; onMove = moved; wake(); }, inset(top, bottom, left = 0, quick = false) { inset = { top, bottom, left }; if (quick) Object.assign(shown, inset); wake(); }, still(v) { still = v; wake(); },
    // Send the arrow to a height from 0 to 1, in some seconds.
    arrow(to, len = 1.6, from) { Object.assign(arrow, { from: from ?? arrow.now, to, t: 0, len }); if (from !== undefined) arrow.now = from; wake(); },
    // Which wild animals stand on the map.
    animals(ids) { for (const k in wild) { const on = ids.includes(k); if (on && !wild[k].visible && last) { const p = wild[k].position; burst(p.x, p.y, p.z, 16, ['#4bf2b8', '#ffc93d'], 0.6); } wild[k].visible = on; } wake(); },
    // The player's statue in the city, or null to take it away.
    monument(kind) { if (monument) scene.remove(monument); monument = kind ? put(statue(kind), 502, 196) : null; if (monument) { monument.scale.setScalar(1.6); monument.rotation.y = -0.15; } shadowFor = 1; wake(); },
    // A picture of the country as it is now: w x h points.
    photo(w, h, view = 'end') {
      const was = { ...eye }, old = { ...shown }, zoomed = pan.zoom, name = viewName, watcher = onMove, c = document.createElement('canvas'), size0 = [W, H]; c.width = w; c.height = h;
      onMove = null; const keep = { ...inset }; inset = { top: 0, bottom: 0, left: 0 }; Object.assign(shown, inset); W = w; H = h; focus(view, true); gl.setPixelRatio(1); gl.setSize(w, h, false); if (wave) wave.t = 99; frame(still ? 0 : clock, 0.0001);
      c.getContext('2d').drawImage(canvas, 0, 0, w, h); [W, H] = size0; inset = keep; Object.assign(shown, old); Object.assign(eye, was); soft.zoom = pan.zoom = zoomed; viewName = name; onMove = watcher; sharpness(); wake(); return c;
    },
    cheer() { for (let i = 0; i < 6; i++) burst((-24 + i * 10) * BIG, 2, (-4 + (i % 3) * 5) * BIG, 34, DAWN, 1.8, i * 0.22); }, sky: () => ({ dirty: dirtyTo, event }) };
}
