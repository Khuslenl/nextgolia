// Puts all the source files together into one page, game/index.html.
// Run it with:  node game/build.mjs
import fs from 'node:fs';
const at = (f) => new URL(f, import.meta.url);
const read = (f) => fs.readFileSync(at('src/' + f), 'utf8');
const font = (name, range) => `@font-face{font-family:Rubik;font-weight:300 900;font-display:swap;unicode-range:${range};src:url(data:font/woff2;base64,${fs.readFileSync(at(`src/fonts/rubik-${name}-wght-normal.woff2`)).toString('base64')}) format("woff2")}\n`;
const style = font('cyrillic-ext', 'U+0460-052F,U+20B4') + font('cyrillic', 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116') +
  font('latin', 'U+0000-00FF,U+2013-2014,U+2018-201A,U+201C-201E,U+2026,U+2212') + read('style.css');
const script = ['country/mongolia-economics.js', 'country/mongolia-factories.js', 'country/mongolia-sources.js', 'text.js', 'engine.js', 'story.js', 'art.js', 'map.js', 'ui.js'].map(read).join('\n');
const page = read('page.html').replace('/*STYLE*/', () => style).replace('/*SCRIPT*/', () => script);
fs.writeFileSync(at('index.html'), page);

// A list of the Mongolian lines that still need a native speaker.
const text = new Function(read('text.js') + 'return TEXT;')();
const bad = Object.entries(text).filter(([, v]) => v.length !== 2 || !v[0] || !v[1]).map(([k]) => k);
if (bad.length) throw new Error('Text missing a language: ' + bad.join(', '));
const check = Object.values(text).filter((v) => v[1].includes('[CHECK MN]'));
console.log(`Built game/index.html (${Math.round(page.length / 1024)} KB). ${Object.keys(text).length} text lines, ${check.length} marked [CHECK MN].`);
