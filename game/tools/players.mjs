// HOW HARD IS VISION 2050? Three simulated players play the Vision 2050 mode on every level,
// and the table shows how many of the 47 objectives each of them finishes.
// Run it with:  node game/tools/players.mjs        (add a number of games for each, for example 20)
//   careful  knows the game: reads the list of objectives, builds in a good order, checks power and workers,
//            takes the best looking answers and pays back debt. Better than most people.
//   first    a first game: also follows the list, but in any order, and answers by guessing.
//   clicks   never looks at the list.
import fs from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
const read = (f) => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const make = new Function(['economics', 'factories', 'vision', 'regions', 'problems', 'world', 'history', 'choices', 'government', 'stories', 'campaign'].map((x) => read('country/mongolia-' + x + '.js')).join('\n') + read('engine.js') +
  'return (mode, level) => makeEngine(...rulesOf(mode, level));')();

// The careful player's order of building: what earns money and opens other projects comes first.
const ORDER = new Map(`office:center tourism:north schools:center cashmere:north grid:south tourism:south solar:south water:south copper:south law:open insulation:center wind:south hospital:center meat:north rail:west grid:west schools:north law:coal emongolia:center techpark:center law:voice startup:center brand:center kinder:center housing:center civil:center law:insurance culture:center diaspora:center grid:east rail:east wind:east exchange:center missions:center farm:center pasture:west pasture:north rescue:west rescue:east port:south culture:north loans:center law:land satellite:north park:north fund:center buses:center reservoir:north restore:south hospital:north sports:center guard:west guard:east justice:center cyber:center script:center research:center heating:center solar:west greencity:center schools:west battery:south coldtrain:east pasture:east pasture:south`.split(' ').map((x, i) => [x.replace(':', '@'), i]));
// Which projects raise a number that an objective asks for.
const RAISES = {skills:['schools','culture'],jobs:['cashmere','tourism','meat'],income:['cashmere','copper','exchange'],variety:['cashmere','tourism','solar','meat'],delivery:['office','emongolia'],air:['insulation','heating','buses']};

const shuffle = (list, rnd) => list.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const any = (list, rnd) => list[Math.floor(rnd() * list.length)];
const guesses = (G, rnd) => { const ids = Object.keys(G.ASKS); return { ways: Object.fromEntries(ids.map((id) => [id, any(Object.keys(G.ASKS[id].ways), rnd)])), rank: Object.fromEntries(ids.map((id) => [id, rnd()])), offer: any([1, 'talk', 'no'], rnd), offerRank: rnd() }; };

// The projects and laws that the unfinished objectives still need, with what those need first.
function wanted(G, s) {
  const want = new Set(), laws = new Set();
  const need = (id, deep = 0) => {
    if (want.has(id) || deep > 4) return;
    want.add(id);
    for (const n of G.PROJECTS[id].needs || []) if (![].concat(n).some((x) => s.level[x])) need([].concat(n)[0], deep + 1);
  };
  for (const o of Object.values(G.objectives(s))) if (!o.done) for (const p of o.parts) if (!p.ok) {
    if (p.kind === 'built' || p.kind === 'lines') need(p.id);
    if (p.kind === 'any' || p.kind === 'kinds') p.id.forEach((x) => need(x));
    if (p.kind === 'law') laws.add(p.id);
    if (p.kind === 'metric') (RAISES[p.id] || []).forEach((x) => need(x));
    if (p.kind === 'max' && p.id === 'stoves') ['insulation', 'heating'].forEach((x) => need(x));
    if (p.kind === 'grass') need('pasture');
  }
  return { want, laws: [...laws] };
}

function play(G, seed, who) {
  const rnd = G.random(seed * 31 + 7), speeds = Object.keys(G.eco.mining), careful = who === 'careful';
  let s = G.newGame(seed);
  while (s.turn < G.LAST) {
    if (who === 'clicks') {
      s = G.wish(s, { choice: { ways: shuffle(Object.keys(G.EVENTS[G.eventOf(s)].ways), rnd).slice(0, 2) }, visits: guesses(G, rnd), speed: any(speeds, rnd), borrow: rnd() < 0.2 ? 2 : 0, builds: shuffle(G.OPTIONS, rnd).slice(0, 12), laws: rnd() < 0.3 ? [...s.laws, any(Object.keys(G.eco.laws), rnd)] : s.laws }).state;
      continue;
    }
    const has = (o) => s.built.some((b) => b.id === o.id && b.at === o.at), { want, laws } = wanted(G, s);
    const missing = G.OPTIONS.filter((o) => want.has(o.id) && !has(o) && !G.blocked(s, o.id, o.at)), builds = [];
    const list = careful ? missing.map((o) => [(ORDER.get(o.id + '@' + o.at) ?? 70) + rnd() * 6, o]).sort((a, b) => a[0] - b[0]).map((x) => x[1]) : shuffle(missing, rnd);
    let spare = G.powerOf(s).pool;
    for (const o of list.slice(0, careful ? 16 : 10)) {
      const power = G.PROJECTS[o.id].power || 0;
      if (careful && (G.preview(s, o.id, o.at).speed < 0.9 || (power < 0 && spare + power < 0))) continue;
      builds.push(o); spare += power;
    }
    if (careful && spare < 1) { const plant = [['wind', 'south'], ['solar', 'south'], ['wind', 'east'], ['solar', 'west']].map(([id, at]) => ({ id, at })).find((o) => !has(o) && !G.blocked(s, o.id, o.at)); if (plant) builds.unshift(plant); }
    const debt = s.debt + s.soft, last = s.turn === G.LAST - 1, law = laws.filter((l) => !s.laws.includes(l)).slice(0, 1);
    s = G.wish(s, careful
      ? { visits: 1, choice: 2, speed: s.turn < 3 ? 'fast' : 'steady', borrow: debt > 2 && (last || s.turn > 6) ? -Math.min(debt, last ? 99 : 4) : 0, extra: 2, grow: 6, builds, laws: [...s.laws, ...law] }
      : { visits: guesses(G, rnd), choice: rnd() < 0.5 ? 2 : 1, speed: any(speeds, rnd), borrow: rnd() < 0.2 ? 2 : 0, extra: s.coins > 20 ? 1 : 0, grow: 12, builds, laws: [...s.laws, ...law] }).state;
  }
  return s;
}

export { make, play, guesses, any };
if (isMainThread && process.argv[1] === fileURLToPath(import.meta.url)) {
  const games = Number(process.argv[2]) || 70, levels = ['easy', 'normal', 'hard', 'real', 'impossible'];
  const rows = await Promise.all(levels.map((level) => new Promise((ok, bad) => new Worker(new URL(import.meta.url), { workerData: { level, games } }).on('message', ok).on('error', bad))));
  console.log(`Objectives finished out of 47, average of ${games} games (fewest to most):`);
  console.table(Object.fromEntries(rows.map((r) => [r.level, r.cells])));
  console.log('Which objectives the players miss (percent of games, Normal):');
  console.table(rows[1].misses);
} else if (workerData && workerData.games) {
  const { level, games } = workerData, G = make('vision', level), cells = {}, misses = {};
  for (const who of ['careful', 'first', 'clicks']) {
    const done = []; let income = 0;
    for (let i = 1; i <= games; i++) {
      const s = play(G, i, who), list = Object.values(G.objectives(s));
      done.push(list.filter((o) => o.done).length); income += s.m.income / games;
      for (const o of list) (misses[o.id] ??= { careful: 0, first: 0, clicks: 0 })[who] += o.done ? 0 : 100 / games;
    }
    cells[who] = `${(done.reduce((a, b) => a + b) / games).toFixed(1)} (${Math.min(...done)} to ${Math.max(...done)})`; cells[who + ' income'] = Math.round(income);
  }
  for (const m of Object.values(misses)) for (const k in m) m[k] = Math.round(m[k]);
  parentPort.postMessage({ level, cells, misses: Object.fromEntries(Object.entries(misses).sort((a, b) => b[1].first - a[1].first)) });
}
