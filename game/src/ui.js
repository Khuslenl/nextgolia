// THE SCREENS. This connects the engine, the text and the map.
const engine = makeEngine(ECONOMICS, FACTORIES);
const SAVE = 'nextgolia-v1';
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
function meters(shown) {
  // While the player is predicting, the numbers still show the past.
  const now = shown || (app.step === 'think' ? app.before : app.game.m);
  const old = shown ? null : app.step === 'results' ? app.report.before : app.step === 'end' ? { ...ECONOMICS.start, ...FACTORIES.start } : null;
  $('meters').innerHTML = engine.METRICS.map((k) => {
    const v = now[k], w = k === 'income' ? Math.min(100, v / ECONOMICS.incomeGoal * 100) : v, pledge = app.game.promise === k && app.game.promiseKept === null;
    let d = '';
    if (old) {
      const diff = k === 'income' ? Math.round((v / old[k] - 1) * 100) : Math.round(v) - Math.round(old[k]);
      if (diff) d = `<i class="${diff > 0 ? 'good' : 'poor'}">${diff > 0 ? '+' : '−'}${Math.abs(diff)}${k === 'income' ? '%' : ''}</i>`;
    }
    return `<button class="meter ${k !== 'income' && v < 35 ? 'low' : ''}" data-act="metric" data-k="${k}"><b>${show(k, v)}</b>${d}<span>${t(k)}</span><u style="--w:${w}%">${pledge ? `<s style="left:${engine.PROMISES[k]}%" title="${t('promiseNow')}: ${engine.PROMISES[k]}"></s>` : ''}</u></button>`;
  }).join('');
}
const coin = '<svg class="coin" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9"/><path d="M10 5l5 5-5 5-5-5z"/></svg>';
function purse(g, left) {
  const p = engine.power(g, engine.levelsAfter(g, app.picks)), all = g.coins + app.borrow, debt = g.debt + app.borrow;
  return `<div class="purse"><p class="left" aria-live="polite"><b>${left}</b><span>${t('coinsLeft')}</span></p>
    <div class="coins" aria-hidden="true">${Array.from({ length: Math.min(all, 30) }, (_, i) => coin.replace('"coin"', `"coin ${i < left ? '' : 'spent'}"`)).join('')}</div>
    <p class="${p < 0 ? 'warn' : ''}"><b>${p < 0 ? '−' + -p : p}</b><span>${t('power')}</span></p><p class="${debt > ECONOMICS.tooMuchDebt ? 'warn' : ''}"><b>${debt}</b><span>${t('debt')}</span></p></div>`;
}
const arrows = (id) => {
  const fx = engine.PROJECTS[id].fx;
  const rows = Object.entries(fx).filter(([, v]) => Math.abs(v) >= 1).map(([k, v]) => {
    const size = Math.abs(v), n = k === 'growth' ? (size < 5 ? 1 : size < 12 ? 2 : 3) : size < 3 ? 1 : size < 7 ? 2 : 3;
    return [v > 0, `<li class="${v > 0 ? 'good' : 'poor'}"><i>${(v > 0 ? '▲' : '▼').repeat(n)}</i> ${t(k === 'growth' ? 'income' : k)}</li>`];
  });
  return rows.sort((a, b) => b[0] - a[0]).map((r) => r[1]).join('');
};
const sourceLine = (id) => {
  const s = SOURCES[id];
  return `<small>${cap(t(s.kind))}, ${s.year}. <a href="${s.url}" target="_blank" rel="noopener">${s.who}</a></small>`;
};
const FACTS = { cashmere: 'cashmere', copper: 'exports', meat: 'herd', wind: 'power', heating: 'smoke', schools: 'engineers', rail: 'railgoal', tourism: 'tourists', dzud: 'dzud', crash: 'exports', boom: 'exports', blackout: 'power', video: 'tourists' };
const nomin = (line, age) => `<div class="story">${nominArt(age)}<div><h3>${t('nominAge', { age })}</h3><p>${t(line)}</p></div></div>`;
// A headline in the sky, and the choices underground.
const words = (s) => s.split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');
const say = (title, over = '', under = '', cls = '') => `<div class="say ${cls}">${over ? `<p class="over">${over}</p>` : ''}<h2 tabindex="-1">${words(title)}</h2>${under}</div>`;
// The copper seam: five parts, one for each turn. It gets dug out as the years go by.
const seam = () => {
  const at = app.step === 'end' ? 5 : app.step === 'think' ? app.report.turn : app.game.turn;
  return `<ol class="seam" aria-label="${t('turnOf', { n: Math.min(5, at + 1) })}">${ECONOMICS.turns.map((y, i) => `<li class="${i < at ? 'dug' : i === at ? 'now' : ''}">${y.to}</li>`).join('')}</ol>`;
};
const dock = (html, cls = '', foot = '') => `<div class="dock ${cls}">${seam()}<div class="in">${html}</div>${foot ? `<div class="foot">${foot}</div>` : ''}</div>`;
const door = (act, attrs, title, sub = '', off = false, icon = '') => `<button class="door" data-act="${act}" ${attrs} ${off ? 'disabled' : ''}>${icon}<b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</button>`;
const ARROW = { up: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l16 17H26v17H14V20H4z"/></svg>', same: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 10h32v8H4zM4 23h32v8H4z"/></svg>', down: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 37L4 20h10V3h12v17h10z"/></svg>' };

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
  start: () => `<div class="say first"><h1 tabindex="-1">${words(t('question'))}</h1></div>
    ${dock(`<p class="lead">${t('intro')}</p><div class="story">${nominArt(10)}<p>${t('nominMeet')}</p></div><div class="go">${btn('begin', t('start'))}<p class="small">${t('modelNote')} ${t('version')}.</p></div>`, 'three')}`,

  promise: () => say(t('promiseTitle')) + dock(`<p>${t('promiseText')}</p><div class="doors">
    ${Object.entries(engine.PROMISES).map(([k, to]) => door('promise', `data-k="${k}"`, t('promise_' + k), t('promiseNeed', { metric: t(k), from: app.game.m[k], to }))).join('')}</div>`),

  news() {
    const g = app.game, e = engine.eventOf(g);
    return say(t('ev_' + e), `${t('news')}, ${year(g.turn).from}`, '', 'loud') + dock(`<div><p class="lead">${t('ev_' + e + '_text')}</p><p class="small">${t('fact_' + e)} ${sourceLine(FACTS[e])}</p></div><div class="doors">
      ${[0, 1].map((i) => door('event', `data-i="${i}"`, t(`ev_${e}_${i}`), engine.canChoose(g, i) ? t(`ev_${e}_${i}_sub`) : t('tooPoor'), !engine.canChoose(g, i))).join('')}</div>`, 'two');
  },

  invest() {
    const g = app.game, spend = app.picks.reduce((a, id) => a + engine.costOf(g, id), 0), left = g.coins + app.borrow - spend;
    const cards = Object.keys(engine.PROJECTS).map((id) => {
      const p = engine.PROJECTS[id], n = engine.total(g, id), on = app.picks.includes(id), cost = engine.costOf(g, id);
      const full = n >= engine.MAX_LEVEL, late = g.turn + p.delay >= engine.LAST;
      const off = full || late || (!on && (cost > left || app.picks.length >= engine.MAX_PICKS));
      const waiting = g.building.some((b) => b.id === id);
      const state = full ? t('builtTwice') : late ? t('tooLate') : [t('readyNow'), t('ready1'), t('ready2')][p.delay];
      return `<li class="card ${on ? 'picked' : ''} ${off ? 'off' : ''}"><button class="pick" data-act="pick" data-k="${id}" aria-pressed="${on}" ${off ? 'disabled' : ''}>
        <span class="pic">${world ? `<img src="${world.pictures[id]}" alt="">` : art(id)}</span><span class="price">${on ? '✓' : cost + coin}</span><h3>${t(id)}</h3></button>
        <ul class="fx">${arrows(id)}</ul><p class="meta">${p.power ? t(p.power > 0 ? 'makesPower' : 'usesPower', { n: Math.abs(p.power) }) + '. ' : ''}${state}.${n ? ` <b>${waiting ? t('coming') : t('built')}${n > 1 ? ' ×2' : ''}</b>` : ''}</p>
        <button class="info" data-act="info" data-k="${id}" aria-label="${t('details')}: ${t(id)}">${t('details')}</button></li>`;
    }).join('');
    const canBorrow = app.borrow + 2 <= ECONOMICS.borrowLimit;
    const canRepay = g.debt + app.borrow > 0 && left >= Math.min(2, g.debt + app.borrow);
    return say(t('invest'), '', `<p class="under">${t('investText')}</p>`, 'quiet') + dock(`${purse(g, left)}<ul class="cards">${cards}</ul>`, 'build', `${btn('borrow', t('borrow'), 'pill', canBorrow ? '' : 'disabled')}${btn('repay', t('repay'), 'pill', canRepay ? '' : 'disabled')}${btn('build', app.picks.length ? `${t('confirm')} ${app.picks.length}/3` : t('confirmNone'))}`);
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
    const rows = engine.METRICS.map((k) => {
      const d = r.after[k] - r.before[k], moved = Math.round(r.after[k]) !== Math.round(r.before[k]);
      return `<li class="${!moved ? '' : d > 0 ? 'good' : 'poor'}"><span>${t(k)}</span><b><s>${show(k, r.before[k])}</s> ${show(k, r.after[k])}</b>${moved && mainCause(r, k) ? `<small>${t('mostly', { cause: mainCause(r, k) })}</small>` : ''}</li>`;
    }).join('');
    return say(t('results', y), '', verdict) + dock(`<div class="stack">${nomin(app.line, y.age)}<p>${t(`ev_${r.event}_${mood}`)}${r.opened.length ? ' ' + t('opened', { list: r.opened.map((id) => t(id)).join(', ') }) + '.' : ''}</p>
      ${r.promise === null ? '' : `<p class="verdict ${r.promise ? '' : 'no'}">${t(r.promise ? 'promiseKept' : 'promiseBroken')}</p>`}${r.forced ? `<p><b>${t('forced', { n: r.forced })}</b></p>` : ''}</div>
      <ul class="changes">${rows}</ul>
      ${r.newLinks.length ? `<div class="link"><h3>${t('link')}</h3>${r.newLinks.map((l) => `<p>${t('link_' + l)}</p>`).join('')}<small>${t('linkCount', { n: g.links.length })}</small></div>` : ''}`, r.newLinks.length ? 'three' : 'two',
      g.turn < engine.LAST ? `<p>${t('nextBudget', { n: g.coins - g.saved })}${r.interest ? ' ' + t('afterInterest', { n: r.interest }) : ''}</p>${btn('next', t('nextTurn', { year: year(g.turn).from }))}` : btn('end', t('toEnd')));
  },

  end() {
    const g = app.game, s = engine.score(g), first = { ...ECONOMICS.start, ...FACTORIES.start };
    const band = s.total >= 650 ? 'endHigh' : s.total >= 380 ? 'endMid' : 'endLow', goal = ECONOMICS.incomeGoal;
    return `<div class="say final"><p class="over">${t('endTitle')}</p><h2 tabindex="-1"><span class="total">${s.total}</span> <small>${t('points')}</small></h2></div>` + dock(`<div class="stack"><p class="lead">${t(band)}</p>${nomin(app.line, 33)}</div>
      <div class="stack"><h3>${t('whyScore')}</h3><ol class="why"><li>${t('score1', { best: t(s.best) })}</li><li>${t('score2', { worst: t(s.worst) })}</li><li>${t(s.debt ? 'score3debt' : 'score3', { think: s.think, debt: s.debt })}</li></ol>
      <h3>${t('goalTitle')}</h3><div><div class="goal"><i style="width:${Math.min(100, g.m.income / goal * 100)}%"></i><i style="width:${first.income / goal * 100}%"></i></div><p>${t('goalText', { goal: money(goal), you: money(g.m.income), start: money(first.income) })}</p>${sourceLine('goal')}</div></div>
      <div class="stack"><h3>${t('fromTo')}</h3><ul class="changes">${engine.METRICS.map((k) => `<li class="${g.m[k] >= first[k] ? 'good' : 'poor'}"><span>${t(k)}</span><b><s>${show(k, first[k])}</s> ${show(k, g.m[k])}</b></li>`).join('')}</ul><p>${t('linksFound')}: <b>${g.links.length}/9</b></p><p class="small">${t('modelNote')}</p></div>`, 'three',
      `${btn('about', t('numbers'), 'pill')}${btn('again', t('again'))}`);
  },
};

// ---------- The country behind the screens ----------
const EVENT_VIEW = { dzud: 'steppe', crash: 'mine', boom: 'mine', blackout: 'city', video: 'camel' };
const mixHex = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
function paintCountry(view) {
  // While the player is predicting, the country waits too.
  const g = app.game, live = app.step === 'news' || app.step === 'invest' || app.step === 'think';
  if (app.step === 'invest') app.mapState = { m: g.m, level: g.level, building: [...g.building, ...app.picks.map((id) => ({ id }))], turn: g.turn, event: engine.eventOf(g) };
  const s = app.step === 'think' ? app.mapState : g, ev = !live ? null : app.step === 'think' ? s.event : engine.eventOf(g);
  // The sky shows how clean the air is, unless today's news takes over.
  const bad = Math.max(0, Math.min(1, (78 - s.m.air) / 62));
  const sky = { dzud: '#d3e2ec', blackout: '#141c3d', crash: '#98a2b0', boom: '#ffb63d' }[ev] || (bad < 0.5 ? mixHex('#46aef5', '#a5c3bd', bad * 2) : mixHex('#a5c3bd', '#cf9c58', bad * 2 - 1));
  const root = document.documentElement, grass = Math.max(0, Math.min(1, (s.m.grass - 15) / 60));
  root.style.setProperty('--sky', sky); root.style.setProperty('--turf', ev === 'dzud' ? '#ffffff' : grass < 0.5 ? mixHex('#b0743b', '#c2b045', grass * 2) : mixHex('#c2b045', '#79bb3a', grass * 2 - 1));
  root.classList.toggle('night', ev === 'blackout');
  document.querySelector('meta[name=theme-color]').content = sky;
  if (!world) return updateMap(s, engine);
  world.update(s, engine, ev, s.turn ?? g.turn);
  if (view) world.focus(view);
}
function measure(quick) {
  if (!world) return;
  const d = $('panel').querySelector('.dock'), s = $('panel').querySelector('.say'), wide = innerWidth >= 900;
  document.documentElement.style.setProperty('--haze', `${s ? Math.min(s.getBoundingClientRect().bottom + 40, innerHeight * 0.62) : 120}px`);
  world.inset(wide || !s ? $('top').offsetHeight * 0.6 : Math.min(s.getBoundingClientRect().bottom - 6, innerHeight * 0.5), d ? d.offsetHeight : 0, wide && app.step !== 'invest' ? innerWidth * (app.step === 'start' || app.step === 'end' ? 0.34 : 0.22) : 0, quick);
}
// The years race by over the country, then the results come up. Tap to skip.
let race = 0;
function playYears(done) {
  const r = app.report, y = year(r.turn), el = $('years'), n = y.to - y.from + 1, len = 2600;
  if (prefs.still) return done();
  document.body.classList.add('racing'); el.hidden = false; if (world) world.inset($('top').offsetHeight, 0);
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
  paintCountry(focus ? (app.step === 'news' ? EVENT_VIEW[engine.eventOf(g)] : app.step === 'end' ? 'end' : app.step === 'start' ? 'start' : 'all') : null);
  measure();
  if (focus) {
    $('panel').classList.remove('enter'); void $('panel').offsetWidth; $('panel').classList.add('enter');
    ($('panel').querySelector('h1,h2') || $('panel')).focus({ preventScroll: true });
  }
  store.set({ app, prefs });
}
// Redraw after a small change, without losing the player's place on the screen.
function redraw(selector) {
  const keep = ['.dock', '.cards'].map((q) => { const e = $('panel').querySelector(q); return [q, e ? e.scrollTop : 0, e ? e.scrollLeft : 0]; });
  $('panel').classList.remove('enter');
  render(false);
  keep.forEach(([q, y, x]) => { const e = $('panel').querySelector(q); if (e) { e.scrollTop = y; e.scrollLeft = x; } });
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
  still() { prefs.still = !prefs.still; redraw(); menuSheet(); if (world) world.still(prefs.still); else moveTrains(); },
  metric(d) { sheet(`<h2>${t(d.k)}</h2><p>${t(d.k + 'Help')}</p>`); },
  about() {
    sheet(`<h2>${t('numbers')}</h2><p>${t('aboutText')}</p><p>${t('aboutRules')}</p><p>${t('aboutMining')}</p><h3>${t('realNumbers')}</h3>
      <ul class="sources">${Object.keys(SOURCES).map((id) => `<li>${t('src_' + id)}<br>${sourceLine(id)}</li>`).join('')}</ul>`);
  },
  begin() { app = fresh(); app.game = engine.newGame(Math.floor(Math.random() * 1e9)); go('promise'); },
  again() { $('sheet').close(); app = fresh(); go('start'); },
  promise(d) { app.game.promise = d.k; go('news'); },
  event(d) { app.game = engine.chooseEvent(app.game, +d.i); app.game.saved = Math.min(app.game.saved || 0, app.game.coins); app.picks = []; app.borrow = 0; go('invest'); },
  pick(d) { const i = app.picks.indexOf(d.k); if (i < 0) app.picks.push(d.k); else app.picks.splice(i, 1); beep([i < 0 ? 523 : 392]); redraw(`[data-act=pick][data-k=${d.k}]`); if (world) world.focus(i < 0 ? `${d.k}-${engine.total(app.game, d.k)}` : 'all'); },
  info(d) { const id = d.k; sheet(`<h2>${t(id)}</h2><p>${t(id + '_text')}</p><ul class="fx">${arrows(id)}</ul><h3>${t('downside')}</h3><p>${t(id + '_down')}</p><h3>${t('realFact')}</h3><p>${t(id + '_fact')}</p>${sourceLine(FACTS[id])}`); },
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
function answer(ok) { app.answer = { ok }; if (ok) app.game.think += 20; app.step = 'results'; store.set({ app, prefs }); $('panel').innerHTML = ''; paintCountry('all'); beep(ok ? [523, 659, 784] : [330, 294]); playYears(() => render(true)); }

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (b && !b.disabled) act[b.dataset.act](b.dataset);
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

const canvas = $('land'), world = makeWorld(canvas);
if (world) { world.still(prefs.still); $('mapbox').remove(); } else { canvas.remove(); $('mapbox').innerHTML = mapSvg(); moveTrains(); }
render(true);
measure(true);
addEventListener('resize', () => measure());
if (document.fonts) document.fonts.ready.then(() => measure());
