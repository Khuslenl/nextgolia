// Plays many games by itself, to check that the game is fair: can it be won, in how many ways, and is guessing punished?
// Run: node simple/tools/balance.mjs        (about 20 seconds; a number after it changes how many players learn by replaying)
import fs from 'node:fs';
const read = (f) => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const E = new Function(read('mongolia.js') + read('engine.js') + 'return{PROJECTS,MOMENTS,GOAL,RULES,LAST,fresh,begin,answer,canAnswer,momentOf,canBuild,build,borrow,canBorrow,pass,finish,forecast,count,score,reached,countryOf,part,power,has,smartLast,better}')();
const rnd = (n) => Math.floor(Math.random() * n), pick = (a) => a[rnd(a.length)], ids = Object.keys(E.PROJECTS);
const lastPut = (s) => E.finish(s, E.smartLast(s));
const answers = (s) => (E.momentOf(s) ? Object.keys(E.momentOf(s).answers).filter((id) => E.canAnswer(s, id) === 'yes') : []);
const can = (s) => ids.filter((id) => E.canBuild(s, id) === 'yes');
function play(think, ask) { let s = E.fresh(); while (s.turn < E.LAST) { s = E.begin(s); const a = answers(s); if (a.length) s = E.answer(s, ask(s, a)); s = E.pass(think(s)); } return lastPut(s); }
const gap = (s, k) => Math.max(0, k === 'income' ? 1 - E.part(s, k) : (E.GOAL[k] - s[k]) / (E.GOAL[k] - 20));
const worth = (s) => { const g = ['income', 'life', 'land'].map((k) => gap(s, k)); return 3 - g[0] - g[1] - g[2] - Math.max(...g); }; // the goal that is furthest away counts twice
const row = (pool) => [0, 1, 2, 3].map((k) => (pool.filter((s) => E.count(s) === k).length / pool.length * 100).toFixed(1).padStart(5) + '%').join(' ') + `   score ${(pool.reduce((n, s) => n + E.score(s), 0) / pool.length).toFixed(0)}`;
const times = (n, f) => Array.from({ length: n }, f);
console.log('goals reached                 0      1      2      3');
console.log('clicks anything        ', row(times(1500, () => play((s) => { for (;;) { const c = can(s); if (!c.length || rnd(10) === 0) return s; s = E.build(s, pick(c)); } }, (s, a) => pick(a)))));
// A first game: takes what moves the forecast on the screen most, with some own taste. Does not plan for dangers.
const first = (noise) => () => { const like = {}, t = (id) => (like[id] ??= (Math.random() * 2 - 1) * noise), v = (s) => worth(E.forecast(s));
  return play((s) => { for (;;) { const now = v(s), b = can(s).map((id) => [id, v(E.build(s, id)) - now + t(id)]).sort((a, b) => b[1] - a[1])[0]; if (!b || b[1] <= 0) return s; s = E.build(s, b[0]); } }, (s, a) => a.map((id) => [id, v(E.answer(s, id)) + t(id)]).sort((x, y) => y[1] - x[1])[0][0]); };
console.log('follows the forecast   ', row(times(400, first(0.05))));
// Players who play again and again: they change one thing in their plan and keep it when it helps.
const PLACES = E.MOMENTS.flatMap((m, i) => (m ? [i] : []));
const newPlan = () => ({ order: ids.slice().sort(() => Math.random() - 0.5), say: Object.fromEntries(PLACES.map((i) => [i, pick(Object.keys(E.MOMENTS[i].answers))])), loan: pick([0, 1, 2, 3, 4, 9, 9, 9]), wait: times(E.LAST, () => rnd(4) === 0) });
function run(plan) { const order = plan.order.slice(); let s = E.fresh();
  while (s.turn < E.LAST) { s = E.begin(s); const a = answers(s), t = s.turn; if (a.length) s = E.answer(s, a.includes(plan.say[t]) ? plan.say[t] : a[0]); if (plan.loan === t && E.canBorrow(s)) s = E.borrow(s);
    for (let i = 0; i < order.length && s.built.filter((b) => b.turn === t).length < E.RULES.crews;) { const r = E.canBuild(s, order[i]); if (r === 'yes') s = E.build(s, order.splice(i, 1)[0]); else if (r === 'money' && plan.wait[t]) break; else i++; }
    s = E.pass(s); }
  return lastPut(s); }
function change(p) { const q = structuredClone(p), k = rnd(6); if (k < 3) { const [x] = q.order.splice(rnd(ids.length), 1); q.order.splice(rnd(ids.length), 0, x); } else if (k === 3) { const i = pick(PLACES); q.say[i] = pick(Object.keys(E.MOMENTS[i].answers)); } else if (k === 4) q.loan = pick([0, 1, 2, 3, 4, 9, 9, 9]); else { const i = rnd(E.LAST); q.wait[i] = !q.wait[i]; } return q; }
function learn(tries) { let p = newPlan(), s = run(p), v = worth(s), n = 1; while (n < tries && E.count(s) < 3) { const q = change(p), r = run(q), w = worth(r); n++; if (w >= v) { p = q; s = r; v = w; } } return { s, n }; }
const N = +process.argv[2] || 400;
const ten = times(N, () => learn(12).s), hundred = times(N, () => learn(1500)), ends = hundred.map((x) => x.s), won = ends.filter((s) => E.count(s) === 3);
console.log('after 12 changes       ', row(ten)); console.log('after 100 changes      ', row(times(N, () => learn(100).s))); console.log('after 1,500 changes    ', row(ends));
const share = (names, f) => names.map((id) => `${id} ${Math.round(won.filter((s) => f(s, id)).length / won.length * 100)}`).join('  ');
console.log(`\nOut of ${won.length} different players who won, how many percent used:`);
console.log('  ' + share(ids, (s, id) => s.built.some((b) => b.id === id))); for (const i of PLACES) console.log('  ' + E.MOMENTS[i].id + ': ' + share(Object.keys(E.MOMENTS[i].answers), (s, id) => s.said.some((x) => x[1] === id)));
console.log('  borrowed ' + Math.round(won.filter((s) => s.loans.length).length / won.length * 100), ' projects built ' + (won.reduce((n, s) => n + s.built.length, 0) / won.length).toFixed(1), ' nature ' + Math.round(won.reduce((n, s) => n + s.land, 0) / won.length), ' life ' + Math.round(won.reduce((n, s) => n + s.life, 0) / won.length));
console.log('  different sets of projects: ' + new Set(won.map((s) => s.built.map((b) => b.id).sort().join())).size + '; countries: ' + Object.entries(won.reduce((o, s) => { const c = E.countryOf(s); o[c] = (o[c] || 0) + 1; return o; }, {})).map((x) => x.join(' ')).join(', '));
console.log('  first turn: ' + Object.entries(won.reduce((o, s) => { const c = s.built.filter((b) => b.turn === 0).map((b) => b.id).sort().join('+'); o[c] = (o[c] || 0) + 1; return o; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 9).map((x) => x.join(' ')).join(', '));
