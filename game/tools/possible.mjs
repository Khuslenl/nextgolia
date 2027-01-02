// CAN ALL 47 OBJECTIVES STILL BE FINISHED? Run this after every change to the rules of the Vision 2050 mode.
// Run it with:  node game/tools/possible.mjs        (every level, about a minute each; or name one: easy, normal, hard, real, impossible)
// On each of four cores the careful player of players.mjs plays for 13 seconds. Then its three best games are
// improved by small changes, until one finishes all 47 or a minute is over. A miss means "not found", not "impossible".
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { make, play, guesses, any } from './players.mjs';
const TIME = 55000, LEVELS = ['easy', 'normal', 'hard', 'real', 'impossible'];

function look(level, part) {
  const G = make('vision', level), begin = Date.now(), rnd = G.random(part * 13 + 5), real = G.wish; let turns;
  const note = { ...G, wish: (s, t) => { turns.push(t); return real(s, t); } };
  const judge = (s) => { const list = Object.values(G.objectives(s)); return [list.filter((o) => o.done).length, list.reduce((a, o) => a + o.part, 0)]; };
  const better = (a, b) => b[0] - a[0] || b[1] - a[1], games = [];
  while (Date.now() - begin < TIME / 4) { const seed = part * 1000 + games.length; turns = []; games.push({ seed, v: judge(play(note, seed, 'careful')), turns }); }
  const best = games.sort((a, b) => better(a.v, b.v)).slice(0, 3); let changes = 0;
  while (Math.max(...best.map((g) => g.v[0])) < 47 && Date.now() - begin < TIME) {
    const g = best[changes++ % 3], next = g.turns.slice(), t = Math.floor(rnd() * next.length), x = next[t], kind = rnd();
    if (kind < 0.45) { // another project, one less, or both
      const builds = x.builds.slice();
      if (rnd() < 0.3 && builds.length) builds.splice(Math.floor(rnd() * builds.length), 1);
      if (rnd() < 0.8) builds.splice(Math.floor(rnd() * (builds.length + 1)), 0, any(rnd() < 0.2 ? G.UPS : G.OPTIONS, rnd));
      next[t] = { ...x, builds };
    } else if (kind < 0.55) { const u = Math.floor(rnd() * next.length), y = next[u]; next[t] = { ...x, builds: y.builds }; if (u !== t) next[u] = { ...y, builds: x.builds }; }
    else if (kind < 0.75) next[t] = { ...x, visits: rnd() < 0.3 ? 1 : guesses(G, rnd) };
    else if (kind < 0.8) next[t] = { ...x, borrow: any([0, 2, 4, -4, -99], rnd) };
    else if (kind < 0.86) next[t] = { ...x, speed: any(Object.keys(G.eco.mining), rnd) };
    else if (kind < 0.92) next[t] = { ...x, choice: any([0, 1, 2], rnd), grow: any([0, 6, 12, 99], rnd), extra: any([0, 1, 2], rnd) };
    else if (kind < 0.96) next[t] = { ...x, focus: any(Object.keys(G.C.focus), rnd) };
    else next[t] = { ...x, laws: [...new Set([...x.laws, any(Object.keys(G.eco.laws), rnd)])] };
    const v = judge(G.replay(g.seed, next));
    if (better(g.v, v) >= 0) { g.v = v; g.turns = next; }
  }
  const g = best.sort((a, b) => better(a.v, b.v))[0], s = G.replay(g.seed, g.turns);
  return { level, finished: g.v[0], country: g.seed, 'games played': games.length, 'changes tried': changes, buildings: s.built.length, missing: Object.values(G.objectives(s)).filter((o) => !o.done).map((o) => o.id).join(' ') };
}

if (isMainThread) {
  for (const level of LEVELS.filter((x) => process.argv.includes(x)).concat(LEVELS.some((x) => process.argv.includes(x)) ? [] : LEVELS)) {
    console.table(await Promise.all([1, 2, 3, 4].map((part) => new Promise((ok, bad) => new Worker(new URL(import.meta.url), { workerData: { level, part } }).on('message', ok).on('error', bad)))));
  }
} else parentPort.postMessage(look(workerData.level, workerData.part));
