// THE ENGINE: the rules. It knows nothing about Mongolia's names or about the screen, and nothing here is random.
// A game is: { turn, money, income, life, land, built: [{ id, turn }], have: [], each: [], loan: turns left to pay, loans: [turns they were taken], said: [[turn, answer]] }
const LAST = YEARS.length - 2; // the turn of the last budget
const clamp100 = (n) => Math.max(0, Math.min(100, n));
const KEYS = ['money', 'inc', 'life', 'land'];
const fresh = () => ({ turn: 0, ...START, built: [], have: [], each: [], loan: 0, loans: [], said: [], spent: null });
const copy = (s) => ({ ...s, built: s.built.slice(), have: s.have.slice(), each: s.each.slice(), loans: s.loans.slice(), said: s.said.slice() });

// need: '' is always true, '!x' not x, 'x|y' one of them
function has(s, need) {
  if (!need) return true;
  if (need[0] === '!') return !has(s, need.slice(1));
  if (need.includes('|')) return need.split('|').some((n) => has(s, n));
  if (need === 'clean') return s.land >= RULES.clean;
  if (need === 'worn') return s.land < RULES.worn;
  if (need === 'loan') return s.loan > 0;
  if (need === 'many') return MANY.filter((id) => has(s, id)).length >= 3;
  return s.have.includes(need) || s.built.some((b) => b.id === need);
}
const power = (s) => s.built.reduce((n, b) => n + (PROJECTS[b.id].power || 0), RULES.power);
// How well a project runs: 1 full, 0.5 half, 0.25 when both the partner and the power are missing.
function speed(s, id) {
  const p = PROJECTS[id];
  return (p.needs && !has(s, p.needs) ? 0.5 : 1) * (p.power < 0 && power(s) < 0 ? 0.5 : 1);
}
// What one project gives every turn right now. Damage never slows down.
function gives(s, id) {
  const p = PROJECTS[id], k = speed(s, id);
  return Object.fromEntries(KEYS.map((m) => [m, (p[m] || 0) * (p[m] > 0 ? k : 1)]));
}
// What happens in one whole turn: the quiet changes, every project, older promises and the loan.
function yearly(s) {
  const sum = { money: RULES.budget, ...RULES.each };
  for (const b of s.built) { const g = gives(s, b.id); for (const k of KEYS) sum[k] += g[k]; }
  for (const e of s.each) for (const k in e) sum[k] += e[k];
  if (s.loan) sum.money -= RULES.loan.pay;
  return sum;
}
function change(s, e) { // adds a one-time change
  if (e.money) s.money = Math.max(0, s.money + e.money);
  if (e.inc) s.income *= 1 + e.inc / 100;
  if (e.life) s.life = clamp100(s.life + e.life);
  if (e.land) s.land = clamp100(s.land + e.land);
  if (e.each) s.each.push(e.each);
  if (e.gives) s.have.push(...e.gives);
  return s;
}

// ---------- The moment at the start of a turn ----------
const momentOf = (s) => MOMENTS[s.turn];
const hitOf = (s) => { const m = momentOf(s); return m && m.hit ? m.hit.find(([need]) => has(s, need)) : null; };
// hit() is applied once, when the turn begins. Then the player answers.
function begin(s) { const n = copy(s), h = hitOf(s); if (h) change(n, h[2]); return n; }
function answerEffect(s, id) {
  const a = momentOf(s).answers[id], e = { ...a, line: null };
  const w = (a.when || []).find(([need]) => has(s, need));
  if (w) { e.line = w[1]; for (const k in w[2]) e[k] = (e[k] || 0) + w[2][k]; }
  return e;
}
const canAnswer = (s, id) => { const a = momentOf(s).answers[id]; return !a.need || has(s, a.need) ? ((a.money || 0) < 0 && s.money + a.money < 0 ? 'money' : 'yes') : 'need'; };
function answer(s, id) { const n = change(copy(s), answerEffect(s, id)); n.said.push([s.turn, id]); return n; }

// ---------- Building ----------
const open = (s) => Object.keys(PROJECTS).filter((id) => PROJECTS[id].from <= s.turn);
const builtNow = (s) => s.built.filter((b) => b.turn === s.turn).length;
function canBuild(s, id) { // yes, or the reason why not
  const p = PROJECTS[id];
  if (s.built.some((b) => b.id === id)) return 'built';
  if (p.from > s.turn) return 'later';
  if (builtNow(s) >= RULES.crews) return 'crews';
  return s.money < p.cost ? 'money' : 'yes';
}
function build(s, id) { const n = copy(s); n.money -= PROJECTS[id].cost; n.built.push({ id, turn: s.turn }); return n; }
function unbuild(s, id) { const n = copy(s), i = n.built.findIndex((b) => b.id === id && b.turn === s.turn); if (i >= 0) { n.built.splice(i, 1); n.money += PROJECTS[id].cost; } return n; }
const canBorrow = (s) => !s.loan && s.turn <= RULES.loan.last;
function borrow(s) { const n = copy(s); n.money += RULES.loan.get; n.loan = RULES.loan.turns + 1; n.loans.push(s.turn); return n; } // +1: the turn it is taken is not paid
function payBack(s) { const n = copy(s); n.money -= RULES.loan.get; n.loan = 0; n.loans.pop(); return n; } // changing your mind in the same turn

// ---------- The years go by ----------
function pass(s) {
  const n = copy(s), justTaken = n.loan > RULES.loan.turns;
  const y = yearly(justTaken ? { ...n, loan: 0 } : n);
  change(n, { inc: y.inc, life: y.life, land: y.land }); n.money = Math.max(0, n.money + y.money);
  if (n.loan) n.loan--;
  n.turn++;
  return n;
}
// The last budget: all the money that is left goes to the three goals.
function spendLast(s, put) {
  const n = copy(s); n.spent = put;
  change(n, { inc: put.income * RULES.last.income, life: put.life * RULES.last.life, land: put.land * RULES.last.land });
  n.money -= put.income + put.life + put.land;
  return n;
}
const finish = (s, put) => pass(spendLast(s, put));
// 2050, if you built nothing more. Dangers are not counted.
function forecast(s) { let n = copy(s); while (n.turn <= LAST) n = pass(n); return n; }

const reached = (s) => ({ income: Math.round(s.income) >= GOAL.income, life: Math.round(s.life) >= GOAL.life, land: Math.round(s.land) >= GOAL.land });
const count = (s) => Object.values(reached(s)).filter(Boolean).length;
// How close the country is, 0 to 100. Each goal counts for a third. Going past a goal earns nothing extra.
const part = (s, k) => Math.max(0, Math.min(1, k === 'income' ? Math.log(s.income / START.income) / Math.log(GOAL.income / START.income) : s[k] / GOAL[k]));
const score = (s) => Math.floor((part(s, 'income') + part(s, 'life') + part(s, 'land')) / 3 * 100 + 1e-9);
const countryOf = (s) => COUNTRIES.find(([, ids, not]) => ids.every((id) => s.built.some((b) => b.id === id)) && !(not || []).some((id) => has(s, id)))[0];

// ---------- Looking back ----------
// A good way to use the last money: life and nature first if they can reach the goal, the rest goes to income.
function smartLast(s) {
  const end = finish(s, { income: 0, life: 0, land: 0 }), put = { income: 0, life: 0, land: 0 }; let left = Math.floor(s.money);
  for (const k of ['life', 'land']) { put[k] = Math.min(left, Math.max(0, Math.ceil((GOAL[k] - 0.5 - end[k]) / RULES.last[k]))); left -= put[k]; }
  put.income = left; return put;
}
// Plays a finished game again from its list of choices. What can't be paid for waits for the next turn.
function replay(said, built, loans) {
  let s = fresh(), queue = [];
  while (s.turn < LAST) {
    const t = s.turn; s = begin(s);
    const a = said.find(([at]) => at === t); if (a && momentOf(s)) s = answer(s, canAnswer(s, a[1]) === 'yes' ? a[1] : Object.keys(momentOf(s).answers).find((id) => canAnswer(s, id) === 'yes'));
    if (loans.includes(t) && canBorrow(s)) s = borrow(s);
    queue = [...queue, ...built.filter((b) => b.turn === t).map((b) => b.id)].filter((id) => { if (canBuild(s, id) !== 'yes') return true; s = build(s, id); return false; });
    s = pass(s);
  }
  return finish(s, smartLast(s));
}
const nearness = (s) => count(s) * 10 + part(s, 'income') * 2 + Math.min(1, part(s, 'life')) + Math.min(1, part(s, 'land'));
// The one choice that would have helped most if it had been different.
function better(s) {
  const same = replay(s.said, s.built, s.loans); // the same choices, but with the last money used well
  if (count(same) > count(s)) return { turn: LAST, s: same };
  let best = null, top = nearness(same) + 0.02;
  const look = (turn, a, b, n) => { const v = nearness(n); if (v > top) { top = v; best = { turn, a, b, s: n }; } };
  s.said.forEach(([t, a], i) => { for (const b in MOMENTS[t].answers) if (b !== a) look(t, a, b, replay(s.said.map((x, j) => (j === i ? [t, b] : x)), s.built, s.loans)); });
  s.built.forEach(({ id, turn }, i) => { for (const b in PROJECTS) if (PROJECTS[b].from <= turn && !s.built.some((x) => x.id === b)) look(turn, id, b, replay(s.said, s.built.map((x, j) => (j === i ? { id: b, turn } : x)), s.loans)); });
  return best;
}
