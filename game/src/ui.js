// THE SCREENS. This connects the engine, the text and the map.
// Two sets of rules, the normal game and the long Vision 2050 mode, and four levels of each.
const ENGINES = {};
function rulesFor(mode, level) {
  const key = (mode === 'vision' ? 'vision' : 'normal') + '_' + level;
  if (!ENGINES[key]) { const [base, places] = mode === 'vision' ? visionRules(ECONOMICS, REGIONS) : [ECONOMICS, REGIONS], [eco, ties] = levelRules(base, WORLD, level); ENGINES[key] = makeEngine(eco, FACTORIES, places, WORLDS, HELP, ties, CHOICES, GOVERNMENT, STORIES); }
  return ENGINES[key];
}
let engine = rulesFor('full', 'normal');
const useMode = (mode, level) => { engine = rulesFor(mode, level); };
const SAVE = 'nextgolia-v13'; // change this when the rules change, so old saved games don't break
const $ = (id) => document.getElementById(id);

// Saving on this device. If the browser says no, the game carries on without it.
const store = {
  get() { try { return JSON.parse(localStorage.getItem(SAVE)); } catch { return null; } },
  set(v) { try { localStorage.setItem(SAVE, JSON.stringify(v)); } catch { /* fine */ } },
};
const wantsStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// mode: learn (one new thing each turn), full (everything open) or vision (47 objectives).
// level: easy, normal, hard or real. tour: the step of the guided first turn, or null.
// was: the score before this turn. fix: the shelf on the plan screen. mo: the moment between two turns. fin: the ending. parked: a game left halfway.
// guest: who is in the room. told: what came of the answer. crowd: the whole line at the door is shown.
// draft: the ways the player picked for this turn's problem. pick: the answer to an offer, before it is final. deal: a project being set up. arm: a project waiting for a place on the map. saw: what the player has already opened.
const fresh = () => ({ guest: null, told: null, crowd: false, mode: 'full', level: 'normal', tour: null, draft: [], budget: null, govTab: null, keep: null, openAt: [], chartYear: null, pick: null, deal: null, arm: null, tab: null, saw: {}, hush: -1, was: null, idea: 0, fix: null, mo: null, jokes: [], joke: null, fin: null, page: null, rewound: 0, daily: null, battle: false, parked: null, step: 'start', game: engine.newGame(1), plan: null, at: null, bold: false, report: null, before: null, answer: null, kase: null, ask: null });
const saved = store.get();
let app = fresh();
if (saved && saved.app && saved.app.game && saved.app.game.m) app = { ...app, ...saved.app };
useMode(app.mode, app.level);
const prefs = { lang: (navigator.language || '').startsWith('mn') ? 'mn' : 'en', mute: false, still: wantsStill(), ...(saved && saved.prefs) };

function t(key, vars = {}) {
  const row = TEXT[key];
  if (!row) return key;
  const mn = prefs.lang === 'mn';
  const text = row[mn ? 1 : 0].replace(/\s*\[CHECK MN\]/g, '').replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  return mn ? numberEndings(text) : text;
}
// In Mongolian the ending after a number follows how the number is read out loud: 3-аас but 4-өөс. Text rows can use any form (-аас, -ийг, -ийн, -д, -аар) and this picks the right one.
const ENDINGS = { // last word of the number: from, object, of, at, by
  0: 'ээс ийг ийн д ээр', 1: 'ээс ийг ийн д ээр', 2: 'оос ыг ын т оор', 3: 'аас ыг ын т аар', 4: 'өөс ийг ийн т өөр', 5: 'аас ыг ын д аар', 6: 'аас г гийн д аар', 7: 'оос г гийн д оор', 8: 'аас ыг ын д аар', 9: 'өөс ийг ийн д өөр',
  10: 'аас ыг ын т аар', 20: 'иос ийг ийн д иор', 30: 'аас ийг ийн д аар', 40: 'өөс ийг ийн д өөр', 50: 'иас ийг ийн д иар', 60: 'аас ыг ын д аар', 70: 'аас ыг ын д аар', 80: 'аас г гийн д аар', 90: 'ээс ийг ийн д ээр',
  100: 'аас г гийн д аар', 1000: 'аас ыг ы д аар', dollar: 'аас ыг ын т аар',
};
function numberEndings(text) {
  return text.replace(/(\$?)(\d[\d,.]*)-(с|[аэоө]{2}с|и[ао]с|ийг|ыг|ийн|ын|гийн|г|[дт]|[аэоө]{2}р|и[ао]р)(?![а-яөүё])/g, (m, dollar, n, end) => {
    const digits = n.replace(/\D/g, '');
    const zeros = n.includes('.') ? 0 : digits.match(/0*$/)[0].length;
    const last = dollar ? 'dollar' : +digits === 0 ? 0 : zeros >= 3 ? 1000 : zeros === 2 ? 100 : zeros === 1 ? +digits.slice(-2) : +digits.slice(-1);
    const which = /с$/.test(end) ? 0 : /г$/.test(end) ? 1 : /н$/.test(end) ? 2 : /[дт]$/.test(end) ? 3 : 4;
    return dollar + n + '-' + ENDINGS[last].split(' ')[which];
  });
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const money = (n) => '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, ',');
const show = (k, v) => (k === 'income' ? money(v) : Math.round(v));
const brief = (k, v) => (k === 'income' && innerWidth < 1200 ? '$' + (v / 1000).toFixed(1) + 'k' : show(k, v)); // fits in a narrow bar
const btn = (act, label, cls = 'big', extra = '') => `<button class="${cls}" data-act="${act}" ${extra}>${label}</button>`;
const year = (i) => engine.eco.turns[i];
const signed = (n, digits = 0) => (n < 0 ? '−' : '+') + Math.abs(n).toFixed(digits);
// How fast income grew, in percent a year.
const speedOf = (from, to, years) => ((to / from) ** (1 / years) - 1) * 100;

// Sound is on until the player turns it off. The sounds themselves are in sound.js.
const speaker = makeSpeaker(() => !!prefs.mute), play = speaker.play;

// ---------- Learning one step at a time ----------
// In the learning game, each turn opens a few more things. Everything is open from turn 6.
const OPENS = { mine: 1, grass: 1, skills: 1, power: 2, variety: 2, calendar: 3, laws: 3, delivery: 3, money: 4, asks: 1, offers: 4, world: 4, people: 5, gov: 3 };
const PROJECT_OPENS = { tourism: 0, schools: 0, insulation: 0, culture: 0, pasture: 0, rail: 1, office: 1, meat: 1, cashmere: 2, copper: 2, wind: 2, solar: 2, grid: 2, heating: 2, water: 2, rescue: 3 };
const turnNow = () => (['think', 'results'].includes(app.step) && app.report ? app.report.turn : app.game.turn);
const knows = (x) => app.mode !== 'learn' || turnNow() >= (OPENS[x] || 0);
const known = (id) => app.mode !== 'learn' || turnNow() >= (id in PROJECT_OPENS ? PROJECT_OPENS[id] : 4);
const isNew = (id) => app.mode === 'learn' && turnNow() > 0 && turnNow() < 5 && (id in PROJECT_OPENS ? PROJECT_OPENS[id] : 4) === turnNow();
const hints = () => app.mode === 'learn' || engine.level.hints;
const past = (turn = turnNow()) => engine.eco.past && engine.eco.past[turn]; // the real years this turn follows, in the Real life level
function coach() {
  if (app.tour !== null) return '';
  if (app.step === 'news') return app.game.turn || app.hush === 'news' || app.mode === 'full' ? '' : `<div class="coach"><p>${t('lnews')}</p><button data-act="learned" aria-label="${t('hide')}">×</button></div>`;
  if (app.step === 'door' && app.game.desk && app.game.desk.length && !app.game.chron.some((c) => c.kind === 'story') && app.hush !== 'door') return `<div class="coach"><p>${t('ldesk')}</p><button data-act="learned" aria-label="${t('hide')}">×</button></div>`;
  if (app.step === 'door') return Object.keys(app.game.facts).length || app.hush === 'door' ? '' : `<div class="coach"><p>${t('ldoor')}</p><button data-act="learned" aria-label="${t('hide')}">×</button></div>`;
  if (app.step === 'offer') return app.game.heard.length || app.hush === 'offer' || app.mode === 'full' ? '' : `<div class="coach"><p>${t('loffer')}</p><button data-act="learned" aria-label="${t('hide')}">×</button></div>`;
  const n = app.game.turn, vision = app.mode === 'vision', key = vision ? 'lv' : 'l' + n;
  if (app.hush === n || (vision ? n > 0 : app.mode !== 'learn' || n > 5)) return '';
  const planned = app.plan.builds.length > 0, done = vision ? planned : [planned, app.saw.mine, sums().power >= 0, app.saw.calendar, planned, app.saw.people][n];
  return `<div class="coach"><p>${vision ? '' : `<b>${t('lessonOf', { n: n + 1 })}</b> `}${t(key)}</p><p class="todo ${done ? 'done' : ''}">${t(key + '_do')}</p><button data-act="learned" aria-label="${t('hide')}">×</button></div>`;
}

// ---------- Pieces ----------
const METER_SIGN = { income: 'money', jobs: 'work', air: 'air', skills: 'knowhow', grass: 'grass', variety: 'buyers', delivery: 'goals' };
function meters(shown) {
  // While the player is predicting, the numbers still show the past.
  const now = shown || (app.step === 'think' ? app.before : app.game.m);
  const old = shown ? null : app.step === 'results' ? app.report.before : app.step === 'end' ? { ...engine.eco.start, ...engine.fac.start } : null;
  // In the learning game, a number also appears when a plan on the screen needs it.
  const E = ['news', 'outcome'].includes(app.step) && engine.EVENTS[engine.eventOf(app.game)], asked = E ? [...Object.values(E.ways).flatMap((w) => w.if || []).filter((c) => c[0] === 'm').map((c) => c[1]), ...(E.soft || []).slice(0, 1)] : [];
  const list = engine.METRICS.filter((k) => knows(k) || asked.includes(k));
  $('meters').style.setProperty('--n', list.length - 1);
  $('meters').innerHTML = list.map((k) => {
    const v = now[k], w = k === 'income' ? Math.min(100, v / engine.eco.incomeGoal * 100) : v, vow = app.game.promise, pledge = vow && vow.metric === k && app.game.promiseKept === null, target = pledge && engine.eco.promise[vow.size].goals[k];
    let d = '';
    if (old) {
      const income = k === 'income', diff = income ? speedOf(old[k], v, engine.YEARS * (app.step === 'end' ? engine.LAST : 1)) : Math.round(v) - Math.round(old[k]);
      if (Math.abs(diff) >= 0.05) d = `<i class="${diff > 0 ? 'good' : 'poor'}">${signed(diff, income ? 1 : 0)}${income ? t('perYear') : ''}</i>`;
    }
    return `<button class="meter ${k !== 'income' && v < 35 ? 'low' : ''}" data-act="metric" data-k="${k}"><b>${brief(k, v)}</b>${d}<span>${sign(METER_SIGN[k])}<em class="long">${t(k)}</em><em class="short">${t(TEXT[k + '_s'] ? k + '_s' : k)}</em></span><u style="--w:${w}%">${pledge ? `<s style="left:${target}%"></s>` : ''}</u></button>`;
  }).join('');
}
const LOGO = `/*LOGO*/`, logo = (id) => LOGO.replace(/(["#])ar([")])/g, `$1ar${id}$2`); // each copy needs its own color name
const coin = '<svg class="coin" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9"/><path d="M10 1l8 9H10z"/><path d="M10 19l8-9H10z"/></svg>';
const crew = '<svg class="crew" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 11a7 7 0 0 1 14 0h2v3H1v-3zM8.500 3h3v6h-3z"/></svg>';
const list = (names) => names.join(', ');

// ---------- The plan the player is making ----------
const emptyPlan = (g) => ({ speed: 'steady', borrow: 0, extra: 0, builds: [], laws: g.laws.slice(), grow: [], deals: [], dial: null });
// The game as it would look with the plan. Planned projects are marked as new: not built yet.
const planNow = () => (app.step === 'plan' && app.plan) || emptyPlan(app.game); // the pages about the country open on other screens too: then nothing is planned
const planned = () => {
  const g = { ...app.game, built: app.game.built.slice() };
  for (const b of planNow().builds) g.built = engine.put(app.game, g.built, b, true);
  return g;
};
const passedBudget = () => !!planNow().dial && engine.changedLines(app.game, planNow().dial).length > 0;
function sums() {
  const g = app.game, p = planNow(), trial = { ...g, built: g.built.slice() };
  let spent = 0;
  for (const b of p.builds) { spent += engine.priceOf(trial, b); trial.built = engine.put({ ...g, turn: 99 }, trial.built, b, true); }
  p.grow.forEach((_, i) => { spent += engine.growCost(g, i); });
  const changed = p.laws.filter((l) => !g.laws.includes(l)).length + g.laws.filter((l) => !p.laws.includes(l)).length;
  if (engine.gov) spent += engine.dealsCost(g, (p.deals || []).filter((d) => (d.law === 'budget' ? passedBudget() : p.laws.includes(d.law) && !g.laws.includes(d.law))));
  const dug = engine.mine(g, p.speed), all = engine.crews(g) + p.extra;
  return { trial, left: g.coins + p.borrow + dug.coins - spent - engine.hireCost(p.extra), crews: all - p.builds.length - changed, allCrews: all, power: engine.powerOf(engine.withPlan(g, p)).pool };
}
// Why a project can't be added to the plan here, in words. '' means it can.
function cannot(id, at, sum = sums()) {
  const need = engine.missing(app.game, id), why = need.length ? 'needs' : engine.blocked(sum.trial, id, at);
  if (why === 'needs') return t('no_needs', { list: list((need.length ? need : engine.missing(sum.trial, id)).map((n) => n.map((x) => t(x)).join(` ${t('or')} `))) });
  if (why) return t('no_' + why);
  if (sum.crews < 1) return t('no_crews');
  return engine.rows(id).includes('pay') ? '' : engine.costOf(sum.trial, id) > sum.left ? t('no_coins') : ''; // with a deal, somebody else can pay
}
const sourceLine = (id) => {
  const s = SOURCES[id];
  return `<small>${cap(t(s.kind))}, ${s.year}. <a href="${s.url}" target="_blank" rel="noopener">${t(s.who)}</a></small>`;
};
const FACTS = { o_coalrail: 'coalrail', o_hydro: 'hydro', o_cheapfuel: 'refinery', o_powerlink: 'power', o_eaeu: 'eaeu', o_gas: 'gas', o_engineers: 'kosen', o_uranium: 'uranium', o_clothes: 'gsp', o_cleanwater: 'say', o_reformloan: 'publicdebt', refinery: 'refinery', cashmere: 'cashmere', copper: 'exports', meat: 'herd', wind: 'power', heating: 'smoke', solar: 'solar', insulation: 'package', pasture: 'pasture', schools: 'engineers', rail: 'railgoal', tourism: 'tourists', grid: 'power', office: 'bti', culture: 'goal', rescue: 'dzud', dzud: 'dzud', crash: 'exports', boom: 'exports', blackout: 'power', video: 'tourists', drought: 'pasture', border: 'exports', trend: 'cashmere', flood: 'flood', dust: 'dust', fuel: 'fuel', thaw: 'thaw', fire: 'fire', dino: 'dino', prices: 'prices', fmd: 'fmd', youth: 'youth' };
const nomin = (line, age) => `<div class="story">${nominArt(age)}<div><h3>${t('nominAge', { age })}</h3><p>${t(line)}</p></div></div>`;
// A headline in the sky, and the choices underground.
const words = (s) => s.split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');
const say = (title, over = '', under = '', cls = '') => `<div class="say ${cls}">${over ? `<p class="over">${over}</p>` : ''}<h2 tabindex="-1">${words(title)}</h2>${under}</div>`;
// The calendar: one part for each turn, dug out of the copper as the years go by. It shows
// every event from the start, and whether you are ready for it.
const seam = () => {
  const g = app.game, hidden = !!engine.eco.past, at = app.step === 'end' ? engine.LAST : app.step === 'think' || app.step === 'results' ? app.report.turn : g.turn, show = !['start', 'end'].includes(app.step) && knows('calendar');
  return `<div class="seam" style="--n:${engine.LAST}" role="group" aria-label="${t('calendar')}. ${t('turnOf', { n: Math.min(engine.LAST, at + 1), all: engine.LAST })}">${engine.eco.turns.map((y, i) => { const past = i < at && !!pastCountry(i), next = show && i >= at;
    return `<button data-act="${past ? 'then' : 'calendar'}" ${past ? `data-i="${i}"` : ''} aria-label="${past ? t('thenLook', { year: y.to }) : `${y.to}${next && !hidden ? `, ${t('ev_' + g.order[i])}` : ''}`}" ${past || show ? '' : 'disabled'} style="--c:${FX_COLORS[1 + Math.floor(i * 8 / engine.LAST)]}" class="${i < at ? 'dug' : i === at ? 'now' : ''}"><b><em>20</em>${y.to - 2000}</b>${show && hidden && i > at ? '<em class="q">?</em>' : next ? `${art(g.order[i], 26)}<i class="${engine.isReady(g, i) ? 'yes' : 'no'}"></i>` : ''}</button>`; }).join('')}</div>`;
};
const dock = (html, cls = '', foot = '') => `<div class="dock ${cls}"><div class="in">${html}</div><button class="down" data-act="down" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M4 7l6 6 6-6"/></svg></button>${foot ? `<div class="foot">${menuOpen() ? btn('hub', `${sign('country')}<span>${t('hubButton')}</span>`, 'pill hub') : ''}${foot}</div>` : ''}</div>`;
const door = (act, attrs, title, sub = '', off = false, icon = '') => `<button class="door" data-act="${act}" ${attrs} ${off ? 'disabled' : ''}>${icon}<b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</button>`;
const ARROW = { up: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l16 17H26v17H14V20H4z"/></svg>', same: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 10h32v8H4zM4 23h32v8H4z"/></svg>', down: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 37L4 20h10V3h12v17h10z"/></svg>' };

function causeName(cause, metric) {
  if (engine.PROJECTS[cause] && cause !== 'herds') return t(cause).toLowerCase();
  if (engine.EVENTS[cause] && !TEXT['cause_' + cause]) return t('ev_' + cause).toLowerCase();
  return t(cause === 'drift' ? `cause_drift_${metric}` : `cause_${cause}`);
}
// The biggest reason a number moved the way it did.
function mainCause(r, k) {
  const key = k === 'income' ? 'growth' : k, up = r.after[k] >= r.before[k], by = {};
  r.why.filter((w) => w.metric === key).forEach((w) => { by[w.cause] = (by[w.cause] || 0) + w.amount; });
  const best = Object.entries(by).filter((x) => (up ? x[1] > 0 : x[1] < 0)).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0];
  return best ? causeName(best[0], k) : '';
}

// ---------- Screens ----------
const PIN = '<svg class="pin" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1a6.500 6.500 0 0 1 6.500 6.500C16.500 12 10 19 10 19S3.500 12 3.500 7.500A6.500 6.500 0 0 1 10 1zm0 4a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z"/></svg>';
const screens = {
  promise() {
    const g = app.game, size = app.bold ? 'bold' : 'safe', year = engine.eco.turns[engine.eco.promiseTurn].to;
    return say(t('promiseTitle')) + dock(`<div class="stack"><div class="conditions"><h3>${t('conditions')}</h3><p class="yes">${t('w_' + g.world[0])}</p><p class="no">${t('w_' + g.world[1])}</p></div>${engine.eco.past ? `<div class="paper"><h3>${t('level_real')}</h3><ul class="dots-list">${['a', 'b', 'c', 'd'].map((k) => `<li>${t('real_rule_' + k)}</li>`).join('')}</ul><p class="small">${t('real_note')} ${sourceLine('late')}</p></div>` : ''}${clue(g.turn)}
      <p>${t('promiseText', { year })} ${t('boldText')}</p><div class="switch">${['safe', 'bold'].map((x) => `<button data-act="size" data-k="${x}" aria-pressed="${x === size}">${t(x)}</button>`).join('')}</div></div>
      <div class="doors">${Object.entries(engine.eco.promise[size].goals).map(([k, to]) => door('promise', `data-k="${k}"`, t('promise_' + k, { year }), t('promiseNeed', { metric: t(k), from: Math.round(g.m[k]), to }))).join('')}</div>`, 'two');
  },

  // The problem: three dangers, and five ways to answer. The player picks two before knowing what works.
  // The screen never says whether a way will work. "Check your country" shows what is true today.
  news() {
    const g = app.game, e = engine.eventOf(g), E = engine.EVENTS[e], at = engine.placeOf(g), now = engine.solve(g, { ways: app.draft }), aim = new Set(app.draft.flatMap((id) => E.ways[id].stops));
    const parts = E.parts.map((p, i) => { const by = app.draft.filter((id) => E.ways[id].stops.includes(i)), held = now.kept[i]; return `<li class="${E.good ? 'nice' : ''} ${aim.has(i) || held ? 'aimed' : ''}"><i class="num">${i + 1}</i><div><b>${t(`ev_${e}_${'abc'[i]}`)}</b><small>${t(`ev_${e}_${'abc'[i]}_if`)}</small>${held ? `<em class="by">${t('heldBy', { what: t(`q_${held}_${g.facts[held].way}`) })}</em>` : by.length ? `<em class="by">${by.map((id) => t(`w_${e}_${id}`)).join(' + ')}</em>` : ''}</div>${sign(p.icon)}</li>`; }).join('');
    const full = app.draft.length >= engine.help.picks, cards = Object.keys(E.ways).map((id) => { const on = app.draft.includes(id), poor = !on && now.cost + engine.wayCost(E.ways[id], g.turn) > g.coins; return `<li>${wayCard(e, id, at, on, poor || (full && !on))}</li>`; }).join('');
    const soft = E.soft ? `<p class="small">${softText(E, engine.softened(g) ? 'softOn' : 'softOff')}</p>` : '';
    return say(t('ev_' + e), `${t(E.good ? 'chance' : 'problem')}, ${year(g.turn).from}${at ? ` · ${t(at)}` : ''}${past() ? ` · ${t('likeYears', past())}` : ''}`, '', 'loud') + dock(`<div class="lead1">${coach()}${missedNote(g)}<p class="lead">${t(`ev_${e}_text`)}</p><h3>${t(E.good ? 'chances' : 'dangers')}</h3><ul class="parts">${parts}</ul>${soft}</div>
      <div class="solve"><div class="who"><h3>${t('pickTwo')}</h3><span class="left"><b>${g.coins - now.cost}</b>${coin}</span></div><p class="small">${t(hints() ? 'pickNoteEasy' : 'pickNote')}</p><ul class="ways">${cards}</ul></div>`, 'two news',
      btn('solve', t('doWays' + app.draft.length), app.draft.length ? 'big' : 'big alt'));
  },

  // Right after the choice: which of the ways worked, and why not.
  outcome() {
    const g = app.game, e = engine.eventOf(g), E = engine.EVENTS[e], at = engine.placeOf(g), a = g.answer, n = a.stopped.filter(Boolean).length;
    const story = a.ways.map((w, i) => `<li style="--n:${i * 2 + 9}" class="result ${w.ok ? 'good' : 'poor'}"><h3>${t(`w_${e}_${w.id}`)}</h3><p class="mark">${t(w.ok ? 'worked' : 'failed')}</p><p>${w.ok ? t(`w_${e}_${w.id}_ok`) : w.why === 'clash' ? t(`w_${e}_clash`) : `${t('failedNeed', { need: need(w.why, at) })} ${haveNow(w.why, g)}`}</p></li>`).join('') || `<li style="--n:9" class="result poor"><h3>${t('didNothing')}</h3></li>`;
    const three = E.parts.map((p, i) => { const by = [...(a.kept && a.kept[i] ? [t('quote', { x: t(`q_${a.kept[i]}_${g.facts[a.kept[i]].way}`) })] : []), ...a.ways.filter((w) => w.ok && E.ways[w.id].stops.includes(i)).map((w) => t(`w_${e}_${w.id}`))], ok = a.stopped[i]; return `<li style="--n:${i}" class="${ok ? 'good' : 'poor'}">${sign(p.icon)}<div><b>${t(`ev_${e}_${'abc'[i]}`)}</b><p>${ok ? t(E.good ? 'wonBy' : 'stoppedBy', { what: list(by) }) : `${t(E.good ? 'missedIt' : 'hitUs')}${E.good ? '' : ` ${t(`ev_${e}_${'abc'[i]}_if`)}`}`}</p></div><i class="stamp" aria-hidden="true">${ok ? '✓' : '✗'}</i></li>`; }).join('');
    const soft = n < 3 && !E.good && engine.softened(g) ? `<p>${softText(E, 'softened')}</p>` : '';
    return say(n === 3 ? t(E.good ? 'allTaken' : 'allStopped') : t((E.good ? ['noneTaken', 'someTaken'] : ['noneStopped', 'someStopped'])[+!!n], { n }), t('ev_' + e)) + dock(`<ol class="face3">${three}</ol><ul class="results">${story}</ul>
      <div class="stack">${soft}<p class="fact">${past() && past().key ? pastFact(past()) : TEXT['fact_' + e] ? `<b>${t('realFact')}.</b> ${t('fact_' + e)} ${sourceLine(FACTS[e])}` : t('fact_none')}</p></div>`, 'two outcome', btn('plan', t('toPlan')));
  },

  // Another country at the table. Before the answer: what they offer and three ways to answer.
  // After it: what came of it. The say of every partner is always in view.
  offer() {
    const g = app.game, done = g.offer, o = done ? { ...(engine.ties.offers[done.id] || engine.ties.demands[done.id]), id: done.id, who: done.who, demand: done.demand } : engine.offerOf(g), k = 'o_' + o.id, who = t(TEXT[k + '_from'] ? k + '_from' : 'who_' + o.who), from = year(g.turn).from;
    const over = t(o.demand ? 'demandOver' : 'offerOver', { who, year: from }), fact = TEXT[k + '_fact'] ? `<p class="fact"><b>${t('realFact')}.</b> ${t(k + '_fact')} ${sourceLine(FACTS[k])}</p>` : '';
    if (done) {
      const how = done.how, text = !done.ok ? `${t(o.demand ? 'demandFail_t' : 'offerFail_t', { need: need(done.why) })} ${haveNow(done.why, g)}` : o.demand ? t(how === 'no' ? 'demand_n' : k + (how === 'sign' ? '_s' : '_k')) : how === 'no' ? t('offerRefused_t') : t(k + (how === 'sign' ? '_s' : '_k'));
      const keep = how !== 'no' && done.ok && (done.gets.pact || {}).keep;
      return say(t(!done.ok ? 'offerFail' : how === 'no' ? (o.demand ? 'demandNo' : 'offerRefused') : o.demand ? 'demandOk' : 'offerDeal'), cap(`${who}, ${from}`)) + dock(`<div class="results"><div style="--n:0" class="result ${done.ok && (how !== 'no' || !o.demand) ? 'good' : 'poor'}"><h3>${t(k)}</h3><p>${text}</p></div>${keep ? `<div style="--n:3" class="result rule"><h3>${t('rulesOver')}</h3>${keep.map((c) => `<p>${cap(need(c))}</p>`).join('')}</div>` : ''}</div>
        <div class="stack">${sayBar(engine.influence(g))}${fact}</div>`, 'two', btn('next2see', t(engine.hoursLeft(g) && engine.waiting(g).length ? 'nextPerson' : 'toProblem')));
    }
    const now = engine.influence(g), pick = app.pick, then = pick ? engine.influence(engine.answerOffer(g, pick)) : null;
    const card = (how, name, text, extra = '') => { const x = engine.talks(g, how, o), poor = x.ok && g.coins + (x.gets.coins || 0) < 0; return `<li><button class="way ${pick === how ? 'on' : ''}" data-act="lean" data-k="${how}" aria-pressed="${pick === how}" ${poor ? 'disabled' : ''}><b>${name}</b><span class="what">${text}</span>${extra}</button></li>`; };
    const cond = o.talk.if.map((c) => (hints() ? marked(c) : `<span class="only"><em>${t('talkNeeds')}</em> ${need(c)}. ${t('talkRisk')}</span>`)).join('');
    return say(t(k), over, '', 'loud') + dock(`<div class="lead1">${coach()}<p class="lead">${t(k + '_t', { who })}</p>${o.demand ? `<p>${t('demandWhy', { who: t('who_' + o.who) })}</p>` : ''}</div>
      <div class="solve">${o.demand ? '' : `<div class="scale"><div class="yes"><h3>${t('offerGet')}</h3><p>${t(k + '_get')}</p></div><div class="no"><h3>${t('offerOwe')}</h3><p>${t(k + '_owe')}</p></div></div>`}<ul class="ways three">${card('sign', t(o.demand ? k + '_sign' : 'offerSign'), t(o.demand ? k + '_sign_t' : 'offerSign_t'))}${card('talk', t(k + '_talk'), t(k + '_talk_t'), cond)}${card('no', t(o.demand ? 'demandNo' : 'offerNo'), t(o.demand ? 'demandNo_t' : 'offerNo_t'))}</ul></div><div class="after">${sayBar(then || now, now)}</div>`, 'two news',
      (o.demand ? '' : btn('back2door', t('notNow'), 'pill')) + btn('answer', pick ? t(pick === 'sign' ? (o.demand ? k + '_sign' : 'offerSign') : pick === 'no' ? (o.demand ? 'demandNo' : 'offerNo') : k + '_talk') : t('pickAnswer'), 'big', pick ? '' : 'disabled'));
  },

  // The planning table: the whole country, or one region.
  plan() {
    const g = app.game, p = app.plan, y = year(g.turn), sum = sums();
    const purse = `<div class="purse"><p class="left" aria-live="polite"><b>${sum.left}${coin}</b><span>${t('coinsLeft')}</span></p>
      <button class="hire ${sum.crews ? '' : 'spent'}" data-act="hire" aria-label="${t('hireCrew')}"><b class="crews">${Array.from({ length: sum.allCrews }, (_, i) => crew.replace('"crew"', `"crew ${i < sum.crews ? '' : 'used'}"`)).join('')}<i>+</i></b><span>${t('crews')}</span></button>
      ${knows('power') ? `<p class="${sum.power < 0 ? 'warn' : ''}"><b>${sum.power < 0 ? '−' + -sum.power : sum.power}</b><span>${t('power')}</span></p>` : ''}${g.debt + g.soft + p.borrow ? `<p class="${g.debt + g.soft + p.borrow > engine.eco.tooMuchDebt ? 'warn' : ''}"><b>${g.debt + g.soft + p.borrow}</b><span>${t('debt')}</span></p>` : ''}</div>`;
    if (app.at) return regionScreen(app.at, sum, purse);
    if (app.arm) return `<div class="say quiet"><h2 tabindex="-1" class="plain">${t('whereTo')}</h2></div>` + dock(`<div class="arm">${pic(app.arm)}<div><h3>${t(app.arm)} <span class="cost">${engine.costOf(sum.trial, app.arm)}${coin}</span></h3><p>${t('whereHint')}</p></div></div>`, 'build', btn('disarm', t('cancel'), 'big alt'));
    const queue = p.builds.map((b, i) => `<button class="chip" data-act="drop" data-i="${i}" aria-label="${t('remove')}: ${t(b.id)}">${b.up ? '★ ' : b.swap || b.buyout ? '⇄ ' : ''}${t(b.id)} ${engine.PROJECTS[b.id].program ? '' : `<small>${t(b.at)}</small>`} ×</button>`).join('');
    const grown = p.grow.map((id) => `<button class="chip" data-act="grow" data-k="${id}" aria-label="${t('remove')}: ${t(`q_${id}_${g.facts[id].way}`)}">★ ${t(`q_${id}_${g.facts[id].way}`)} ×</button>`).join('');
    return `<div class="say quiet"><h2 tabindex="-1" class="plain">${t('planTitle', y)}</h2></div>` + dock(`${coach()}${electionLine()}${purse}
      ${app.mode === 'vision' ? board(sum) : fixes(sum)}${tipCards()}`, 'build', (queue || grown ? `<div class="queue">${queue}${grown}</div>` : '') + btn('build', t('goLabel', { year: g.turn + 1 < engine.LAST ? year(g.turn + 1).from : 2050 })));
  },

  think() {
    const r = app.report;
    if (app.kase) {
      const c = app.kase, name = (u) => (TEXT[`sus_${c.metric}_${u}`] ? t(`sus_${c.metric}_${u}`) : TEXT['sus_' + u] ? t('sus_' + u) : t(u));
      const clue = (u) => (u === c.cause ? t(`clue_${c.metric}_${u}`) : t(`alibi_${u}${app.game.level[u] ? '' : '_none'}`));
      return say(t('detectiveAsk', { metric: t(c.metric), from: Math.round(r.before[c.metric]), to: Math.round(r.after[c.metric]) }), t('detective')) + dock(`<ol class="clues">${c.suspects.map((u, i) => `<li><b>${t('clue', { n: i + 1 })}</b>${clue(u)}</li>`).join('')}</ol>
        <div class="doors">${c.list.map((u) => door('accuse', `data-k="${u}"`, name(u))).join('')}</div><p class="small">${t('detectiveText')}</p>`);
    }
    return say(t('predictAsk', { year: year(r.turn).to, metric: t(app.ask) }), t('predict')) + dock(`<div class="doors guess">${['up', 'same', 'down'].map((k) => door('predict', `data-k="${k}"`, t(k), '', false, ARROW[k])).join('')}</div><p class="small">${t('predictText')}</p>`);
  },

  results() {
    const r = app.report, g = app.game, y = year(r.turn), a = app.answer;
    const done = r.answer.stopped.filter(Boolean).length, E = engine.EVENTS[r.event];
    let verdict = '';
    if (a) {
      const c = app.kase, name = c && (TEXT[`sus_${c.metric}_${c.cause}`] ? t(`sus_${c.metric}_${c.cause}`) : TEXT['sus_' + c.cause] ? t('sus_' + c.cause) : t(c.cause));
      const text = c ? (a.ok ? t('caseSolved') : t('caseWrong', { cause: name })) : a.ok ? t('right') : t('wrong', { what: t('did_' + engine.direction(r, app.ask)) });
      verdict = `<p class="verdict ${a.ok ? '' : 'no'}">${c ? '' : t(app.ask) + ': '}${text}</p>`;
    }
    // At most seven things, in the order they led to each other. New ones and bad news go first.
    const rank = (x) => (/later|moment|ask_|offer_|pact_|squeezed/.test(x.key) ? -2 : 0) + (r.newLinks.includes(x.key) ? 0 : 2) + (x.good ? 1 : 0), best = r.tale.map((x, i) => [rank(x), i]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).slice(0, 7).map((x) => x[1]);
    const tale = r.tale.filter((_, i) => best.includes(i)).map((x, n) => `<li style="--n:${n + 1}" class="${x.good ? 'good' : 'poor'}">${x.at && world ? `<button data-act="look" data-k="${x.at}" aria-pressed="false">${PIN}` : ''}${x.at ? `<b>${t(x.at)}</b>` : ''}${r.newLinks.includes(x.key) ? `<i>${t('chainFound')}</i>` : ''}<span>${x.key === 'moment' ? `<em>${t('ch_moment', { event: t('ph_' + x.id.split('_')[0]) })}</em> ${t(`ph_${x.id}_l`)}` : x.key === 'later' ? `<em>${t('ch_later', { event: t('ev_' + x.id.split('_')[0]) })}</em> ${t(`w_${x.id}_l`)}` : x.key.startsWith('ask_') ? `<em>${t('ch_ask', { what: t('q_' + x.id) })}</em> ${t(`q_${x.id}_${x.key === 'ask_lost' ? 'n' : 'l'}`)}` : x.key.startsWith('offer_') ? `<em>${t('ch_later', { event: t('o_' + x.id) })}</em> ${t(`o_${x.id}_${x.key === 'offer_lost' ? 'lost' : x.how === 'talk' && TEXT[`o_${x.id}_kl`] ? 'kl' : 'l'}`)}` : x.key.startsWith('pair_') ? `${pairName(x.key.slice(5))}: ${t(x.key)}` : t('ch_' + x.key + (r.turn % 2 && TEXT[`ch_${x.key}_b`] ? '_b' : ''), { name: x.id ? t(x.key.startsWith('pact_') ? 'o_' + x.id : x.key === 'squeezed' ? 'who_' + x.id : x.id) : '' })}</span>${x.at && world ? '</button>' : ''}</li>`).join('');
    return say(t('happened', y), '', verdict) + dock(`<div class="stack"><h3>${t('ev_' + r.event)}</h3><p class="lead"><b class="${done === 3 ? 'yes' : done ? '' : 'no'}">${done === 3 ? t(E.good ? 'allTaken' : 'allStopped') : t((E.good ? ['noneTaken', 'someTaken'] : ['noneStopped', 'someStopped'])[+!!done], { n: done })}</b></p>
      ${r.promise === null ? '' : `<p class="verdict ${r.promise ? '' : 'no'}">${t(r.promise ? 'promiseKept' : 'promiseBroken')}</p>`}${r.forced ? `<p><b>${t('forced', { n: r.forced })}</b></p>` : ''}${stateNews(r, g)}${app.line ? nomin(app.line, y.age) : jokeClip()}${clue(r.turn + 1)}</div>
      <div class="stack">${app.mode === 'vision' ? progress() : ''}<ol class="tale">${tale}</ol><p class="small">${world && r.tale.some((x, i) => x.at && best.includes(i)) ? `${t('taleHint')} ` : ''}${t('chainsCount', { n: g.links.length, all: chainKeys().length })}</p>${btn('rows', t('numbersFor'), 'pill')}${app.line ? jokeClip() : ''}</div>`, 'two',
      `${g.turn < engine.LAST ? btn('next', t('nextTurn', { year: year(g.turn).from })) : btn('end', t('toEnd'))}`);
  },

};
Object.assign(screens, extraScreens, doorScreens, stateScreens); // the start, the moments between turns and the ending: extras.js

// ---------- The Real life level: the real years behind each turn ----------
const PAST_SOURCES = { zud2001: ['zud2001'], boom2004: ['pastcopper'], crash2008: ['pastcopper', 'pastgrowth'], zud2010: ['zud2010'], dino2013: ['dino'], measles2016: ['measles2016'], border2020: ['border2020', 'pastgrowth'], dust2021: ['dust'], prices2022: ['prices'], flood2023: ['flood'] };
const pastFact = (p) => `<b>${t('pastTitle', p)}</b> ${t('past_' + p.key)} ${PAST_SOURCES[p.key].map(sourceLine).join(' ')}`;
// A made-up old headline that hints at the next turn.
const clue = (turn) => { const p = past(turn); return p && p.key ? `<div class="paper news-clip"><small>${t('clipTitle', p)}</small><p>${t('clip_' + p.key)}</p></div>` : ''; };
const electionLine = () => { const y = electionNow(app.game); if (!y) return ''; const g = engine.withPlan(app.game, app.plan || emptyPlan(app.game)), n = engine.forecast(g).own; return `<button class="vote ${n >= engine.gov.seats.need ? 'ok' : ''}" data-act="gov" data-k="parl">${sign('people')}<span>${t('elecLine', { year: y, n })}</span></button>`; };

const goalBars = (g, help = false) => { const list = engine.goals(g); return `<ul class="goals">${Object.keys(list).map((k) => `<li><span>${t('g_' + k)}</span><b>${list[k]}</b><u style="--w:${list[k]}%"></u>${help ? `<small>${t(`g_${k}_text`)}</small>` : ''}</li>`).join('')}</ul>`; };
const grassWord = (v) => (v >= engine.fac.healthy ? 'good' : v >= engine.fac.bareBelow + 5 ? 'thin' : 'bare');
function regionFacts(at) {
  const g = planned(), city = at === engine.CITY, used = engine.live(g).filter((b) => b.at === at).reduce((a, b) => a + (engine.PROJECTS[b.id].crew || 0), 0), free = g.land[at].people - used;
  const lines = ['rail', 'grid', 'water'].filter((x) => x !== 'water' || !engine.regions[at].water).map((x) => { const ok = engine.has(g, x, at); return `<li class="${ok ? 'yes' : 'no'}">${t((ok ? 'yes_' : 'no_') + x)}</li>`; }).join('');
  return `<ul class="facts"><li class="${free >= 0 ? '' : 'no'}">${free >= 0 ? t('peopleFree', { n: free }) : t('peopleShort')}</li>${city ? `<li class="no">${t('stoves', { n: g.stoves })}</li>` : `<li class="${grassWord(g.land[at].grass) === 'good' ? 'yes' : 'no'}">${t('grass_' + grassWord(g.land[at].grass))}</li>`}${lines}<li>${t('space', { n: engine.regions[at].slots - engine.slotsUsed(g, at) })}</li></ul>`;
}
// ---------- Choosing projects and placing them ----------
const pic = (id) => `<span class="pic">${world && world.pictures[id] ? `<img src="${world.pictures[id]}" alt="" draggable="false">` : art(id)}</span>`;
// ---------- Ways to answer, and what they need ----------
const real = (ids) => ids.filter((id) => engine.PROJECTS[id]).map((id) => t(id)).join(` ${t('or')} `);
// A condition in words. at: the region it is about.
function need([kind, ...x], at) {
  switch (kind) {
    case 'line': return t('c_line', { line: t(x[0]), place: t(x[1] || at || engine.CITY) });
    case 'has': return t('c_has', { list: real(x) });
    case 'here': return t('c_here', { list: real(x), place: t(at) });
    case 'm': return t('c_m', { metric: t(x[0]), n: x[1] });
    case 'law': case 'nolaw': return t('c_' + kind, { law: t('law_' + x[0]) });
    case 'green': return t('c_green', { place: t(at) });
    case 'friend': return t('c_friend', { who: t('who_' + x[0]), n: engine.ties.trust.friend });
    case 'share': return t('c_share', { who: t('who_' + x[0]), n: x[1] });
    case 'nohas': return t('c_nohas', { list: real(x) });
    case 'chose': return t('c_chose', { who: t(`q_${x[0]}_who`), what: t('quote', { x: t(`q_${x[0]}_${x[1]}`) }) });
    case 'count': return t('c_count', { n: x[0], list: real(x.slice(1)) });
    default: return t('c_' + kind, { n: x[0] });
  }
}
// The number you really have, for conditions about a number.
const haveNow = ([kind, ...x], g) => { const n = { m: () => Math.round(g.m[x[0]]), power: () => engine.spare({ ...g, answer: null }), debt: () => g.debt + g.soft, friend: () => Math.round(g.trust[x[0]]), share: () => Math.round(engine.influence(g)[x[0]]) + '%', count: () => engine.countOf(g, x.slice(1)), buyers: () => new Set(engine.live(g).map((b) => b.who && b.who.buy).filter(Boolean)).size }[kind]; return n ? t('youHave', { n: n() }) : ''; };
// A face that goes from sad to happy.
const face = (n) => { const y = 34 + (50 - n) * 0.14, c = 34 + (n - 50) * 0.2; return `<svg class="face" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><path d="M15 17v5M33 17v5M14 ${y}Q24 ${c + (n - 50) * 0.08} 34 ${y}"/></svg>`; };
// Who has a say in the country, as one bar. old: how it was before, to show what a choice would do.
const WHO = { china: '#ff5a4d', russia: '#6f7dff', third: '#35d6b4', banks: '#ffc93d', home: '#f4f2ff' };
const sayBar = (now, old) => `<div class="saybar"><h3>${t('shareNow')}</h3><div class="bar" aria-hidden="true">${Object.keys(WHO).map((k) => `<i style="--w:${now[k]}%;--c:${WHO[k]}"></i>`).join('')}</div><ul>${Object.keys(WHO).map((k) => { const d = old ? Math.round(now[k]) - Math.round(old[k]) : 0; return `<li class="${k !== 'home' && now[k] >= engine.ties.heavy ? 'heavy' : ''}"><i style="--c:${WHO[k]}"></i>${t('who_' + k)} <b>${Math.round(now[k])}%</b>${d ? ` <em>${signed(d)}</em>` : ''}</li>`; }).join('')}</ul></div>`;
const priceTag = (w) => `${w.cost ? `<span class="tagc">${w.cost < 0 ? '+' + -w.cost : w.cost}${coin}</span>` : `<span class="tagc">${t('free')}</span>`}${w.crew ? `<span class="tagc">${crew}${t('oneCrew')}</span>` : ''}`;
// On the easy level, a condition says whether the country has it today.
const marked = (c, at) => { const ok = engine.holds(app.game, c, at); return `<span class="only ${ok ? 'has' : 'lacks'}"><em>${ok ? '✓' : '✗'} ${t(ok ? 'haveIt' : 'lackIt')}</em> ${need(c, at)}</span>`; };
// What halves the damage of a problem: a high number, or a project.
const softText = (E, key) => (E.soft[0] === 'has' ? t(key + 'Has', { list: E.soft.slice(1).filter((id) => engine.PROJECTS[id] && (/Off|Tip/.test(key) || engine.countOf(app.game, [id]))).map((id) => t(id)).join(' / ') }) : t(key, { metric: t(E.soft[0]), n: E.soft[1], now: Math.round(app.game.m[E.soft[0]]) }));
function wayCard(e, id, at, on, off, still, turn = app.game.turn) {
  const w = engine.EVENTS[e].ways[id], good = engine.EVENTS[e].good, tag = still ? 'div' : 'button';
  return `<${tag} class="way ${on ? 'on' : ''}" ${still ? '' : `data-act="way" data-k="${id}" aria-pressed="${on}" ${off ? 'disabled' : ''}`}><b>${t(`w_${e}_${id}`)}</b><span class="what">${t(`w_${e}_${id}_t`)}</span>${engine.asks(w, turn).map((c) => (hints() ? marked(c, at) : `<span class="only"><em>${t('needsIt')}</em> ${need(c, at)}</span>`)).join('')}<span class="meta">${priceTag({ ...w, cost: engine.wayCost(w, turn) })}${w.stops.length ? `<span class="stops">${t(good ? 'winsIt' : 'stopsIt')} ${w.stops.map((i) => `<i class="num">${i + 1}</i>`).join('')}</span>` : ''}</span></${tag}>`;
}
// The deal of a building that already stands, and what can still be changed.
function dealLine(b, sum) {
  const w = b.who, busy = app.plan.builds.some((x) => x.id === b.id && x.at === b.at && (x.swap || x.buyout)), can = app.step === 'plan' && !b.isNew && !busy, here = `data-k="${b.id}" data-at="${b.at}"`, price = engine.PROJECTS[b.id].cost;
  return `<h3>${t('dealOf')}</h3><ul class="here">${engine.rows(b.id).map((r) => `<li>${t('row_' + r)} <b>${t(`${r}_${w[r]}`, { land: w.land ? t('land_' + w.land) : '' })}</b></li>`).join('')}</ul>${busy ? `<p class="small">${t('changePlanned')}</p>` : ''}
    ${can && w.buy ? btn('swap', t('newBuyer'), 'pill', here) : ''}${can && w.pay === 'investor' ? `<p class="small">${t('buyoutText')}</p>${btn('change', `${t('buyout')} ${price}${coin}`, 'pill', here + (sum.left >= price && sum.crews ? '' : ' disabled'))}` : ''}`;
}
const pairName = (key) => { const p = engine.help.pairs.find((x) => x.a + '_' + x.b === key); return `${t(p.a)} + ${t(p.b)}`; };
const placesFor = (id) => engine.PLACES.filter((at) => engine.fits(id, at));
// How good a place is for a project right now: 'no', 'slow' or 'ok', and why not.
function fit(id, at, sum = sums()) {
  const no = engine.fits(id, at) ? cannot(id, at, sum) : t('no_place');
  if (no) return { is: 'no', no };
  const see = engine.preview(app.game, id, at, app.plan);
  return { is: see.speed < 0.9 || see.lines.some((x) => x.good === false && !['bad_stranded', 'herd_up'].includes(x.key)) ? 'slow' : 'ok', no: '' };
}
// A row of small project cards. Tap one, then tap a place. Or drag it onto the map.
function shelf(ids, sum) {
  const list = ids.map((id) => { const why = placesFor(id).map((at) => cannot(id, at, sum)), open = why.some((x) => !x), planned = app.plan.builds.some((b) => b.id === id); return { id, open, planned, why: open ? '' : why[0] }; });
  const rank = (x) => (isNew(x.id) ? -1 : 0) + (x.open ? 0 : 2);
  return `<ul class="shelf">${list.sort((a, b) => rank(a) - rank(b)).map(({ id, open, planned, why }) => `<li><button class="thumb ${open ? '' : 'off'} ${planned ? 'picked' : ''}" data-act="arm" data-k="${id}">${pic(id)}<span class="price">${engine.costOf(sum.trial, id)}${coin}</span>${isNew(id) ? `<i class="fresh">${t('chainFound')}</i>` : ''}<b>${t(id)}</b>${open ? signsOf(id) : `<small>${why}</small>`}</button></li>`).join('')}</ul>`;
}
// The Vision 2050 mode: nine goals, and the objectives of the one you picked.
function board(sum) {
  const all = Object.values(engine.objectives(planned())), names = Object.keys(engine.eco.objectives), now = app.tab || (hints() ? 'for' : names[0]);
  const tabs = [`<button data-act="tab" data-k="for" aria-pressed="${now === 'for'}">${t('fix_for')}</button>`, ...names.map((k) => { const list = all.filter((o) => o.goal === k), n = list.filter((o) => o.done).length; return `<button data-act="tab" data-k="${k}" aria-pressed="${k === now}" class="${n === list.length ? 'full' : ''}">${t('s_' + k)} <b>${n}/${list.length}</b></button>`; }), `<button data-act="tab" data-k="all" aria-pressed="${now === 'all'}">${t('allProjects')}</button>`];
  const list = now === 'for' ? ideas(sum) : now === 'all' ? shelf(Object.keys(engine.PROJECTS), sum) : `<ul class="shelf">${all.filter((o) => o.goal === now).sort((a, b) => a.done - b.done).map((o) => { const id = helpers(o)[0]; return `<li><button class="thumb ob ${o.done ? 'done' : ''}" data-act="objective" data-k="${o.id}">${pic(id || 'plan')}<b>${t('ob_' + o.id)}</b><u style="--w:${Math.round(o.part * 100)}%"></u></button></li>`; }).join('')}</ul>`;
  return `<div class="tabs">${tabs.join('')}</div>${list}`;
}
// Which projects move an objective forward, or a number up.
const raises = (k) => Object.entries(engine.PROJECTS).filter(([id, p]) => known(id) && ((k === 'income' ? p.fx.growth >= 3 : p.fx[k] >= (k === 'air' ? 0.6 : 1.4)) || (k === 'air' && p.covers) || (k === 'grass' && (p.herd < 0 || p.graze >= 1)))).map(([id]) => id);
function helpers(o) {
  const out = new Set(), put = (id) => { for (const need of engine.missing(app.game, id)) if (!need.some((x) => app.plan.builds.some((b) => b.id === x))) put(need[0]); out.add(id); };
  for (const x of o.parts) {
    if (x.kind === 'built' || x.kind === 'lines') put(x.id);
    if (x.kind === 'any' || x.kind === 'kinds') x.id.forEach(put);
    if (x.kind === 'metric') raises(x.id).slice(0, 6).forEach((id) => out.add(id));
    if (x.kind === 'grass') raises('grass').forEach((id) => out.add(id));
    if (x.kind === 'max' && x.id === 'stoves') Object.keys(engine.PROJECTS).filter((id) => engine.PROJECTS[id].covers).forEach((id) => out.add(id));
    if (x.kind === 'share') put('missions');
    if (x.kind === 'ready') ['rescue', 'schools', 'office', 'meat'].forEach((id) => out.add(id));
  }
  return [...out];
}
// One condition of an objective, in words. bare: only what it asks for, without where you are now.
function partLine(x, bare) {
  if (x.kind === 'chose') return t('partChose', { what: t('q_' + x.id) });
  if (x.kind === 'became') return t('partBecame', { what: t('road_' + x.id) });
  if (x.kind === 'road') return `${t('partBecame', { what: t('road_' + x.id) })}${bare ? '' : ` <b>${x.have}/${x.need}</b>`}`;
  if (bare && x.kind === 'metric') return `${t(x.id)} ${show(x.id, x.need)}`;
  if (bare && x.kind === 'share') return t('part_share', { n: x.need });
  if (bare && x.kind === 'max') return t('need_' + x.id, { n: x.need });
  const count = bare ? (x.need > 1 ? ` ×${x.need}` : '') : x.need > 1 ? ` <b>${Math.min(x.have, 999999)}/${x.need}</b>` : '', where = { any: () => x.id.map((id) => t(id)).join(` ${t('or')} `), kinds: () => `${t('ob_kinds')}: ${list(x.id.map((id) => t(id)))}` }[x.kind];
  if (x.kind === 'law') return t('ob_law', { name: t('law_' + x.id) });
  if (x.kind === 'share') return `${t('part_share', { n: x.need })} <b>${x.have}%</b>`;
  if (x.kind === 'promise') return t(x.lost ? 'ob_promise_lost' : 'ob_promise');
  if (x.kind === 'max') return t('ob_' + x.id, { n: x.need, now: x.have });
  if (x.kind === 'grass' || x.kind === 'ready') return t('ob_' + x.kind) + count;
  if (x.kind === 'metric') return `${t(x.id)} <b>${show(x.id, x.have)}/${show(x.id, x.need)}</b> <small>${t(x.id === 'income' ? 'officialNumber' : 'rule')}</small>`;
  return `${where ? where() : t(x.id)}${count}${x.slow && !x.ok ? ` <small>${t('tooSlow')}</small>` : ''}`;
}
const partList = (o) => `<ul class="here">${o.parts.map((x) => { const by = !x.ok && ['built', 'lines', 'any'].includes(x.kind) && app.step !== 'end' ? Math.max(...[].concat(x.id).map((id) => startBy(id))) : null; return `<li class="${x.ok ? 'yes' : 'no'}">${partLine(x)}${by === null ? '' : ` <small>${by < turnNow() ? t('tooLate') : t('startBy', { year: year(by).from })}</small>`}</li>`; }).join('')}</ul>`;
// The last turn in which a project can still be started, with everything it needs built before it.
function startBy(id, turn = engine.LAST) {
  const at = turn - 1 - engine.waits(id, null, turn - 1), before = app.step === 'end' ? [] : engine.missing(app.game, id);
  return Math.min(at, ...before.map((n) => Math.max(...n.map((x) => startBy(x, at)))));
}
// What changed on the list of 47 this turn.
function progress() {
  const now = Object.values(engine.objectives(app.game)), done = now.filter((o) => o.done).map((o) => o.id), had = app.had || [], got = done.filter((x) => !had.includes(x)), lost = had.filter((x) => !done.includes(x));
  const names = (ids) => ids.map((x) => `<li>${t('ob_' + x)}</li>`).join('');
  return `<div class="gain"><p><b>${t('doneOf', { n: done.length, all: now.length })}</b></p><u style="--w:${done.length / now.length * 100}%"></u>${got.length ? `<h3>${t('finished')}</h3><ul class="facts won">${names(got)}</ul>` : ''}${lost.length ? `<h3>${t('lostOnes')}</h3><ul class="facts lost">${names(lost)}</ul>` : ''}</div>`;
}
// Things worth a look: an event you aren't ready for, a slow building, the weakest goal.
function advice() {
  const g = app.game, s = engine.withPlan(g, app.plan), tips = [], built = engine.live(s);
  for (const p of knows('world') ? engine.pactsOn(s) : []) { const c = (p.keep || []).find((x) => !engine.holds(s, x)); if (c) tips.push([t('adv_pact', { name: t('o_' + p.id), need: need(c) }), []]); }
  if (knows('world')) { const share = engine.influence(s), big = engine.PARTNERS.slice().sort((a, b) => share[b] - share[a])[0]; if (share[big] >= engine.ties.heavy - 2) tips.push([t('adv_share', { who: t('who_' + big), n: Math.round(share[big]), max: engine.ties.heavy }), ['missions']]); }
  if (knows('people')) { const felt = engine.feelings(s), sad = engine.GROUPS.slice().sort((a, b) => felt[a].mood - felt[b].mood)[0]; if (felt[sad].mood < engine.ties.people.low + 3) tips.push([t('adv_mood', { who: t('p_' + sad), n: felt[sad].mood }), Object.entries(engine.ties.people.groups[sad].has).filter((x) => x[1] > 0 && engine.PROJECTS[x[0]]).map((x) => x[0])]); }
  if (knows('power') && engine.powerOf(s).pool < 0) tips.push([t('adv_power'), ['wind', 'solar', 'insulation']]);
  if (knows('calendar') && !engine.eco.past) for (let i = g.turn + 1; i < Math.min(engine.LAST, g.turn + 3); i++) { const n = engine.ready(s, i); if (n < 3) { tips.push([t('adv_event', { event: t('ev_' + g.order[i]), year: year(i).from, n }), [...new Set(Object.values(engine.EVENTS[g.order[i]].ways).flatMap((w) => engine.asks(w, i).filter((c) => !engine.holds(s, c, g.where[i], i))).flatMap(([kind, ...x]) => (['has', 'here'].includes(kind) ? x : kind === 'line' ? [x[0]] : kind === 'power' ? ['wind', 'solar'] : [])))].filter((id) => engine.PROJECTS[id])]); break; } }
  const slow = engine.running(s, built, true).find((b) => b.bad.length && b.v < 0.9);
  if (slow) tips.push([`${t('adv_slow', { name: t(slow.id), place: t(slow.at) })} ${t('bad_' + slow.bad[0])}`, { rail: ['rail'], grid: ['grid'], water: ['water', 'reservoir'], power: ['wind', 'solar'], ugly: ['pasture'] }[slow.bad[0]] || []]);
  const away = engine.leaving(s); if (away) tips.push([t('adv_leave', { place: t(away) }), ['schools', 'culture', 'tourism', 'pasture'].filter((id) => engine.fits(id, away))]);
  const goals = engine.goals(g), weak = Object.keys(goals).filter((k) => app.mode === 'vision' || !['values', 'safety'].includes(k) || knows('calendar')).sort((a, b) => goals[a] - goals[b])[0];
  const by = { values: ['culture'], people: raises('skills'), life: raises('jobs'), economy: raises('income'), governance: ['office'], green: raises('grass'), safety: ['rescue'], regions: ['tourism', 'schools', 'meat'], city: raises('air') };
  tips.push([`${t('adv_goal', { goal: t('g_' + weak) })} ${app.mode === 'vision' ? '' : t(`g_${weak}_text`)}`, app.mode === 'vision' ? [...new Set(Object.values(engine.objectives(s)).filter((o) => o.goal === weak && !o.done).flatMap(helpers))] : by[weak]]);
  return tips.slice(0, 4);
}
const suggest = (ids) => { const sum = sums(), ok = ids.filter((id) => known(id) && placesFor(id).some((at) => !engine.blocked(sum.trial, id, at) || engine.missing(app.game, id).length)).slice(0, 6); return ok.length ? shelf(ok, sum) : ''; };

// ---------- One region ----------
function regionScreen(at, sum, purse) {
  const state = planned(), here = state.built.filter((b) => b.at === at);
  const ids = Object.keys(engine.PROJECTS).filter((id) => known(id) && !engine.PROJECTS[id].program && engine.fits(id, at)).map((id) => ({ id, on: here.some((b) => b.id === id && b.isNew), done: here.some((b) => b.id === id && !b.isNew), no: cannot(id, at, sum) }));
  const rank = (x) => (x.on ? 0 : x.done ? 3 : x.no ? 2 : 1);
  const cards = ids.sort((a, b) => rank(a) - rank(b)).map(({ id, on, done, no }, n) => `<li style="--n:${Math.min(n, 9)}" class="card ${on ? 'picked' : ''} ${done || (no && !on) ? 'off' : ''}"><button class="pick" data-act="info" data-k="${id}" data-at="${at}">${pic(id)}${done ? '' : `<span class="price">${on ? '✓' : engine.costOf(sum.trial, id) + coin}</span>`}${engine.PROJECTS[id].big ? `<span class="big-tag">${t('big')}</span>` : ''}<h3>${t(id)}</h3><p>${done ? t('no_built') : on || !no ? t(id + '_text') : no}</p></button></li>`).join('');
  return `<div class="say quiet"><h2 tabindex="-1" class="plain">${t(at)}</h2><p class="under">${t(at + '_text')}</p></div>` + dock(`${purse}${regionFacts(at)}${engine.leaving(state) === at ? `<p class="leave">${t('mayLeave')}</p>` : ''}<ul class="cards">${cards}</ul>`, 'build', btn('back', t('back')));
}
// The labels on the map. The whole country: one for each region and the mine, or how well a
// waiting project fits. One region: every building, empty place and missing line.
function tags() {
  const box = $('tags');
  box.hidden = app.step !== 'plan';
  if (box.hidden) { box.innerHTML = ''; return; }
  const g = planned(), away = engine.leaving(g), sum = sums();
  if (app.at) {
    const at = app.at, here = g.built.filter((b) => b.at === at && !engine.free(b.id)), run = engine.running(g, g.built, true);
    const spots = Array.from({ length: engine.regions[at].slots }, (_, i) => { const b = here[i]; if (!b) return `<button class="spot" data-act="spot" data-pin="${at}-${i}" aria-label="${t('freeSpot')}">+</button>`; const slow = run.some((x) => x.id === b.id && x.at === at && x.v < 0.9); return `<button class="spot full ${b.isNew ? 'plan' : slow ? 'slow' : 'good'}" data-act="info" data-k="${b.id}" data-at="${at}" data-pin="${at}-${i}" aria-label="${t(b.id)}">${b.isNew ? '…' : slow ? '!' : b.up ? '★' : '✓'}</button>`; });
    const lines = ['rail', 'grid', 'water'].filter((id) => known(id) && engine.fits(id, at)).map((id) => { const b = g.built.find((x) => x.id === id && x.at === at); return `<button class="tag line ${b ? 'good' : 'bare'}" data-act="info" data-k="${id}" data-at="${at}" data-pin="${id}-${at}"><b>${b ? '✓' : '+'} ${t(id)}</b></button>`; });
    box.innerHTML = spots.concat(lines).join('');
    return;
  }
  const arm = app.arm, mine = !arm && knows('mine') ? `<button class="tag minetag ${app.saw.mine ? '' : 'new'}" data-act="mineHelp" data-pin="mine"><b>${t('mineTag')}</b><span>${t(app.plan.speed)} +${engine.mine(g, app.plan.speed).coins}${coin}</span></button>` : '';
  box.innerHTML = engine.PLACES.map((at) => {
    if (arm) { const f = fit(arm, at, sum); return `<button class="tag fit-${f.is}" data-act="region" data-k="${at}" data-pin="${at}"><b>${t(at)}</b><small>${f.is === 'no' ? f.no : t('fit_' + f.is)}</small></button>`; }
    const n = engine.slotsUsed(g, at), fresh = app.plan.builds.filter((b) => b.at === at && !engine.free(b.id)).length;
    return `<button class="tag ${at === engine.CITY ? '' : grassWord(g.land[at].grass)}" data-act="region" data-k="${at}" data-pin="${at}"><b>${t(at)}</b>${app.mode === 'vision' ? `<span class="count">${n}/${engine.regions[at].slots}</span>` : `<span class="dots">${Array.from({ length: engine.regions[at].slots }, (_, i) => `<i class="${i < n - fresh ? 'full' : i < n ? 'new' : ''}"></i>`).join('')}</span>`}${away === at ? `<small class="gone">${t('leavingTag')}</small>` : ''}</button>`;
  }).join('') + mine + (arm ? '' : animalTags());
}

// ---------- The country behind the screens ----------
const viewOf = (g) => { const E = engine.EVENTS[engine.eventOf(g)], at = engine.placeOf(g); return ['mine', 'camel', 'trend', 'border', 'drought', 'city'].includes(E.view) ? E.view : at || E.view; };
const OFFER_VIEW = { hydro: 'west', uranium: 'mine', prepaid: 'mine', cleanwater: 'city', datacenter: 'city', engineers: 'city', skies: 'west', reformloan: 'city', greenloan: 'east', gas: 'east', powerlink: 'north', cheapfuel: 'north', eaeu: 'north' };
const mixHex = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
let stood = null; // the statue on the map
const momentView = () => ({ phone: () => MOMENTS.calls[app.mo.id].view, seat: () => app.mo.at, room: () => app.mo.b.at })[app.mo.kind];
function paintCountry(view) {
  // While the player is predicting, the country waits too.
  const g = app.game, live = ['news', 'outcome', 'offer', 'think'].includes(app.step);
  if (app.step === 'plan') app.mapState = { ...planned(), event: engine.eventOf(g), answer: null };
  const s = app.step === 'plan' || app.step === 'think' ? app.mapState : g, ev = !live ? null : app.step === 'think' ? s.event : engine.eventOf(g);
  if (!world) return updateMap(s, engine);
  if (app.step !== 'plan' || !app.arm) world.float(null);
  const look = app.step === 'moment' ? app.mo.kind === 'phone' && MOMENTS.calls[app.mo.id].look : ev && engine.EVENTS[ev].look, stands = app.step === 'end' && app.fin ? app.fin.statue : null;
  if (stands !== stood) world.monument(stood = stands);
  world.animals(app.step === 'start' ? Object.keys(MOMENTS.animals) : animalsNow(g));
  world.update(s, engine, look || null, s.turn, app.step === 'plan' ? app.at : null, app.step === 'plan' && app.arm && !app.at ? engine.PLACES.filter((at) => fit(app.arm, at).is !== 'no') : null);
  if (view) world.focus(view);
}
// Where the camera belongs on this screen.
const viewNow = () => { const g = app.game; return { news: () => viewOf(g), outcome: () => viewOf(g), offer: () => OFFER_VIEW[(g.offer || engine.offerOf(g)).id] || 'border', plan: () => app.at || 'plan', moment: () => (momentView() || (() => 'all'))(), ask: () => engine.ASKS[app.guest].at, scene: () => engine.stories[app.guest].scenes[app.told ? app.told.scene : g.tales[app.guest].at].at, camp: () => 'city', end: () => 'end', start: () => 'start' }[app.step]?.() || 'all'; };
// Wide screens, and phones held sideways: the panel stands at the right and the map gets the rest. Tall screens: the panel is at the bottom.
const SIDED = matchMedia('(min-width:900px),(min-width:640px) and (max-height:480px)');
const barTop = () => (SIDED.matches ? 0 : $('top').offsetHeight);
function measure(quick) {
  const big = document.body.classList.contains('wide'), side = SIDED.matches, find = (q) => { const e = $('panel').querySelector(q); return e && e.offsetHeight ? e : null; }, free = !big && find('.free'), root = document.documentElement.style;
  const solid = big ? null : side ? find('.seam') : find('.seam') || find('.steps') || find('.say:not(.free)') || find('.dock'), low = solid ? innerHeight - solid.getBoundingClientRect().top : 0;
  root.setProperty('--bar', `${$('top').offsetHeight}px`); root.setProperty('--low', `${Math.round(low)}px`);
  if (!world) return;
  world.fit();
  const under = free ? free.getBoundingClientRect().bottom - (side ? $('top').offsetHeight : 0) : 0;
  world.inset(Math.max(barTop(), Math.min(under, innerHeight * 0.45)), side ? 0 : low, 0, quick);
}
// Shows where a row or the panel goes on past its edge.
function edges() {
  const inside = $('panel').querySelector('.in'); if (!inside) return;
  const d = inside.parentNode, foot = d.querySelector('.foot'); d.style.setProperty('--foot', `${foot ? foot.offsetHeight : 0}px`);
  d.classList.toggle('more', inside.scrollHeight - inside.scrollTop - inside.clientHeight > 26);
  for (const row of $('panel').querySelectorAll('.cards,.shelf,.tabs,.queue')) {
    row.classList.toggle('cut-l', row.scrollLeft > 6); row.classList.toggle('cut-r', row.scrollWidth - row.scrollLeft - row.clientWidth > 6);
  }
}
$('panel').addEventListener('scroll', edges, { capture: true, passive: true });
// The years race by over the country, then the results come up. Tap to skip.
let race = 0;
function playYears(done) {
  const r = app.report, y = year(r.turn), el = $('years'), n = y.to - y.from + 1, len = 2600;
  if (prefs.still) return done();
  document.body.classList.add('racing'); el.hidden = false; play('ride'); if (world) { world.inset(barTop(), 0); world.arrow(1, len / 1000, 0); }
  const begin = performance.now(); let shown = 0;
  const finish = () => { cancelAnimationFrame(race); el.onclick = null; el.hidden = true; document.body.classList.remove('racing'); done(); };
  const step = (now) => {
    const k = Math.min(1, (now - begin) / len), i = Math.min(n - 1, Math.floor(k * n)), e = 1 - (1 - k) ** 3, m = {};
    if (y.from + i !== shown) { shown = y.from + i; el.innerHTML = `<b>${shown}</b><span>${t('skip')}</span>`; }
    for (const key of engine.METRICS) m[key] = r.before[key] + (r.after[key] - r.before[key]) * e;
    meters(m);
    if (k < 1) race = requestAnimationFrame(step); else finish();
  };
  el.onclick = finish; race = requestAnimationFrame(step);
}

// Where you are in the turn: problem, offer, plan, results.
function turnSteps() {
  const now = { door: 'door', ask: 'door', scene: 'door', camp: 'door', news: 'news', outcome: 'news', offer: 'door', plan: 'plan', think: 'results', results: 'results' }[app.step]; if (!now) return '';
  const list = [...(knows('asks') ? ['door'] : []), 'news', 'plan', 'results'];
  return `<ol class="steps" aria-label="${t('turnOf', { n: turnNow() + 1, all: engine.LAST })}">${list.map((k, i) => `<li class="${k === now ? 'now' : i < list.indexOf(now) ? 'past' : ''}">${t('step_' + k)}</li>`).join('')}</ol>`;
}

// ---------- The guided first turn ----------
// Each step points at one thing. until: the player does it. Without until, there is a Next button.
const TOUR = [
  { step: 'news', at: '.news .parts', key: 'a' },
  { step: 'news', at: '.news .ways', key: 'b', until: () => app.draft.length > 0 },
  { step: 'news', at: '[data-act=solve]', key: 'c', until: () => app.step !== 'news' },
  { step: 'outcome', at: '.results', key: 'd' },
  { step: 'plan', at: '.purse', key: 'e' },
  { step: 'plan', at: '.shelf', key: 'f', until: () => !!app.arm || app.plan.builds.length > 0 },
  { step: 'plan', at: '.tag.fit-ok', key: 'g', until: () => app.plan.builds.length > 0 },
  { step: 'plan', at: '[data-act=build]', key: 'h', until: () => app.step !== 'plan' },
  { step: 'results', at: '#meters', key: 'i' },
  { step: 'results', at: '.climb', key: 'k' },
  { step: 'results', at: '.tale', key: 'j' },
];
let tourSpot = 0;
function showTour() {
  clearInterval(tourSpot);
  if (app.tour === null) { $('tour').hidden = true; return; }
  if (app.game.turn > 1 || ['start', 'end', 'promise'].includes(app.step)) { app.tour = null; $('tour').hidden = true; return; }
  while (TOUR[app.tour] && (TOUR[app.tour].until ? TOUR[app.tour].until() : false)) app.tour++;
  // The player may be ahead of the tour: go on from the screen they are on.
  const next = TOUR.findIndex((x, i) => i >= app.tour && x.step === app.step); if (next < 0) { $('tour').hidden = true; if (app.step === 'results') { app.tour = null; } return; }
  app.tour = next;
  const x = TOUR[app.tour];
  $('bubble').innerHTML = `<small>${app.tour + 1}/${TOUR.length}</small><p>${t('tour_' + x.key)}</p><div>${x.until ? '' : btn('tourNext', t(TOUR[app.tour + 1] ? 'next' : 'gotIt'), 'big')}${TOUR[app.tour + 1] ? btn('tourSkip', t('skipTour'), 'skip') : ''}</div>`;
  $('tour').hidden = false; pointTour(); tourSpot = setInterval(pointTour, 200);
}
function pointTour() {
  const x = TOUR[app.tour], list = x && !$('sheet').open && !document.body.classList.contains('racing') ? [...document.querySelectorAll(x.at)].filter((e) => e.offsetParent || e.id === 'meters') : [];
  $('tour').style.visibility = list.length ? '' : 'hidden'; if (!list.length) return;
  const area = document.querySelector('.in'), box = list.map((e) => e.getBoundingClientRect()), pad = 7, frame = area && area.contains(list[0]) ? area.getBoundingClientRect() : { top: 0, bottom: innerHeight };
  const left = Math.max(4, Math.min(...box.map((b) => b.left)) - pad), right = Math.min(innerWidth - 4, Math.max(...box.map((b) => b.right)) + pad), top = Math.max(4, frame.top, Math.min(...box.map((b) => b.top)) - pad), bottom = Math.min(innerHeight - 4, frame.bottom, Math.max(...box.map((b) => b.bottom)) + pad);
  Object.assign($('ring').style, { left: left + 'px', top: top + 'px', width: right - left + 'px', height: Math.max(0, bottom - top) + 'px' });
  const b = $('bubble'), w = b.offsetWidth, h = b.offsetHeight, above = top - h - 12, below = bottom + 12, side = right + 12 + w < innerWidth ? right + 12 : left - 12 - w;
  let y = below + h < innerHeight ? below : above > 0 ? above : null, X = Math.max(8, Math.min(innerWidth - w - 8, (left + right) / 2 - w / 2));
  if (SIDED.matches && left > innerWidth / 2 && left - 12 - w > 0 && bottom - top < innerHeight * .8) { X = left - 12 - w; y = Math.max(8, Math.min(innerHeight - h - 8, (top + bottom) / 2 - h / 2)); }
  else if (y === null) { y = Math.max(8, Math.min(innerHeight - h - 8, (top + bottom) / 2 - h / 2)); X = side > 0 ? side : X; if (side <= 0) y = 8; }
  b.style.transform = `translate(${Math.round(X)}px,${Math.round(y)}px)`;
}

// ---------- The country menu ----------
// Seven pages about the whole country, always in the same place: at the left on wide screens, behind one button on phones.
const COUNTRY = { country: ['country', 'pageNow'], gov: ['capital', 'govButton'], laws: ['laws', 'lawsButton'], world: ['world', 'worldButton'], people: ['people', 'peopleButton'], mine47: ['fork', 'myDecisions'], money: ['money', 'moneyButton'] };
const countryPages = () => Object.keys(COUNTRY).filter((k) => ({ gov: knows('gov') && engine.gov, laws: knows('laws'), world: knows('world'), people: knows('people'), mine47: knows('asks') })[k] ?? true);
// While the player predicts, the pages would give the answer away. In a short moment there is no time for them.
const menuOpen = () => !['start', 'promise', 'moment', 'think', 'end'].includes(app.step) && app.game.turn < engine.LAST;
const pageCount = (k) => (k === 'laws' ? `${planNow().laws.length}/${engine.eco.maxLaws}` : k === 'mine47' ? Object.keys(app.game.facts).length || '' : '');
const pageButtons = (now) => countryPages().map((k) => `<button data-act="${k}" ${now === k ? 'aria-current="page"' : ''} ${menuOpen() ? '' : 'disabled'}>${sign(COUNTRY[k][0])}<span>${t(COUNTRY[k][1])}</span>${pageCount(k) ? `<b>${pageCount(k)}</b>` : ''}</button>`).join('');
function sideMenu() { $('side').hidden = ['start', 'end'].includes(app.step); $('side').innerHTML = $('side').hidden ? '' : pageButtons(); $('side').setAttribute('aria-label', t('hubTitle')); }
const lookOnly = () => (app.step === 'plan' ? '' : `<p class="stop">${t('lookOnly')}</p>`);

function render(focus) {
  const g = app.game, turn = Math.min(g.turn, engine.LAST - 1);
  lookNow(true); document.body.classList.remove('wide'); if (focus) { flown = null; document.body.classList.remove('looked'); }
  document.documentElement.lang = prefs.lang;
  document.documentElement.classList.toggle('still', prefs.still);
  document.body.dataset.step = app.step; document.body.dataset.mode = app.mode; document.body.classList.toggle('arming', !!app.arm && app.step === 'plan' && !app.at);
  $('lang').innerHTML = prefs.lang === 'en' ? '<span class="long">Монгол</span><span class="short">MN</span>' : '<span class="long">English</span><span class="short">EN</span>';
  $('lang').lang = prefs.lang === 'en' ? 'mn' : 'en';
  muteButton(); for (const [id, word] of [['menu', 'menu'], ['help', 'helpButton']]) { $(id).innerHTML = `${sign(id)}<span class="long">${t(word)}</span>`; $(id).setAttribute('aria-label', t(word)); }
  document.body.dataset.level = app.level;
  const at = app.step === 'think' || app.step === 'results' ? app.report.turn : turn;
  $('when').textContent = `${year(0).from}–${year(engine.eco.turns.length - 1).to}`; // always the whole game, 2027–2050
  $('when').title = t('turnOf', { n: at + 1, all: engine.LAST });
  ($('land') || $('map')).setAttribute('aria-label', t('mapLabel'));
  $('panel').innerHTML = `${seam()}<div id="now">${turnSteps()}${screens[app.step]()}</div>`; $('score').innerHTML = climb(); sideMenu();
  meters(); showPushes(app.step === 'plan' ? app.arm : null); lookButtons();
  tags();
  paintCountry(focus ? viewNow() : null);
  measure(); edges();
  if (focus) {
    $('panel').classList.remove('enter'); void $('panel').offsetWidth; $('panel').classList.add('enter');
    ($('panel').querySelector('h1,h2') || $('panel')).focus({ preventScroll: true });
  }
  if (app.step === 'end' && looked.of !== g) lookBack();
  startClock();
  if (focus) moment();
  store.set({ app, prefs });
  showTour();
}
// Redraw after a small change, without losing the player's place on the screen.
function redraw(selector) {
  const purse = () => [...$('panel').querySelectorAll('.purse p')], before = purse().map((p) => p.innerHTML);
  const keep = ['.in', '.cards', '.tabs', '.shelf'].map((q) => { const e = $('panel').querySelector(q); return [q, e ? e.scrollTop : 0, e ? e.scrollLeft : 0]; });
  $('panel').classList.remove('enter');
  render(false);
  keep.forEach(([q, y, x]) => { const e = $('panel').querySelector(q); if (e) { e.scrollTop = y; e.scrollLeft = x; } });
  edges();
  purse().forEach((p, i) => { if (before[i] !== undefined && p.innerHTML !== before[i]) p.classList.add('bump'); });
  const el = selector && $('panel').querySelector(selector);
  if (el) (el.disabled ? $('panel') : el).focus({ preventScroll: true });
}
// The special effect that belongs to each screen.
function moment() {
  const total = $('panel').querySelector('.total');
  if (world) { if (app.step === 'start') world.arrow(1, 2.2, 0); else if (app.step === 'end') { world.arrow(Math.max(0.12, Math.min(1, engine.score(app.game).total / (app.mode === 'vision' ? 47 : 800))), 2.4, 0); world.cheer(); } else world.arrow(0, 0.7); }
  if (app.step === 'start' && !prefs.still) assembleLogo($('panel').querySelector('.hero'));
  if (app.step === 'results' && app.answer && app.answer.ok) fx.burst($('panel').querySelector('.verdict'), 40);
  if (total && !prefs.still) { const to = +total.textContent, begin = performance.now(), step = (now) => { const k = Math.min(1, (now - begin) / 1500); total.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1 && total.isConnected) requestAnimationFrame(step); else fx.burst(total, 60, 1.6); }; total.textContent = 0; requestAnimationFrame(step); }
}
// The sound that belongs to each screen. The plan is quiet: there the player makes the sounds.
const newsSound = () => { const e = engine.eventOf(app.game); return engine.EVENTS[e].good ? 'news_good' : NEWS_SOUND[e] ? 'news_' + NEWS_SOUND[e] : 'news'; };
function go(step, sound) {
  app.step = step; if (step === 'plan') speaker.quiet(0.5);
  play(sound || (step === 'news' ? newsSound() : { offer: 'offer', think: 'pick2', door: 'door' }[step] || 'open')); render(true);
}

function muteButton() { $('mute').innerHTML = sign(prefs.mute ? 'mute' : 'sound'); $('mute').title = `${t('sound')}: ${t(prefs.mute ? 'off' : 'on')}`; $('mute').setAttribute('aria-label', $('mute').title); }
// page: which page of the country menu this is.
function sheet(html, stay, page) {
  if (page) app.hub = page;
  $('sheet').innerHTML = `<div class="stack">${page ? `<nav class="pagemenu" aria-label="${t('hubTitle')}">${pageButtons(page)}</nav>` : ''}${html}${btn('close', t('close'), 'big alt')}</div>`;
  $('sheet').classList.toggle('wide', !!page);
  if (!$('sheet').open) $('sheet').showModal();
  if (stay && $('sheet').querySelector('[aria-pressed=true]')) return;
  const head = $('sheet').querySelector('h2'); head.tabIndex = -1; head.focus({ preventScroll: true });
  $('sheet').scrollTop = 0;
}
const menuSheet = () => sheet(`<h2>${t('menu')}</h2>${btn('sound', `${t('sound')}: ${t(prefs.mute ? 'off' : 'on')}`, 'pill')}${btn('still', `${t('motion')}: ${t(prefs.still ? 'on' : 'off')}`, 'pill')}${btn('about', t('numbers'), 'pill')}${btn('book', t('bookButton'), 'pill')}${app.step === 'start' ? '' : btn('again', t('toStart'), 'pill')}`);

// ---------- What the buttons do ----------
const act = {
  tourNext() { app.tour += 1; play('pick'); store.set({ app, prefs }); showTour(); },
  tourSkip() { app.tour = null; redraw(); },
  down() { const e = $('panel').querySelector('.in'); e.scrollBy({ top: e.clientHeight * 0.75, behavior: prefs.still ? 'auto' : 'smooth' }); },
  level(d) { app.level = d.k; play('pick'); act.more(); $('sheet').querySelector(`[data-act=level][data-k=${d.k}]`).focus({ preventScroll: true }); },
  // What to do on this screen, and what the words mean. Always one tap away.
  help() {
    const step = { outcome: 'news', think: 'results', ask: 'door', camp: 'scene' }[app.step] || app.step, words = [['coins', 'money'], ['crews', 'work'], ['power', 'power'], ['say', 'world'], ['trust', 'trust'], ['debt', 'laws'], ['calendar', 'any']];
    sheet(`<h2>${t('helpTitle')}</h2><ol class="how">${['a', 'b', 'c', 'd'].filter((k) => TEXT[`how_${step}_${k}`]).map((k) => `<li>${t(`how_${step}_${k}`)}</li>`).join('')}</ol>
      ${world ? `<h3>${t('mapHelp')}</h3><ul class="dots-list">${['a', 'd', 'b', 'c'].map((k) => `<li>${t('mapHelp_' + k)}</li>`).join('')}</ul>${matchMedia('(hover:hover)').matches ? `<p class="small"><b>${t('keysTitle')}.</b> ${t('keysText')}</p>` : ''}` : ''}
      <h3>${t('numbersTop')}</h3><ul class="gloss">${engine.METRICS.map((k) => `<li>${sign(METER_SIGN[k])}<div><b>${t(k)}</b><p>${t('gloss_' + k)}</p></div></li>`).join('')}</ul>
      <h3>${t('otherWords')}</h3><ul class="gloss">${words.map(([k, icon]) => `<li>${sign(icon)}<div><b>${t('word_' + k)}</b><p>${t('gloss_' + k)}</p></div></li>`).join('')}</ul>`);
  },
  lang() { prefs.lang = prefs.lang === 'en' ? 'mn' : 'en'; redraw(); },
  menu: menuSheet,
  close() { $('sheet').close(); },
  sound() { act.mute(); menuSheet(); },
  mute() { prefs.mute = !prefs.mute; if (prefs.mute) speaker.quiet(); else play('better'); store.set({ app, prefs }); muteButton(); },
  still() { prefs.still = !prefs.still; redraw(); menuSheet(); if (world) world.still(prefs.still); else moveTrains(); },
  // On phones: the country menu, on the page that was open last.
  hub() { act[countryPages().includes(app.hub) ? app.hub : 'country'](); },
  metric(d) {
    const g = app.game, r = app.report, left = 2050 - (g.turn < engine.LAST ? year(g.turn).from - 1 : 2050);
    const up = raises(d.k), v = g.m[d.k];
    sheet(`<h2>${t(d.k)}</h2>${d.k === 'income' ? '' : `<div class="oreline"><span>${t(v >= 65 ? 'grade_good' : v >= 45 ? 'grade_ok' : 'grade_low')}</span><b>${Math.round(v)} / 100</b><u style="--w:${v}%"></u></div>`}<p>${t(d.k + 'Help')}</p>${up.length ? `<h3>${t('raisedBy')}</h3>${app.step === 'plan' && !app.at ? suggest(up) : `<ul class="facts">${up.slice(0, 8).map((id) => `<li>${t(id)}</li>`).join('')}</ul>`}` : ''}${d.k !== 'income' ? '' : `${r && left ? `<p><b>${t('incomeSpeed', { n: r.rate.toFixed(1), goal: money(engine.eco.incomeGoal), need: Math.max(0, speedOf(g.m.income, engine.eco.incomeGoal, left)).toFixed(1) })}</b></p>` : ''}<p>${t('incomeReal')} ${sourceLine('growth')}</p><p class="small">${t('incomeRule')}</p>`}`);
  },
  about() {
    sheet(`<h2>${t('numbers')}</h2><p>${t('aboutText')}</p><p>${t('aboutRules')}</p><p>${t('aboutMining')}</p><h3>${t('realNumbers')}</h3>
      <ul class="sources">${Object.keys(SOURCES).filter((id) => TEXT['src_' + id]).map((id) => `<li>${t('src_' + id)}<br>${sourceLine(id)}</li>`).join('')}</ul>`);
  },
  begin(d, b) {
    play('start');
    if (b) fx.burst(b, 40, 1.2);
    const typed = parseInt(($('codebox') || {}).value, 10);
    const level = d.k === 'learn' ? 'easy' : d.level || app.level; useMode(d.k, level); if ($('sheet').open) $('sheet').close();
    startGame(typed > 0 ? typed % 100000 : newSeed(d.k), d.k, level);
  },
  // Back to the first screen. A game that isn't over waits there.
  again() {
    $('sheet').close(); const old = app.step === 'end' ? null : { ...app, parked: null }, last = book.get().last;
    fx.wipe(() => { app = { ...fresh(), parked: old, level: (last && last.level) || 'normal' }; go('start'); });
  },
  same() { const { battle } = app; startGame(app.game.seed, app.mode, app.level, { battle }); },
  size(d) { app.bold = d.k === 'bold'; redraw(`[data-act=size][data-k=${d.k}]`); },
  promise(d) { play('promise'); app.game.promise = { metric: d.k, size: app.bold ? 'bold' : 'safe' }; fx.wipe(enter); },
  // Answering the problem of this turn. Once it is done, it is done.
  way(d) { app.draft = app.draft.includes(d.k) ? app.draft.filter((k) => k !== d.k) : [...app.draft, d.k].slice(0, engine.help.picks); play(!app.draft.includes(d.k) ? 'drop' : app.draft.length > 1 ? 'pick2' : 'pick'); redraw(`[data-act=way][data-k="${d.k}"]`); },
  solve() {
    app.game = engine.chooseEvent(app.game, { ways: app.draft }); app.draft = [];
    const n = app.game.answer.stopped.filter(Boolean).length; go('outcome', 'open'); showdown(app.game.answer.stopped, n === 3 ? 'all' : n ? 'some' : 'none');
  },
  lean(d) { app.pick = app.pick === d.k ? null : d.k; play(app.pick ? 'pick' : 'drop'); redraw(`[data-act=lean][data-k="${d.k}"]`); },
  answer() { if (!app.pick) return; app.game = engine.answerOffer(app.game, app.pick); const x = app.game.offer; app.pick = null; go('offer', !x.ok ? 'none' : x.how === 'no' ? 'close' : 'sign'); if (x.ok && x.how === 'talk') fx.burst($('panel').querySelector('h2'), 40, 1.2); },
  // The world outside: who has a say, what you signed, and what people want to buy.
  world() {
    const g = planned(), turn = app.game.turn, wave = engine.ties.markets.list, word = (n) => t(n > 0 ? 'want_1' : n < 0 ? 'want_m' : 'want_0');
    const pacts = app.game.pacts.filter((p) => p.until > turn).map((p) => { const task = p.task && [Math.max(0, engine.countOf(app.game, p.task.ids) - (p.goal - p.task.more)), p.task.more]; return `<li><b>${t('o_' + p.id)}</b> <small>${t('who_' + p.who)}, ${p.from > turn ? t('pactFrom', { year: year(p.from).from }) : p.until > engine.LAST ? t('pactForever') : t('pactLeft', { n: p.until - turn })}${task ? `, ${t('pactTask', { a: Math.min(...task), b: task[1] })}` : ''}</small>${(p.keep || []).map((c) => `<span class="only"><em>${t('pactKeep')}:</em> ${need(c)}</span>`).join('')}</li>`; }).join('');
    sheet(`<h2>${t('worldTitle')}</h2>${sayBar(engine.influence({ ...g, turn }))}<p class="small">${t('shareText', { n: engine.ties.heavy })} ${t('thirdText')}</p><ul class="facts">${engine.PARTNERS.map((k) => `<li class="${g.trust[k] >= engine.ties.trust.friend ? 'yes' : g.trust[k] < engine.ties.trust.closed ? 'no' : ''}">${t('who_' + k)}. ${t('trustOf', { n: Math.round(g.trust[k]) })}</li>`).join('')}</ul>
      <h3>${t('pactsTitle')}</h3><ul class="pacts">${pacts || `<li>${t('pactsNone')}</li>`}</ul>
      <h3>${t('marketTitle')}</h3><div class="waves"><span></span>${[0, 1, 2].map((i) => `<b>${turn + i < engine.LAST ? year(turn + i).from : ''}</b>`).join('')}${Object.keys(wave).map((k) => `<span>${t('market_' + k)}</span>${[0, 1, 2].map((i) => { const n = engine.eco.past && i ? null : app.game.waves[k][turn + i]; return turn + i < engine.LAST ? n === null ? '<i>?</i>' : `<i class="w${n}">${word(n)}</i>` : '<i></i>'; }).join('')}`).join('')}</div><p class="small">${t('marketText')} ${t('market_fact')} ${sourceLine('copperprice')}</p>`, false, 'world');
  },
  people() {
    if (!app.saw.people) { app.saw.people = true; if (app.step === 'plan') redraw(); }
    const felt = engine.feelings({ ...engine.withPlan(app.game, planNow()) }), P = engine.ties.people, name = (k) => (TEXT['why_' + k] ? t('why_' + k) : t(k));
    sheet(`<h2>${t('peopleTitle')}</h2><p>${t('peopleText', { low: P.low, high: P.high })}</p><ul class="crowd">${engine.GROUPS.map((k) => { const { mood, why } = felt[k], big = why.filter((w) => Math.abs(w[1]) >= 2).slice(0, 4); return `<li class="${mood < P.low ? 'sad' : mood > P.high ? 'glad' : ''}">${face(mood)}<div><h3>${t('p_' + k)} <b>${mood}</b></h3><u style="--w:${mood}%"><s style="left:${P.low}%"></s><s style="left:${P.high}%"></s></u><p class="small">${t(`p_${k}_text`)}</p>${big.length ? `<ul class="facts">${big.map((w) => `<li class="${w[1] > 0 ? 'yes' : 'no'}">${cap(name(w[0]))} ${signed(Math.round(w[1]))}</li>`).join('')}</ul>` : ''}</div></li>`; }).join('')}</ul>`, false, 'people');
  },
  plan() { app.plan = emptyPlan(app.game); app.budget = app.asks = null; app.at = null; go('plan'); },
  // Everything that is true today, in one place. It doesn't say which ways will work.
  country() {
    const g = app.game, at = ['news', 'outcome'].includes(app.step) && engine.placeOf(g), run = engine.live(g), here = run.filter((b) => b.at === at), names = (list) => [...new Set(list.map((b) => b.id))].map((id) => `<li>${t(id)}</li>`).join('') || `<li>${t('nothingBuilt')}</li>`;
    const line = (at2) => ['rail', 'grid', 'water'].map((x) => { const ok = engine.has(g, x, at2); return `<li class="${ok ? 'yes' : 'no'}">${t((ok ? 'yes_' : 'no_') + x)}</li>`; }).join('') + (at2 === engine.CITY ? '' : `<li class="${grassWord(g.land[at2].grass) === 'good' ? 'yes' : 'no'}">${t('grass_' + grassWord(g.land[at2].grass))}</li>`);
    sheet(`<h2>${t('countryNow')}</h2><p>${t('countryText')}</p>${at ? `<h3>${t('herePlace', { place: t(at) })}</h3><ul class="facts">${line(at)}${here.length ? names(here) : ''}</ul>` : ''}
      <h3>${t(at ? 'elsewhere' : 'everyRegion')}</h3>${engine.PLACES.filter((x) => x !== at).map((x) => `<div class="spotline"><b>${t(x)}</b><ul class="facts">${line(x)}${run.some((b) => b.at === x) ? names(run.filter((b) => b.at === x && !['rail', 'grid', 'water'].includes(b.id))).replace(`<li>${t('nothingBuilt')}</li>`, '') : ''}</ul></div>`).join('')}
      <ul class="bill">${['delivery', 'skills', 'jobs', 'variety'].map((k) => `<li><span>${t(k)}</span><b>${Math.round(g.m[k])}</b></li>`).join('')}<li><span>${t('sparePowerNow')}</span><b>${engine.spare(g)}</b></li><li><span>${t('debt')}</span><b>${g.debt + g.soft}</b></li><li><span>${t('lawsButton')}</span><b>${g.laws.map((l) => t('law_' + l)).join(', ') || '0'}</b></li></ul>${knows('world') ? `${sayBar(engine.influence(g))}<ul class="facts">${engine.PARTNERS.map((k) => `<li>${t('who_' + k)}. ${t('trustOf', { n: Math.round(g.trust[k]) })}</li>`).join('')}</ul>` : ''}`, false, 'country');
  },
  // Tapping a region opens it, or puts the waiting project there.
  region(d) {
    if (!app.arm) { app.at = d.k; return go('plan', 'open'); }
    const f = fit(app.arm, d.k);
    if (f.is === 'ok') return act.add({ k: app.arm, at: d.k }, document.querySelector(`#tags [data-k="${d.k}"]`));
    if (engine.fits(app.arm, d.k)) act.info({ k: app.arm, at: d.k }); else play('no');
  },
  back() { app.at = null; go('plan', 'close'); },
  arm(d) {
    if ($('sheet').open) $('sheet').close();
    const places = placesFor(d.k), sum = sums();
    if (engine.PROJECTS[d.k].program || places.every((at) => cannot(d.k, at, sum))) return act.info({ k: d.k, at: places[0] });
    app.arm = d.k; app.at = null; go('plan', 'pick');
  },
  disarm() { app.arm = null; go('plan', 'drop'); },
  spot() { const row = $('panel').querySelector('.cards'); if (!row) return; row.scrollTo({ left: 0 }); row.classList.remove('nudge'); void row.offsetWidth; row.classList.add('nudge'); play('pick'); },
  learned() { app.hush = ['news', 'offer', 'door'].includes(app.step) ? app.step : app.game.turn; redraw(); },
  hire() {
    const p = app.plan, next = p.extra < engine.eco.hire.most ? engine.hireCost(p.extra + 1) - engine.hireCost(p.extra) : 0;
    sheet(`<h2>${t('hireCrew')}</h2><p>${t('hireText')}</p>${next ? btn('hireOne', `${t('hireCrew')} ${next}${coin}`, 'big', sums().left >= next ? '' : 'disabled') : ''}${p.extra ? btn('fire', t('letGo'), 'pill', sums().crews ? '' : 'disabled') : ''}`);
  },
  hireOne() { app.plan.extra += 1; play('crew'); $('sheet').close(); redraw(); },
  fire() { app.plan.extra -= 1; play('drop'); $('sheet').close(); redraw(); },
  tab(d) { app.tab = d.k; app.idea = 0; redraw(`[data-act=tab][data-k=${d.k}]`); const row = $('panel').querySelector('.shelf'); if (row) row.scrollLeft = 0; },
  speed(d) {
    const old = app.plan.speed; app.plan.speed = d.k; play('coins');
    if (sums().left < 0) app.plan.speed = old;
    redraw(); act.mineHelp();
  },
  mineHelp() {
    const g = app.game, p = app.plan;
    if (!app.saw.mine) { app.saw.mine = true; redraw(); }
    sheet(`<h2>${t('mineSpeed')}</h2><p>${t('mineHelp')}</p><div class="oreline"><span>${t('oreLeft')}</span><b>${g.ore}</b><u style="--w:${g.ore / engine.eco.ore * 100}%"></u></div>
      <div class="switch">${Object.keys(engine.eco.mining).map((k) => `<button data-act="speed" data-k="${k}" aria-pressed="${p.speed === k}">${t(k)}<b>+${engine.mine(g, k).coins}</b></button>`).join('')}</div>`);
  },
  money() {
    const g = app.game, p = planNow(), sum = sums(), debt = g.debt + g.soft + p.borrow, back = Math.min(2, debt);
    // What the next turn starts with, line by line. The engine works it out from the plan as it is now.
    const r = engine.resolve(g, p).report, bill = {}; for (const [k, n] of r.bill) bill[k] = (bill[k] || 0) + n;
    const line = (k, n) => `<li><span>${t('bill_' + k)}</span><b class="${n < 0 ? 'no' : 'yes'}">${signed(Math.round(n * 10) / 10, n % 1 ? 1 : 0)}</b></li>`;
    sheet(`<h2>${t('moneyButton')}</h2><h3>${t('nextCoins')}</h3><ul class="bill">${line('left', sum.left)}${Object.entries(bill).filter(([, n]) => Math.abs(n) >= 0.05).map(([k, n]) => line(k, n)).join('')}<li class="sum"><span>${t('bill_total')}</span><b>${Math.max(0, sum.left + r.coins)}${coin}</b></li></ul>${knows('money') || g.debt + g.soft ? `<p>${t('moneyText', { max: engine.eco.borrowLimit })} ${t('moneyWarn', { n: engine.eco.tooMuchDebt })}</p><div class="oreline"><span>${t('debt')}</span><b>${debt}</b></div>
      ${lookOnly() || `<div class="pair">${btn('borrow', t('borrow'), 'pill', p.borrow + 2 <= engine.eco.borrowLimit ? '' : 'disabled')}${btn('repay', t('repay'), 'pill', back > 0 && sum.left >= back ? '' : 'disabled')}</div>`}` : ''}${engine.gov && knows('gov') ? btn('gov', t('toBudget'), 'pill', 'data-k="budget"') : ''}`, false, 'money');
  },
  objective(d) {
    const o = engine.objectives(app.step === 'plan' ? planned() : app.game)[d.k], ids = o.done || app.step !== 'plan' ? [] : helpers(o);
    sheet(`<p class="over">${t('g_' + o.goal)}</p><h2>${t('ob_' + o.id)}</h2>${waysTo(o)}${ids.length ? `<h3>${t('couldHelp')}</h3>${suggest(ids)}` : ''}${app.step === 'plan' && o.parts.some((x) => x.kind === 'law' && !x.ok) ? btn('laws', t('lawsButton'), 'pill') : ''}
      <p class="fact"><b>${t('realPlan')}</b> ${t('real_' + o.goal)} ${sourceLine('goal_' + o.goal)}</p>`);
  },
  goals() {
    if (app.mode === 'vision') {
      const all = Object.values(engine.objectives(app.step === 'plan' ? planned() : app.game));
      return sheet(`<h2>${t('objectivesTitle')}</h2><p><b>${t('doneOf', { n: all.filter((o) => o.done).length, all: all.length })}</b></p><p class="small">${t('objectivesText')}</p>${Object.keys(engine.eco.objectives).map((k) => `<h3>${t('g_' + k)}</h3><ul class="checks">${all.filter((o) => o.goal === k).map((o) => `<li><button data-act="objective" data-k="${o.id}" class="${o.done ? 'done' : ''}">${t('ob_' + o.id)}</button></li>`).join('')}</ul>`).join('')}`);
    }
    sheet(`<h2>${t('goalsTitle')}</h2><p>${t('goalsText')}</p>${goalBars(app.game, true)}<p>${sourceLine('goal')}</p>`);
  },
  calendar() {
    const g = app.game;
    if (app.step === 'start' || !knows('calendar')) return;
    if (engine.eco.past) return sheet(`<h2>${t('calendar')}</h2><p>${t('calendarReal')}</p><ul class="spans">${engine.eco.past.map((p, i) => `<li class="${i < turnNow() ? 'gone' : ''}"><b>${year(i).from}–${year(i).to}</b><span>${t('likeYears', p)}</span>${i <= turnNow() ? `<small>${t('ev_' + g.order[i])}</small>` : engine.electionIn(i) ? `<small>${t('voteYear', { year: engine.electionIn(i) })}</small>` : ''}</li>`).join('')}</ul><p class="small">${t('pastNumbers')} ${sourceLine('pastcopper')} ${sourceLine('pastgrowth')}</p>`);
    if (!app.saw.calendar) { app.saw.calendar = true; if (app.step === 'plan') redraw(); }
    const from = Math.min(engine.LAST, app.step === 'results' ? g.turn : Math.min(g.turn, engine.LAST));
    sheet(`<h2>${t('calendar')}</h2><p class="small">${t('calendarText')}</p><ul class="calendar">${g.order.slice(from).map((e, i) => { const turn = from + i, n = engine.ready(g, turn), y = year(turn), at = g.where[turn], E = engine.EVENTS[e];
      return `<li>${art(e, 54)}<div><h3>${t('ev_' + e)}</h3><p>${y.from}–${y.to}${at ? ` · ${t(at)}` : ''} ${E.good ? `<b class="yes">${t('chance')}</b>` : ''}</p><p class="${n === 3 ? 'ready' : ''}">${t(E.good ? 'canTake' : 'canStop', { n })}</p><details><summary>${t('calWays')}</summary><ol class="parts small3">${E.parts.map((p, k) => `<li><i class="num">${k + 1}</i><b>${t(`ev_${e}_${'abc'[k]}`)}</b></li>`).join('')}</ol>${Object.keys(E.ways).map((id) => wayCard(e, id, at, false, false, true, turn)).join('')}</details>${E.soft ? `<small>${softText(E, 'softTip')}</small>` : ''}</div></li>`; }).join('')}</ul>`);
  },
  laws() {
    const p = planNow(), plan = app.step === 'plan', sum = sums();
    sheet(`<h2>${t('lawsButton')}</h2><p>${t('lawsText', { n: engine.eco.maxLaws })}</p>${lookOnly()}${sum.crews || !plan ? '' : `<p class="stop">${t('no_crews')}</p>`}${Object.keys(engine.eco.laws).map((l) => { const on = p.laws.includes(l), undo = on !== app.game.laws.includes(l), ok = plan && (undo || (sum.crews > 0 && (on || p.laws.length < engine.eco.maxLaws)));
      const fresh = engine.gov && !on && !app.game.laws.includes(l), v = fresh && engine.votesOn(app.game, l); return `<button class="law" data-act="${fresh ? 'bill' : 'law'}" data-k="${l}" aria-pressed="${on}" ${ok ? '' : 'disabled'}><b>${t('law_' + l)}${on ? ` · ${t('lawOn')}` : ''}</b><span>${t(`law_${l}_text`)}</span>${v ? `<em class="tally ${v.yes >= v.need ? 'yes' : 'no'}">${t('lawVotes', v)} · ${v.yes >= v.need ? t('votesPass') : t('votesShort', { n: v.need - v.yes })}</em>` : ''}</button>`; }).join('')}`, false, 'laws');
  },
  law(d) { const p = app.plan, i = p.laws.indexOf(d.k); if (i < 0) p.laws.push(d.k); else { p.laws.splice(i, 1); if (p.deals) p.deals = p.deals.filter((x) => x.law !== d.k); } play(i < 0 ? 'law' : 'drop'); redraw(); act.laws(); },
  // A project's page: what it does, what it leads to, and what would happen in this very place.
  info(d) {
    const id = d.k, at = d.at || app.at, p = engine.PROJECTS[id], g = app.game, on = app.plan.builds.some((b) => b.id === id && b.at === at && !b.up && !b.swap && !b.buyout), better = app.plan.builds.some((b) => b.id === id && b.at === at && b.up), old = g.built.find((b) => b.id === id && b.at === at), no = on || old ? '' : cannot(id, at), here = `data-k="${id}" data-at="${at}"`;
    const [up, down] = prosOf(id), name = (k) => t(k === 'growth' ? 'income' : k);
    let state = '';
    if (old) { const b = engine.running(g, g.built, true).find((x) => x.id === id && x.at === at); state = old.from > g.turn ? `<li>${t('notYet')}</li>` : b.bad.length ? b.bad.map((x) => `<li class="no">${t('bad_' + x)}</li>`).join('') : `<li class="yes">${t('runsWell')}</li>`; if (old.up) state += `<li class="yes">★ ${t('upgraded')}</li>`; }
    else if (!p.program || p.power) {
      const see = engine.preview(g, id, at, app.plan), bad = see.lines.filter((x) => x.good === false), good = see.lines.filter((x) => x.good && !x.key.startsWith('ok_')).slice(0, 3);
      state = bad.concat(good).map((x) => `<li class="${x.good ? 'yes' : 'no'}">${x.pair ? t('pairLine', { name: t(x.id), text: t('pair_' + x.pair) }) : t(x.key, { name: t(x.big || x.id || '') })}</li>`).join('') + (bad.length ? '' : `<li class="yes">${t('noProblem')}</li>`) + (engine.PROJECTS[id].opens > year(g.turn).from ? `<li>${t('notBefore', { year: engine.PROJECTS[id].opens })}</li>` : engine.waits(id) ? `<li>${t(engine.waits(id) > 1 ? 'takesTurns' : 'takesTurn', { n: engine.waits(id) })}</li>` : '');
    }
    const serves = app.mode === 'vision' ? Object.values(engine.objectives(g)).filter((o) => o.parts.some((x) => x.id === id || (Array.isArray(x.id) && x.id.includes(id)))) : [];
    const mates = engine.help.pairs.filter((x) => (x.a === id || x.b === id) && known(x.a) && known(x.b)).map((x) => t(x.a === id ? x.b : x.a)).filter((_, i, all) => all.length < 5 || i < 4);
    const canUp = old && app.step === 'plan' && !engine.free(id) && !old.up && old.from <= g.turn, upCost = canUp && engine.upCost(g, id), sum = sums();
    const nums = Object.entries({ ...p.fx, coins: p.coins }).filter(([, v]) => v).map(([k, v]) => `<li>${k === 'coins' ? t('coinsWord') : k === 'growth' ? t('growthPoints') : name(k)} <b>${v > 0 ? '+' : '−'}${Math.abs(v)}</b></li>`).join('');
    sheet(`<div class="head">${pic(id)}<div><h2>${t(id)}</h2><p>${t(id + '_text')}</p></div></div>
      <ul class="pros">${up.length ? `<li class="yes"><b>${t('helpsWith')}</b> ${list(up)}</li>` : ''}${down.length ? `<li class="no"><b>${t('hurtsWith')}</b> ${list(down)}</li>` : ''}${serves.length ? `<li class="aim"><b>${t('countsFor')}</b> ${list(serves.map((o) => t('ob_' + o.id)))}</li>` : ''}</ul>
      ${mates.length ? `<p class="small"><b>${t('goodNeighbors')}:</b> ${list(mates)}</p>` : ''}
      <ol class="chain">${t(id + '_chain').split(' | ').map((x) => `<li>${x}</li>`).join('')}</ol>
      ${state ? `<h3>${old || p.program ? t(p.program ? 'program' : at) : `${t('ifHere')}: ${t(at)}`}</h3><ul class="here">${state}</ul>` : ''}
      ${old && old.who ? dealLine(old, sum) : ''}
      ${nums || FACTS[id] ? `<details><summary>${t('more')}</summary><p class="small">${t('perTurn')}</p><ul class="nums">${nums}</ul>${FACTS[id] && TEXT[id + '_fact'] ? `<p class="fact"><b>${t('realFact')}</b> ${t(id + '_fact')} ${sourceLine(FACTS[id])}</p>` : ''}</details>` : ''}
      ${canUp ? `<div class="stick"><p class="small">${better ? t('upgradePlanned') : t('upgradeText')}</p>${better ? btn('undo', t('remove'), 'big', here) : btn('better', `★ ${t('upgrade')} ${upCost}${coin}`, 'big', here + (sum.left >= upCost && sum.crews ? '' : ' disabled'))}</div>` : old ? '' : `<div class="stick">${on ? btn('undo', t('remove'), 'big', here) : no ? `<p class="stop">${no}</p>` : btn('add', `${t(p.program ? 'startProgram' : 'buildHere')} ${engine.rows(id).length ? '…' : engine.costOf(sum.trial, id) + coin}`, 'big', here)}</div>`}`);
  },
  add(d, b) {
    const at = d.at || app.at; if (cannot(d.k, at)) return;
    if (engine.rows(d.k).length && !d.who) { app.deal = { id: d.k, at, who: {} }; return act.deal(); }
    app.plan.builds.push({ id: d.k, at, ...(d.who && { who: d.who }) }); app.arm = app.deal = null;
    const from = $('panel').querySelector('.purse .left .coin'); if (from) fx.fly(from, b || $('tags').querySelector('.spot:not(.full)') || $('tags').firstChild, 6);
    if (b) fx.burst(b, 34);
    if ($('sheet').open) $('sheet').close();
    play(d.who ? 'sign' : BUILD_SOUND[d.k] ? 'build_' + BUILD_SOUND[d.k] : 'build'); if (d.who) setTimeout(play, 450, BUILD_SOUND[d.k] ? 'build_' + BUILD_SOUND[d.k] : 'build'); redraw(`[data-k=${d.k}]`); if (world && !app.at) world.focus('plan');
  },
  // Setting up a big project: one answer in every row, then sign. Nothing is chosen in advance.
  deal() {
    const { id, at, who } = app.deal, g = app.game, sum = sums(), rows = engine.rows(id), all = rows.every((r) => who[r]), land = engine.company(g, id, at)[1];
    const option = (r, k) => { const no = engine.dealStop({ ...sum.trial, laws: app.plan.laws }, id, at, r, k); return `<button class="pickone" data-act="choose" data-row="${r}" data-k="${k}" aria-pressed="${who[r] === k}" ${no ? 'disabled' : ''}><b>${t(`${r}_${k}`, { land: t('land_' + land) })}</b><span>${t(`${r}_${k}_t`)}</span>${no ? `<em>${t('needsIt')} ${need(no, at)}</em>` : ''}</button>`; };
    let total = '', cost = 0;
    if (all) {
      const b = { id, at, who }, p = engine.PROJECTS[id], x = engine.terms(b), see = engine.preview(g, id, at, app.plan, who), full = engine.costOf(sum.trial, id), from = g.turn + engine.waits(id, who, g.turn);
      cost = engine.priceOf(sum.trial, b);
      const each = ((p.coins || 0) * x.keep + x.coins) * see.speed + (x.dividend || 0), line = (k, v, cls = '') => `<li><span>${t(k)}</span><b class="${cls}">${v}</b></li>`;
      total = `<ul class="bill">${line('sumNow', cost + coin)}${who.pay === 'loan' ? line('sumLoan', full - cost) : ''}${line('sumOpen', from < engine.LAST ? year(from).from : t('no_late'), from < engine.LAST ? '' : 'no')}${line('sumCoins', signed(Math.round(each * 10) / 10, each % 1 ? 1 : 0), each < 0 ? 'no' : 'yes')}${line('sumGrowth', Math.round(x.growth * see.speed * 100) + '%', x.growth * see.speed < 0.7 ? 'no' : '')}</ul>${see.lines.filter((y) => y.good === false).map((y) => `<p class="stop">${t(y.key, { name: t(y.big || y.id || '') })}</p>`).join('')}`;
    }
    const late = all && g.turn + engine.waits(id, who, g.turn) >= engine.LAST;
    sheet(`<div class="head">${pic(id)}<div><h2>${t('dealTitle')}</h2><p>${t(id)}, ${t(at)}. ${t('dealText')}</p></div></div>${rows.map((r) => `<div class="deal"><h3>${t('row_' + r)}</h3>${Object.keys(engine.ties.deals[r]).map((k) => option(r, k)).join('')}</div>`).join('')}${total}
      <div class="stick">${all ? btn('sign', `${t('signBuild')} ${cost}${coin}`, 'big', cost <= sum.left && !late ? '' : 'disabled') : `<p class="stop">${t('chooseAll')}</p>`}</div>`, true);
  },
  choose(d) { app.deal.who = { ...app.deal.who, [d.row]: d.k }; play('pick'); const y = $('sheet').scrollTop; act.deal(); $('sheet').scrollTop = y; const el = $('sheet').querySelector(`[data-row="${d.row}"][data-k="${d.k}"]`); if (el) el.focus({ preventScroll: true }); },
  sign() { if (!app.deal) return; const { id, at, who } = app.deal; if (sums().left < engine.priceOf(sums().trial, { id, at, who })) return; act.add({ k: id, at, who }); },
  // Changing a deal that already runs.
  swap(d) {
    const g = app.game, b = g.built.find((x) => x.id === d.k && x.at === d.at), sum = sums();
    sheet(`<h2>${t('newBuyer')}</h2><p>${t('swapText')}</p>${Object.keys(engine.ties.deals.buy).filter((k) => k !== b.who.buy).map((k) => { const no = engine.dealStop(g, d.k, d.at, 'buy', k); return `<button class="pickone" data-act="change" data-k="${d.k}" data-at="${d.at}" data-to="${k}" ${no || !sum.crews || sum.left < 1 ? 'disabled' : ''}><b>${t('buy_' + k)}</b><span>${t(`buy_${k}_t`)}</span>${no ? `<em>${t('needsIt')} ${need(no, d.at)}</em>` : ''}</button>`; }).join('')}`);
  },
  change(d) { app.plan.builds.push({ id: d.k, at: d.at, ...(d.to ? { swap: d.to } : { buyout: true }) }); $('sheet').close(); play('sign'); redraw(); },
  better(d) { const sum = sums(); if (sum.crews < 1 || sum.left < engine.upCost(app.game, d.k)) return; app.plan.builds.push({ id: d.k, at: d.at, up: true }); $('sheet').close(); play('better'); redraw(); },
  undo(d) { const at = d.at || app.at; app.plan.builds = app.plan.builds.filter((b) => b.id !== d.k || b.at !== at); $('sheet').close(); play('drop'); redraw(`[data-k=${d.k}]`); },
  drop(d) { app.plan.builds.splice(+d.i, 1); play('drop'); redraw(); },
  borrow() { app.plan.borrow += 2; play('coins'); redraw(); act.money(); },
  repay() { play('coins'); app.plan.borrow -= Math.min(2, app.game.debt + app.game.soft + app.plan.borrow); if (sums().left < 0) app.plan.borrow += 2; redraw(); act.money(); },
  rows() {
    const r = app.report;
    sheet(`<h2>${t('results', year(r.turn))}</h2><ul class="changes">${engine.METRICS.map((k) => { const d = r.after[k] - r.before[k], moved = Math.round(r.after[k]) !== Math.round(r.before[k]), why = moved && mainCause(r, k);
      return `<li class="${!moved ? '' : d > 0 ? 'good' : 'poor'}"><span>${t(k)}</span><b><s>${show(k, r.before[k])}</s> ${show(k, r.after[k])}</b>${why ? `<small>${t('mostly', { cause: why })}</small>` : ''}</li>`; }).join('')}</ul>`);
  },
  build() {
    if (sums().left < 0) return; if (engine.gov) { app.plan.deals = (app.plan.deals || []).filter((d) => (d.law === 'budget' ? passedBudget() : app.plan.laws.includes(d.law) && !app.game.laws.includes(d.law))); app.plan.tell = true; app.budget = app.asks = null; }
    const room = roomFor(); if (room) { app.mo = room; app.at = app.arm = null; return go('moment', 'crew'); }
    app.was = points();
    const old = app.game, { state, report } = engine.resolve(old, app.plan);
    report.age = year(report.turn).age;
    app.had = app.mode === 'vision' ? Object.values(engine.objectives(old)).filter((o) => o.done).map((o) => o.id) : null;
    app.before = old.m; app.report = report; app.game = state; app.answer = null; app.at = app.arm = null;
    app.ask = engine.question(old);
    app.kase = !app.ask && report.turn >= 4 && !state.detectiveDone ? engine.detective(state, report) : null;
    if (app.kase) { state.detectiveDone = true; app.kase.list = app.kase.suspects.slice().sort(); }
    else if (!app.ask && report.turn === engine.LAST - 1 && !state.detectiveDone) app.ask = 'air';
    const n = nominNext(state, report); app.line = n.line; state.abroad = n.abroad; app.idea = 0; pickJoke(report); note('chains', state.links);
    if (app.ask || app.kase) return go('think');
    showYears();
  },
  predict(d) { answer(d.k === engine.direction(app.report, app.ask)); },
  accuse(d) { answer(d.k === app.kase.cause); },
  // In the learning game, the promise waits until the first turn is over.
  next() { fx.wipe(() => (app.game.promise ? enter() : go('promise'))); },
  end() { finish(); fx.wipe(() => go('end', engine.score(app.game).total >= (app.mode === 'vision' ? 24 : 300) ? 'end_high' : 'end_low')); },
};
Object.assign(act, extraActs, handActs, doorActs, stateActs, budgetActs);
// A first game shouldn't start with the hardest news.
function newSeed(mode) {
  const any = () => 1 + Math.floor(Math.random() * 9999), easy = ['flood', 'thaw', 'fuel', 'youth', 'dust', 'strike', 'fmd'];
  // The learning game starts with a problem that the first helpers can mostly solve.
  const hardStart = (g) => g.debt > 0 || !easy.includes(g.order[0]);
  let seed = any();
  if (mode === 'learn') for (let i = 0; i < 400 && hardStart(engine.newGame(seed)); i++) seed = any();
  return seed;
}
function startGame(seed, mode, level, extra = {}) { app = { ...fresh(), ...extra }; app.mode = mode || 'full'; app.level = level || 'normal'; app.tour = app.mode === 'learn' ? 0 : null; useMode(app.mode, app.level); app.game = engine.newGame(seed); if (app.mode === 'learn') { app.game.short = true; if (engine.gov) app.game.seats = { ...app.game.seats, own: engine.gov.seats.short }; if (engine.gov) for (const p of engine.POSTS) app.game.rule.team[p] = { id: engine.gov.start[p], from: 0 }; } fx.wipe(() => (app.mode === 'learn' ? enter() : go('promise', 'open'))); }
function answer(ok) { app.answer = { ok }; if (ok) app.game.think = Math.min(100, app.game.think + 20); play(ok ? 'right' : 'no'); showYears(); }
function showYears() { app.step = 'results'; store.set({ app, prefs }); $('panel').innerHTML = `${seam()}<div id="now">${turnSteps()}</div>`; sideMenu(); tags(); paintCountry('all'); playYears(() => { play(howItWent()); render(true); }); }
// The sound of the results: did the country do better or worse in these years?
function howItWent() {
  const r = app.report, sum = engine.METRICS.filter((k) => k !== 'income').reduce((n, k) => n + r.after[k] - r.before[k], 0);
  if (app.had && Object.values(engine.objectives(app.game)).filter((o) => o.done && !app.had.includes(o.id)).length) return 'goal';
  return sum > 3 ? 'up' : sum < -3 ? 'down' : 'same';
}

// After the last turn: what helped, what would have helped more, and what a computer managed.
// It works in small pieces, so the page never freezes.
let looking = 0;
function lookBack() {
  const id = ++looking, g = app.game; looked = { of: g, html: '', keep: '', change: '' }; const name = (b) => t('inPlace', { name: t(b.id), place: t(b.at) }), when = (i) => year(i).from;
  const show = (html) => { if (id !== looking) return; looked.html = html; if ($('back')) { $('back').innerHTML = html; measure(); } };
  setTimeout(() => {
    const { keep, change: c } = engine.lookBack(g);
    let html = app.mode === 'vision' ? heldBack() : ''; html += keep ? `<p>${t(app.mode === 'vision' ? 'bestV' : 'best', { what: name(keep), year: when(keep.turn), n: keep.loss })}</p>` : '';
    const other = c && (c.speed ? t('mineAt', { speed: t(c.speed) }) : c.visit ? (c.visit.tale ? t('swapAsk', { who: t(`s_${c.visit.tale}_${c.visit.scene}_who`), what: t('quote', { x: t(`s_${c.visit.tale}_${c.visit.scene}_${c.visit.way}`) }) }) : c.visit.ask ? t('swapAsk', { who: t(`q_${c.visit.ask}_who`), what: t('quote', { x: t(`q_${c.visit.ask}_${c.visit.way}`) }) }) : t({ sign: 'swapSign', talk: 'swapTalk', no: 'swapNo' }[c.visit.offer], { name: t('o_' + c.visit.id) })) : c.event ? t(c.choice ? 'chooseEv' : 'skipEv', { what: t('ev_' + c.event) }) : c.in && c.out ? t('swap', { a: name(c.out), b: name(c.in) }) : c.in ? t(c.in.up ? 'bettering' : 'adding', { b: name(c.in) }) : t('skipping', { a: name(c.out) }));
    html += c ? `<p>${t(app.mode === 'vision' ? 'regretV' : 'regret', { year: when(c.turn), n: c.gain, what: other })}</p>` : `<p>${t('noRegret')}</p>`;
    if (id === looking) Object.assign(looked, { keep: keep ? `${when(keep.turn)}: ${name(keep)}` : '', change: c ? `${when(c.turn)}: ${other}` : '' });
    show(html + `<p class="small">${t('computerWait')}</p>`);
    const look = engine.searcher(g.seed); let tries = 0;
    const more = () => {
      if (id !== looking || app.step !== 'end') return;
      // Work for a few thousandths of a second, then let the page draw.
      for (const stop = performance.now() + 5; tries < 3000 && performance.now() < stop;) { look.step(5); tries += 5; if (tries % 1000 === 0) look.restart(); }
      if (tries < 3000) setTimeout(more, 12); else show(html + `<p>${t(app.mode === 'vision' ? 'computerV' : 'computer', { tries, n: look.best, you: engine.score(g).country })}</p>`);
    };
    more();
  }, 900);
}

document.addEventListener('click', (e) => {
  if (dragged || slid) { dragged = slid = false; return; }
  const b = e.target.closest('[data-act]');
  const heard = speaker.count(), had = $('sheet').open;
  if (b && !b.disabled) act[b.dataset.act](b.dataset, b, e);
  else if (e.target === $('sheet')) $('sheet').close(); else return;
  // Anything without a sound of its own gets a small one.
  if (speaker.count() === heard) play($('sheet').open && !had ? 'open' : had && !$('sheet').open ? 'close' : 'tap');
});

// ---------- Trains on the flat map (only for phones without 3D) ----------
let trainFrame = 0;
function moveTrains() {
  cancelAnimationFrame(trainFrame);
  const list = [0, 1, 2].map((i) => ({ el: document.querySelector('.t' + i), path: $('r' + i), speed: [26, 20, 24][i] }));
  list.forEach((x) => { x.len = x.path.getTotalLength(); });
  const step = (ms) => {
    for (const x of list) {
      const trip = x.len * 2, at = prefs.still ? x.len / 2 : (ms / 1000 * x.speed) % trip, d = at > x.len ? trip - at : at;
      const p = x.path.getPointAtLength(d), q = x.path.getPointAtLength(Math.min(x.len, d + 2)), o = x.path.getPointAtLength(Math.max(0, d - 2));
      let a = Math.atan2(q.y - o.y, q.x - o.x) * 180 / Math.PI;
      if (at > x.len) a += 180;
      const flip = Math.abs(((a + 540) % 360) - 180) > 90; // never drive upside down
      x.el.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${a}) scale(1 ${flip ? -1 : 1})`);
    }
    if (!prefs.still) trainFrame = requestAnimationFrame(step);
  };
  trainFrame = requestAnimationFrame(step);
}

$('mark').innerHTML = logo('t'); facetPatterns();
const fx = makeFx($('fx'), () => prefs.still);
const canvas = $('land'), world = makeWorld(canvas, Math.max(0, (prefs.look || 0) - 1), (n) => { prefs.look = n; store.set({ app, prefs }); });
if (world) { world.still(prefs.still); $('mapbox').remove(); } else { canvas.remove(); $('mapbox').innerHTML = mapSvg(); moveTrains(); }
render(true);
measure(true);
if (world) for (const n of ['pointerup', 'wheel']) canvas.addEventListener(n, () => setTimeout(lookChanged, 30));
addEventListener('resize', () => { measure(); edges(); if (app.tour !== null) pointTour(); });
if (document.fonts) document.fonts.ready.then(() => measure());
// Tap a region on the map. The labels follow the map as it moves.
// On the planning screen a tap opens a region. Everywhere else, what you touch answers.
const openRegion = (at, e) => {
  if ($('sheet').open || document.body.classList.contains('racing')) return;
  if (app.step !== 'plan' || peek !== null || (app.at && at === app.at)) return touch(at, e);
  if (app.arm && !at) return; if (at) act.region({ k: at }); else if (app.at) act.back();
};
let sizes = { at: 0 };
if (world) world.listen(openRegion, (places) => {
  if ($('tags').hidden) return;
  // Keep every label on the screen, and push apart the ones that touch.
  const now = performance.now();
  // Measuring the page is slow, so do it a few times a second, not for every picture.
  if (sizes.of !== $('tags').firstChild || now - sizes.at > 250) {
    const box = $('tags').getBoundingClientRect(), low = SIDED.matches ? 0 : parseFloat(document.documentElement.style.getPropertyValue('--low')) || 0;
    sizes = { of: $('tags').firstChild, at: now, list: [...$('tags').children].map((el) => ({ el, half: el.offsetWidth / 2 + 4, high: el.offsetHeight / 2 + 3 })), spots: !!$('tags').querySelector('.spot'), wide: box.width, top: barTop() + 6, edge: box.height - low - 6 };
  }
  const { spots, wide, top, edge } = sizes;
  const all = sizes.list.map(({ el, half, high }) => { const [x, y] = places[el.dataset.pin]; return { el, half, high, x: Math.max(half, Math.min(wide - half, x)), y }; });
  const hold = (a) => { a.y = Math.max(top + a.high, Math.min(edge - a.high, a.y)); a.x = Math.max(a.half, Math.min(wide - a.half, a.x)); };
  if (!spots) all.forEach(hold);
  for (let turn = 0; turn < (spots ? 0 : 40); turn++) for (let i = 0; i < all.length; i++) for (let j = 0; j < i; j++) {
    const a = all[j], b = all[i], over = a.high + b.high - Math.abs(a.y - b.y), side = a.half + b.half - 4 - Math.abs(a.x - b.x); if (over <= 0 || side <= 0) continue;
    if (side < over * 1.5) { const left = b.x < a.x ? 1 : -1; a.x += left * side / 2; b.x -= left * side / 2; }
    else { const up = b.y < a.y ? 1 : -1; a.y += up * over / 2; b.y -= up * over / 2; }
    hold(a); hold(b);
  }
  // Still touching, on a small phone: give each label the nearest free place, and keep it there.
  const hits = (a, b) => a.half + b.half - 5 > Math.abs(a.x - b.x) && a.high + b.high - 3 > Math.abs(a.y - b.y);
  if (all.some((a, i) => all.slice(0, i).some((b) => hits(a, b)))) all.forEach((a, i) => {
    if (spots && !a.el.classList.contains('line')) return; // the places in a region stay where they are
    const before = all.slice(0, i), pin = places[a.el.dataset.pin], old = a.el.near, at = { x: a.x, y: a.y };
    const free = (x, y) => { a.x = x; a.y = y; hold(a); return !before.some((b) => hits(a, b)); };
    if (old && free(pin[0] + old[0], pin[1] + old[1])) return;
    for (let far = 0; far < 260; far += 9) for (let k = 0; k < 16; k++) if (free(at.x + Math.cos(k * Math.PI / 8) * far, at.y + Math.sin(k * Math.PI / 8) * far)) { a.el.near = [a.x - pin[0], a.y - pin[1]]; return; }
    a.x = at.x; a.y = at.y;
  });
  for (const { el, x, y } of all) el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
});
else { document.body.classList.add('flat'); $('mapbox').append($('tags')); }
// With a mouse, scrolling over the cards moves them sideways.
$('panel').addEventListener('wheel', (e) => { const row = e.target.closest('.cards,.shelf,.tabs,.queue'); if (row && !e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX) && row.scrollWidth > row.clientWidth) { row.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });

// Drag a project from the panel onto the map. Moving sideways scrolls the row instead.
let drag = null, dragged = false;
document.addEventListener('pointerdown', (e) => { dragged = false; const b = e.target.closest('.thumb[data-act=arm],.pick'); drag = b && e.isPrimary && app.step === 'plan' ? { id: b.dataset.k, x: e.clientX, y: e.clientY, img: b.querySelector('.pic'), on: false } : null; });
document.addEventListener('pointermove', (e) => {
  if (!drag) return;
  if (!drag.on) {
    const up = drag.y - e.clientY; if (Math.hypot(e.clientX - drag.x, up) < 12) return;
    if (up < Math.abs(e.clientX - drag.x) || engine.PROJECTS[drag.id].program || placesFor(drag.id).every((at) => cannot(drag.id, at))) { drag = null; return; }
    drag.on = dragged = true; drag.ghost = drag.img.cloneNode(true); drag.ghost.className = 'pic ghost'; document.body.append(drag.ghost); document.body.classList.add('dragging');
    if ($('sheet').open) $('sheet').close();
    if (!app.at) { app.arm = drag.id; tags(); paintCountry(); }
  }
  if (world) { const el = document.elementFromPoint(e.clientX, e.clientY), tag = el && el.closest('.tag'), at = !el || el.closest('#now') ? null : app.at || (tag ? tag.dataset.k : world.pick(e.clientX, e.clientY)), ok = at && fit(drag.id, at).is !== 'no'; world.float(ok ? drag.id : null, at); drag.ghost.classList.toggle('over', !!ok); }
  drag.ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-70%)`;
});
function letGo(e) {
  const was = drag; drag = null; if (!was || !was.on) return;
  was.ghost.remove(); document.body.classList.remove('dragging'); if (world) world.float(null);
  const el = e.type === 'pointerup' ? document.elementFromPoint(e.clientX, e.clientY) : null, tag = el && el.closest('.tag'), onMap = el && !el.closest('#now');
  const at = !onMap ? null : app.at || (tag && engine.PLACES.includes(tag.dataset.k) ? tag.dataset.k : world ? world.pick(e.clientX, e.clientY) : null);
  if (!at) { app.arm = null; return redraw(); }
  if (app.at) { if (fit(was.id, at).is === 'ok') act.add({ k: was.id, at }); else act.info({ k: was.id, at }); return; }
  act.region({ k: at }); if (app.arm) render(false);
}
document.addEventListener('pointerup', letGo); document.addEventListener('pointercancel', letGo);
