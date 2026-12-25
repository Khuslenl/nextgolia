// THE SCREENS. This connects the engine, the text and the map.
const engine = makeEngine(ECONOMICS, FACTORIES);
const SAVE = 'nextgolia-v2'; // change this when the rules change, so old games don't break
const $ = (id) => document.getElementById(id);

// Saving on this device. If the browser says no, the game carries on without it.
const store = {
  get() { try { return JSON.parse(localStorage.getItem(SAVE)); } catch { return null; } },
  set(v) { try { localStorage.setItem(SAVE, JSON.stringify(v)); } catch { /* fine */ } },
};
const wantsStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fresh = () => ({ step: 'start', game: engine.newGame(1), picks: [], borrow: 0, report: null, before: null, answer: null, kase: null });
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
function meters() {
  // While the player is predicting, the numbers still show the past.
  const now = app.step === 'think' ? app.before : app.game.m;
  const old = app.step === 'results' ? app.report.before : app.step === 'end' ? { ...ECONOMICS.start, ...FACTORIES.start } : null;
  $('meters').innerHTML = engine.METRICS.map((k) => {
    const v = now[k], w = k === 'income' ? Math.min(100, v / ECONOMICS.incomeGoal * 100) : v;
    let d = '';
    if (old) {
      const diff = k === 'income' ? Math.round((v / old[k] - 1) * 100) : Math.round(v) - Math.round(old[k]);
      if (diff) d = `<i class="${diff > 0 ? 'good' : 'poor'}">${diff > 0 ? '+' : '−'}${Math.abs(diff)}${k === 'income' ? '%' : ''}</i>`;
    }
    return `<button class="meter ${k !== 'income' && v < 35 ? 'low' : ''} ${app.game.promise === k ? 'pledge' : ''}" data-act="metric" data-k="${k}"><span>${t(k)}</span><b>${show(k, v)}</b>${d}<u style="--w:${w}%"></u></button>`;
  }).join('');
}
const purse = (g, spend) => {
  const p = engine.power(g, engine.levelsAfter(g, app.picks));
  return `<div class="money"><div><span>${t('budget')}</span><b>${g.coins - (g.saved || 0)}</b></div><div><span>${t('savings')}</span><b>${g.saved || 0}</b></div><div class="${g.debt + app.borrow > ECONOMICS.tooMuchDebt ? 'warn' : ''}"><span>${t('debt')}</span><b>${g.debt + app.borrow}</b></div><div class="${p < 0 ? 'warn' : ''}"><span>${t('power')}</span><b>${p < 0 ? '−' + -p : p}</b></div></div>`;
};
const arrows = (id) => {
  const fx = engine.PROJECTS[id].fx;
  const rows = Object.entries(fx).filter(([, v]) => Math.abs(v) >= 1).map(([k, v]) => {
    const size = Math.abs(v), n = k === 'growth' ? (size < 5 ? 1 : size < 12 ? 2 : 3) : size < 3 ? 1 : size < 7 ? 2 : 3;
    return [v > 0, `<span class="tag ${v > 0 ? 'good' : 'poor'}">${t(k === 'growth' ? 'income' : k)} ${(v > 0 ? '▲' : '▼').repeat(n)}</span>`];
  });
  return rows.sort((a, b) => b[0] - a[0]).map((r) => r[1]).join('');
};
const sourceLine = (id) => {
  const s = SOURCES[id];
  return `<small>${cap(t(s.kind))}, ${s.year}. <a href="${s.url}" target="_blank" rel="noopener">${s.who}</a></small>`;
};
const FACTS = { cashmere: 'cashmere', copper: 'exports', meat: 'herd', wind: 'power', heating: 'smoke', solar: 'solar', insulation: 'package', pasture: 'pasture', schools: 'engineers', rail: 'railgoal', tourism: 'tourists', dzud: 'dzud', crash: 'exports', boom: 'exports', blackout: 'power', video: 'tourists' };
const nomin = (line, age) => `<div class="story">${nominArt(age)}<div><h3>${t('nominAge', { age })}</h3><p>${t(line)}</p></div></div>`;

function causeName(cause, metric) {
  if (engine.PROJECTS[cause]) return t(cause).toLowerCase();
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
  start: () => `<h1>${t('question')}</h1><p>${t('intro')}</p>
    <div class="story">${nominArt(10)}<p>${t('nominMeet')}</p></div>
    ${btn('begin', t('start'))}<p class="small">${t('modelNote')} ${t('version')}.</p>`,

  promise: () => `<h2 tabindex="-1">${t('promiseTitle')}</h2><p>${t('promiseText')}</p><div class="stack">
    ${Object.entries(engine.PROMISES).map(([k, to]) => `<button class="choice" data-act="promise" data-k="${k}"><span><b>${t('promise_' + k)}</b><small>${t('promiseNeed', { metric: t(k), from: app.game.m[k], to })}</small></span></button>`).join('')}</div>`,

  news() {
    const g = app.game, e = engine.eventOf(g);
    return `<div class="scene">${art(e)}<div><p class="small">${t('news')}, ${year(g.turn).from}</p><h2 tabindex="-1">${t('ev_' + e)}</h2></div></div>
      <p>${t('ev_' + e + '_text')}</p><h3>${t('whatDo')}</h3><div class="stack">
      ${[0, 1].map((i) => `<button class="choice" data-act="event" data-i="${i}" ${engine.canChoose(g, i) ? '' : 'disabled'}><span><b>${t(`ev_${e}_${i}`)}</b><small>${engine.canChoose(g, i) ? t(`ev_${e}_${i}_sub`) : t('tooPoor')}</small></span></button>`).join('')}</div>
      <p class="small">${t('budget')}: ${t('coins', { n: g.coins })}. ${t('fact_' + e)} ${sourceLine(FACTS[e])}</p>`;
  },

  invest() {
    const g = app.game, spend = app.picks.reduce((a, id) => a + engine.costOf(g, id), 0), left = g.coins + app.borrow - spend;
    const cards = engine.offer(g).map((id) => {
      const p = engine.PROJECTS[id], n = engine.total(g, id), on = app.picks.includes(id), cost = engine.costOf(g, id);
      const off = !on && (cost > left || app.picks.length >= engine.MAX_PICKS);
      const waiting = g.building.some((b) => b.id === id);
      const state = t(p.delay ? 'ready1' : 'readyNow');
      return `<div class="card ${on ? 'picked' : ''}"><button class="pick" data-act="pick" data-k="${id}" aria-pressed="${on}" ${off ? 'disabled' : ''}>${art(id)}<h3>${t(id)}</h3><span class="price">${cost}</span><p>${t(id + '_text')}</p></button>
        <div class="tags">${arrows(id)}${p.power ? `<span class="tag ${p.power > 0 ? 'good' : ''}">${t(p.power > 0 ? 'makesPower' : 'usesPower', { n: Math.abs(p.power) })}</span>` : ''}<span class="tag time">${state}</span>${n ? `<span class="tag">${waiting ? t('coming') : t('built')}${n > 1 ? ' ×2' : ''}</span>` : ''}</div>
        <details><summary>${t('more')}</summary><p>${t(id + '_down')}</p><p>${t(id + '_fact')} ${sourceLine(FACTS[id])}</p></details></div>`;
    }).join('');
    const have = Object.keys(engine.PROJECTS).filter((id) => engine.total(g, id)).map((id) => t(id) + (engine.total(g, id) > 1 ? ' ×2' : '')).join(', ');
    const canBorrow = app.borrow + 2 <= ECONOMICS.borrowLimit;
    const canRepay = g.debt + app.borrow > 0 && left >= Math.min(2, g.debt + app.borrow);
    return `<h2 tabindex="-1">${t('invest')}</h2><p>${t('investText')}</p>${have ? `<p class="small">${t('builtSoFar', { list: have })}</p>` : ''}<div class="cards">${cards}</div>
      <div class="dock">${purse(g)}<div class="row"><b>${t('left', { n: left })}</b><span>${btn('borrow', t('borrow'), 'pill', canBorrow ? '' : 'disabled')} ${btn('repay', t('repay'), 'pill', canRepay ? '' : 'disabled')}</span></div>
      ${g.debt + app.borrow > 0 ? `<small>${t('interest')}</small>` : ''}${btn('build', app.picks.length ? `${t('confirm')} (${app.picks.length}/3)` : t('confirmNone'))}</div>`;
  },

  think() {
    const r = app.report;
    if (app.kase) {
      const c = app.kase, name = (u) => (TEXT[`sus_${c.metric}_${u}`] ? t(`sus_${c.metric}_${u}`) : TEXT['sus_' + u] ? t('sus_' + u) : t(u));
      const clue = (u) => (u === c.cause ? t(`clue_${c.metric}_${u}`) : t(`alibi_${u}${app.game.level[u] ? '' : '_none'}`));
      return `<h2 tabindex="-1">${t('detective')}</h2><p>${t('detectiveAsk', { metric: t(c.metric), from: Math.round(r.before[c.metric]), to: Math.round(r.after[c.metric]) })}</p>
        <ol class="clues">${c.suspects.map((u, i) => `<li><b>${t('clue', { n: i + 1 })}</b>${clue(u)}</li>`).join('')}</ol><p class="small">${t('detectiveText')}</p>
        <div class="stack">${c.list.map((u) => `<button class="choice" data-act="accuse" data-k="${u}"><b>${name(u)}</b></button>`).join('')}</div>`;
    }
    return `<h2 tabindex="-1">${t('predict')}</h2><p><b>${t('predictAsk', { year: year(r.turn).to, metric: t(app.ask) })}</b></p>
      <div class="stack">${['up', 'same', 'down'].map((k) => `<button class="choice" data-act="predict" data-k="${k}"><b>${t(k)}</b></button>`).join('')}</div><p class="small">${t('predictText')}</p>`;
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
    const rows = engine.METRICS.map((k) => {
      const d = r.after[k] - r.before[k], moved = Math.round(r.after[k]) !== Math.round(r.before[k]);
      return `<div class="change"><span>${t(k)}</span><b class="${!moved ? '' : d > 0 ? 'good' : 'poor'}">${show(k, r.before[k])} → ${show(k, r.after[k])}</b>${moved && mainCause(r, k) ? `<small>${t('mostly', { cause: mainCause(r, k) })}</small>` : ''}</div>`;
    }).join('');
    return `<h2 tabindex="-1">${t('results', y)}</h2>${verdict}<p>${t(`ev_${r.event}_${mood}`)}</p>
      ${r.opened.length ? `<p>${t('opened', { list: r.opened.map((id) => t(id)).join(', ') })}</p>` : ''}
      ${r.newLinks.map((l) => `<div class="link"><h3>${t('link')}</h3><p>${t('link_' + l)}</p></div>`).join('')}
      ${r.newLinks.length ? `<p class="small">${t('linkCount', { n: g.links.length })}</p>` : ''}
      ${r.promise === null ? '' : `<p class="verdict ${r.promise ? '' : 'no'}">${t(r.promise ? 'promiseKept' : 'promiseBroken')}</p>`}
      <div>${rows}</div>${nomin(app.line, y.age)}
      ${r.forced ? `<p><b>${t('forced', { n: r.forced })}</b></p>` : ''}
      ${g.turn < engine.LAST ? `<p>${t('nextBudget', { n: g.coins - g.saved })}${r.interest ? ' ' + t('afterInterest', { n: r.interest }) : ''}</p>${btn('next', t('nextTurn', { year: year(g.turn).from }))}` : btn('end', t('toEnd'))}`;
  },

  end() {
    const g = app.game, s = engine.score(g), first = { ...ECONOMICS.start, ...FACTORIES.start };
    const band = s.total >= 600 ? 'endHigh' : s.total >= 350 ? 'endMid' : 'endLow', goal = ECONOMICS.incomeGoal;
    return `<h2 tabindex="-1">${t('endTitle')}</h2><div class="score"><b>${s.total}</b><span>${t('points')}</span></div><p><b>${t(band)}</b></p>
      <h3>${t('whyScore')}</h3><ol class="why"><li>${t('score1', { best: t(s.best) })}</li><li>${t('score2', { worst: t(s.worst) })}</li><li>${t(s.debt ? 'score3debt' : 'score3', { think: s.think, debt: s.debt })}</li></ol>
      ${nomin(app.line, 33)}
      <hr><h3>${t('goalTitle')}</h3><div><div class="goal"><i style="width:${Math.min(100, g.m.income / goal * 100)}%"></i><i style="width:${first.income / goal * 100}%"></i></div><p>${t('goalText', { goal: money(goal), you: money(g.m.income), start: money(first.income) })}</p>${sourceLine('goal')}</div>
      <hr><h3>${t('fromTo')}</h3><div>${engine.METRICS.map((k) => `<div class="change"><span>${t(k)}</span><b class="${g.m[k] >= first[k] ? 'good' : 'poor'}">${show(k, first[k])} → ${show(k, g.m[k])}</b></div>`).join('')}
      <div class="change"><span>${t('linksFound')}</span><b>${g.links.length}/10</b></div></div>
      ${btn('again', t('again'))}${btn('about', t('numbers'), 'big alt')}<p class="small">${t('modelNote')}</p>`;
  },
};

function render(focus) {
  const g = app.game, turn = Math.min(g.turn, engine.LAST - 1);
  document.documentElement.lang = prefs.lang;
  document.documentElement.classList.toggle('still', prefs.still);
  $('lang').textContent = prefs.lang === 'en' ? 'Монгол' : 'English';
  $('lang').lang = prefs.lang === 'en' ? 'mn' : 'en';
  $('menu').textContent = t('menu');
  const at = app.step === 'think' || app.step === 'results' ? app.report.turn : turn;
  $('when').textContent = app.step === 'start' ? '' : app.step === 'end' ? '2050' : `${year(at).from}–${year(at).to}`;
  $('when').title = t('turnOf', { n: at + 1 });
  $('map').setAttribute('aria-label', t('mapLabel'));
  $('panel').innerHTML = screens[app.step]();
  meters();
  // While the player is predicting, the map waits too.
  if (app.step === 'invest') app.mapState = { m: g.m, level: g.level, building: [...g.building, ...app.picks.map((id) => ({ id }))] };
  updateMap(app.step === 'think' ? app.mapState : g, engine);
  if (focus) {
    $('panel').classList.remove('enter'); void $('panel').offsetWidth; $('panel').classList.add('enter');
    scrollTo(0, 0); $('panel').scrollTop = 0;
    const h = $('panel').querySelector('h2'); (h || $('panel')).focus({ preventScroll: true });
  }
  store.set({ app, prefs });
}
// Redraw after a small change, without losing the player's place on the screen.
function redraw(selector) {
  const top = $('panel').scrollTop, open = [...$('panel').querySelectorAll('details')].map((d) => d.open);
  render(false);
  $('panel').querySelectorAll('details').forEach((d, i) => { d.open = !!open[i]; });
  $('panel').scrollTop = top;
  const el = selector && $('panel').querySelector(selector);
  if (el) (el.disabled ? $('panel') : el).focus({ preventScroll: true });
}
function go(step, notes = [440, 587]) { app.step = step; beep(notes); render(true); }

function sheet(html) {
  $('sheet').innerHTML = `<div class="stack">${html}${btn('close', t('close'), 'big alt')}</div>`;
  if (!$('sheet').open) $('sheet').showModal();
  $('sheet').scrollTop = 0;
}
const menuSheet = () => sheet(`<h2>${t('menu')}</h2>${btn('sound', `${t('sound')}: ${t(prefs.sound ? 'on' : 'off')}`, 'pill')}${btn('still', `${t('motion')}: ${t(prefs.still ? 'on' : 'off')}`, 'pill')}${btn('about', t('numbers'), 'pill')}${app.step === 'start' ? '' : btn('again', t('restart'), 'pill')}`);

// ---------- What the buttons do ----------
const act = {
  lang() { prefs.lang = prefs.lang === 'en' ? 'mn' : 'en'; redraw(); },
  menu: menuSheet,
  close() { $('sheet').close(); },
  sound() { prefs.sound = !prefs.sound; beep([523, 659, 784]); store.set({ app, prefs }); menuSheet(); },
  still() { prefs.still = !prefs.still; redraw(); menuSheet(); moveTrains(); },
  metric(d) { sheet(`<h2>${t(d.k)}</h2><p>${t(d.k + 'Help')}</p>`); },
  about() {
    sheet(`<h2>${t('numbers')}</h2><p>${t('aboutText')}</p><p>${t('aboutRules')}</p><p>${t('aboutMining')}</p><h3>${t('realNumbers')}</h3>
      <ul class="sources">${Object.keys(SOURCES).map((id) => `<li>${t('src_' + id)}<br>${sourceLine(id)}</li>`).join('')}</ul>`);
  },
  begin() { app = fresh(); app.game = engine.newGame(Math.floor(Math.random() * 1e9)); go('promise'); },
  again() { $('sheet').close(); app = fresh(); go('start'); },
  promise(d) { app.game.promise = d.k; go('news'); },
  event(d) { app.game = engine.chooseEvent(app.game, +d.i); app.game.saved = Math.min(app.game.saved || 0, app.game.coins); app.picks = []; app.borrow = 0; go('invest'); },
  pick(d) { const i = app.picks.indexOf(d.k); if (i < 0) app.picks.push(d.k); else app.picks.splice(i, 1); beep([i < 0 ? 523 : 392]); redraw(`[data-act=pick][data-k=${d.k}]`); },
  borrow() { app.borrow += 2; redraw('[data-act=borrow]'); },
  repay() { app.borrow -= Math.min(2, app.game.debt + app.borrow); redraw('[data-act=repay]'); },
  build() {
    const old = app.game, spend = app.picks.reduce((a, id) => a + engine.costOf(old, id), 0), left = old.coins + app.borrow - spend;
    if (left < 0) return;
    const { state, report } = engine.resolve(old, app.picks, app.borrow);
    state.saved = Math.min(left, state.coins);
    app.before = old.m; app.report = report; app.game = state; app.answer = null;
    app.ask = engine.question(old);
    app.kase = report.turn >= 2 && !state.detectiveDone ? engine.detective(state, report) : null;
    if (app.kase) { state.detectiveDone = true; app.kase.list = app.kase.suspects.slice().sort(); }
    const n = nominNext(state, report); app.line = n.line; state.abroad = n.abroad;
    app.picks = []; app.borrow = 0;
    go('think');
  },
  predict(d) { answer(d.k === engine.direction(app.report, app.ask)); },
  accuse(d) { answer(d.k === app.kase.cause); },
  next() { go('news'); },
  end() { go('end', [523, 659, 784, 1047]); },
};
function answer(ok) { app.answer = { ok }; if (ok) app.game.think += 20; go('results', ok ? [523, 659, 784] : [330, 294]); }

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (b && !b.disabled) act[b.dataset.act](b.dataset);
  else if (e.target === $('sheet')) $('sheet').close();
});

// ---------- Trains ----------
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

$('mapbox').innerHTML = mapSvg();
render(false);
moveTrains();
