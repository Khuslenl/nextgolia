// THE SCREENS. This connects the engine, the text and the map.
const engine = makeEngine(ECONOMICS, FACTORIES, REGIONS, WORLDS);
const SAVE = 'nextgolia-v3'; // change this when the rules change, so old saved games don't break
const $ = (id) => document.getElementById(id);

// Saving on this device. If the browser says no, the game carries on without it.
const store = {
  get() { try { return JSON.parse(localStorage.getItem(SAVE)); } catch { return null; } },
  set(v) { try { localStorage.setItem(SAVE, JSON.stringify(v)); } catch { /* fine */ } },
};
const wantsStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fresh = () => ({ step: 'start', game: engine.newGame(1), plan: null, at: null, bold: false, report: null, before: null, answer: null, kase: null, ask: null });
const saved = store.get();
let app = fresh();
if (saved && saved.app && saved.app.game && saved.app.game.m) app = { ...app, ...saved.app };
const prefs = { lang: (navigator.language || '').startsWith('mn') ? 'mn' : 'en', sound: false, still: wantsStill(), ...(saved && saved.prefs) };

function t(key, vars = {}) {
  const row = TEXT[key];
  if (!row) return key;
  return row[prefs.lang === 'mn' ? 1 : 0].replace(/\s*\[CHECK MN\]/g, '').replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const money = (n) => '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, ',');
const show = (k, v) => (k === 'income' ? money(v) : Math.round(v));
const brief = (k, v) => (k === 'income' && v >= 10000 && innerWidth < 900 ? '$' + (v / 1000).toFixed(1) + 'k' : show(k, v)); // fits on a phone
const btn = (act, label, cls = 'big', extra = '') => `<button class="${cls}" data-act="${act}" ${extra}>${label}</button>`;
const year = (i) => ECONOMICS.turns[i];

// Little sounds, off unless the player turns them on.
let audio;
function beep(notes) {
  if (!prefs.sound) return;
  try {
    audio = audio || new AudioContext();
    notes.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + i * 0.09;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.12, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.22);
      o.connect(g).connect(audio.destination); o.start(at); o.stop(at + 0.24);
    });
  } catch { /* no sound */ }
}

// ---------- Pieces ----------
function meters(shown) {
  // While the player is predicting, the numbers still show the past.
  const now = shown || (app.step === 'think' ? app.before : app.game.m);
  const old = shown ? null : app.step === 'results' ? app.report.before : app.step === 'end' ? { ...ECONOMICS.start, ...FACTORIES.start } : null;
  $('meters').innerHTML = engine.METRICS.map((k) => {
    const v = now[k], w = k === 'income' ? Math.min(100, v / ECONOMICS.incomeGoal * 100) : v, vow = app.game.promise, pledge = vow && vow.metric === k && app.game.promiseKept === null, target = pledge && ECONOMICS.promise[vow.size].goals[k];
    let d = '';
    if (old) {
      const diff = k === 'income' ? Math.round((v / old[k] - 1) * 100) : Math.round(v) - Math.round(old[k]);
      if (diff) d = `<i class="${diff > 0 ? 'good' : 'poor'}">${diff > 0 ? '+' : '−'}${Math.abs(diff)}${k === 'income' ? '%' : ''}</i>`;
    }
    return `<button class="meter ${k !== 'income' && v < 35 ? 'low' : ''}" data-act="metric" data-k="${k}"><b>${brief(k, v)}</b>${d}<span>${t(k)}</span><u style="--w:${w}%">${pledge ? `<s style="left:${target}%"></s>` : ''}</u></button>`;
  }).join('');
}
const LOGO = `/*LOGO*/`, logo = (id) => LOGO.replace(/(["#])ar([")])/g, `$1ar${id}$2`); // each copy needs its own color name
const coin = '<svg class="coin" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9"/><path d="M10 1l8 9H10z"/><path d="M10 19l8-9H10z"/></svg>';
const crew = '<svg class="crew" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 11a7 7 0 0 1 14 0h2v3H1v-3zM8.500 3h3v6h-3z"/></svg>';
const list = (names) => names.join(', ');

// ---------- The plan the player is making ----------
const emptyPlan = (g) => ({ speed: 'steady', borrow: 0, builds: [], laws: g.laws.slice() });
// The game as it would look with the plan. Planned projects are marked as new: not built yet.
const planned = () => ({ ...app.game, built: [...app.game.built, ...app.plan.builds.map((b) => ({ ...b, from: app.game.turn + engine.PROJECTS[b.id].delay, isNew: true }))] });
function sums() {
  const g = app.game, p = app.plan, trial = { ...g, built: g.built.slice() };
  let spent = 0;
  for (const b of p.builds) { spent += engine.costOf(trial, b.id); trial.built.push({ ...b, from: 99 }); }
  const changed = p.laws.filter((l) => !g.laws.includes(l)).length + g.laws.filter((l) => !p.laws.includes(l)).length;
  const dug = engine.mine(g, p.speed), all = engine.crews(g);
  return { trial, left: g.coins + p.borrow + dug.coins - spent, crews: all - p.builds.length - changed, allCrews: all, power: engine.powerOf(engine.withPlan(g, p)).pool };
}
// Why a project can't be added to the plan here, in words. '' means it can.
function cannot(id, at, sum = sums()) {
  const need = engine.missing(app.game, id), why = need.length ? 'needs' : engine.blocked(sum.trial, id, at);
  if (why === 'needs') return t('no_needs', { list: list((need.length ? need : engine.missing(sum.trial, id)).map((n) => n.map((x) => t(x)).join(` ${t('or')} `))) });
  if (why) return t('no_' + why);
  if (sum.crews < 1) return t('no_crews');
  return engine.costOf(sum.trial, id) > sum.left ? t('no_coins') : '';
}
const sourceLine = (id) => {
  const s = SOURCES[id];
  return `<small>${cap(t(s.kind))}, ${s.year}. <a href="${s.url}" target="_blank" rel="noopener">${s.who}</a></small>`;
};
const FACTS = { cashmere: 'cashmere', copper: 'exports', meat: 'herd', wind: 'power', heating: 'smoke', solar: 'solar', insulation: 'package', pasture: 'pasture', schools: 'engineers', rail: 'railgoal', tourism: 'tourists', grid: 'power', office: 'bti', culture: 'goal', rescue: 'dzud', dzud: 'dzud', crash: 'exports', boom: 'exports', blackout: 'power', video: 'tourists', drought: 'pasture', border: 'exports', trend: 'cashmere' };
const nomin = (line, age) => `<div class="story">${nominArt(age)}<div><h3>${t('nominAge', { age })}</h3><p>${t(line)}</p></div></div>`;
// A headline in the sky, and the choices underground.
const words = (s) => s.split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');
const say = (title, over = '', under = '', cls = '') => `<div class="say ${cls}">${over ? `<p class="over">${over}</p>` : ''}<h2 tabindex="-1">${words(title)}</h2>${under}</div>`;
// The calendar: one part for each turn, dug out of the copper as the years go by. It shows
// every event from the start, and whether you are ready for it.
const seam = () => {
  const g = app.game, at = app.step === 'end' ? engine.LAST : app.step === 'think' || app.step === 'results' ? app.report.turn : g.turn, show = !['start', 'end'].includes(app.step);
  return `<button class="seam" data-act="calendar" aria-label="${t('calendar')}. ${t('turnOf', { n: Math.min(engine.LAST, at + 1) })}">${ECONOMICS.turns.map((y, i) => `<span style="--c:${FX_COLORS[i + 1]}" class="${i < at ? 'dug' : i === at ? 'now' : ''}"><b>${y.to}</b>${show && i >= at ? `${art(g.order[i], 26)}<i class="${engine.isReady(g, g.order[i]) ? 'yes' : 'no'}"></i>` : ''}</span>`).join('')}</button>`;
};
const dock = (html, cls = '', foot = '') => `<div class="dock ${cls}">${seam()}<div class="in">${html}</div>${foot ? `<div class="foot">${foot}</div>` : ''}</div>`;
const door = (act, attrs, title, sub = '', off = false, icon = '') => `<button class="door" data-act="${act}" ${attrs} ${off ? 'disabled' : ''}>${icon}<b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</button>`;
const ARROW = { up: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l16 17H26v17H14V20H4z"/></svg>', same: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 10h32v8H4zM4 23h32v8H4z"/></svg>', down: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 37L4 20h10V3h12v17h10z"/></svg>' };

function causeName(cause, metric) {
  if (engine.PROJECTS[cause] && cause !== 'herds') return t(cause).toLowerCase();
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
const screens = {
  start: () => `<div class="say first"><div class="hero">${logo('h')}</div><h1 tabindex="-1">${words(t('question'))}</h1></div>
    ${dock(`<p class="lead">${t('intro')}</p><div class="story">${nominArt(10)}<p>${t('nominMeet')}</p></div><div class="go">${btn('begin', t('start'))}<label class="codeline">${t('codeText')} <input id="codebox" inputmode="numeric" maxlength="5" size="5" placeholder="${t('code')}"></label><p class="small">${t('modelNote')} ${t('version')}.</p></div>`, 'three')}`,

  promise() {
    const g = app.game, size = app.bold ? 'bold' : 'safe';
    return say(t('promiseTitle')) + dock(`<div class="stack"><div class="conditions"><h3>${t('conditions')}</h3><p class="yes">${t('w_' + g.world[0])}</p><p class="no">${t('w_' + g.world[1])}</p></div>
      <p>${t('promiseText')} ${t('boldText')}</p><div class="switch">${['safe', 'bold'].map((x) => `<button data-act="size" data-k="${x}" aria-pressed="${x === size}">${t(x)}</button>`).join('')}</div></div>
      <div class="doors">${Object.entries(ECONOMICS.promise[size].goals).map(([k, to]) => door('promise', `data-k="${k}"`, t('promise_' + k), t('promiseNeed', { metric: t(k), from: g.m[k], to }))).join('')}</div>`, 'two');
  },

  news() {
    const g = app.game, e = engine.eventOf(g);
    return say(t('ev_' + e), `${t('news')}, ${year(g.turn).from}`, '', 'loud') + dock(`<div><p class="lead">${t('ev_' + e + '_text')}</p><p class="small">${t('fact_' + e)} ${sourceLine(FACTS[e])}</p></div><div class="doors">
      ${[0, 1].map((i) => door('event', `data-i="${i}"`, t(`ev_${e}_${i}`), engine.canChoose(g, i) ? t(`ev_${e}_${i}_sub`) : t('tooPoor'), !engine.canChoose(g, i))).join('')}</div>`, 'two');
  },

  // The planning table: the whole country, or one region.
  plan() {
    const g = app.game, p = app.plan, y = year(g.turn), sum = sums();
    const purse = `<div class="purse"><p class="left" aria-live="polite"><b>${sum.left}</b><span>${t('coinsLeft')}</span></p>
      <p class="${sum.crews ? '' : 'spent'}"><b>${Array.from({ length: sum.allCrews }, (_, i) => crew.replace('"crew"', `"crew ${i < sum.crews ? '' : 'used'}"`)).join('')}</b><span>${t('crews')}</span></p>
      <p class="${sum.power < 0 ? 'warn' : ''}"><b>${sum.power < 0 ? '−' + -sum.power : sum.power}</b><span>${t('power')}</span></p><p><b>${g.ore}</b><span>${t('oreLeft')}</span></p><p class="${g.debt + p.borrow > ECONOMICS.tooMuchDebt ? 'warn' : ''}"><b>${g.debt + p.borrow}</b><span>${t('debt')}</span></p></div>`;
    if (app.at) return regionScreen(app.at, sum, purse);
    const queue = p.builds.map((b, i) => `<button class="chip" data-act="drop" data-i="${i}" aria-label="${t('remove')}: ${t(b.id)}">${t(b.id)} <small>${t(b.at)}</small> ×</button>`).join('');
    const repay = Math.min(2, g.debt + p.borrow);
    return `<div class="say quiet"><h2 tabindex="-1" class="plain">${t('planTitle', y)}</h2><p class="under">${t('tapRegion')}</p></div>` + dock(`${purse}
      <div class="controls"><div class="speed"><button class="what" data-act="mineHelp"><span id="mine-label">${t('mineSpeed')}</span><i>?</i></button><div class="switch" role="group" aria-labelledby="mine-label">${Object.keys(ECONOMICS.mining).map((k) => `<button data-act="speed" data-k="${k}" aria-pressed="${p.speed === k}">${t(k)}<b>+${engine.mine(g, k).coins}</b></button>`).join('')}</div></div>
      <div class="row">${btn('goals', t('goalsButton'), 'pill')}${btn('laws', `${t('lawsButton')} ${p.laws.length}/${ECONOMICS.maxLaws}`, 'pill')}${btn('borrow', t('borrow'), 'pill', p.borrow + 2 <= ECONOMICS.borrowLimit ? '' : 'disabled')}${btn('repay', t('repay'), 'pill', repay > 0 && sum.left >= repay ? '' : 'disabled')}</div></div>
      ${queue ? `<div class="queue">${queue}</div>` : ''}`, 'build', btn('build', t('goLabel', { year: g.turn + 1 < engine.LAST ? year(g.turn + 1).from : 2050 })));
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
    const mood = r.flags.worse && TEXT[`ev_${r.event}_worse`] ? 'worse' : r.flags.softer && TEXT[`ev_${r.event}_softer`] ? 'softer' : 'plain';
    let verdict = '';
    if (a) {
      const c = app.kase, name = c && (TEXT[`sus_${c.metric}_${c.cause}`] ? t(`sus_${c.metric}_${c.cause}`) : TEXT['sus_' + c.cause] ? t('sus_' + c.cause) : t(c.cause));
      const text = c ? (a.ok ? t('caseSolved') : t('caseWrong', { cause: name })) : a.ok ? t('right') : t('wrong', { what: t('did_' + engine.direction(r, app.ask)) });
      verdict = `<p class="verdict ${a.ok ? '' : 'no'}">${c ? '' : t(app.ask) + ': '}${text}</p>`;
    }
    // At most six things, in the order they led to each other. New ones and bad news go first.
    const rank = (x) => (r.newLinks.includes(x.key) ? 0 : 2) + (x.good ? 1 : 0), best = r.tale.map((x, i) => [rank(x), i]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).slice(0, 6).map((x) => x[1]);
    const tale = r.tale.filter((_, i) => best.includes(i)).map((x, n) => `<li style="--n:${n}" class="${x.good ? 'good' : 'poor'}">${x.at ? `<b>${t(x.at)}</b>` : ''}${r.newLinks.includes(x.key) ? `<i>${t('chainFound')}</i>` : ''}<span>${t('ch_' + x.key, { name: x.id ? t(x.id) : '' })}</span></li>`).join('');
    return say(t('happened', y), '', verdict) + dock(`<div class="stack"><p class="lead">${t(`ev_${r.event}_${mood}`)} ${r.flags.ready ? `<b class="yes">${t('wasReady')}</b>` : mood === 'softer' ? '' : `<b class="no">${t('wasNot')}</b>`}</p>
      ${r.promise === null ? '' : `<p class="verdict ${r.promise ? '' : 'no'}">${t(r.promise ? 'promiseKept' : 'promiseBroken')}</p>`}${r.forced ? `<p><b>${t('forced', { n: r.forced })}</b></p>` : ''}${app.line ? nomin(app.line, y.age) : ''}</div>
      <div class="stack"><ol class="tale">${tale}</ol><p class="small">${t('chainsCount', { n: g.links.length, all: Object.keys(TEXT).filter((k) => k.startsWith('ch_')).length })}</p></div>`, 'two',
      `${btn('rows', t('numbersFor'), 'pill')}${g.turn < engine.LAST ? btn('next', t('nextTurn', { year: year(g.turn).from })) : btn('end', t('toEnd'))}`);
  },

  end() {
    const g = app.game, s = engine.score(g), first = { ...ECONOMICS.start, ...FACTORIES.start }, goal = ECONOMICS.incomeGoal;
    const band = s.total >= 600 ? 'band_high' : s.total >= 330 ? 'band_mid' : 'band_low';
    return `<div class="say final"><p class="over">${t('endTitle')}</p><h2 tabindex="-1"><span class="total">${s.total}</span> <small>${t('points')}</small></h2></div>` + dock(`<div class="stack"><p class="lead">${t(band)}</p>${nomin(app.line, 33)}<p>${t(s.debt ? 'score3debt' : 'score3', { think: s.think, debt: s.debt })}</p>
      <h3>${t('goalTitle')}</h3><div><p>${t('goalText', { goal: money(goal), you: money(g.m.income), start: money(first.income) })}</p>${sourceLine('goal')}</div></div>
      <div class="stack"><h3>${t('goalsTitle')}</h3>${goalBars(g)}</div>
      <div class="stack"><h3>${t('lookBack')}</h3><div id="back" class="stack"><p class="small">${t('computerWait')}</p></div><p>${t('code')}: <b class="code">${g.seed}</b></p><p class="small">${t('modelNote')}</p></div>`, 'three',
      `${btn('about', t('numbers'), 'pill')}${btn('again', t('again'), 'pill')}${btn('same', t('sameAgain'))}`);
  },
};

const goalBars = (g, help = false) => { const list = engine.goals(g); return `<ul class="goals">${Object.keys(list).map((k) => `<li><span>${t('g_' + k)}</span><b>${list[k]}</b><u style="--w:${list[k]}%"></u>${help ? `<small>${t(`g_${k}_text`)}</small>` : ''}</li>`).join('')}</ul>`; };
const grassWord = (v) => (v >= FACTORIES.healthy ? 'good' : v >= FACTORIES.bareBelow + 5 ? 'thin' : 'bare');
function regionFacts(at) {
  const g = planned(), city = at === engine.CITY, used = engine.live(g).filter((b) => b.at === at).reduce((a, b) => a + (engine.PROJECTS[b.id].crew || 0), 0), free = g.land[at].people - used;
  const lines = ['rail', 'grid', 'water'].filter((x) => x !== 'water' || !REGIONS[at].water).map((x) => { const ok = engine.has(g, x, at); return `<li class="${ok ? 'yes' : 'no'}">${t((ok ? 'yes_' : 'no_') + x)}</li>`; }).join('');
  return `<ul class="facts"><li class="${free >= 0 ? '' : 'no'}">${free >= 0 ? t('peopleFree', { n: free }) : t('peopleShort')}</li>${city ? `<li class="no">${t('stoves', { n: g.stoves })}</li>` : `<li class="${grassWord(g.land[at].grass) === 'good' ? 'yes' : 'no'}">${t('grass_' + grassWord(g.land[at].grass))}</li>`}${lines}<li>${t('space', { n: REGIONS[at].slots - engine.slotsUsed(g, at) })}</li></ul>`;
}
function regionScreen(at, sum, purse) {
  const g = app.game, state = planned(), here = state.built.filter((b) => b.at === at);
  const ids = Object.keys(engine.PROJECTS).filter((id) => engine.fits(id, at)).map((id) => ({ id, on: here.some((b) => b.id === id && b.isNew), done: here.some((b) => b.id === id && !b.isNew), no: cannot(id, at, sum) }));
  const rank = (x) => (x.on ? 0 : x.done ? 3 : x.no ? 2 : 1);
  const cards = ids.sort((a, b) => rank(a) - rank(b)).map(({ id, on, done, no }, n) => `<li style="--n:${Math.min(n, 9)}" class="card ${on ? 'picked' : ''} ${done || (no && !on) ? 'off' : ''}"><button class="pick" data-act="info" data-k="${id}"><span class="pic">${world ? `<img src="${world.pictures[id]}" alt="">` : art(id)}</span>${done ? '' : `<span class="price">${on ? '✓' : engine.costOf(sum.trial, id) + coin}</span>`}${engine.PROJECTS[id].big ? `<span class="big-tag">${t('big')}</span>` : ''}<h3>${t(id)}</h3><p>${done ? t('no_built') : on || !no ? t(id + '_text') : no}</p></button></li>`).join('');
  return `<div class="say quiet"><h2 tabindex="-1" class="plain">${t(at)}</h2><p class="under">${t(at + '_text')}</p></div>` + dock(`${purse}${regionFacts(at)}${engine.leaving(state) === at ? `<p class="leave">${t('mayLeave')}</p>` : ''}<ul class="cards">${cards}</ul>`, 'build', btn('back', t('back')));
}
// The labels that float over the regions.
function tags() {
  const show = app.step === 'plan' && !app.at, box = $('tags');
  box.hidden = !show;
  if (!show) return;
  const g = planned(), away = engine.leaving(g);
  box.innerHTML = engine.PLACES.map((at) => { const n = engine.slotsUsed(g, at), fresh = app.plan.builds.filter((b) => b.at === at).length;
    return `<button class="tag ${at === engine.CITY ? '' : grassWord(g.land[at].grass)}" data-act="region" data-k="${at}"><b>${t(at)}</b><span class="dots">${Array.from({ length: REGIONS[at].slots }, (_, i) => `<i class="${i < n - fresh ? 'full' : i < n ? 'new' : ''}"></i>`).join('')}</span>${away === at ? `<small>${t('leavingTag')}</small>` : ''}</button>`; }).join('');
}

// ---------- The country behind the screens ----------
const EVENT_VIEW = { dzud: 'steppe', crash: 'mine', boom: 'mine', blackout: 'city', video: 'camel', drought: 'drought', border: 'border', trend: 'trend' };
const mixHex = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
function paintCountry(view) {
  // While the player is predicting, the country waits too.
  const g = app.game, live = app.step === 'news' || app.step === 'think';
  if (app.step === 'plan') app.mapState = { ...planned(), event: engine.eventOf(g) };
  const s = app.step === 'plan' || app.step === 'think' ? app.mapState : g, ev = !live ? null : app.step === 'think' ? s.event : engine.eventOf(g);
  if (!world) return updateMap(s, engine);
  world.update(s, engine, ev, s.turn, app.step === 'plan' ? app.at : null);
  if (view) world.focus(view);
}
function measure(quick) {
  if (!world) return;
  const d = $('panel').querySelector('.dock'), s = $('panel').querySelector('.say'), wide = innerWidth >= 900;
  document.documentElement.style.setProperty('--haze', `${s ? Math.min(s.getBoundingClientRect().bottom + 40, innerHeight * 0.62) : 120}px`);
  world.inset(wide || !s ? $('top').offsetHeight * 0.6 : Math.min(s.getBoundingClientRect().bottom - 6, innerHeight * 0.5) * (app.step === 'plan' ? 0.85 : 1), d ? d.offsetHeight : 0, wide && app.step !== 'plan' ? innerWidth * (app.step === 'start' || app.step === 'end' ? 0.34 : 0.22) : 0, quick);
}
// The years race by over the country, then the results come up. Tap to skip.
let race = 0;
function playYears(done) {
  const r = app.report, y = year(r.turn), el = $('years'), n = y.to - y.from + 1, len = 2600;
  if (prefs.still) return done();
  document.body.classList.add('racing'); el.hidden = false; if (world) { world.inset($('top').offsetHeight, 0); world.arrow(1, len / 1000, 0); }
  const begin = performance.now(); let shown = 0;
  const finish = () => { cancelAnimationFrame(race); el.onclick = null; el.hidden = true; document.body.classList.remove('racing'); done(); };
  const step = (now) => {
    const k = Math.min(1, (now - begin) / len), i = Math.min(n - 1, Math.floor(k * n)), e = 1 - (1 - k) ** 3, m = {};
    if (y.from + i !== shown) { shown = y.from + i; el.innerHTML = `<b>${shown}</b><span>${t('skip')}</span>`; beep([330 + i * 40]); }
    for (const key of engine.METRICS) m[key] = r.before[key] + (r.after[key] - r.before[key]) * e;
    meters(m);
    if (k < 1) race = requestAnimationFrame(step); else finish();
  };
  el.onclick = finish; race = requestAnimationFrame(step);
}

function render(focus) {
  const g = app.game, turn = Math.min(g.turn, engine.LAST - 1);
  document.documentElement.lang = prefs.lang;
  document.documentElement.classList.toggle('still', prefs.still);
  document.body.dataset.step = app.step;
  $('lang').textContent = prefs.lang === 'en' ? 'Монгол' : 'English';
  $('lang').lang = prefs.lang === 'en' ? 'mn' : 'en';
  $('menu').textContent = t('menu');
  const at = app.step === 'think' || app.step === 'results' ? app.report.turn : turn;
  $('when').textContent = `${year(0).from}–${year(ECONOMICS.turns.length - 1).to}`; // always the whole game, 2027–2050
  $('when').title = t('turnOf', { n: at + 1 });
  ($('land') || $('map')).setAttribute('aria-label', t('mapLabel'));
  $('panel').innerHTML = screens[app.step]();
  meters();
  tags();
  paintCountry(focus ? (app.step === 'news' ? EVENT_VIEW[engine.eventOf(g)] : app.step === 'plan' ? app.at || 'plan' : app.step === 'end' ? 'end' : app.step === 'start' ? 'start' : 'all') : null);
  measure();
  if (focus) {
    $('panel').classList.remove('enter'); void $('panel').offsetWidth; $('panel').classList.add('enter');
    ($('panel').querySelector('h1,h2') || $('panel')).focus({ preventScroll: true });
  }
  if (app.step === 'end') lookBack();
  if (focus) moment();
  store.set({ app, prefs });
}
// Redraw after a small change, without losing the player's place on the screen.
function redraw(selector) {
  const purse = () => [...$('panel').querySelectorAll('.purse p')], before = purse().map((p) => p.innerHTML);
  const keep = ['.in', '.cards'].map((q) => { const e = $('panel').querySelector(q); return [q, e ? e.scrollTop : 0, e ? e.scrollLeft : 0]; });
  $('panel').classList.remove('enter');
  render(false);
  keep.forEach(([q, y, x]) => { const e = $('panel').querySelector(q); if (e) { e.scrollTop = y; e.scrollLeft = x; } });
  purse().forEach((p, i) => { if (before[i] !== undefined && p.innerHTML !== before[i]) p.classList.add('bump'); });
  const el = selector && $('panel').querySelector(selector);
  if (el) (el.disabled ? $('panel') : el).focus({ preventScroll: true });
}
// The special effect that belongs to each screen.
function moment() {
  const total = $('panel').querySelector('.total');
  if (world) { if (app.step === 'start') world.arrow(1, 2.2, 0); else if (app.step === 'end') { world.arrow(Math.max(0.12, Math.min(1, engine.score(app.game).total / 800)), 2.4, 0); world.cheer(); } else world.arrow(0, 0.7); }
  if (app.step === 'start' && !prefs.still) assembleLogo($('panel').querySelector('.hero'));
  if (app.step === 'results' && app.answer && app.answer.ok) fx.burst($('panel').querySelector('.verdict'), 40);
  if (total && !prefs.still) { const to = +total.textContent, begin = performance.now(), step = (now) => { const k = Math.min(1, (now - begin) / 1500); total.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1 && total.isConnected) requestAnimationFrame(step); else fx.burst(total, 60, 1.6); }; total.textContent = 0; requestAnimationFrame(step); }
}
function go(step, notes = [440, 587]) { app.step = step; beep(notes); render(true); }

function sheet(html) {
  $('sheet').innerHTML = `<div class="stack">${html}${btn('close', t('close'), 'big alt')}</div>`;
  if (!$('sheet').open) $('sheet').showModal();
  const head = $('sheet').querySelector('h2'); head.tabIndex = -1; head.focus({ preventScroll: true });
  $('sheet').scrollTop = 0;
}
const menuSheet = () => sheet(`<h2>${t('menu')}</h2>${btn('sound', `${t('sound')}: ${t(prefs.sound ? 'on' : 'off')}`, 'pill')}${btn('still', `${t('motion')}: ${t(prefs.still ? 'on' : 'off')}`, 'pill')}${btn('about', t('numbers'), 'pill')}${app.step === 'start' ? '' : btn('again', t('restart'), 'pill')}`);

// ---------- What the buttons do ----------
const act = {
  lang() { prefs.lang = prefs.lang === 'en' ? 'mn' : 'en'; redraw(); },
  menu: menuSheet,
  close() { $('sheet').close(); },
  sound() { prefs.sound = !prefs.sound; beep([523, 659, 784]); store.set({ app, prefs }); menuSheet(); },
  still() { prefs.still = !prefs.still; redraw(); menuSheet(); if (world) world.still(prefs.still); else moveTrains(); },
  metric(d) { sheet(`<h2>${t(d.k)}</h2><p>${t(d.k + 'Help')}</p>`); },
  about() {
    sheet(`<h2>${t('numbers')}</h2><p>${t('aboutText')}</p><p>${t('aboutRules')}</p><p>${t('aboutMining')}</p><h3>${t('realNumbers')}</h3>
      <ul class="sources">${Object.keys(SOURCES).map((id) => `<li>${t('src_' + id)}<br>${sourceLine(id)}</li>`).join('')}</ul>`);
  },
  begin(d, b) {
    if (b) fx.burst(b, 40, 1.2);
    const typed = parseInt(($('codebox') || {}).value, 10);
    startGame(typed > 0 ? typed % 100000 : 1 + Math.floor(Math.random() * 9999));
  },
  again() { $('sheet').close(); fx.wipe(() => { app = fresh(); go('start'); }); },
  same() { startGame(app.game.seed); },
  size(d) { app.bold = d.k === 'bold'; redraw(`[data-act=size][data-k=${d.k}]`); },
  promise(d) { app.game.promise = { metric: d.k, size: app.bold ? 'bold' : 'safe' }; fx.wipe(() => go('news')); },
  event(d) { app.game = engine.chooseEvent(app.game, +d.i); app.plan = emptyPlan(app.game); app.at = null; go('plan'); },
  region(d) { app.at = d.k; go('plan', [523]); },
  back() { app.at = null; go('plan', [392]); },
  speed(d) {
    const old = app.plan.speed; app.plan.speed = d.k;
    if (sums().left < 0) app.plan.speed = old;
    redraw(`[data-act=speed][data-k=${app.plan.speed}]`);
  },
  mineHelp() { sheet(`<h2>${t('mineSpeed')}</h2><p>${t('mineHelp')}</p>`); },
  goals() { sheet(`<h2>${t('goalsTitle')}</h2><p>${t('goalsText')}</p>${goalBars(app.game, true)}<p>${sourceLine('goal')}</p>`); },
  calendar() {
    const g = app.game;
    if (app.step === 'start') return;
    const from = Math.min(engine.LAST, app.step === 'results' ? g.turn : Math.min(g.turn, engine.LAST));
    sheet(`<h2>${t('calendar')}</h2><ul class="calendar">${g.order.slice(from).map((e, i) => { const need = engine.ready(g, e), ok = engine.isReady(g, e), y = year(from + i);
      return `<li>${art(e, 54)}<div><h3>${t('ev_' + e)}</h3><p>${y.from}–${y.to} <b class="${ok ? 'yes' : 'no'}">${t(ok ? 'readyFor' : 'notReady')}</b></p><ul class="facts">${need.map((n) => `<li class="${n.ok ? 'yes' : 'no'}">${t('need_' + n.need, { n: n.n })}</li>`).join('')}</ul>${need.length > 1 ? `<small>${t('anyOne')}</small>` : ''}</div></li>`; }).join('')}</ul>`);
  },
  laws() {
    const p = app.plan, sum = sums();
    sheet(`<h2>${t('lawsButton')}</h2><p>${t('lawsText')}</p>${sum.crews ? '' : `<p class="stop">${t('no_crews')}</p>`}${Object.keys(ECONOMICS.laws).map((l) => { const on = p.laws.includes(l), undo = on !== app.game.laws.includes(l), ok = undo || (sum.crews > 0 && (on || p.laws.length < ECONOMICS.maxLaws));
      return `<button class="law" data-act="law" data-k="${l}" aria-pressed="${on}" ${ok ? '' : 'disabled'}><b>${t('law_' + l)}${on ? ` · ${t('lawOn')}` : ''}</b><span>${t(`law_${l}_text`)}</span></button>`; }).join('')}`);
  },
  law(d) { const p = app.plan, i = p.laws.indexOf(d.k); if (i < 0) p.laws.push(d.k); else p.laws.splice(i, 1); beep([i < 0 ? 523 : 392]); redraw(); act.laws(); },
  // A project's page: what it leads to, and what would happen in this very place.
  info(d) {
    const id = d.k, at = app.at, p = engine.PROJECTS[id], g = app.game, on = app.plan.builds.some((b) => b.id === id && b.at === at), done = g.built.some((b) => b.id === id && b.at === at), no = on || done ? '' : cannot(id, at);
    const see = engine.preview(g, id, at, app.plan), extra = [p.power ? t(p.power > 0 ? 'makesPower' : 'usesPower', { n: Math.abs(p.power) }) : '', p.crew ? t('workersNeeded', { n: p.crew }) : ''].filter(Boolean);
    const fx = Object.entries({ ...p.fx, coins: p.coins }).filter(([, v]) => v).map(([k, v]) => `<li>${t(k === 'growth' ? 'income' : k === 'coins' ? 'coinsWord' : k)} <b>${v > 0 ? '+' : '−'}${Math.abs(v)}${k === 'growth' ? '%' : ''}</b></li>`).join('');
    sheet(`<div class="head"><span class="pic">${world ? `<img src="${world.pictures[id]}" alt="">` : art(id)}</span><div><h2>${t(id)}</h2><p>${t(id + '_text')}</p></div></div>
      <h3>${t('leadsTo')}</h3><ol class="chain">${t(id + '_chain').split(' | ').map((x) => `<li>${x}</li>`).join('')}</ol>
      <h3>${t('ifHere')}: ${t(at)}</h3><ul class="here">${see.lines.map((x) => `<li class="${x.good ? 'yes' : 'no'}">${t(x.key, { name: t(x.big || x.id || '') })}</li>`).join('')}<li>${t(p.delay ? 'takesTurn' : 'works')}${extra.length ? ` (${list(extra)})` : ''}</li></ul>
      <details><summary>${t('numbersFor')}</summary><p class="small">${t('perTurn')}</p><ul class="nums">${fx}</ul></details>
      ${FACTS[id] ? `<p class="fact"><b>${t('realFact')}</b> ${t(id + '_fact')} ${sourceLine(FACTS[id])}</p>` : ''}
      ${done ? '' : on ? btn('undo', t('remove'), 'big', `data-k="${id}"`) : no ? `<p class="stop">${no}</p>` : btn('add', `${t('buildHere')} ${engine.costOf(sums().trial, id)}${coin}`, 'big', `data-k="${id}"`)}`);
  },
  add(d, b) { if (cannot(d.k, app.at)) return; app.plan.builds.push({ id: d.k, at: app.at }); if (b) fx.burst(b, 34); $('sheet').close(); beep([523, 659]); redraw(`[data-act=info][data-k=${d.k}]`); },
  undo(d) { app.plan.builds = app.plan.builds.filter((b) => b.id !== d.k || b.at !== app.at); $('sheet').close(); beep([392]); redraw(`[data-act=info][data-k=${d.k}]`); },
  drop(d) { app.plan.builds.splice(+d.i, 1); beep([392]); redraw(); },
  borrow() { app.plan.borrow += 2; redraw('[data-act=borrow]'); },
  repay() { app.plan.borrow -= Math.min(2, app.game.debt + app.plan.borrow); if (sums().left < 0) app.plan.borrow += 2; redraw('[data-act=repay]'); },
  rows() {
    const r = app.report;
    sheet(`<h2>${t('results', year(r.turn))}</h2><ul class="changes">${engine.METRICS.map((k) => { const d = r.after[k] - r.before[k], moved = Math.round(r.after[k]) !== Math.round(r.before[k]), why = moved && mainCause(r, k);
      return `<li class="${!moved ? '' : d > 0 ? 'good' : 'poor'}"><span>${t(k)}</span><b><s>${show(k, r.before[k])}</s> ${show(k, r.after[k])}</b>${why ? `<small>${t('mostly', { cause: why })}</small>` : ''}</li>`; }).join('')}</ul>`);
  },
  build() {
    if (sums().left < 0) return;
    const old = app.game, { state, report } = engine.resolve(old, app.plan);
    app.before = old.m; app.report = report; app.game = state; app.answer = null; app.at = null;
    app.ask = engine.question(old);
    app.kase = !app.ask && report.turn >= 4 && !state.detectiveDone ? engine.detective(state, report) : null;
    if (app.kase) { state.detectiveDone = true; app.kase.list = app.kase.suspects.slice().sort(); }
    else if (!app.ask && report.turn === engine.LAST - 1 && !state.detectiveDone) app.ask = 'air';
    const n = nominNext(state, report); app.line = n.line; state.abroad = n.abroad;
    if (app.ask || app.kase) return go('think');
    showYears([440, 587]);
  },
  predict(d) { answer(d.k === engine.direction(app.report, app.ask)); },
  accuse(d) { answer(d.k === app.kase.cause); },
  next() { fx.wipe(() => go('news')); },
  end() { fx.wipe(() => go('end', [523, 659, 784, 1047])); },
};
function startGame(seed) { app = fresh(); app.game = engine.newGame(seed); fx.wipe(() => go('promise')); }
function answer(ok) { app.answer = { ok }; if (ok) app.game.think += 20; showYears(ok ? [523, 659, 784] : [330, 294]); }
function showYears(notes) { app.step = 'results'; store.set({ app, prefs }); $('panel').innerHTML = ''; tags(); paintCountry('all'); beep(notes); playYears(() => render(true)); }

// After the last turn: what helped, what would have helped more, and what a computer managed.
// It works in small pieces, so the page never freezes.
let looking = 0;
function lookBack() {
  const id = ++looking, g = app.game, name = (b) => t('inPlace', { name: t(b.id), place: t(b.at) }), when = (i) => year(i).from;
  const show = (html) => { if (id === looking && $('back')) { $('back').innerHTML = html; measure(); } };
  setTimeout(() => {
    const { keep, change: c } = engine.lookBack(g);
    let html = keep ? `<p>${t('best', { what: name(keep), year: when(keep.turn), n: keep.loss })}</p>` : '';
    if (!c) html += `<p>${t('noRegret')}</p>`;
    else html += `<p>${t('regret', { year: when(c.turn), n: c.gain, what: c.speed ? t('mineAt', { speed: t(c.speed) }) : c.event ? t('chooseEv', { what: t(`ev_${c.event}_${c.choice}`) }) : c.in && c.out ? t('swap', { a: name(c.out), b: name(c.in) }) : c.in ? t('adding', { b: name(c.in) }) : t('skipping', { a: name(c.out) }) })}</p>`;
    show(html + `<p class="small">${t('computerWait')}</p>`);
    const look = engine.searcher(g.seed); let tries = 0;
    const more = () => {
      if (id !== looking || app.step !== 'end') return;
      look.step(40); tries += 40;
      if (tries % 1000 === 0) look.restart();
      if (tries < 3000) setTimeout(more, 8); else show(html + `<p>${t('computer', { tries, n: look.best, you: engine.score(g).country })}</p>`);
    };
    more();
  }, 900);
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (b && !b.disabled) act[b.dataset.act](b.dataset, b);
  else if (e.target === $('sheet')) $('sheet').close();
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
const canvas = $('land'), world = makeWorld(canvas);
if (world) { world.still(prefs.still); $('mapbox').remove(); } else { canvas.remove(); $('mapbox').innerHTML = mapSvg(); moveTrains(); }
render(true);
measure(true);
addEventListener('resize', () => measure());
if (document.fonts) document.fonts.ready.then(() => measure());
// Tap a region on the map. The labels follow the map as it moves.
const openRegion = (at) => { if (app.step !== 'plan' || $('sheet').open) return; if (at && at !== app.at) act.region({ k: at }); else if (app.at) act.back(); };
if (world) world.listen(openRegion, (places) => { if (!$('tags').hidden) { const done = []; for (const el of $('tags').children) { const half = el.offsetWidth / 2 + 5, x = Math.max(half, Math.min(innerWidth - half, places[el.dataset.k][0])), high = el.offsetHeight / 2 + 3; let y = places[el.dataset.k][1]; for (const o of done) if (Math.abs(o.x - x) < o.half + half - 4 && Math.abs(o.y - y) < o.high + high) y = o.y + (y < o.y ? -1 : 1) * (o.high + high); done.push({ x, y, half, high }); el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } } });
else { document.body.classList.add('flat'); $('mapbox').append($('tags')); }
// With a mouse, scrolling over the cards moves them sideways.
$('panel').addEventListener('wheel', (e) => { const row = e.target.closest('.cards'); if (row && !e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX) && row.scrollWidth > row.clientWidth) { row.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
