// BALANCE TEST. Plays thousands of games with different strategies and prints a table.
// Run it with:  node game/tools/balance.mjs
import fs from 'node:fs';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
const read = (f) => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const load = new Function(read('country/mongolia-economics.js') + read('country/mongolia-factories.js') +
  read('engine.js') + 'return makeEngine(ECONOMICS, FACTORIES);');
const G = load();
const GAMES = 1000;
const ALL = Object.keys(G.PROJECTS);

// want: projects in order of preference. opt: event choices. borrow: coins borrowed each turn.
// Thinking points are left out, so this measures the choices only.
// The thinking player has no fixed list. Each turn they rank projects by how much they help the
// numbers that are weakest right now, for the price, and avoid running short of power.
function byNeed(s) {
  const part = G.score(s).part, spare = G.power(s, G.levelsAfter(s, []));
  const worth = (id) => {
    const p = G.PROJECTS[id], turns = G.LAST - s.turn - p.delay;
    let v = 0;
    for (const k in p.fx) v += k === 'growth' ? (1 - part.income) * p.fx[k] * 0.4 : (1.1 - part[k]) * p.fx[k];
    if (p.power < 0 && spare + p.power < 0) v *= 0.4;
    if (p.power > 0 && spare < 2) v += 4;
    return (v * turns) / (G.costOf(s, id) + 1);
  };
  return ALL.map((id) => [worth(id), id]).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}
function play(seed, plan) {
  const rnd = G.random(seed * 31 + 7);
  let s = G.newGame(seed);
  while (s.turn < G.LAST) {
    let c = plan.random ? Math.floor(rnd() * 2) : (plan.opt || {})[G.eventOf(s)] || 0;
    if (!G.canChoose(s, c)) c = 1 - c;
    s = G.chooseEvent(s, c);
    const borrow = plan.random ? (rnd() < 0.25 ? 3 : 0) : s.turn < G.LAST - 1 ? plan.borrow || 0 : 0;
    const table = G.offer(s);
    const want = (plan.random ? ALL.slice().sort(() => rnd() - 0.5) : plan.think ? byNeed(s) : plan.want).filter((id) => table.includes(id));
    const picks = [];
    let left = s.coins + borrow;
    for (const id of want) {
      const have = G.total(s, id) + picks.filter((x) => x === id).length;
      if (picks.length >= G.MAX_PICKS || picks.includes(id) || have >= G.MAX_LEVEL) continue;
      const cost = G.costOf(s, id);
      if (cost > left) { if (plan.wait) break; continue; }
      if (plan.random && rnd() < 0.3) continue;
      picks.push(id); left -= cost;
    }
    s = G.resolve(s, picks, Math.max(borrow - left, 0) ? borrow - Math.min(left, borrow) : borrow).state;
  }
  return s;
}
const strategies = {
  'Random': { random: true },
  'Do nothing': { want: [] },
  'Only mining': { want: ['copper'] },
  'Only factories': { want: ['cashmere', 'copper', 'meat'] },
  'Only education': { want: ['schools'], opt: { boom: 1 } },
  'Thinks each turn': { think: true, opt: { boom: 1, video: 1 } },
  'Balanced': { want: ['schools', 'insulation', 'pasture', 'solar', 'rail', 'meat', 'heating', 'wind', 'tourism', 'cashmere', 'copper'], opt: { boom: 1, video: 1 } },
  'Heavy borrowing': { want: ['schools', 'insulation', 'pasture', 'solar', 'rail', 'meat', 'heating', 'wind', 'tourism', 'cashmere', 'copper'], borrow: 6, opt: { boom: 1, video: 1 } },
  'Green and tourism': { want: ['pasture', 'insulation', 'tourism', 'solar', 'wind', 'heating', 'schools', 'meat', 'rail'], opt: { boom: 1, video: 1 } },
  'Trade and industry': { want: ['rail', 'solar', 'cashmere', 'pasture', 'insulation', 'tourism', 'meat', 'wind', 'copper', 'schools', 'heating'], opt: { boom: 1 } },
  'Copper, then clean up': { want: ['copper', 'solar', 'insulation', 'wind', 'pasture', 'rail', 'heating', 'schools', 'tourism', 'meat'], opt: { boom: 1, video: 1 } },
};
const stats = (a) => { a = a.slice().sort((x, y) => x - y); const q = (p) => a[Math.floor(p * (a.length - 1))];
  return { avg: Math.round(a.reduce((x, y) => x + y, 0) / a.length), low: q(0.05), high: q(0.95), min: a[0], max: a.at(-1) }; };
// Is every project useful? For each set of events, start from random plans and keep improving
// them. Then ban one project and search again: a useful project costs points when banned.
const SEEDS = 12, STARTS = 4, STEPS = 900;
function run(seed, plan) {
  let s = G.newGame(seed);
  while (s.turn < G.LAST) {
    const p = plan[s.turn];
    s = G.chooseEvent(s, G.canChoose(s, p.opt) ? p.opt : 1 - p.opt);
    const picks = []; let left = s.coins + p.borrow;
    const table = G.offer(s);
    for (const id of p.want) {
      if (!table.includes(id) || picks.length >= G.MAX_PICKS || G.total(s, id) >= G.MAX_LEVEL || G.costOf(s, id) > left) continue;
      picks.push(id); left -= G.costOf(s, id);
    }
    s = G.resolve(s, picks, p.borrow).state;
  }
  return s;
}
function search(seed, ban) {
  const rnd = G.random(seed * 97 + 3), ids = ALL.filter((x) => x !== ban);
  const turn = () => ({ opt: rnd() < 0.5 ? 0 : 1, borrow: [0, 0, 0, 2, 4, 6][Math.floor(rnd() * 6)],
    want: ids.slice().sort(() => rnd() - 0.5).slice(0, Math.floor(rnd() * 4)) });
  let best = null;
  for (let a = 0; a < STARTS; a++) {
    let plan = Array.from({ length: G.LAST }, turn), s = run(seed, plan), c = G.score(s).country;
    for (let i = 0; i < STEPS; i++) {
      const next = plan.slice(), t = Math.floor(rnd() * G.LAST), kind = rnd();
      if (kind < 0.5) { // swap, add or drop one project
        const want = next[t].want.slice(), id = ids[Math.floor(rnd() * ids.length)];
        if (want.includes(id)) want.splice(want.indexOf(id), 1);
        else if (want.length < 3) want.push(id);
        else want[Math.floor(rnd() * 3)] = id;
        next[t] = { ...next[t], want };
      } else if (kind < 0.7) next[t] = turn();
      else if (kind < 0.85) next[t] = { ...next[t], opt: 1 - next[t].opt };
      else next[t] = { ...next[t], borrow: [0, 2, 4, 6][Math.floor(rnd() * 4)] };
      const s2 = run(seed, next), c2 = G.score(s2).country;
      if (c2 >= c) { plan = next; s = s2; c = c2; }
    }
    if (!best || c > best.c) best = { c, s };
  }
  return best;
}
// The searches are split over the computer's cores.
async function searchAll() {
  const jobs = [undefined, ...ALL], out = {};
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, async () => {
    while (next < jobs.length) {
      const ban = jobs[next++];
      out[ban] = await new Promise((ok, bad) => new Worker(new URL(import.meta.url), { workerData: { ban } }).on('message', ok).on('error', bad));
    }
  }));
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

if (isMainThread) {
  const table = {}, all = {};
  for (const [name, plan] of Object.entries(strategies)) {
    const games = Array.from({ length: GAMES }, (_, i) => play(i + 1, plan));
    all[name] = games.map((s) => G.score(s).country);
    const mean = (k) => Math.round(games.reduce((a, s) => a + s.m[k], 0) / GAMES);
    table[name] = { ...stats(all[name]), income: mean('income'), jobs: mean('jobs'), air: mean('air'), skills: mean('skills'), grass: mean('grass'), variety: mean('variety') };
  }
  console.log(`${GAMES} games for each strategy. Scores are out of 900 (thinking points left out).`);
  console.table(table);
  const wins = {};
  for (let i = 0; i < GAMES; i++) {
    const best = Object.keys(all).reduce((a, b) => (all[b][i] > all[a][i] ? b : a));
    wins[best] = (wins[best] || 0) + 1;
  }
  console.log('Which strategy won each set of events:', wins);
  await searchAll();
} else {
  parentPort.postMessage(Array.from({ length: SEEDS }, (_, i) => {
    const b = search(i + 1, workerData.ban);
    return { c: b.c, built: ALL.filter((id) => G.total(b.s, id)),
      bag: ALL.flatMap((id) => Array.from({ length: G.total(b.s, id) }, (_, n) => id + n)) };
  }));
}
