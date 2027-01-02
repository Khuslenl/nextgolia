// THE ENGINE: plays any list of answers. It knows nothing about Mongolia or about the screen.
// There is no luck: the same answers always give the same country.
const has = (s, need) => need === '' || (need[0] === '!' ? !has(s, need.slice(1)) : need === 'clean' ? s.land >= CLEAN : need === 'worn' ? s.land < WORN : s.have.includes(need));
const clamp = (n) => Math.max(0, Math.min(100, n));
const fresh = () => ({ ...START, have: [] });

// What an answer would do right now: the numbers, and the line that explains a link to an older choice.
function effect(s, q, id) {
  const a = QUESTIONS[q].answers[id], e = { inc: a.inc, life: a.life, land: a.land, line: null, good: true };
  for (const [need, line, change] of a.when || []) if (has(s, need)) {
    for (const k in change) e[k] += change[k];
    if (!e.line) { e.line = line; e.good = Object.values(change).some((v) => v > 0); }
  }
  return e;
}
const apply = (s, e, growth = 0) => ({ income: s.income * (1 + (growth + e.inc) / 100), life: clamp(s.life + e.life), land: clamp(s.land + e.land), have: s.have });
function choose(s, q, id) {
  const n = apply(s, effect(s, q, id), QUIET_GROWTH);
  n.have = [...s.have, ...(QUESTIONS[q].answers[id].gives || [])];
  return n;
}
// The bad year after question q, if there is one.
function trouble(s, q) {
  const ev = EVENTS.find((e) => e.after === q), c = ev && ev.cases.find(([need]) => has(s, need));
  return c ? { id: ev.id, year: ev.year, line: c[1], e: c[2], next: apply(s, c[2]) } : null;
}
// Plays a whole list of answers and gives back the country at the end.
function play(picks) {
  let s = fresh();
  picks.forEach((id, q) => { s = choose(s, q, id); const t = trouble(s, q); if (t) s = t.next; });
  return s;
}
const reached = (s) => ({ income: Math.round(s.income) >= GOAL.income, life: s.life >= GOAL.life, land: s.land >= GOAL.land });
const count = (s) => Object.values(reached(s)).filter(Boolean).length;
// How close the country is, 0 to 100. Each goal counts for a third, and going past a goal earns nothing extra.
const score = (s) => Math.floor(['income', 'life', 'land'].reduce((n, k) => n + Math.min(1, (s[k] - START[k] * (k === 'income')) / (GOAL[k] - START[k] * (k === 'income'))), 0) / 3 * 100 + 1e-9);
// The one older choice that would have helped most if it had been different.
function better(picks) {
  const now = play(picks), rank = (s) => count(s) * 1000 + score(s);
  let best = null;
  picks.forEach((was, q) => Object.keys(QUESTIONS[q].answers).forEach((id) => {
    if (id === was) return;
    const s = play(picks.map((p, i) => (i === q ? id : p)));
    if (rank(s) > rank(best ? best.s : now)) best = { q, id, was, s };
  }));
  return best;
}
