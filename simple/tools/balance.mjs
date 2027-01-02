// Plays all 6,561 possible games and prints how they end. Run: node simple/tools/balance.mjs
import fs from 'node:fs';
const read = (f) => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const { QUESTIONS, play, count, reached, score, better } = new Function(read('mongolia.js') + read('engine.js') + 'return{QUESTIONS,play,count,reached,score,better}')();
let all = [[]];
for (const q of QUESTIONS) all = all.flatMap((p) => Object.keys(q.answers).map((a) => [...p, a]));
const ends = all.map((p) => ({ p, s: play(p) }));
const pct = (n, d = ends.length) => (n / d * 100).toFixed(1) + '%';
console.log(`${ends.length} games`);
for (const n of [0, 1, 2, 3]) console.log(`${n} goals: ${pct(ends.filter((e) => count(e.s) === n).length)}`);
for (const k of ['income', 'life', 'land']) console.log(`${k} reached: ${pct(ends.filter((e) => reached(e.s)[k]).length)}`, `range ${Math.round(Math.min(...ends.map((e) => e.s[k])))} to ${Math.round(Math.max(...ends.map((e) => e.s[k])))}`);
const kinds = {}; ends.forEach((e) => { const k = JSON.stringify(Object.values(reached(e.s)).map(Number)); kinds[k] = (kinds[k] || 0) + 1; }); console.log('income,life,land:', kinds);
const won = ends.filter((e) => count(e.s) === 3);
console.log(`\n${won.length} ways to reach all three. How often each answer is in them, and its average score over all games:`);
QUESTIONS.forEach((q, i) => console.log(q.id.padEnd(7), Object.keys(q.answers).map((a) => { const g = ends.filter((e) => e.p[i] === a); return `${a} ${pct(won.filter((e) => e.p[i] === a).length, won.length || 1)} (${(g.reduce((n, e) => n + score(e.s), 0) / g.length).toFixed(0)})`; }).join('   ')));
const greedy = (f) => { const e = [...ends].sort((a, b) => f(b.s) - f(a.s))[0]; return `${e.p.join(' ')} -> ${Math.round(e.s.income)} ${e.s.life} ${e.s.land}`; };
console.log('\nbest income:', greedy((s) => s.income), '\nbest life:', greedy((s) => s.life), '\nbest land:', greedy((s) => s.land));
console.log('games one change away from all three:', pct(ends.filter((e) => count(e.s) < 3 && count((better(e.p) || e).s) === 3).length));
