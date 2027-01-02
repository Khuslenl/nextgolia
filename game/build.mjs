// Puts all the source files together into one page, game/index.html.
// Run it with:  node game/build.mjs
import fs from 'node:fs';
const at = (f) => new URL(f, import.meta.url);
const read = (f) => fs.readFileSync(at('src/' + f), 'utf8');
const font = (family, weight, file, range) => `@font-face{font-family:${family};font-weight:${weight};font-display:swap;unicode-range:${range};src:url(data:font/woff2;base64,${fs.readFileSync(at(`src/fonts/${file}.woff2`)).toString('base64')}) format("woff2")}\n`;
const RANGES = { 'cyrillic-ext': 'U+0460-052F,U+20B4', cyrillic: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1', latin: 'U+0000-00FF,U+2013-2014,U+2018-201A,U+201C-201E,U+2026,U+2212' };
const DISPLAY = { 'cyrillic-ext': 'montserrat-cyrillic-ext', cyrillic: 'nextgolia-cyrillic', latin: 'syne-latin' }; // headlines: the logo's letters, drawn for Mongolian too (the tugrik sign comes from Montserrat)
const style = Object.entries(RANGES).map(([k, r]) => font('Dawn', 800, DISPLAY[k], r) + font('Onest', '100 900', 'onest-' + k, r)).join('') + read('style.css');
const script = ['country/mongolia-economics.js', 'country/mongolia-factories.js', 'country/mongolia-regions.js', 'country/mongolia-land.js', 'country/mongolia-provinces.js', 'country/mongolia-vision.js', 'country/mongolia-problems.js', 'country/mongolia-world.js', 'country/mongolia-history.js', 'country/mongolia-sources.js', 'country/mongolia-projects.js', 'country/mongolia-moments.js', 'country/mongolia-choices.js', 'country/mongolia-government.js', 'country/mongolia-stories.js', 'country/mongolia-people.js', 'country/mongolia-campaign.js', 'country/mongolia-nomin.js', 'text.js', 'text-choices.js', 'text-state.js', 'text-budget.js', 'text-campaign.js', 'text-real.js', 'text-bills.js', 'text-nation.js', 'text-nomin.js', 'engine.js', 'story.js', 'art.js', 'sound.js', 'fx.js', 'map.js', 'terrain.js', 'scene.js', 'numbers.js', 'nation.js', 'real.js', 'extras.js', 'door.js', 'nomin.js', 'bills.js', 'state.js', 'budget.js', 'hands.js', 'phone.js', 'ui.js'].map(read).join('\n').replace('/*LOGO*/', () => read('logo.svg').trim());
const page = read('page.html').replace('/*STYLE*/', () => style).replace('/*THREE*/', () => read('vendor/three.min.js')).replace('/*SCRIPT*/', () => script);
fs.writeFileSync(at('index.html'), page);

// A list of the Mongolian lines that still need a native speaker.
const text = new Function(read('text.js') + read('text-choices.js') + read('text-state.js') + read('text-budget.js') + read('text-campaign.js') + read('text-real.js') + read('text-bills.js') + read('text-nation.js') + read('text-nomin.js') + 'return TEXT;')();
const bad = Object.entries(text).filter(([, v]) => v.length !== 2 || !v[0] || !v[1]).map(([k]) => k);
if (bad.length) throw new Error('Text missing a language: ' + bad.join(', '));
const keys = [...read('text.js').matchAll(/^  '?(\w+)'?: \[/gm)].map((m) => m[1]), twice = keys.filter((k, i) => keys.indexOf(k) !== i);
if (twice.length) throw new Error('Two texts have the same name: ' + twice.join(', '));
const check = Object.values(text).filter((v) => v[1].includes('[CHECK MN]'));
console.log(`Built game/index.html (${Math.round(page.length / 1024)} KB). ${Object.keys(text).length} text lines, ${check.length} marked [CHECK MN].`);
