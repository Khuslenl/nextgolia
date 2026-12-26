// BALANCE TEST. Plays thousands of games with different strategies and prints a table.
// Run it with:  node game/tools/balance.mjs         (add "quick" to leave out the search for best plans)
//               node game/tools/balance.mjs vision  (can all 47 objectives be finished?)
// Add easy, hard, real or impossible to test another difficulty level.
import fs from 'node:fs';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
const read = (f) => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const load = new Function(read('country/mongolia-economics.js') + read('country/mongolia-factories.js') +
  read('country/mongolia-vision.js') + read('country/mongolia-regions.js') + read('country/mongolia-problems.js') + read('country/mongolia-world.js') + read('country/mongolia-history.js') + read('country/mongolia-choices.js') + read('country/mongolia-government.js') + read('country/mongolia-stories.js') + read('engine.js') +
  'return (vision, level) => { const [base, places] = vision ? visionRules(ECONOMICS, REGIONS) : [ECONOMICS, REGIONS], [eco, ties] = levelRules(base, WORLD, level); return makeEngine(eco, FACTORIES, places, WORLDS, HELP, ties, CHOICES, GOVERNMENT, STORIES); };')();
const LEVEL = workerData?.level || ['easy', 'hard', 'real', 'impossible'].find((x) => process.argv.includes(x)) || 'normal';
const G = load(false, LEVEL);
const GAMES = 300, THINKING = 40; // the thinking players are slow, so they play fewer
const ALL = Object.keys(G.PROJECTS);

// want: projects in order of preference. help: how a problem is answered: 0 not at all, 1 the best that costs
// nothing, 2 the best, 'guess' two ways picked blindly. offer: 1 the best looking answer, or 'sign', 'talk', 'no', 'guess'.
// borrow: coins borrowed each turn.
// Thinking points are left out, so this measures the choices only.
// The two thinking players have no fixed list. For every choice they try each option and keep the
// best one. "Turn by turn" only looks at the end of this turn. "Plans ahead" follows each option
// to 2050, and sees that some projects lead to bigger ones.
const idle = () => ({ choice: 0, offer: 'no', builds: [], borrow: 0, speed: 'steady' });
function think(s, ahead) {
  const rest = G.LAST - s.turn - 1;
  const value = (t) => {
    const e = G.replay(0, null, [t, ...Array.from({ length: ahead ? rest : 0 }, idle)], s);
    let v = G.score(e).country + e.coins * (ahead ? 0 : 5);
    if (ahead && rest) for (const id in G.PROJECTS) { // half-finished big projects are worth something
      const needs = (G.PROJECTS[id].needs || []).map((n) => [].concat(n));
      if (needs.length && !e.level[id]) v += 10 * needs.filter((n) => n.some((x) => e.level[x])).length;
    }
    return v;
  };
  let best = idle(), v = -1;
  for (const choice of [0, 1, 2]) for (const speed of Object.keys(G.eco.mining)) {
    let t = { ...idle(), choice, offer: 1, speed, laws: s.laws }, now = value(t);
    for (let n = 0; n < 5; n++) {
      let add = null;
      const tests = [...G.OPTIONS.concat(G.UPS).filter((o) => o.up ? G.canUp(s, o.id, o.at) : !G.blocked(s, o.id, o.at)).map((o) => ({ ...t, builds: [...t.builds, o] })), ...Object.keys(G.eco.laws).filter((l) => !t.laws.includes(l)).map((l) => ({ ...t, laws: [...t.laws, l] }))];
      for (const x of tests) { const w = value(x); if (w > now + 0.5) { now = w; add = x; } }
      if (!add) break;
      t = add;
    }
    if (now > v) { v = now; best = t; }
  }
  return best;
}
// Two ways picked without reading anything.
const guess = (s, rnd) => ({ ways: shuffle(Object.keys(G.EVENTS[G.eventOf(s)].ways), rnd).slice(0, 2) });
const shuffle = (list, rnd) => list.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
function play(seed, plan) {
  const rnd = G.random(seed * 31 + 7), speeds = Object.keys(G.eco.mining);
  let s = G.newGame(seed);
  s.promise = plan.random ? G.PROMISES[Math.floor(rnd() * G.PROMISES.length)] : { size: 'safe', metric: 'jobs' };
  while (s.turn < G.LAST) {
    const last = s.turn === G.LAST - 1;
    const t = plan.think ? think(s, plan.ahead) : plan.random
      ? { choice: guess(s, rnd), offer: ['sign', 'talk', 'no'][Math.floor(rnd() * 3)], speed: speeds[Math.floor(rnd() * 3)], borrow: rnd() < 0.2 ? 2 : 0, builds: shuffle(G.OPTIONS, rnd), laws: rnd() < 0.2 ? shuffle(Object.keys(G.eco.laws), rnd).slice(0, 1) : s.laws }
      : { choice: plan.help === 'guess' ? guess(s, rnd) : plan.help ?? 2, offer: plan.offer ?? 1, speed: plan.speed || 'steady', borrow: last ? 0 : plan.borrow || 0, laws: plan.laws || [],
        builds: plan.want.flatMap((x) => { const [id, at] = x.split('@'); return at ? [{ id, at }] : G.OPTIONS.filter((o) => o.id === id); }) };
    s = G.wish(s, t).state;
  }
  return s;
}
const BALANCED = ['schools', 'office', 'tourism', 'solar@south', 'insulation', 'pasture', 'culture', 'cashmere@north', 'rail@east', 'meat@east', 'heating', 'rescue'];
const strategies = {
  'Random clicking': { random: true },
  'Do nothing': { want: [], help: 0, offer: 'no' },
  'Only mining': { want: ['water@south', 'grid@south', 'copper'], speed: 'fast' },
  'Only factories': { want: ['cashmere', 'copper', 'meat'] },
  'Only education': { want: ['schools', 'culture'] },
  'Plans ahead': { think: true, ahead: true },
  'Turn by turn': { think: true },
  // The same plan four times: only the answers differ. Guessing must be worse than not answering.
  'Balanced': { want: BALANCED },
  'Balanced, guesses at problems': { want: BALANCED, help: 'guess' },
  'Balanced, ignores problems': { want: BALANCED, help: 0 },
  'Balanced, signs every offer': { want: BALANCED, offer: 'sign' },
  'City first': { want: ['greencity', 'office', 'heating', 'insulation', 'solar@south', 'grid@south', 'schools@center', 'techpark', 'culture@center'], laws: ['coal'] },
  'Countryside first': { want: ['park', 'brand', 'coldtrain', 'tourism@north', 'pasture', 'meat@east', 'rail@east', 'culture', 'cashmere@west', 'schools', 'rescue', 'office'], laws: ['herds'] },
  'Copper giant': { want: ['battery@south', 'water@south', 'grid@south', 'copper', 'wind@south', 'heating', 'office', 'insulation'], laws: ['tax'] },
  'Borrow and build': { want: ['office', 'park', 'greencity', 'techpark', 'schools', 'solar', 'tourism', 'pasture', 'heating', 'insulation', 'culture'], borrow: 4 },
};
const stats = (a) => { a = a.slice().sort((x, y) => x - y); const q = (p) => a[Math.floor(p * (a.length - 1))];
  return { avg: Math.round(a.reduce((x, y) => x + y, 0) / a.length), low: q(0.05), high: q(0.95), min: a[0], max: a.at(-1) }; };
// Is every project useful? For each set of events, start from random plans and keep improving
// them. Then ban one project and search again: a useful project costs points when banned.
const SEEDS = 8, STARTS = 2, STEPS = 1500;
function search(seed, ban) {
  const look = G.searcher(seed, G.OPTIONS.filter((x) => x.id !== ban));
  for (let a = 0; a < STARTS; a++) { look.restart(); look.step(STEPS); }
  return { c: look.best, s: look.state };
}
// The searches are split over the computer's cores.
async function searchAll() {
  const jobs = [undefined, ...ALL], list = await spread(jobs.map((ban) => ({ ban }))), out = Object.fromEntries(jobs.map((ban, i) => [ban, list[i]]));
  const found = out[undefined], use = {};
  for (const id of ALL) {
    const lost = found.reduce((a, b, i) => a + b.c - out[id][i].c, 0) / SEEDS;
    use[id] = { 'in best plans': `${found.filter((b) => b.built.includes(id)).length}/${SEEDS}`, 'points lost if banned': Math.round(lost) };
  }
  // How alike the best plans are: 100% would mean the same projects every game.
  let alike = 0, pairs = 0;
  found.forEach((a, i) => found.slice(0, i).forEach((b) => {
    const both = a.bag.filter((x) => b.bag.includes(x)).length;
    alike += both / (a.bag.length + b.bag.length - both); pairs++;
  }));
  console.log(`Best plans share ${Math.round((100 * alike) / pairs)}% of their projects.`);
  console.log('Best plans found:', found.map((b) => b.c).join(', '));
  console.table(use);
}

const work = (workerData) => new Promise((ok, bad) => new Worker(new URL(import.meta.url), { workerData: { ...workerData, level: LEVEL } }).on('message', ok).on('error', bad));
// Runs jobs on all of the computer's cores.
async function spread(jobs) {
  const out = []; let next = 0;
  await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, async () => { while (next < jobs.length) { const i = next++; out[i] = await work(jobs[i]); } }));
  return out;
}
// Vision 2050 mode: searches four countries for at most 55 seconds each.
if (isMainThread && process.argv.includes('vision')) {
  const rows = await spread([1, 2, 3, 4].map((country) => ({ country })));
  console.log('Objectives finished by the best plan found, out of 47:'); console.table(rows);
} else if (workerData && workerData.country) {
  const V = load(true, LEVEL), look = V.searcher(workerData.country), start = Date.now(); let plans = 0;
  while (look.best < 47 && Date.now() - start < 55000) { look.step(100); plans += 100; }
  parentPort.postMessage({ country: workerData.country, finished: look.best, income: Math.round(look.state.m.income), 'plans tried': plans });
} else if (isMainThread) {
  const table = {}, all = {}, names = Object.keys(strategies);
  const jobs = names.flatMap((name) => (strategies[name].think ? [0, 1, 2, 3].map((part) => ({ name, from: part * THINKING / 4, count: THINKING / 4 })) : [{ name, from: 0, count: GAMES }]));
  jobs.sort((a, b) => !!strategies[b.name].think - !!strategies[a.name].think);
  const done = await spread(jobs);
  for (const name of names) {
    const games = done.filter((_, i) => jobs[i].name === name).flat();
    all[name] = games.map((g) => g.country);
    const mean = (f) => Math.round(games.reduce((a, g) => a + f(g), 0) / games.length);
    table[name] = { ...stats(all[name]), solved: mean((g) => g.solved), coins: mean((g) => g.coins), ...Object.fromEntries(G.METRICS.map((k) => [k, mean((g) => g.m[k])])), ...Object.fromEntries(Object.keys(games[0].goals).map((k) => ['*' + k.slice(0, 6), mean((g) => g.goals[k])])) };
  }
  console.log(`${GAMES} games for each strategy (${THINKING} for the two that think). Scores are out of 900, thinking points left out. * marks the nine goals.`);
  console.table(table);
  const wins = {};
  for (let i = 0; i < THINKING; i++) {
    const best = names.reduce((a, b) => (all[b][i] > all[a][i] ? b : a));
    wins[best] = (wins[best] || 0) + 1;
  }
  console.log('Which strategy won each game:', wins);
  if (!process.argv.includes('quick')) await searchAll();
} else if (workerData.name) {
  parentPort.postMessage(Array.from({ length: workerData.count }, (_, i) => { const s = play(workerData.from + i + 1, strategies[workerData.name]); const { country, goals } = G.score(s); return { country, goals, m: s.m, coins: s.coins, solved: s.ready }; }));
} else {
  parentPort.postMessage(Array.from({ length: SEEDS }, (_, i) => {
    const b = search(i + 1, workerData.ban);
    return { c: b.c, built: ALL.filter((id) => G.total(b.s, id)), bag: b.s.built.map((x) => x.id + x.at) };
  }));
}
