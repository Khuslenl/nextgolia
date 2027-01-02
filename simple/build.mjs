// Puts the source files together into one page, simple/index.html. Run: node simple/build.mjs
import fs from 'node:fs';
const at = (f) => new URL(f, import.meta.url), read = (f) => fs.readFileSync(at('src/' + f), 'utf8');
const RANGES = { 'cyrillic-ext': 'U+0460-052F,U+20B4', cyrillic: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1', latin: 'U+0000-00FF,U+2013-2014,U+2018-201A,U+201C-201E,U+2026,U+2212' };
const face = (family, weight, file, range) => `@font-face{font-family:${family};font-weight:${weight};font-display:swap;unicode-range:${range};src:url(data:font/woff2;base64,${fs.readFileSync(at(`src/fonts/${file}.woff2`)).toString('base64')}) format("woff2")}\n`;
const fonts = Object.entries(RANGES).map(([k, r]) => face('Onest', '100 900', 'onest-' + k, r)).join('') + face('Dawn', 800, 'nextgolia-cyrillic', RANGES['cyrillic-ext'] + ',' + RANGES.cyrillic) + face('Dawn', 800, 'syne-latin', RANGES.latin);
// The full game's own files live in a room of their own, so their names never clash with ours.
const main = `const { makeWorld, makeSpeaker, makeFx, BUILD_SOUND, LAND, SITES } = (() => {\nconst MOMENTS = { animals: { leopard: { at: [112, 214] }, saiga: { at: [206, 176] }, taimen: { at: [330, 100] }, takhi: { at: [436, 178] }, gazelle: { at: [706, 206] }, camel: { at: [298, 346] }, bear: { at: [252, 326] } } };\n${['mongolia-land.js', 'mongolia-provinces.js', 'sound.js', 'fx.js', 'terrain.js', 'scene.js'].map((f) => read('main/' + f)).join('\n')}\nreturn { makeWorld, makeSpeaker, makeFx, BUILD_SOUND, LAND, SITES };\n})();`;
const script = main + '\n' + ['mongolia.js', 'text.js', 'engine.js', 'world.js', 'ui.js'].map(read).join('\n');
const page = read('page.html').replace('/*STYLE*/', () => fonts + read('style.css')).replace('/*LOGO*/', () => read('logo.svg').trim()).replace('/*THREE*/', () => read('main/three.min.js')).replace('/*SCRIPT*/', () => script);
fs.writeFileSync(at('index.html'), page);

// Every project, moment, answer and fact must have its words in both languages.
const { TEXT, PROJECTS, KINDS, MOMENTS, FACTS, COUNTRIES } = new Function(read('mongolia.js') + read('text.js') + 'return{TEXT,PROJECTS,KINDS,MOMENTS,FACTS,COUNTRIES}')();
const need = [...Object.keys(PROJECTS).flatMap((id) => [id, id + '_t']), ...KINDS.map((k) => 'k_' + k), ...COUNTRIES.flatMap(([c]) => ['c_' + c, `c_${c}_t`]), ...FACTS.map((f) => 'fact_' + f.id),
  ...MOMENTS.filter(Boolean).flatMap((m) => [m.id, m.id + '_i', ...(m.hit || []).map((h) => h[1]), ...(m.danger ? ['danger_' + m.id, `danger_${m.id}_t`, 's_' + m.id] : []), ...Object.entries(m.answers).flatMap(([id, a]) => [id, id + '_t', ...(a.need ? [id + '_need'] : []), ...(a.when || []).map((w) => w[1])])]),
  ...[...read('ui.js').matchAll(/\bt\('(\w+)'(?! ?\+)/g)].map((m) => m[1])];
const keys = [...read('text.js').matchAll(/(?:^  |\], )(\w+): \['/gm)].map((m) => m[1]), twice = keys.filter((k, i) => keys.indexOf(k) !== i);
const bad = [...new Set(need)].filter((k) => !TEXT[k]).concat(Object.keys(TEXT).filter((k) => TEXT[k].length !== 2 || !TEXT[k][0] || !TEXT[k][1]), twice.map((k) => 'twice ' + k));
if (bad.length) throw new Error('Check these words: ' + bad.join(', '));
console.log(`Built simple/index.html (${Math.round(page.length / 1024)} KB), ${Object.keys(TEXT).length} lines of text.`);
