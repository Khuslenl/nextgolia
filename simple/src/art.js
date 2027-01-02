// THE PICTURE: flat triangles and two-tone shapes, like the logo. Light comes from the left.
// BUILT.<answer> draws what an answer builds. Each one stands on the point 0,0 and is moved to its place by PLACE.
const poly = (pts, fill, more = '') => `<path d="M${pts}Z" fill="${fill}" ${more}/>`;
const rect = (x, y, w, h, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
// A house with a light front and a dark side. y is the ground.
const box = (x, w, h, side, a, b) => rect(x, -h, w - side, h, a) + rect(x + w - side, -h, side, h, b);
const roof = (x, w, h, up, a, b) => poly(`${x - 4} ${-h}L${x + w / 2} ${-h - up}L${x + w / 2} ${-h}`, a) + poly(`${x + w / 2} ${-h}L${x + w / 2} ${-h - up}L${x + w + 4} ${-h}`, b);
const windows = (x, h, cols, rows, dx, dy, fill, w = 5, t = 6) => Array.from({ length: cols * rows }, (_, i) => rect(x + (i % cols) * dx, -h + Math.floor(i / cols) * dy, w, t, fill)).join('');
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const at = (x, y, s, art) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
const ger = (x = 0, y = 0, s = 1, band = '#3d84f5') => at(x, y, s, poly('-22 0L-22 -17L0 -17L0 0', '#fff') + poly('0 0L0 -17L22 -17L22 0', '#cdc4e6') + poly('-25 -17L-6 -32L0 -32L0 -17', '#f3f0fb') + poly('0 -17L0 -32L6 -32L25 -17', '#b9aedb') + rect(-25, -19, 50, 4, band) + poly('-6 -32L-4 -36L4 -36L6 -32', '#ff6a3d') + rect(-5, -13, 5, 13, '#ff8a3c') + rect(0, -13, 5, 13, '#e5452f'));
const tree = (x, y, s = 1) => at(x, y, s, rect(-1.5, -6, 3, 6, '#7a4a35') + poly('-9 -5L0 -28L0 -5', '#35c48d') + poly('0 -5L0 -28L9 -5', '#158a68'));
const sheep = (x, y, s = 1, c = '#fff') => at(x, y, s, `<ellipse cx="0" cy="-6" rx="7" ry="4.5" fill="${c}"/>` + rect(-5, -3, 1.8, 4, '#3a3350') + rect(3, -3, 1.8, 4, '#3a3350') + rect(6, -10, 4, 5, '#3a3350'));
const person = (x, y, c) => at(x, y, 1, poly('-4 0L-3 -11L3 -11L4 0', c) + '<circle cx="0" cy="-14" r="3.2" fill="#f2c7a0"/>');
const puff = (x, y, c = '#8a8698') => `<g class="puff">${many(3, (i) => `<circle cx="${x + i * 9}" cy="${y - i * 11}" r="${7 + i * 4}" fill="${c}" opacity="${0.75 - i * 0.2}"/>`)}</g>`;
const turbine = (x, y, s) => at(x, y, s, poly('-2 0L-1 -70L1 -70L2 0', '#eef2fb') + `<g transform="translate(0 -70)"><g class="spin">${many(3, (i) => `<path transform="rotate(${i * 120})" d="M-1.5 0L0 -32L2.5 -4Z" fill="#fff"/>`)}</g></g>`);
const panel = (x, y) => at(x, y, 1, poly('-14 0L-8 -12L12 -12L6 0', '#2b5fe0') + poly('-4 0L2 -12L12 -12L6 0', '#4a8bff'));
const block = (x, w, h, a, b, win = '#ffe08a') => box(x, w, h, w * 0.35, a, b) + windows(x + 4, h - 6, 2, Math.floor((h - 8) / 11), (w * 0.65 - 5) / 2, 11, win, 4, 5);

const PLACE = { power: [135, 262, 1], boom: [352, 300, 1], herds: [170, 408, 1.15], youth: [452, 268, 1], city: [648, 292, 1], slump: [292, 262, 0.9], next7: [590, 402, 1.15], last: [372, 404, 1.1] };
const BUILT = {
  coal: box(-44, 60, 30, 20, '#8d8aa0', '#5f5b78') + windows(-38, 22, 4, 1, 9, 9, '#ffd25e') + poly('18 0L22 -42L31 -42L31 0', '#c9c4d8') + poly('31 0L31 -42L40 -42L44 0', '#8a849f') + rect(-30, -66, 8, 36, '#b2adc4') + rect(-30, -66, 8, 5, '#e5452f') + puff(-24, -76) + puff(33, -52, '#a9a6b6'),
  sun: turbine(-48, -4, 1) + turbine(-8, -14, 0.8) + turbine(44, -6, 0.95) + panel(-26, 6) + panel(0, 6) + panel(26, 6),
  warm: ger(-46, 0, 0.95, '#35c48d') + ger(4, 6, 1.1, '#35c48d') + ger(52, -2, 0.9, '#35c48d'),
  cash: many(3, (i) => at(-38 + i * 36, 0, 1, rect(-13, -12, 26, 12, '#f3e6cf') + poly('-16 -12L-11 -23L0 -23L0 -12', ['#ff5a4d', '#ffc03d', '#3d84f5'][i]) + poly('0 -12L0 -23L11 -23L16 -12', ['#c92f45', '#ef8f2b', '#2352c4'][i]))) + person(-20, 5, '#e0366f') + person(16, 6, '#158a68') + person(50, 4, '#ff8a3c') + person(-56, 5, '#3d84f5'),
  fund: box(-38, 76, 30, 26, '#f6efe0', '#cfc2b0') + roof(-38, 76, 30, 18, '#ffd25e', '#ef8f2b') + many(5, (i) => rect(-33 + i * 15, -27, 5, 27, i < 3 ? '#d9ccb8' : '#a99b8b')) + rect(-6, -18, 12, 18, '#8a5a2b'),
  rail: rect(-600, 2, 1400, 3, '#6d5a66') + many(70, (i) => rect(-600 + i * 20, 0, 4, 8, '#8d7480')) + '<g class="train">' + many(3, (i) => box(-88 + i * 46, 42, 20, 12, i === 2 ? '#ff5a4d' : '#3d84f5', i === 2 ? '#c92f45' : '#2352c4') + windows(-83 + i * 46, 16, 3, 1, 9, 9, '#ffe9b0') + rect(-84 + i * 46, -1, 34, 4, '#2a2340')) + poly('46 0L46 -20L58 -4L58 0', '#ff8a3c') + '</g>',
  more: many(17, (i) => sheep(-78 + (i * 37) % 168, -24 + (i * 23) % 46, 0.95, i % 4 ? '#fff' : '#e0cdb6')),
  care: many(5, (i) => sheep(-66 + i * 21, 14 - (i % 2) * 11)) + many(7, (i) => poly(`${-70 + i * 18} -6l4 -13l4 13`, '#3fd08f')) + many(3, (i) => `<ellipse cx="${52 + i * 17}" cy="-7" rx="8.5" ry="8" fill="${i % 2 ? '#e8a73c' : '#ffc95a'}"/>`) + '<ellipse cx="69" cy="-20" rx="8.5" ry="8" fill="#ffd77c"/>',
  mill: box(-46, 88, 28, 24, '#f2e4d2', '#bfa793') + many(3, (i) => poly(`${-46 + i * 22} -28l22 -14v14`, i % 2 ? '#e0366f' : '#ff5a4d')) + windows(-40, 20, 4, 1, 15, 9, '#ffd25e', 8, 7) + rect(28, -50, 8, 22, '#a88') + sheep(62, 4) + sheep(-62, 6),
  school: box(-44, 88, 30, 30, '#fff3dd', '#d6bfa4') + windows(-38, 24, 4, 2, 13, 12, '#4a8bff', 7, 7) + roof(-14, 28, 30, 14, '#ff5a4d', '#c92f45') + rect(-1, -60, 2, 18, '#555') + poly('1 -60L16 -55L1 -50', '#3d84f5'),
  care4: box(-46, 50, 40, 16, '#fff', '#cdd3ea') + rect(-32, -33, 6, 16, '#ff5a4d') + rect(-37, -28, 16, 6, '#ff5a4d') + box(10, 40, 22, 14, '#ffd25e', '#ef8f2b') + roof(10, 40, 22, 13, '#e0366f', '#a8254f') + windows(15, 15, 2, 1, 10, 9, '#fff', 6, 7),
  loans: many(4, (i) => at(-42 + i * 27, 0, 1, box(-12, 24, 20 + (i % 2) * 10, 8, ['#4fd6e8', '#ffc03d', '#ff8a6a', '#9a8bff'][i], ['#1f9fc0', '#e08a25', '#d4503f', '#6653d6'][i]) + rect(-9, -11, 10, 11, '#fff5d8') + rect(-13, -15, 26, 4, '#fff'))),
  homes: many(5, (i) => at(-62 + i * 30, (i % 2) * 6, 1, block(-12, 24, 44 + (i * 17) % 26, ['#ffb199', '#ffe0a3', '#a9dcf5', '#ffc4d4', '#c6f0d8'][i], ['#d4705a', '#d9a253', '#5b9fce', '#cf7390', '#6fbf95'][i]))),
  metro: many(3, (i) => at(-54 + i * 54, 0, 1, block(-14, 24, 48 + (i % 2) * 14, '#a9c4f5', '#5a7fd0'))) + rect(-90, -22, 180, 5, '#e9e4f2') + many(5, (i) => rect(-78 + i * 38, -18, 5, 20, '#a79fc0')) + box(-52, 96, 11, 20, '#ff5a4d', '#c92f45').replaceAll('y="-11"', 'y="-33"') + many(7, (i) => rect(-47 + i * 10, -30, 6, 4, '#ffe9b0')),
  towns: at(-470, -36, 0.7, block(-26, 20, 30, '#ffe0a3', '#d9a253') + block(0, 20, 42, '#a9dcf5', '#5b9fce')) + at(-250, -44, 0.62, block(-26, 20, 36, '#ffb199', '#d4705a') + block(0, 20, 26, '#c6f0d8', '#6fbf95')) + block(-34, 24, 36, '#ffe0a3', '#d9a253') + block(0, 24, 48, '#ffb199', '#d4705a') + tree(-46, 2) + tree(34, 2),
  borrow: box(-30, 60, 26, 22, '#dcd7ea', '#9b93b8') + windows(-24, 20, 3, 1, 12, 9, '#ffe08a', 7, 8) + rect(-34, -32, 68, 6, '#e0366f') + rect(38, -40, 2, 40, '#555') + poly('40 -40L58 -34L40 -28', '#e0366f'),
  cut: box(-30, 60, 26, 22, '#c9c5d3', '#8f89a2') + windows(-24, 20, 3, 1, 12, 9, '#5c5870', 7, 8) + rect(-32, -30, 64, 4, '#7a748e'),
  mine: poly('-62 0L-46 -12L46 -12L62 0L30 14L-30 14', '#a5563a') + poly('-44 0L-32 -7L32 -7L44 0L20 9L-20 9', '#7c3a30') + poly('-24 1L24 1L10 6L-10 6', '#4d2430') + box(44, 24, 12, 8, '#ffc03d', '#e08a25') + poly('40 -12L46 -22L72 -22L68 -12', '#ef8f2b') + '<circle cx="50" cy="1" r="4" fill="#222"/><circle cx="63" cy="1" r="4" fill="#222"/>',
  smelter: box(-52, 74, 32, 26, '#e8895a', '#a84a35') + windows(-46, 24, 4, 1, 11, 9, '#ffe08a', 7, 9) + poly('28 0L31 -58L38 -58L38 0', '#f0c9a8') + poly('38 0L38 -58L45 -58L48 0', '#b9795c') + rect(-44, -48, 9, 16, '#c9c4d8') + puff(38, -66, '#d8d3de') + many(3, (i) => `<circle cx="${62 + i * 13}" cy="-6" r="6" fill="#ff8a3c" stroke="#a84a35" stroke-width="3"/>`),
  guests: many(4, (i) => ger(-60 + i * 38, (i % 2) * 9, 0.85, '#e0366f')) + person(-38, 14, '#ffc03d') + person(4, 15, '#4fd6e8') + person(72, 10, '#ff5a4d') + tree(-88, 2),
  tech: poly('-50 0L-44 -56L-22 -62L-22 0', '#7df0c8') + poly('-22 0L-22 -62L-4 -50L-4 0', '#25b0c9') + poly('4 0L4 -36L32 -42L32 0', '#62b7ff') + poly('32 0L32 -42L54 -34L54 0', '#2c5fd8') + many(3, (i) => poly(`-46 ${-12 - i * 14}L-22 ${-14 - i * 15}l0 3L-46 ${-9 - i * 14}`, '#fff', 'opacity=".55"')) + tree(68, 3) + tree(-64, 3),
  health: box(-48, 92, 38, 30, '#fff', '#c5cce6') + windows(-42, 32, 4, 2, 14, 14, '#7cc4f5', 8, 8) + rect(-6, -62, 30, 24, '#ff5a4d') + rect(6, -59, 6, 18, '#fff') + rect(0, -53, 18, 6, '#fff') + person(56, 4, '#9a8bff') + person(66, 5, '#ff8a3c'),
  heal: many(13, (i) => tree(-76 + (i * 41) % 156, -16 + (i * 19) % 36, 0.9 + (i % 3) * 0.2)),
  roads: poly('-130 20L-20 -14L-10 -14L-96 20', '#6a6580') + poly('-96 20L-10 -14L0 -14L-62 20', '#57526d') + poly('20 0L29 -72L32 -72L41 0L36 0L30.500 -50L25 0', '#eef2fb') + rect(22, -28, 17, 2, '#eef2fb') + `<g fill="none" stroke="#ffc03d" stroke-width="3">${many(3, (i) => `<path d="M${38 + i * 7} ${-80 - i * 5}q${6 + i * 2} ${9 + i * 5} 0 ${18 + i * 10}"/>`)}</g>`,
};

const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
// Mountains or hills made of triangles. Each peak gets a light and a dark side.
const range = (pts, base, light, dark) => pts.slice(0, -1).map(([x, y], i) => {
  const [nx, ny] = pts[i + 1], up = ny < y;
  return poly(`${x} ${y}L${nx} ${ny}L${nx} ${base}L${x} ${base}`, up ? light : dark) + poly(`${x} ${y}L${nx} ${ny}L${(x + nx) / 2 + (up ? 14 : -14)} ${base}`, up ? mix(light, '#ffffff', 0.12) : mix(dark, '#0b1030', 0.1));
}).join('');
const FAR = [[-300, 205], [-210, 120], [-120, 190], [-40, 130], [40, 185], [110, 96], [185, 178], [262, 120], [330, 182], [420, 112], [505, 186], [590, 138], [680, 190], [760, 110], [850, 184], [940, 130], [1040, 195], [1100, 205]];
const NEAR = [[-300, 232], [-160, 196], [-20, 232], [120, 200], [270, 230], [410, 204], [560, 232], [700, 202], [840, 230], [980, 200], [1100, 235]];

// picks = the answers so far, ghost = the answer being looked at, year = for the sky, hard = 'dzud' or 'crash'
function scene(s, picks, ghost, hard) {
  const g = Math.min(1, Math.max(0, (s.land - 15) / 55)), snow = hard === 'dzud';
  const grass = (a) => (snow ? mix(a, '#eef3ff', 0.82) : a), ground = (good, bad) => grass(mix(bad, good, g));
  const rich = Math.min(1, (s.income - 7000) / 32000), smoke = Math.max(0, 0.62 - s.land / 105);
  const city = many(7, (i) => { const h = 22 + ((i * 29) % 24) + rich * (20 + (i * 37) % 62); return at(566 + i * 33, 240 + (i % 2) * 5, 1, block(-12, 24, h, mix('#8d9ccc', '#8fd8f5', rich), mix('#56639c', '#2f7fd0', rich))); });
  const put = (q, id, cls) => { const [x, y, k] = PLACE[QUESTIONS[q].id]; return `<g class="${cls}" transform="translate(${x} ${y}) scale(${k})"><g>${BUILT[id]}</g></g>`; };
  const things = picks.map((id, q) => [q, id, q === picks.length - 1 && !ghost ? 'thing new' : 'thing']).concat(ghost ? [[picks.length, ghost, 'thing ghost']] : []);
  things.sort((a, b) => PLACE[QUESTIONS[a[0]].id][1] - PLACE[QUESTIONS[b[0]].id][1]);
  return `<svg viewBox="0 0 800 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix('#5d5f7d', '#2a4fb8', g)}"/><stop offset=".55" stop-color="${mix('#b59a8c', '#ff9a62', g)}"/><stop offset="1" stop-color="${mix('#cdb49a', '#ffd98a', g)}"/></linearGradient>
  <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f6872" stop-opacity="0"/><stop offset=".5" stop-color="#6f6872"/><stop offset="1" stop-color="#6f6872" stop-opacity="0"/></linearGradient></defs>
  <rect x="-300" y="-1600" width="1400" height="1601" fill="${mix('#5d5f7d', '#2a4fb8', g)}"/><rect x="-300" width="1400" height="330" fill="url(#sky)"/>
  <circle cx="330" cy="92" r="30" fill="#fff0c2" opacity="${0.35 + g * 0.6}"/>
  ${range(FAR, 250, mix('#8a7f9c', '#8f8be0', g), mix('#675d80', '#5a4fb0', g))}
  ${range(NEAR, 262, ground('#48b98b', '#b59a66'), ground('#2b9478', '#957a52'))}
  <rect x="-300" y="238" width="1400" height="300" fill="${ground('#5cc98d', '#c9ab6e')}"/>
  ${city}<rect x="440" y="130" width="460" height="130" fill="url(#haze)" opacity="${smoke}"/>
  ${poly('-300 318L60 284L420 322L800 286L1100 318L1100 540L-300 540', ground('#47b97f', '#b89a60'))}
  ${poly('-300 318L60 284L200 372L-300 420', ground('#54c68a', '#c4a76a'))}${poly('420 322L800 286L1100 318L760 380', ground('#52c488', '#c2a568'))}
  ${poly('-300 380L230 352L560 384L1100 350L1100 540L-300 540', ground('#36a574', '#a68852'))}${poly('230 352L560 384L330 470L80 470', ground('#3fae7b', '#af9159'))}
  ${ger(40, 322, 0.95)}${ger(500, 342, 0.8)}
  ${things.map((t) => put(...t)).join('')}
  ${snow ? many(46, (i) => `<circle class="flake" style="animation-delay:-${(i * 0.37) % 4}s" cx="${(i * 97) % 820}" cy="${(i * 61) % 430}" r="${2 + (i % 3)}" fill="#fff"/>`) : ''}
  </svg>`;
}
