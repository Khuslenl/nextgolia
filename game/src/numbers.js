// THE NUMBERS YOU DECIDE WITH: money in dollars, the forecast, market prices, the business case of a project,
// and the screens built around them: where a game begins, the summit and the review of Vision 2050.
// The rules are in country/mongolia-campaign.js, the words in text-campaign.js.

// ---------- Money ----------
// The engine counts in units. The screens show dollars: one unit is C.unit million (a game rule, not a price list).
function cash(n, sign = false) {
  const v = Math.abs(Math.round(n * 10) / 10) * engine.C.unit, big = v >= 1000, mn = prefs.lang === 'mn';
  const text = big ? (v / 1000).toFixed(v >= 20000 || v % 1000 < 50 || v % 1000 > 950 ? 0 : 1) : String(Math.round(v / 10) * 10);
  return `${n < 0 && v ? '−' : sign && v ? '+' : ''}$${text}${big ? (mn ? ' тэрбум' : 'bn') : v ? (mn ? ' сая' : 'm') : ''}`;
}
const points1 = (n) => `${signed(Math.abs(n) < 0.05 ? 0 : n, 1)}%`;

// ---------- Looking ahead ----------
// How near a country is to the nine goals, in percent. In the long game: how many of the 47 objectives are done.
const nearness = (g) => (app.mode === 'vision' ? engine.score(g).total : Math.round(engine.average(g)));
const valueOf = (g, k) => (k === 'score' ? nearness(g) : k === 'worth' ? engine.worthOf(g) : k === 'inflation' ? g.inflation : g.m[k]);
const inWords = (k, v) => (k === 'score' ? (app.mode === 'vision' ? `${Math.round(v)}/47` : `${Math.round(v)}%`) : k === 'worth' ? cash(v) : k === 'income' ? money(v) : k === 'inflation' ? `${v.toFixed(1)}%` : String(Math.round(v)));
// A turn without a problem has nothing to answer.
const answered = (g) => (g.answer ? g : engine.chooseEvent(g, { ways: [] }));
const yearAfter = (turn) => (turn + 1 < engine.LAST ? year(turn + 1).from : 2050);
let ahead = { none: {}, plan: {}, cases: {} };
// The country in the years to come, with the plan on the screen and with nothing more. Remembered until something changes.
function outlook(plan = planNow()) {
  const g = app.game, at = `${app.mode}${app.level}${g.seed}/${g.turn}/${g.coins}/${g.visits.length}/${g.m.income}/${g.debt}`, key = `${at}|${JSON.stringify(plan)}`;
  if (ahead.none.key !== at) ahead.none = { key: at, list: engine.project(answered(g), emptyPlan(g)) };
  if (ahead.plan.key !== key) { ahead.plan = { key, list: engine.project(answered(g), plan) }; ahead.cases = {}; ahead.base = null; }
  return { none: ahead.none.list || [], plan: ahead.plan.list };
}
// The business case of a project in one place.
function caseOf(id, at, who = engine.usual(id), fix = false) {
  outlook(); const key = [id, at, JSON.stringify(who), fix].join();
  if (!(key in ahead.cases)) { const g = answered(app.game); ahead.base = ahead.base || engine.loosely(g, planNow()); ahead.cases[key] = engine.businessCase(g, planNow(), { id, at, ...(who && { who }), ...(fix && { fix }) }, ahead.base); }
  return ahead.cases[key];
}
const knownCase = (id, at) => ahead.cases[[id, at, JSON.stringify(engine.usual(id)), false].join()];
// The best open place for a project, by what it does for the goals.
function bestCase(id) {
  const open = placesFor(id).filter((at) => !engine.blocked(planned(), id, at)); if (!open.length) return null;
  return open.map((at) => [at, caseOf(id, at)]).filter((x) => x[1]).sort((a, b) => b[1].share - a[1].share || b[1].total - a[1].total)[0] || null;
}
const backWord = (c) => (c.back === null ? t('neverBack', { n: cash(c.total) }) : t('backIn', { year: year(c.back).to }));
// On a card: what it does for the number you are looking at, and when it has paid for itself.
function caseLine(id, k = caseTab()) {
  const best = bestCase(id); if (!best) return ''; const c = best[1], n = k === 'score' ? c.share : k === 'power' ? c.power : c.m[k];
  const text = k === 'score' ? points1(n) : k === 'income' ? `${n < 0 ? '−' : '+'}${money(Math.abs(n))}` : k === 'power' ? watts(Math.round(n), true) : `${signed(Math.round(n))}${SHARE[k] ? '%' : ''}`;
  return `<b class="${n > 0.04 ? 'yes' : n < -0.04 ? 'no' : ''}">${text}</b><span class="${c.back === null ? 'no' : ''}">${c.back === null ? `${cash(c.total)} ${t('by2050')}` : t('backShort', { year: year(c.back).to })}</span>`;
}
const caseTab = () => { const k = app.mode === 'vision' || app.mode === 'learn' && app.game.turn < 2 ? 'score' : app.fix; return !k || k === 'for' || k === 'all' ? 'score' : k; };
// Working out every card takes time, so it happens in small pieces after the page is drawn.
let filling = 0;
function fillCases() {
  clearTimeout(filling); const todo = [...document.querySelectorAll('[data-case]:empty')];
  const more = () => {
    for (const stop = performance.now() + 7; todo.length && performance.now() < stop;) {
      const e = todo[0], id = e.dataset.case; if (!e.isConnected) { todo.shift(); continue; }
      const at = placesFor(id).find((x) => knownCase(id, x) === undefined && !engine.blocked(planned(), id, x)); if (at) { caseOf(id, at); continue; }
      e.innerHTML = caseLine(id) || '&nbsp;'; todo.shift();
    }
    if (todo.length) filling = setTimeout(more, 16);
  };
  filling = setTimeout(more, 60);
}

// ---------- Charts ----------
// Everything so far, then two ways ahead: the plan (orange) and nothing more (blue, dashed). flags: what you promised, and when.
const LINE = { past: '#f4f2ff', plan: '#ff8a3c', none: '#7f8be8', flag: '#ffc93d' };
function pastOf(k) {
  const s = turns.get(), g = app.game, list = s.seed === g.seed && s.mode === app.mode && s.level === app.level ? s.list.slice(0, g.turn).map((x) => x.game) : [];
  return [...list, g].map((x) => [x.turn < engine.LAST ? year(x.turn).from : 2050, valueOf(x, k)]);
}
const flagsOf = (k) => (app.game.promise || []).map((c, i) => ({ c, year: engine.C.promise.years[i] })).filter(({ c }) => c[0] === 'm' && c[1] === k).map(({ c, year: y }) => ({ year: y, v: c[2] }));
function aheadChart(k, { w = 340, h = 150, small = false } = {}) {
  const see = outlook(), start = pastOf(k), last = start.at(-1), line = (list) => (list ? [last, ...list.map((s, i) => [yearAfter(app.game.turn + i), valueOf(s, k)])] : []), plan = line(see.plan), none = line(see.none), flags = small ? [] : flagsOf(k);
  const goal = small ? null : k === 'income' ? engine.eco.incomeGoal : null, all = [...start, ...plan, ...none].map((x) => x[1]).concat(flags.map((f) => f.v), goal || []), full = k === 'score' ? Math.min(outOf(), Math.ceil(Math.max(...all, 12) / 10 + 0.5) * 10) : ['income', 'worth', 'inflation'].includes(k) ? null : 100;
  const low = small ? Math.min(...all) - 1 : Math.min(0, ...all), high = small ? Math.max(...all) + 1 : full || Math.max(...all, low + 1) * 1.06, C = small ? { l: 3, r: 5, t: 5, b: 5 } : { l: 40, r: 12, t: 12, b: 20 };
  const X = (y) => C.l + (y - 2027) / 23 * (w - C.l - C.r), Y = (v) => h - C.b - (v - low) / (high - low) * (h - C.t - C.b), path = (list) => (list.length ? `M${list.map((p) => `${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('L')}` : '');
  const short = (v) => (k === 'worth' ? cash(v) : k === 'income' ? `$${Math.round(v / 1000)}k` : Math.round(v)), end = plan.at(-1) || none.at(-1);
  return `<svg class="ahead ${small ? 'small' : ''}" viewBox="0 0 ${w} ${h}" ${small ? 'aria-hidden="true"' : `role="img" aria-label="${t('chartSays', { a: inWords(k, last[1]), b: end ? inWords(k, end[1]) : '?' })}"`}>
    ${small ? '' : [low, (low + high) / 2, high].map((v) => `<path class="grid" d="M${C.l} ${Y(v)}H${w - C.r}"/><text x="${C.l - 5}" y="${Y(v) + 4}" text-anchor="end">${short(v)}</text>`).join('') + [2027, 2035, 2043, 2050].map((y) => `<text x="${X(y)}" y="${h - 4}" text-anchor="${y === 2027 ? 'start' : y === 2050 ? 'end' : 'middle'}">${y}</text>`).join('')}
    ${goal ? `<path d="M${C.l} ${Y(goal)}H${w - C.r}" stroke="${LINE.flag}" class="goalline"/>` : ''}<path class="now" d="M${X(last[0])} ${C.t}V${h - C.b}"/>
    <path d="${path(none)}" stroke="${LINE.none}" class="ln dash"/><path d="${path(plan)}" stroke="${LINE.plan}" class="ln"/><path d="${path(start)}" stroke="${LINE.past}" class="ln"/>
    ${flags.map((f) => `<path d="M${X(f.year)} ${Y(f.v)}l-6 -9h12z" fill="${LINE.flag}"/>`).join('')}${end ? `<circle cx="${X(end[0])}" cy="${Y(end[1])}" r="${small ? 3 : 4.500}" fill="${plan.length ? LINE.plan : LINE.none}"/>` : ''}<circle cx="${X(last[0])}" cy="${Y(last[1])}" r="${small ? 2.500 : 4}" fill="${LINE.past}"/></svg>`;
}
const key3 = (goal, flags) => `<ul class="legend"><li><i style="--r:${LINE.past}"></i>${t('soFar')}</li><li><i style="--r:${LINE.plan}"></i>${t('withPlan')}</li><li><i class="dash" style="--r:${LINE.none}"></i>${t('nothingMore')}</li>${goal ? `<li><i style="--r:${LINE.flag}"></i>${t('realGoalLine')}</li>` : ''}${flags ? `<li><i class="flagged" style="--r:${LINE.flag}"></i>${t('promiseWord')}</li>` : ''}</ul>`;
// The price of one kind of goods: what it was, and the range it will probably stay in.
function priceChart(k, { w = 340, h = 112 } = {}) {
  const g = app.game, C = { l: 30, r: 10, t: 8, b: 18 }, X = (i) => C.l + i / (engine.LAST - 1) * (w - C.l - C.r), Y = (v) => h - C.b - (v - 45) / 115 * (h - C.t - C.b), now = Math.min(g.turn, engine.LAST - 1);
  const old = Array.from({ length: now + 1 }, (_, i) => [i, g.prices[k][i]]), range = Array.from({ length: engine.LAST - now }, (_, i) => [now + i, engine.priceSeen(g, k, now + i)]).filter((x) => x[1]), at = (p) => p.map(([i, v]) => `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('L');
  const band = range.length > 1 ? `<path class="band" d="M${at(range.map(([i, r]) => [i, r[1]]))}L${at(range.map(([i, r]) => [i, r[0]]).reverse())}Z"/><path d="M${at(range.map(([i, r]) => [i, (r[0] + r[1]) / 2]))}" stroke="${LINE.plan}" class="ln dash"/>` : '';
  return `<svg class="ahead" viewBox="0 0 ${w} ${h}" role="img" aria-label="${t('market_' + k)}: ${g.prices[k][now]}">${[50, 100, 150].map((v) => `<path class="grid ${v === 100 ? 'mid' : ''}" d="M${C.l} ${Y(v)}H${w - C.r}"/><text x="${C.l - 5}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}<text x="${C.l}" y="${h - 3}">2027</text><text x="${w - C.r}" y="${h - 3}" text-anchor="end">2050</text>${band}<path d="M${at(old)}" stroke="${LINE.past}" class="ln"/><circle cx="${X(now)}" cy="${Y(g.prices[k][now])}" r="4.500" fill="${LINE.past}"/></svg>`;
}
const priceNow = (k) => app.game.prices[k][Math.min(app.game.turn, engine.LAST - 1)];
const priceNext = (k) => { const g = app.game; return g.turn + 1 < engine.LAST ? engine.priceSeen(g, k, g.turn + 1) : null; };
const trend = (k) => { const n = priceNext(k); if (!n) return ''; const d = (n[0] + n[1]) / 2 - priceNow(k); return `<em class="${d > 5 ? 'yes' : d < -5 ? 'no' : ''}">${t(d > 5 ? 'goesUp' : d < -5 ? 'goesDown' : 'staysSame', { n: Math.round((n[0] + n[1]) / 2) })}</em>`; };

// ---------- The promise a game starts with ----------
const promiseNo = (g = app.game) => (g.promise && g.dates.length < g.promise.length ? g.dates.length : -1);
const promiseTurn = (i) => Array.from({ length: engine.LAST }, (_, n) => n).find((n) => engine.promiseAt(n) === i);
function condNow([kind, ...x], g) {
  const n = { m: () => Math.round(g.m[x[0]]), debt: () => cash(g.debt + g.soft), greens: () => engine.LANDS.filter((r) => g.land[r].grass >= engine.fac.healthy).length, rural: () => engine.LANDS.reduce((a, r) => a + g.land[r].people, 0), spare: () => watts(engine.powerOf(g, engine.live(g), true).pool) }[kind];
  return n ? n() : '';
}
// The next date: what was promised, where it stands, and what the forecast says.
function promiseLine() {
  const i = promiseNo(); if (i < 0) return ''; const g = app.game, c = g.promise[i], see = outlook(), then = see.plan && see.plan[promiseTurn(i) - g.turn], ok = then && engine.holds(then, c, engine.CITY, Math.min(then.turn, engine.LAST - 1));
  return `<p class="vow ${ok ? 'yes' : 'no'}"><span><b>${t('promiseBy', { year: engine.C.promise.years[i] })}</b> ${need(c)}</span><span>${t('nowWord')} <b>${condNow(c, g)}</b>${then ? ` · ${t('forecastWord')} <b>${condNow(c, then)} ${ok ? '✓' : '✗'}</b>` : ''}</span></p>`;
}

// ---------- On the planning table ----------
// Always in view: where this plan ends in 2050.
function outlookBar() {
  const see = outlook(), k = 'score', end = see.plan && see.plan.at(-1), none = see.none.at(-1); if (!none) return ''; const n = end ? nearness(end) - nearness(none) : 0;
  return `<button class="outlook" data-act="ahead"><span><small>${t('endsAt')}</small><b>${end ? inWords(k, nearness(end)) : '?'}</b>${n ? `<em class="${n > 0 ? 'yes' : 'no'}">${signed(n)}</em>` : ''}</span>${aheadChart(k, { w: 150, h: 40, small: true })}<i>${t('forecastWord')}</i></button>`;
}
const gauge = (n, most, words, cls = '') => `<div class="gauge ${cls}"><u style="--w:${Math.min(100, Math.max(0, n / most * 100))}%"></u><p>${words}</p></div>`;
const spentNow = () => { const p = app.plan, g = app.game, s = sums(); return Math.max(0, g.coins + p.borrow + engine.mine(g, p.speed).coins - s.left); };
// The other half of the table: the mine, the interest rate, loans, and what the world pays.
function economyDesk() {
  const g = app.game, p = app.plan, see = outlook(), next = see.plan && see.plan[0], spent = spentNow(), room = engine.roomIn(g), rows = [], debt = g.debt + g.soft + p.borrow;
  if (knows('mine')) rows.push(`<section class="lever"><header><h3>${t('leverMine')}</h3><span>${t('priceNow')} <b>${priceNow('metal')}</b> ${trend('metal')}</span></header>${priceChart('metal')}<p class="small">${t(engine.eco.past ? 'priceBlind' : 'priceHint')}</p>
    <div class="switch">${Object.keys(engine.eco.mining).map((k) => `<button data-act="speed" data-k="${k}" aria-pressed="${p.speed === k}">${t(k)}<b>${cash(engine.mine(g, k).coins, true)}</b></button>`).join('')}</div>${gauge(g.ore, engine.eco.ore, t('oreYears', { n: Math.round(g.ore / engine.eco.ore * 100), year: Math.min(2050, year(Math.min(g.turn, engine.LAST - 1)).from + Math.round(g.ore / engine.eco.mining[p.speed].dig * engine.YEARS)) }))}<p class="small">${t('oreRule')}</p></section>`);
  if (knows('inflation')) rows.push(`<section class="lever"><header><h3>${t('leverPrices')}</h3><span>${t('inflation')} <b>${g.inflation.toFixed(1)}%</b> ${next ? `<em class="${next.inflation > g.inflation + 0.3 ? 'no' : next.inflation < g.inflation - 0.3 ? 'yes' : ''}">${t('thenWill', { n: next.inflation.toFixed(1) })}</em>` : ''}</span></header>
    ${gauge(spent, Math.max(room * 1.6, spent), t('spendRoom', { a: cash(spent), b: cash(room) }), spent > room ? 'over' : '')}<p class="small">${t('inflationText', { dear: engine.C.inflation.dear, angry: engine.C.inflation.angry })}</p>
    <h4>${t('interestRate')}</h4><div class="switch">${Object.keys(engine.C.inflation.bank).map((k) => `<button data-act="bank" data-k="${k}" aria-pressed="${(p.bank || g.bank) === k}">${t('bank_' + k)}</button>`).join('')}</div><p class="small">${t(`bank_${p.bank || g.bank}_t`)}</p></section>`);
  if (knows('money') || debt) rows.push(`<section class="lever"><header><h3>${t('leverDebt')}</h3><span>${t('debt')} <b>${cash(debt)}</b></span></header><p class="small">${t('moneyText', { max: engine.eco.borrowLimit })} ${t('moneyWarn', { n: engine.eco.tooMuchDebt })}</p><div class="pair">${btn('borrow', `${t('borrow')} ${cash(2)}`, 'pill', p.borrow + 2 <= engine.eco.borrowLimit ? '' : 'disabled')}${btn('repay', `${t('repay')} ${cash(Math.min(2, debt))}`, 'pill', debt > 0 && sums().left >= Math.min(2, debt) ? '' : 'disabled')}</div></section>`);
  const others = Object.keys(engine.ties.markets.list).filter((k) => k !== 'metal');
  if (knows('prices')) rows.push(`<section class="lever"><header><h3>${t('leverWorld')}</h3></header><p class="small">${t('worldPrices')}</p>${others.map((k) => `<div class="market"><p><b>${t('market_' + k)}</b> <span>${t('priceNow')} <b>${priceNow(k)}</b> ${trend(k)}</span></p>${priceChart(k, { h: 84 })}</div>`).join('')}<p class="small">${t('priceRule')} ${t('market_fact')} ${sourceLine('copperprice')}</p></section>`);
  return `<div class="levers">${rows.join('')}${btn('money', t('moneyButton'), 'pill')}</div>`;
}

// ---------- The business case ----------
function caseTable(c, cost) {
  const row = (k, v, cls = '') => `<li><span>${t(k)}</span><b class="${cls}">${v}</b></li>`, m = Object.entries(c.m).filter(([k, v]) => (k === 'income' ? Math.abs(v) >= 100 : Math.abs(v) >= 0.8)).sort((a, b) => Math.abs(b[1]) / (b[0] === 'income' ? 300 : 1) - Math.abs(a[1]) / (a[0] === 'income' ? 300 : 1)).slice(0, 4);
  return `<div class="case"><h3>${t('caseTitle')}</h3><ul class="bill">${row('caseCost', cash(cost))}${row('caseEach', cash(c.each, true), c.each < 0 ? 'no' : 'yes')}${row('caseBack', c.back === null ? t('caseNever') : year(c.back).to, c.back === null ? 'no' : 'yes')}${row(app.mode === 'vision' ? 'caseShare9' : 'caseShare', points1(c.share), c.share > 0 ? 'yes' : 'no')}</ul>
    ${m.length ? `<p class="small">${t('caseIn2050')} ${m.map(([k, v]) => `<b class="${v > 0 ? 'yes' : 'no'}">${t(k)} ${k === 'income' ? `${v < 0 ? '−' : '+'}${money(Math.abs(v))}` : signed(Math.round(v))}</b>`).join(', ')}${Math.abs(c.power) >= 1 ? `, <b class="${c.power > 0 ? 'yes' : 'no'}">${t('power')} ${watts(Math.round(c.power), true)}</b>` : ''}.</p>` : ''}<p class="small">${t('caseNote')}</p></div>`;
}

// ---------- Every choice in the same two numbers: money by 2050, and percent points for the goals ----------
const twoNumbers = (a, b) => (a && b ? { money: engine.worthOf(a.at(-1)) - engine.worthOf(b.at(-1)), share: engine.average(a.at(-1)) - engine.average(b.at(-1)) } : null);
const showTwo = (n) => (n && (Math.abs(n.money) >= 0.05 || Math.abs(n.share) >= 0.05) ? `<span class="nums2">${Math.abs(n.money) < 0.05 ? '' : `<b class="${n.money >= 0 ? 'yes' : 'no'}">${cash(n.money, true)}</b> `}${Math.abs(n.share) < 0.05 ? '' : `<b class="${n.share >= 0 ? 'yes' : 'no'}">${points1(n.share)}</b> `}<small>${t('by2050')}</small></span>` : '');
const versus = (c, mine) => { const m = c.total - mine.total, n = c.share - mine.share; return `<b class="${m >= 0 ? 'yes' : 'no'}">${cash(m, true)}</b> <b class="${n >= 0 ? 'yes' : 'no'}">${points1(n)}</b> <small>${t('byComparison')}</small>`; };
// What one danger of this turn's problem will cost if nobody stops it.
let dangers = { of: null, list: [] };
function dangerCost(i, good) {
  const g = app.game;
  if (dangers.of !== g) { const none = engine.chooseEvent(g, { ways: [] }), base = engine.project(none, emptyPlan(g)); dangers = { of: g, list: none.answer.stopped.map((_, k) => twoNumbers(base, engine.project({ ...none, answer: { ...none.answer, stopped: none.answer.stopped.map((x, m) => x || m === k) } }, emptyPlan(g)))) }; }
  const n = dangers.list[i]; if (!n || (Math.abs(n.money) < 0.05 && Math.abs(n.share) < 0.05)) return ''; const s = good ? -1 : 1;
  return showTwo({ money: n.money * s, share: n.share * s });
}
function offerEffect(g, how, o) {
  const x = engine.talks(g, how, o); if (g.coins + (x.gets.coins || 0) < 0) return '';
  return showTwo(twoNumbers(engine.project(answered(engine.answerOffer(g, how, o.id)), emptyPlan(g)), outlook().none));
}
const summitWaits = (g) => engine.offersOf(g).some((o) => o.demand) || (engine.hoursLeft(g) > 0 && engine.offersOf(g).length > 0);
// On the map, while a project waits for a place.
const placeCase = (id, at) => { const c = caseOf(id, at); return c ? `${points1(c.share)} · ${c.back === null ? cash(c.total) : year(c.back).to}` : ''; };
// The first thing in the results: the number that counts, and what the forecast had said.
function hopeLine() {
  const n = points(), d = app.was === null ? 0 : n - app.was, h = app.hoped, see = app.game.turn < engine.LAST ? outlook().none.at(-1) : null;
  return `<div class="hope"><p><b>${ofAll(n)}</b> ${d ? `<em class="${d > 0 ? 'yes' : 'no'}">${signed(d)}</em>` : ''}<span>${t(app.mode === 'vision' ? 'climbTitleV' : 'climbTitle')}</span></p><ul class="bill">${see ? `<li><span>${t('nowHeads')}</span><b>${ofAll(nearness(see))}</b></li>` : ''}</ul>${h && see && nearness(see) !== h.end ? `<p class="small">${t('forecastSaid', { n: ofAll(h.end) })}</p>` : ''}</div>`;
}
// The numbers that moved, the biggest first, each with its main reason.
function changeRows(r) {
  const size = (k) => Math.abs(r.after[k] - r.before[k]) / (k === 'income' ? 250 : 1), all = engine.METRICS.filter((k) => knows(k) && Math.round(r.after[k]) !== Math.round(r.before[k])).sort((a, b) => (b === 'income') - (a === 'income') || size(b) - size(a));
  const row = (k) => { const up = r.after[k] > r.before[k], why = mainCause(r, k); return `<li class="${up ? 'good' : 'poor'}"><span>${t(k)}</span><b><s>${show(k, r.before[k])}</s> ${show(k, r.after[k])}</b>${k === 'jobs' || k === 'income' ? `<small class="real">${inPeople(k, r)}</small>` : ''}${why ? `<small>${t('mostly', { cause: why })}</small>` : ''}</li>`; }, most = app.mode === 'learn' ? 3 : 4;
  const more = `${all.slice(most).map(row).join('')}${knows('inflation') ? `<li class="${r.inflation[1] > r.inflation[0] ? 'poor' : 'good'}"><span>${t('inflation')}</span><b><s>${r.inflation[0].toFixed(1)}%</s> ${r.inflation[1].toFixed(1)}%</b></li>` : ''}<li class="${r.coins >= 0 ? 'good' : 'poor'}"><span>${t('moneyCame')}</span><b>${cash(r.coins, true)}</b></li>`;
  return `<h3>${t('whatChanged')}</h3><ul class="changes">${all.slice(0, most).map(row).join('')}</ul><details><summary>${t('allNumbers')}</summary><ul class="changes">${more}</ul></details>`;
}

// ---------- Screens ----------
const REAL = { income: { now: '$7,101', goal: '$38,359', from: 'gdp', to: 'goal' }, lifetime: { now: '72.4', goal: '82', from: 'lifetime', to: 'goal_people' }, poverty: { now: '27.1%', goal: '5%', from: 'poverty', to: 'goal_life' }, science: { now: '0.08%', goal: '4%', from: 'science', to: 'goal_people' }, tourists: { now: '847,170', goal: '6,000,000', from: 'tourists', to: 'goal_economy' }, protect: { now: '19.8%', goal: '35%', from: 'protect', to: 'goal_green' } };
// The real plan against real life today. Only numbers with a source.
const realTable = (yours) => `<div class="tablebox plan50"><table><thead><tr><th></th><th>${t('realToday')}</th><th>${t('realPlan50')}</th></tr></thead><tbody>${Object.entries(REAL).map(([k, x]) => `<tr><th>${t('rl_' + k)}</th><td>${x.now}<small>${SOURCES[x.from].year}</small></td><td><b>${x.goal}</b></td></tr>${yours && k === 'income' ? `<tr class="mine"><th>${t('realYours')}</th><td><b>${money(app.game.m.income)}</b></td><td></td></tr>` : ''}`).join('')}</tbody></table></div><details><summary>${t('realSources')}</summary>${Object.values(REAL).map((x) => sourceLine(x.from)).join(' ')} ${['goal', 'goal_people', 'goal_life', 'goal_green'].map(sourceLine).join(' ')}</details>`;
const stageOf = (y) => (y <= 2030 ? 1 : y <= 2040 ? 2 : 3);
const numberScreens = {
  // Where this game begins, what is promised, and what it is all for.
  brief() {
    const g = app.game, k = g.start, first = app.mode === 'learn', Y = engine.C.promise.years;
    const facts = `<ul class="figures"><li><b>${money(g.m.income)}</b><span>${t('income')}</span><small>${t('goalOf', { n: money(engine.eco.incomeGoal) })}</small></li><li><b>${inWords('score', nearness(g))}</b><span>${t(app.mode === 'vision' ? 'climbTitleV' : 'climb')}</span><small>${t('goalOf', { n: app.mode === 'vision' ? 47 : '100%' })}</small></li><li><b>${cash(g.coins + engine.mine(g, 'steady').coins)}</b><span>${t('toSpend')}</span><small>${g.debt ? `${t('debt')} ${cash(g.debt)}` : t('noDebt')}</small></li></ul>`;
    return say(t('st_' + k), t('briefOver', { year: 2027 })) + dock(`<div class="stack"><p class="lead">${t(`st_${k}_t`)}</p>${facts}</div>
      <div class="stack"><div class="paper"><h3>${t('yourPromise')}</h3><ol class="dates">${g.promise.map((c, i) => `<li><b>${Y[i]}</b><span>${need(c)}</span></li>`).join('')}</ol><p class="small">${t('promiseRule', { n: cash(engine.C.promise.pay) })}</p></div>${engine.eco.past ? `<details><summary>${t('level_real')}</summary><ul class="dots-list">${['a', 'b', 'c', 'd'].map((x) => `<li>${t('real_rule_' + x)}</li>`).join('')}</ul><p class="small">${t('real_note')} ${sourceLine('late')}</p></details>` : ''}${first ? '' : `<p class="small">${t('briefJob')}</p>`}</div>`, 'two', btn('takeOffice', t('takeOffice')));
  },
  // Three offers side by side, with what each one does to the numbers.
  summit() {
    const g = app.game, list = engine.offersOf(g), left = engine.hoursLeft(g), base = outlook().none.at(-1);
    const row = (o) => {
      const k = 'o_' + o.id, x = engine.talks(g, 'sign', o), poor = g.coins + (x.gets.coins || 0) < 0; let sum = '';
      if (!o.demand && !poor) { const p = engine.project(answered(engine.answerOffer(g, 'sign', o.id)), emptyPlan(g)); sum = showTwo(twoNumbers(p, [base])); }
      return `<li><button class="offer ${o.demand ? 'must' : ''}" data-act="envoy" data-k="${o.id}" ${left || o.demand ? '' : 'disabled'}><small>${cap(t(TEXT[k + '_from'] ? k + '_from' : 'who_' + o.who))}${o.demand ? ` <em>${t('wontLeave')}</em>` : ''}</small><b>${t(k)}</b>${o.demand ? `<span>${t('demandWhy', { who: t('who_' + o.who) })}</span>` : `<span class="yes">${t(k + '_get')}</span><span class="no">${t(k + '_owe')}</span>`}${sum}</button></li>`;
    };
    return say(t('summitTitle'), `${year(g.turn).from}`, '', 'loud') + dock(`${coach()}<p class="lead">${t(left === 1 ? 'summitText1' : 'summitText', { n: left })}</p><ul class="offers3">${list.map(row).join('') || `<li><p>${t('summitNone')}</p></li>`}</ul>${sayBar(engine.influence(g))}<p class="small">${t('summitNote')}</p>`, 'summit', list.some((o) => o.demand) ? `<p>${t('mustSee')}</p>` : btn('plan', t('toPlan'), left && list.length ? 'big alt' : 'big'));
  },
  // The review: where the country stands on the real plan, and what the next ten years are about.
  review() {
    const g = app.game, now = engine.goals(g), see = outlook(), end = engine.goals(see.none.at(-1)), y = year(g.turn).from, three = engine.focusOf(g), base = see.none.at(-1);
    const bar = (k) => `<li><span>${t('g_' + k)}</span><b>${Math.round(now[k])}%</b><u style="--w:${now[k]}%"><s style="left:${Math.min(99, end[k])}%"></s></u></li>`;
    const card = (k) => { const p = engine.project(answered(g), { ...emptyPlan(g), focus: k }), n = p ? engine.average(p.at(-1)) - engine.average(base) : 0, F = engine.C.focus[k], ids = F.projects.filter((id) => engine.PROJECTS[id]).slice(0, 5); return `<li><button class="way ${app.focus === k ? 'on' : ''}" data-act="focus" data-k="${k}" aria-pressed="${app.focus === k}"><b>${t('focus_' + k)}</b><span class="what">${t(`focus_${k}_t`)}</span><span class="small">${t('focusCheaper', { n: Math.round(F.less * 100), list: list(ids.map((id) => t(id))) })}</span><span class="meta"><span class="tagc">${points1(n)}</span><small>${t('focusAlone')}</small></span></button></li>`; };
    return say(t('reviewTitle', { n: stageOf(y) }), String(y), '', 'loud') + dock(`<div class="lead1">${coach()}<div class="solve"><h3>${t('focusAsk')}</h3><ul class="ways three">${three.map(card).join('')}</ul></div></div>
      <div class="solve"><p>${t('reviewText')}</p><ul class="goals review">${Object.keys(now).map(bar).join('')}</ul><p class="small"><s class="tick"></s> ${t('reviewTick')}</p></div>`, 'two news', btn('plan', app.focus ? t('toPlan') : t('focusPick'), 'big', app.focus ? '' : 'disabled'));
  },
};

// Where a turn goes after its first part.
function openTurnNow() {
  const g = app.game, kind = engine.kindOf(g); app.guest = app.told = app.pick = app.focus = app.offer = null; app.crowd = false; app.desk2 = 'build';
  if (kind === 'crisis') return go(g.sworn === false && !g.short ? 'door' : 'news');
  if (kind === 'people' || anyoneLeft(g)) return go('door');
  afterDoor();
}
function afterDoor() {
  const g = app.game, kind = engine.kindOf(g); if (kind === 'crisis') return go('news');
  if (kind === 'review') return go('review'); if (kind === 'summit') return go('summit', 'offer');
  act.plan();
}
const numberActs = {
  takeOffice() { play('promise'); fx.wipe(enter); },
  focus(d) { app.focus = app.focus === d.k ? null : d.k; play(app.focus ? 'pick' : 'drop'); redraw(`[data-act=focus][data-k=${d.k}]`); },
  desk2(d) { if (onPhone()) { if (app.step === 'plan') { app.pane = d.k === 'eco' ? 'eco' : null; app.at = app.arm = null; app.saw.eco = true; if (app.game.turn > 2) app.saw.eco3 = true; go('plan', 'pick'); } return; } app.desk2 = d.k; if (d.k === 'eco') { app.saw.eco = true; if (app.game.turn > 2) app.saw.eco3 = true; } play('pick'); redraw(`[data-act=desk2][data-k=${d.k}]`); const box = $('panel').querySelector('.in'), at = box.querySelector('.halves'); if (at) box.scrollTop += at.getBoundingClientRect().top - box.getBoundingClientRect().top - 8; },
  bank(d) { app.plan.bank = d.k; play('pick'); redraw(`[data-act=bank][data-k=${d.k}]`); },
  envoy(d) { app.offer = d.k; app.pick = app.told = null; go('offer', 'open'); },
  back2table() { app.offer = app.pick = app.told = null; go('summit', 'close'); },
  afterOffer() { app.offer = app.pick = app.told = null; if (summitWaits(app.game)) go('summit', 'open'); else act.plan(); },
  // The forecast, one number at a time.
  ahead(d) {
    if (d && d.k) app.watch = d.k; const list = ['score', 'income', 'worth', ...(knows('inflation') ? ['inflation'] : []), ...engine.METRICS.filter((k) => k !== 'income' && knows(k))], k = list.includes(app.watch) ? app.watch : 'score', see = outlook(), name = (x) => (x === 'score' ? t('climb') : x === 'worth' ? t('worthWord') : t(x));
    const rows = see.none.map((s, i) => `<tr><th>${yearAfter(app.game.turn + i)}</th><td>${inWords(k, valueOf(s, k))}</td><td>${see.plan ? inWords(k, valueOf(see.plan[i], k)) : '?'}</td></tr>`).join('');
    sheet(`<h2>${t('aheadTitle')}</h2><div class="tabs2" role="group">${list.map((x) => `<button data-act="ahead" data-k="${x}" aria-pressed="${x === k}">${name(x)}</button>`).join('')}</div>${see.plan ? '' : `<p class="stop">${t('overBudget')}</p>`}${aheadChart(k)}${key3(k === 'income', flagsOf(k).length)}${promiseLine()}
      <p class="small">${t('aheadText')}</p><details><summary>${t('dataTable')}</summary><div class="tablebox"><table><thead><tr><th>${t('yearWord')}</th><th>${t('nothingMore')}</th><th>${t('withPlan')}</th></tr></thead><tbody>${rows}</tbody></table></div></details>`, true);
  },
};
