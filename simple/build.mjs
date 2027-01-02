// Puts the source files together into one page, simple/index.html. Run: node simple/build.mjs
import fs from 'node:fs';
const at = (f) => new URL(f, import.meta.url), read = (f) => fs.readFileSync(at('src/' + f), 'utf8');
const RANGES = { 'cyrillic-ext': 'U+0460-052F,U+20B4', cyrillic: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1', latin: 'U+0000-00FF,U+2013-2014,U+2018-201A,U+201C-201E,U+2026,U+2212' };
const face = (family, weight, file, range) => `@font-face{font-family:${family};font-weight:${weight};font-display:swap;unicode-range:${range};src:url(data:font/woff2;base64,${fs.readFileSync(at(`src/fonts/${file}.woff2`)).toString('base64')}) format("woff2")}\n`;
const fonts = Object.entries(RANGES).map(([k, r]) => face('Onest', '100 900', 'onest-' + k, r)).join('') + face('Dawn', 800, 'nextgolia-cyrillic', RANGES['cyrillic-ext'] + ',' + RANGES.cyrillic) + face('Dawn', 800, 'syne-latin', RANGES.latin);
const script = ['mongolia.js', 'text.js', 'engine.js', 'art.js', 'ui.js'].map(read).join('\n');
const page = read('page.html').replace('/*STYLE*/', () => fonts + read('style.css')).replace('/*LOGO*/', () => read('logo.svg').trim()).replace('/*SCRIPT*/', () => script);
fs.writeFileSync(at('index.html'), page);

// Every answer, question, link and event must have its words in both languages.
const { TEXT, QUESTIONS, EVENTS, FACTS } = new Function(read('mongolia.js') + read('text.js') + 'return{TEXT,QUESTIONS,EVENTS,FACTS}')();
const need = [...QUESTIONS.flatMap((q) => [q.id, q.id + '_i', 'fact_' + q.id, ...Object.entries(q.answers).flatMap(([id, a]) => [id, id + '_t', id + '_r', ...(a.when || []).map((w) => w[1])])]), ...EVENTS.flatMap((e) => [e.id, ...e.cases.map((c) => c[1])])];
const bad = [...need.filter((k) => !TEXT[k]), ...Object.keys(TEXT).filter((k) => TEXT[k].length !== 2 || !TEXT[k][0] || !TEXT[k][1]), ...QUESTIONS.filter((q) => !FACTS[q.id]).map((q) => 'fact ' + q.id)];
if (bad.length) throw new Error('Missing words: ' + bad.join(', '));
console.log(`Built simple/index.html (${Math.round(page.length / 1024)} KB), ${Object.keys(TEXT).length} lines of text.`);
