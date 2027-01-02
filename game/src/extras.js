// THE EXTRA PARTS: the simple start, the short moments between turns, the ending, the collection,
// class battles, and watching a game again. The rules for them are in country/mongolia-moments.js.
// ui.js puts these screens and buttons together with the others.

// ---------- Kept on this device ----------
// Works without storage too: then it lasts until the page is closed.
const keeper = (key, empty) => {
  let now = null;
  return {
    get() { if (!now) { try { now = { ...empty(), ...JSON.parse(localStorage.getItem(key)) }; } catch { now = empty(); } } return now; },
    set(v) { now = v; try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* fine */ } },
  };
};
const book = keeper('nextgolia-book', () => ({ endings: [], animals: [], calls: [], chains: [], nomin: [], best: {}, daily: {}, last: null }));
const turns = keeper('nextgolia-turns', () => ({ seed: 0, mode: '', level: '', list: [] })); // the country at the start of every turn of this game
const note = (kind, ids) => { const b = book.get(), add = ids.filter((x) => !b[kind].includes(x)); if (add.length) book.set({ ...b, [kind]: [...b[kind], ...add] }); return add.length > 0; };
const FINDS = ['endings', 'animals', 'calls'];
const foundCount = () => FINDS.reduce((n, k) => n + book.get()[k].length, foundNomin()), findable = () => FINDS.reduce((n, k) => n + Object.keys(MOMENTS[k]).length, allNomin());
const chainKeys = () => Object.keys(TEXT).filter((k) => /^(ch_|pair_)/.test(k));
function saveTurn() {
  const g = app.game, old = turns.get(), same = old.seed === g.seed && old.mode === app.mode && old.level === app.level;
  turns.set({ seed: g.seed, mode: app.mode, level: app.level, list: [...(same ? old.list.slice(0, g.turn) : []), { game: g, letter: app.letter }] });
}
const savedTurns = () => { const s = turns.get(); return s.seed === app.game.seed && s.mode === app.mode && s.level === app.level && s.list.length === engine.LAST + 1 ? s.list : null; };

// ---------- One main score ----------
const points = (g = app.game) => engine.score(g).total, outOf = () => (app.mode === 'vision' ? 47 : 100);
// Always in view: how close the country is to Vision 2050.
const ofAll = (n) => (app.mode === 'vision' ? `${n}/47` : `${n}%`);
function climb() {
  if (['start', 'brief', 'end'].includes(app.step)) return '';
  const n = points(), d = app.step === 'results' && app.was !== null ? n - app.was : 0;
  return `<button class="climb" data-act="goals" aria-label="${t('climbTitle')}: ${ofAll(n)}" style="--w:${Math.min(100, n / outOf() * 100)}%"><span>${t('climb')}</span><b>${n}${app.mode === 'vision' ? '' : '%'}</b>${app.mode === 'vision' ? '<small>/47</small>' : ''}${d ? `<i class="${d > 0 ? 'good' : 'poor'}">${signed(d)}</i>` : ''}<u></u></button>`;
}

// ---------- Projects sorted by what you want to fix ----------
const FIXES = { income: 'money', jobs: 'work', air: 'air', skills: 'knowhow', grass: 'grass', power: 'power' };
const helpsFix = (k) => (k === 'power' ? Object.keys(engine.PROJECTS).filter((id) => known(id) && (engine.PROJECTS[id].power > 0 || id === 'grid')) : raises(k));
const firstFix = () => (app.mode === 'learn' ? 'all' : hints() ? 'for' : 'all');
// One idea at a time, with the projects that would help.
function ideas(sum) {
  const list = advice(), i = (app.idea || 0) % list.length, [text, ids] = list[i];
  const row = suggest(ids) || shelf(Object.keys(engine.PROJECTS).filter(known), sum), more = `<li><button class="thumb another" data-act="idea">${sign('advice')}<b>${t('otherIdea')}</b></button></li>`;
  return `<p class="idea">${text}</p>${list.length > 1 ? row.replace(/<\/ul>$/, `${more}</ul>`) : row}`;
}
const fixTab = (k, name, icon, now) => `<button data-act="fix" data-k="${k}" aria-pressed="${k === now}">${sign(icon)}${name}</button>`;
function fixes(sum) {
  const all = Object.keys(engine.PROJECTS).filter(known);
  if (app.mode === 'learn' && app.game.turn < 1) return shelf(all, sum);
  const now = app.fix || firstFix(), ids = Object.keys(FIXES).filter((k) => knows(k) || k === 'air');
  return `<div class="tabs fixes" role="group" aria-label="${t('fixAsk')}">${fixTab('for', t('fix_for'), 'advice', now)}${ids.map((k) => fixTab(k, t(k), FIXES[k], now)).join('')}${fixTab('all', t('fix_all'), 'any', now)}</div>${now === 'for' ? ideas(sum) : shelf(now === 'all' ? all : helpsFix(now), sum)}`;
}

// ---------- The short moments between turns ----------
const anyOf = (list, seed) => { const r = engine.random(seed), out = list.slice(); for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
const callsOf = (g) => anyOf(Object.keys(MOMENTS.calls), g.seed * 7 + 1);
const clockRuns = () => !!prefs.clock;
function momentOf(g) {
  const kind = MOMENTS.when[app.mode][g.turn];
  if (!kind || g.met === g.turn) return null;
  if (kind === 'phone') return { kind, id: callsOf(g)[g.calls || 0], phase: 'story' };
  {
    const id = Object.keys(MOMENTS.seats)[(g.sat || 0) + (g.seed % 2) & 1], worst = engine.PLACES.filter((p) => p !== engine.CITY).sort((a, b) => g.land[a].grass - g.land[b].grass)[0];
    return { kind, id, at: id === 'herder' ? worst : engine.CITY, phase: 'day' };
  }
}
// The start of a turn: a moment if there is one, then what this turn is about (openTurnNow in numbers.js).
function enter() {
  saveTurn(); app.mo = momentOf(app.game);
  if (app.mo) go('moment', { phone: 'phone', seat: 'crew' }[app.mo.kind]); else openTurnNow();
}
const give = (x) => { app.game = engine.gift(app.game, x); };
// Who liked it and who didn't, without numbers.
const felt = ({ mood = {}, coins = 0 }) => { const list = [...Object.entries(mood).map(([k, n]) => `<li class="${n > 0 ? 'yes' : 'no'}">${face(n > 0 ? 90 : 10)}${t('p_' + k)}</li>`), ...(coins ? [`<li class="${coins > 0 ? 'yes' : 'no'}">${cash(coins, true)}</li>`] : [])]; return list.length ? `<ul class="facts felt">${list.join('')}</ul>` : ''; };

// The ending of a text's name when another line fits the country better.
const another = (x, k, g, at) => { const hit = ((x.words || {})[k] || []).find(([c]) => engine.holds(g, c, at || engine.CITY)); return hit ? '_' + hit[1] : ''; };
const momentScreens = {
  phone() {
    const m = app.mo, g = app.game, c = MOMENTS.calls[m.id], over = `${t('phoneRings')} · ${year(g.turn).from}`, title = t('ph_' + m.id);
    if (m.phase === 'done') return say(title, over) + dock(`<div class="result ${m.how === 'c' ? 'good' : 'plain'}"><h3>${t(`ph_${m.id}_${m.how}`)}</h3><p>${m.slow ? `<b>${t('phoneSlow')}</b> ` : ''}${t(`ph_${m.id}_${m.how}_r${another(c, m.how, g)}`)}</p>${felt(c.ways[m.how])}${c.ways[m.how].later ? `<p class="small">${t('phoneLater')}</p>` : ''}</div>`, '', btn('leave', t('goOnGame')));
    if (m.phase === 'story') return say(title, over, '', 'loud') + dock(`<div class="stack"><p class="lead">${t(`ph_${m.id}_t`)}</p><p class="small">${t(clockRuns() ? 'phoneText' : 'phoneTextNo', { n: MOMENTS.seconds })}</p></div>`, '', btn('clock', t(clockRuns() ? 'clockOn' : 'clockOff'), 'pill') + btn('phoneAsk', t('phoneReady')));
    const card = (k) => { const w = c.ways[k], ok = k !== 'c' || engine.holds(g, c.c, engine.CITY), poor = g.coins + (w.coins || 0) < 0; return `<li><button class="way ${k === 'c' && ok ? 'gift' : ''}" data-act="phoneSay" data-k="${k}" ${ok && !poor ? '' : 'disabled'}><b>${t(`ph_${m.id}_${k}`)}</b>${k === 'c' ? `<span class="only"><em>${t(ok ? 'phoneBoth' : 'phoneOnly')}</em> ${ok ? '' : need(c.c, engine.CITY)}</span>` : ''}${w.coins ? `<span class="meta"><span class="tagc">${cash(w.coins, true)}</span></span>` : ''}</button></li>`; };
    return say(title, over) + dock(`${clockRuns() ? '<div class="clock" id="clock"><u></u></div>' : ''}<p>${t(`ph_${m.id}_t`)}</p><ul class="ways three">${['a', 'b', 'c'].map(card).join('')}</ul>`, 'tall');
  },
  seat() {
    const m = app.mo, g = app.game, S = MOMENTS.seats[m.id], over = t('seatOver', { place: t(m.at), year: year(g.turn).from }), good = (k) => S.scenes[k].every((c) => engine.holds(g, c, m.at));
    if (m.phase === 'done') return say(t('wish_' + m.how), over) + dock(`<div class="result ${m.hit ? 'good' : 'plain'}"><p>${t(m.hit ? 'seatRight' : m.calm ? 'seatFine' : 'seatWrong')}</p>${felt({ mood: { [S.who]: 1 } })}</div>`, '', btn('leave', t('goOnGame')));
    return say(t('seatTitle_' + m.id), over) + dock(`<div class="stack"><p class="small">${t('seatText')}</p><ol class="day">${Object.keys(S.scenes).map((k, i) => `<li style="--n:${i * 4}"><b>${t('sc_' + k)}</b><p>${t(`sc_${k}_${good(k) ? 'ok' + another(S, k, g, m.at) : 'no'}`)}</p></li>`).join('')}</ol></div><div class="stack"><h3>${t('seatWish')}</h3><div class="stack wishes">${Object.keys(S.scenes).map((k) => `<button class="pickone" data-act="wishFor" data-k="${k}"><b>${t('wish_' + k)}</b></button>`).join('')}</div>${btn('leave', t('seatSkip'), 'pill')}</div>`, 'two tall');
  },
  room() {
    const m = app.mo, name = t(m.b.id), n = m.marks.filter((x) => ['right', 'honest'].includes(x)).length, last = m.marks.at(-1);
    const answer = (x, i) => `<li class="result ${['right', 'honest'].includes(x) ? 'good' : 'poor'}"><h3>${t('room_who_' + MOMENTS.room.asks[m.asks[i]].who)}: ${t('room_' + m.asks[i])}</h3><p>${t('room_' + x)}</p></li>`;
    if (m.marks.length === m.asks.length) return say(n ? t('roomResult', { n }) : t('roomNone'), name) + dock(`<ul class="results">${m.marks.map(answer).join('')}</ul>`, '', btn('leaveRoom', t('roomStart')));
    const ask = m.asks[m.marks.length], [up, down] = prosOf(m.b.id), deal = m.b.who ? Object.entries(m.b.who).map(([r, k]) => `<li><b>${t('row_' + r)}</b> ${t(`${r}_${k}`, { land: t('land_' + engine.company(app.game, m.b.id, m.b.at)[1]) })}</li>`).join('') : '';
    return say(t('roomTitle'), `${name} · ${t('roomAsk', { n: m.marks.length + 1 })}`) + dock(`<div class="stack">${last ? `<ul class="results">${answer(last, m.marks.length - 1)}</ul>` : `<p>${t('roomText', { name })}</p>`}<div class="asker"><div><b>${t('room_who_' + MOMENTS.room.asks[ask].who)}</b><p class="lead">${t('quote', { x: t('room_' + ask) })}</p></div></div><div class="pair">${btn('roomSay', t('roomYes'), 'big', 'data-k="yes"')}${btn('roomSay', t('roomNo'), 'big alt', 'data-k="no"')}</div></div>
      <div class="paper"><h3>${t('roomFacts')}</h3><ul class="pros">${up.length ? `<li class="yes"><b>${t('helpsWith')}</b> ${list(up)}</li>` : ''}${down.length ? `<li class="no"><b>${t('hurtsWith')}</b> ${list(down)}</li>` : ''}${deal}<li><b>${t('power')}</b> ${watts(m.spare)}</li></ul></div>`, 'two');
  },
};
// What a project helps and what it costs, in words.
function prosOf(id) {
  const p = engine.PROJECTS[id], f = { ...p.fx }, up = [], down = [], name = (k) => t(k === 'growth' ? 'income' : k);
  if (p.covers) f.air = 1; if (p.herd < 0 || p.graze > 0) f.grass = 1; if (p.herd > 0 || p.graze < 0) f.grass = -1;
  if (p.coins) up.push(t('coinsWord')); if (p.power > 0) up.push(t('makesPower', { n: watts(p.power) }));
  for (const k in f) if (Math.abs(f[k]) >= 0.5) (f[k] > 0 ? up : down).push(name(k));
  if (p.power < 0) down.push(t('usesPower', { n: watts(-p.power) })); if (p.crew) down.push(t(p.crew > 1 ? 'workersNeeded' : 'workersNeeded1', { n: p.crew }));
  return [up, down];
}
// A new big project in the plan: three people want to know something first.
function roomFor() {
  const g = app.game, R = MOMENTS.room, b = app.plan.builds.find((x) => !x.up && !x.swap && !x.buyout && engine.PROJECTS[x.id].big);
  if (!b || (g.rooms || 0) >= R.most || g.roomAt === g.turn || app.mode === 'learn') return null;
  const p = engine.PROJECTS[b.id], spare = sums().power, truth = (k) => !!R.asks[k].truth(p, b, spare);
  const fair = Object.keys(R.asks).filter((k) => (k !== 'power' || p.power < 0) && (k !== 'stay' || (b.who && b.who.pay))), mix = anyOf(fair, g.seed + g.turn * 31), no = mix.find((k) => !truth(k)), yes = mix.find(truth);
  const asks = anyOf([...new Set([no, yes, ...mix].filter(Boolean))].slice(0, 3), g.seed + g.turn);
  return { kind: 'room', b, asks, truth: asks.map(truth), marks: [], spare };
}

// The clock of the red phone. It waits while a page is open on top.
let ticking = 0;
function startClock() {
  clearInterval(ticking);
  if (app.step !== 'moment' || app.mo.phase !== 'ask' || app.mo.kind !== 'phone' || !clockRuns()) return;
  let left = MOMENTS.seconds, last = performance.now();
  ticking = setInterval(() => {
    const bar = $('clock'), now = performance.now(), dt = Math.min(0.5, (now - last) / 1000); last = now;
    if (!bar || app.step !== 'moment') return clearInterval(ticking);
    if ($('sheet').open || document.hidden) return;
    left -= dt; bar.style.setProperty('--w', Math.max(0, left / MOMENTS.seconds * 100) + '%'); bar.classList.toggle('late', left < 5);
    if (left <= 0) { clearInterval(ticking); const w = MOMENTS.calls[app.mo.id].ways; act.phoneSay({ k: app.game.coins + (w.b.coins || 0) >= 0 ? 'b' : 'a', slow: true }); }
  }, 100);
}

// ---------- Wild animals ----------
const animalsNow = (g) => Object.keys(MOMENTS.animals).filter((k) => MOMENTS.animals[k].if.every((c) => engine.holds(g, c)));
const PAW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 11q5 3 5 7 0 3-5 2-5 1-5-2 0-4 5-7z"/><circle cx="5.500" cy="11" r="2.300"/><circle cx="9.500" cy="6" r="2.400"/><circle cx="14.500" cy="6" r="2.400"/><circle cx="18.500" cy="11" r="2.300"/></svg>';
const animalPic = (k, off) => `<span class="pic ${off ? 'dark' : ''}">${world && world.pictures['wild_' + k] ? `<img src="${world.pictures['wild_' + k]}" alt="">` : PAW}</span>`;

// ---------- The ending ----------
function theEnding(g) {
  const s = engine.score(g), live = engine.live(g), share = engine.influence(g), herd = (x) => engine.PLACES.reduce((n, p) => n + x.land[p].herd, 0), first = engine.newGame(g.seed);
  const x = { part: s.total / outOf(), m: g.m, debt: g.debt + g.soft, built: (ids) => live.filter((b) => ids.includes(b.id)).length, left: engine.PLACES.filter((p) => p !== engine.CITY && g.land[p].people < first.land[p].people).length, herd: herd(g) / herd(first), share: Math.max(...engine.PARTNERS.map((p) => share[p])), fast: g.history.filter((h) => h.plan.speed === 'fast').length / engine.LAST };
  const id = Object.keys(MOMENTS.endings).find((k) => MOMENTS.endings[k](x));
  return { id };
}
// Runs once, when the last year is over.
function finish() {
  const g = app.game, end = theEnding(g), n = points(g), slot = app.mode + '_' + app.level, b = book.get();
  saveTurn(); app.fin = { ...end, fresh: note('endings', [end.id]), freshLife: !!herEnd() && note('nomin', [herEnd().end]) }; note('chains', g.links);
  const c = book.get(), next = { ...c, last: { mode: app.mode === 'learn' ? 'full' : app.mode, level: app.level } };
  if (!app.rewound) { next.best = { ...c.best, [slot]: Math.max(b.best[slot] || 0, n) }; if (app.daily) next.daily = { [app.daily]: Math.max(b.daily[app.daily] || 0, n) }; }
  book.set(next); app.page = app.battle ? 'score' : 'paper';
}
const PAGES = ['paper', 'score', 'story', 'what'];
let snap = { of: null, url: '' }; // the photo of the finished country
const photo = () => { if (!world) return ''; if (snap.of !== app.game) { try { paintCountry(); snap = { of: app.game, url: world.photo(1000, 560).toDataURL('image/jpeg', 0.86) }; } catch { snap = { of: app.game, url: '' }; } } return snap.url; };
const endPages = {
  story: () => `<p class="small">${t('storyText')}</p>${storyList(app.game)}`,
  paper() {
    const g = app.game, f = app.fin, s = engine.score(g), order = Object.entries(s.goals).sort((a, b) => b[1] - a[1]), url = photo();
    return `<article class="news50"><header><b>${t('paperName')}</b><span>2050.12.31</span></header><h3>${t('end_' + f.id)}</h3><p class="stand">${t(`end_${f.id}_t`)}</p>${url ? `<img class="shot" src="${url}" alt="">` : ''}
        <p><b>${t('np_best')}</b> ${t('g_' + order[0][0])}. <b>${t('np_todo')}</b> ${t('g_' + order.at(-1)[0])}.</p>${becoming(g).length ? `<p><b>${t('np_became')}</b> ${list(becoming(g).map((k) => t('road_' + k)))}</p>` : ''}</article>
      <div class="stack">${f.fresh ? `<p class="verdict">${t('endNew')}</p>` : ''}${nominFinal()}<div class="pair">${btn('picture', t('savePicture'), 'pill')}${savedTurns() ? btn('replay', t('replayButton'), 'pill') : ''}</div>${btn('book', `${sign('any')} ${t('bookButton')} · ${foundCount()}/${findable()}`, 'pill')}${Object.keys(g.facts).length ? btn('mine47', `${sign('people')} ${t('myDecisions')} ${Object.keys(g.facts).length}`, 'pill') : ''}</div>`;
  },
  score() {
    const vision = app.mode === 'vision', g = app.game, s = engine.score(g), first = { ...engine.eco.start, ...engine.fac.start }, goal = engine.eco.incomeGoal, part = s.total / outOf(), band = vision && s.total === s.of ? 'band_all' : part >= 0.85 ? 'band_top' : part >= 0.6 ? 'band_high' : part >= 0.35 ? 'band_mid' : 'band_low', kept = g.dates.filter(Boolean).length;
    return `<div class="stack"><p class="lead">${t(band)}</p><ol class="dates">${g.promise.map((c, i) => `<li class="${g.dates[i] ? 'yes' : 'no'}"><b>${engine.C.promise.years[i]}</b><span>${need(c)} ${g.dates[i] ? '✓' : '✗'}</span></li>`).join('')}</ol><p class="small">${t('datesKept', { n: kept })}</p><h3>${t('realTitle')}</h3>${realTable(true)}<p>${t('realEnd')}</p><h3>${t('goalsTitle')}</h3>${goalBars(g)}${vision ? btn('goals', t('objectivesTitle'), 'pill') : ''}</div>
      <div class="stack">${app.rewound ? `<p class="small">${t('rewound', { year: app.rewound })}</p>` : `<div class="paper"><h3>${t('battle')}</h3><p>${t('yourResult')}</p><p class="code">${resultCode(g)}</p><label class="codeline">${t('theirResult')} <input id="theirs" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="22"></label>${btn('compare', t('compare'), 'pill')}</div>`}
        <h3>${t('goalTitle')}</h3><div><p>${t('goalText', { goal: money(goal), you: money(g.m.income), start: money(first.income) })}</p>${sourceLine('goal')}<p>${t('goalSpeed', { you: speedOf(first.income, g.m.income, 24).toFixed(1), need: speedOf(first.income, goal, 24).toFixed(1) })}</p>${sourceLine('growth')}</div><p>${t('code')}: <b class="code">${g.seed}</b> · ${t('level_' + app.level)}</p></div>`;
  },
  what() {
    const old = savedTurns(), mine = onlyMining(), you = points(), bar = (name, n, cls) => `<li class="${cls}"><span>${name}</span><b>${ofAll(n)}</b><u style="--w:${n / outOf() * 100}%"></u></li>`;
    return `<div class="stack"><h3>${t('lookBack')}</h3><div id="back" class="stack">${looked.html || `<p class="small">${t('computerWait')}</p>`}</div></div>
      <div class="stack"><h3>${t('ghostTitle')}</h3><p>${t('ghostText', { n: ofAll(mine), you: ofAll(you) })}</p><ul class="goals versus">${bar(t('ghostYou'), you, 'mine')}${bar(t('ghostMine'), mine, 'them')}</ul></div>
      ${old ? `<div class="stack"><h3>${t('rewindTitle')}</h3><p class="small">${t('rewindText')}</p><div class="yearsgrid">${old.slice(0, -1).map((x, i) => `<button class="pill" data-act="rewind" data-k="${i}">${year(i).from}</button>`).join('')}</div></div>` : ''}`;
  },
};
// The same game, but the country only digs.
let ghost = { of: null, n: 0 };
function onlyMining() { const g = app.game; if (ghost.of !== g) { const s = engine.replay(g.seed, Array.from({ length: engine.LAST }, () => ({ choice: 0, speed: 'fast', builds: [], laws: [] }))); ghost = { of: g, n: engine.score(s).total }; } return ghost.n; }
let looked = { of: null, html: '', keep: '', change: '' }; // what lookBack found, for the page and the picture

// ---------- A picture to keep ----------
const cardFonts = async () => { if (document.fonts) await Promise.all(['800 40px Dawn', '600 30px Onest', '800 30px Onest'].map((q) => document.fonts.load(q, 'AбӨ').catch(() => 0))); };
const loadPicture = (url) => new Promise((done) => { if (!url) return done(null); const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = url; });
const logoPicture = () => 'data:image/svg+xml,' + encodeURIComponent(logo('p').replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="300"').replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"(.*?)xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, 'xmlns="http://www.w3.org/2000/svg"$1'));
// Writes a text in rows, at most `rows` of them, and gives back where the next one can start.
const pen = (x, W, pad) => (text, y, size, weight, color, { family = 'Onest', most = W - pad * 2, high = 1.2, left = pad, rows = 9 } = {}) => {
    x.fillStyle = color; const long = Math.max(...text.split(' ').map((w) => { x.font = `${weight} ${size}px ${family}`; return x.measureText(w).width; })); if (long > most) size = Math.floor(size * most / long);
    x.font = `${weight} ${size}px ${family}`; const out = ['']; for (const w of text.split(' ')) { const next = out.at(-1) ? `${out.at(-1)} ${w}` : w; if (out.at(-1) && x.measureText(next).width > most) out.push(w); else out[out.length - 1] = next; }
    if (out.length > rows) { out.length = rows; out[rows - 1] += '…'; }
    out.forEach((row) => { x.fillText(row, left, y); y += size * high; }); return y;
  };
// Shows a finished picture. Only some viewers may download from this page. The others press and hold the picture.
async function saveSheet(c, title, alt, name) {
  sheet(`<h2>${title}</h2><img class="card" src="${c.toDataURL('image/jpeg', 0.9)}" alt="${alt}"><p>${t('saveHow')}</p><div id="canSave"></div>`);
  const files = window.claude && window.claude.use ? await window.claude.use('downloads').catch(() => null) : null;
  if (!files || !$('canSave')) return;
  $('canSave').innerHTML = `<button class="big">${t('saveButton')}</button>`;
  $('canSave').firstChild.onclick = () => c.toBlob((b) => files.save({ filename: `${name}.jpg`, data: b }).catch(() => 0), 'image/jpeg', 0.92);
}
async function drawCard() {
  const c = document.createElement('canvas'), x = c.getContext('2d'), W = 1080, H = 1350, pad = 64, f = app.fin, n = points(); c.width = W; c.height = H;
  await cardFonts();
  const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0b1030'); bg.addColorStop(0.55, '#26309a'); bg.addColorStop(1, '#8a3a6a'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const [land, mark] = await Promise.all([loadPicture(photo()), loadPicture(logoPicture())]);
  const line = pen(x, W, pad);
  if (land) { x.drawImage(land, 0, 0, W, 605); const fade = x.createLinearGradient(0, 0, 0, 606); fade.addColorStop(0, '#0b1030cc'); fade.addColorStop(0.3, '#0b103000'); fade.addColorStop(0.72, '#1c236600'); fade.addColorStop(1, '#1c2366'); x.fillStyle = fade; x.fillRect(0, 0, W, 607); }
  if (mark) x.drawImage(mark, pad - 10, 34, 330, 330 * mark.height / mark.width);
  x.textAlign = 'right'; x.font = '700 30px Onest'; x.fillStyle = '#c3c8f2'; x.fillText('2027–2050', W - pad, 86); x.textAlign = 'left';
  let y = line(t('endYou'), 612, 30, 700, '#ffc93d'); y = line(t('end_' + f.id), y + 32, 68, 800, '#fff', { family: 'Dawn', high: 1.06 }); y = line(t(`end_${f.id}_t`), y - 10, 29, 550, '#e6e8ff', { high: 1.28 });
  y = Math.max(y + 78, 1010); const paint = x.createLinearGradient(pad, 0, 420, 0); ['#ff5a4d', '#ff8a3c', '#ffc93d'].forEach((k, i) => paint.addColorStop(i / 2, k)); x.font = '800 112px Dawn'; x.fillStyle = paint; x.fillText(ofAll(n), pad, y); const wide = x.measureText(ofAll(n)).width; line(`${t('climb')} · ${t('level_' + app.level)}`, y, 31, 700, '#c3c8f2', { left: pad + wide + 20 });
  y += 62; const half = (W - pad * 2) / 2 - 16; [[t('cardBest'), looked.keep, '#4bf2b8'], [t('cardWorst'), looked.change, '#ff9d92']].filter((q) => q[1]).forEach(([a, b, k], i) => { const left = pad + i * (half + 32); line(a, y, 24, 700, k, { most: half, left }); line(b, y + 32, 25, 600, '#fff', { most: half, left, rows: 3 }); });
  line(`${t('cardAsk')} ${t('code')}: ${app.game.seed}`, H - 76, 30, 800, '#ffc93d', { rows: 1 }); line(t('modelNote'), H - 34, 18, 500, '#c3c8f2', { rows: 1 });
  return c;
}

// ---------- Class battle: a result as sixteen letters, with no names in it ----------
const LETTERS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', MODES = ['learn', 'full', 'vision'];
const checksum = (n) => { let h = 7n; for (let x = n; x > 0n; x >>= 8n) h = (h * 31n + (x & 255n)) % 251n; return h; };
function resultCode(g) {
  const s = engine.score(g), fields = [[MODES.indexOf(app.mode), 2], [Object.keys(LEVELS).indexOf(app.level), 3], [g.seed, 17], [s.total, 10], ...Object.values(s.goals).map((v) => [Math.round(v / 100 * 15), 4]), [Object.keys(MOMENTS.endings).indexOf(app.fin.id), 4]];
  let n = 0n; for (const [v, bits] of fields) n = (n << BigInt(bits)) | BigInt(v);
  n = (n << 8n) | checksum(n);
  let out = ''; for (let i = 0; i < 16; i++) { out = LETTERS[Number(n & 31n)] + out; n >>= 5n; }
  return out.match(/.{4}/g).join('-');
}
function readCode(text) {
  const letters = text.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (letters.length !== 16 || [...letters].some((c) => !LETTERS.includes(c))) return null;
  let n = 0n; for (const c of letters) n = (n << 5n) | BigInt(LETTERS.indexOf(c));
  const check = n & 255n; n >>= 8n; if (checksum(n) !== check) return null;
  const take = (bits) => { const v = Number(n & ((1n << BigInt(bits)) - 1n)); n >>= BigInt(bits); return v; };
  const ending = Object.keys(MOMENTS.endings)[take(4)], goals = Array.from({ length: 9 }, () => Math.round(take(4) / 15 * 100)).reverse(), total = take(10), seed = take(17), level = Object.keys(LEVELS)[take(3)], mode = MODES[take(2)];
  return ending && level && mode ? { ending, goals, total, seed, level, mode } : null;
}

// ---------- Challenge of the day ----------
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };
const seedOf = (text) => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return 1 + (h % 99999); };

// ---------- The screens and buttons of this file ----------
const extraScreens = {
  start() {
    const b = book.get(), last = b.last, best = b.daily[today()], p = app.parked;
    // Three of the real goals, with today's real number next to each. Only wide screens have room for them.
    const plan = ['income', 'lifetime', 'poverty'].map((k) => `<li><span>${t('rl_' + k)}</span><b>${REAL[k].now}<i></i><em>${REAL[k].goal}</em></b><small>${SOURCES[REAL[k].from].year}<em>2050</em></small></li>`).join('');
    return `<div class="say free first"><div class="hero">${logo('h')}<span class="years">${$('when').textContent}</span></div><h1 tabindex="-1">${t('question').split(/(?<=\.) /).map((x) => `<span class="line">${words(x).replace(/\d{4}/g, '<span class="digits">$&</span>')}</span>`).join(' ')}</h1></div>
      ${dock(`${p ? '' : `<p class="lead">${t('introShort')}</p>`}${p ? btn('resume', t('goOn', { year: rulesFor(p.mode, p.level, p.game).eco.turns[Math.min(p.game.turn, rulesFor(p.mode, p.level, p.game).LAST - 1)].from }), 'big') : ''}
      <button class="big play ${p ? 'second' : ''}" data-act="${last ? 'more' : 'play'}"><b>${t(last ? 'playAnew' : 'play')}</b><small>${t(last ? 'playNewSub' : 'playFirst')}</small></button>
      <div class="links">${last ? '' : btn('more', t('skipGuide'), 'pill')}${btn('daily', best === undefined ? t('daily') : `${t('daily')}: ${best}%`, 'pill')}${last ? btn('book', t('bookButton'), 'pill') : ''}</div>
      <p class="small fine">${t('modelNote')} ${t('version')}.</p>`, 'begin')}<section class="realplan"><h2>${t('realTitle')}</h2><ul>${plan}</ul>${btn('realPage', t('realPage'), 'pill')}</section>`;
  },
  moment: () => momentScreens[app.mo.kind](),
  end() {
    if (!app.fin) finish();
    const vision = app.mode === 'vision', s = engine.score(app.game), page = app.page || 'paper';
    return `<div class="say free final"><p class="over">${t('endTitle')}</p><h2 tabindex="-1"><span class="total">${s.total}</span> <small>${vision ? t('ofObjectives', { all: s.of }) : t('points')}</small></h2></div>` + dock(`<div class="tabs pages">${PAGES.map((k) => `<button data-act="page" data-k="${k}" aria-pressed="${k === page}">${t('tab_' + k)}</button>`).join('')}</div><div class="page p-${page}">${endPages[page]()}</div><p class="small">${t('modelNote')}</p>`, 'last',
      `${btn('again', t('again'), 'pill')}${btn('same', t('sameAgain'))}`);
  },
};
const extraActs = {
  // The start
  play() { act.begin({ k: 'learn', level: 'easy' }); },
  resume() { app = { ...fresh(), ...app.parked, parked: null }; useMode(app.mode, app.level, app.game); fx.wipe(() => go(app.step)); },
  daily() { const day = today(); play('start'); startGame(seedOf(day), 'full', 'normal', { daily: day }); },
  // Setting up a game: where it begins, how long it is, and how hard.
  more(d) {
    const s = app.set = { start: '', mode: 'full', ...app.set }, y = $('sheet').scrollTop, card = (k) => `<button class="startcard" data-act="setStart" data-k="${k}" aria-pressed="${s.start === k}"><b>${t(k ? 'st_' + k : 'st_any')}</b><span>${t(k ? `st_${k}_s` : 'st_any_s')}</span></button>`;
    sheet(`<h2>${t('newGame')}</h2><h3>${t('startAsk')}</h3><div class="starts">${['', ...engine.STARTS].map(card).join('')}</div>
      <h3>${t('modeAsk')}</h3><div class="modes">${['full', 'vision', 'learn'].map((k) => `<button class="startcard" data-act="setMode" data-k="${k}" aria-pressed="${s.mode === k}"><b>${t('mode_' + k)}</b><span>${t(`mode_${k}_sub`)}</span></button>`).join('')}</div>
      ${s.mode === 'learn' ? '' : `<h3>${t('levelAsk')}</h3><div class="switch levels">${Object.keys(LEVELS).map((k) => `<button data-act="level" data-k="${k}" aria-pressed="${k === app.level}">${t('level_' + k)}</button>`).join('')}</div><p class="small about-level">${t(`level_${app.level}_text`)} ${s.mode === 'vision' && app.level !== 'easy' ? `${t(app.level === 'normal' ? 'visionNormal' : 'visionHard')} ` : ''}<b>${((x) => (s.mode === 'vision' ? t('levelTested47', { b: x[1], c: x[2] }) : t('levelTested', { a: x[0] })))(LEVELS[app.level].tested)}</b></p>`}
      <details><summary>${t('moreWays')}</summary><label class="codeline">${t('codeText')} <input id="codebox" inputmode="numeric" maxlength="5" size="5" placeholder="${t('code')}"></label>${btn('battle', `${t('battle')}. ${t('battleSub')}`, 'pill')}</details><div class="stick">${btn('beginSet', t('beginGame'))}</div>`, true);
    if (d && d.keep) $('sheet').scrollTop = y;
  },
  setStart(d) { app.set.start = d.k; play('pick'); act.more({ keep: true }); $('sheet').querySelector(`[data-act=setStart][data-k="${d.k}"]`).focus({ preventScroll: true }); },
  setMode(d) { app.set.mode = d.k; play('pick'); act.more({ keep: true }); $('sheet').querySelector(`[data-act=setMode][data-k="${d.k}"]`).focus({ preventScroll: true }); },
  beginSet() { act.begin({ k: app.set.mode, start: app.set.start }); },
  battle(d) {
    const code = d && d.new ? 1 + Math.floor(Math.random() * 99999) : '';
    sheet(`<h2>${t('battle')}</h2><ol class="how">${['a', 'b', 'c'].map((k) => `<li>${t('battleHow_' + k)}</li>`).join('')}</ol><p class="small">${t('battleNames')}</p><label class="codeline">${t('battleCode')} <input id="codebox" inputmode="numeric" maxlength="5" size="5" value="${code}"></label><div class="pair">${btn('battle', t('battleNew'), 'pill', 'data-new="1"')}${btn('battleGo', t('play'), 'big')}</div><p class="small">${t('playNext', { mode: t('mode_full'), level: t('level_normal') })}</p>`);
  },
  battleGo() { const n = parseInt($('codebox').value, 10); if (!(n > 0)) { $('codebox').focus(); return play('no'); } $('sheet').close(); play('start'); startGame(n % 100000, 'full', 'normal', { battle: true }); },
  compare() {
    const them = readCode($('theirs').value), g = app.game; if (!them) { play('no'); return sheet(`<h2>${t('theirResult')}</h2><p>${t('compareBad')}</p>`); }
    const s = engine.score(g), mine = Object.entries(s.goals), a = s.total - them.total, win = mine.filter(([, v], i) => v > them.goals[i] + 4).length, lose = mine.filter(([, v], i) => v < them.goals[i] - 4).length;
    play(a >= 0 ? 'all' : 'some');
    sheet(`<h2>${a ? t(a > 0 ? 'compareWin' : 'compareLose', { n: Math.abs(a) }) : t('compareTie')}</h2>${them.seed !== g.seed || them.mode !== app.mode || them.level !== app.level ? `<p class="stop">${t('compareOther')}</p>` : ''}<div class="pair duel"><p><small>${t('teamYou')}</small><b>${s.total}</b>${t('end_' + app.fin.id)}</p><p><small>${t('teamThem')}</small><b>${them.total}</b>${t('end_' + them.ending)}</p></div>
      <p>${t('compareGoals', { a: win, b: lose })}</p><ul class="goals versus">${mine.map(([k, v], i) => `<li class="mine"><span>${t('g_' + k)}</span><b>${v} : ${them.goals[i]}</b><u style="--w:${v}%"></u><u class="them" style="--w:${them.goals[i]}%"></u></li>`).join('')}</ul>`);
  },
  // The plan
  fix(d) { app.fix = d.k; app.idea = 0; redraw(`[data-act=fix][data-k=${d.k}]`); const on = $('panel').querySelector('.fixes [aria-pressed=true]'); on.scrollIntoView({ inline: 'center', block: 'nearest' }); const row = $('panel').querySelector('.shelf'); if (row) row.scrollLeft = 0; },
  idea() { app.idea = (app.idea || 0) + 1; redraw('[data-act=idea]'); },
  // The moments
  clock() { prefs.clock = !clockRuns(); redraw('[data-act=clock]'); },
  phoneAsk() { app.mo.phase = 'ask'; go('moment', 'tap'); },
  phoneSay(d) {
    const m = app.mo, w = MOMENTS.calls[m.id].ways[d.k];
    give({ ...w, id: m.id, how: d.k }); app.game.calls = (app.game.calls || 0) + 1; note('calls', [m.id]);
    app.mo = { ...m, phase: 'done', how: d.k, slow: !!d.slow }; app.game.met = app.game.turn; go('moment', d.slow ? 'no' : d.k === 'c' ? 'all' : 'some');
  },
  wishFor(d) {
    const m = app.mo, g = app.game, S = MOMENTS.seats[m.id], bad = Object.keys(S.scenes).filter((k) => !S.scenes[k].every((c) => engine.holds(g, c, m.at))), hit = bad.includes(d.k);
    give({ mood: { [S.who]: hit ? MOMENTS.wish.needed : MOMENTS.wish.nice } });
    app.game.met = app.game.turn; app.mo = { ...m, phase: 'done', how: d.k, hit, calm: !bad.length }; go('moment', hit ? 'right' : 'some');
  },
  leave() { const g = app.game, m = app.mo; if (!m || m.left) return; m.left = true; if (m.kind === 'seat') g.sat = (g.sat || 0) + 1; g.met = g.turn; fx.wipe(() => { app.mo = null; openTurnNow(); }); },
  roomSay(d) {
    const m = app.mo, truth = m.truth[m.marks.length], yes = d.k === 'yes', mark = yes ? (truth ? 'right' : 'lie') : truth ? 'shy' : 'honest';
    m.marks.push(mark); play({ right: 'right', honest: 'some', lie: 'no', shy: 'drop' }[mark]); render(true);
  },
  leaveRoom() {
    const m = app.mo, R = MOMENTS.room, mood = {}; m.marks.forEach((x, i) => { const who = R.asks[m.asks[i]].who; mood[who] = (mood[who] || 0) + R[x]; });
    // Parliament has already voted: a worse mood can't take back a plan that passed.
    const before = app.game; give({ mood }); if (engine.gov && !hallNow(app.plan).ok) app.game = before;
    app.game.rooms = (app.game.rooms || 0) + 1; app.game.roomAt = app.game.turn; app.mo = null; act.build();
  },
  // The end
  page(d) { app.page = d.k; play('open'); redraw(`[data-act=page][data-k=${d.k}]`); $('panel').querySelector('.in').scrollTop = 0; },
  async picture() { const c = await drawCard(); play('better'); saveSheet(c, t('savePicture'), `${t('end_' + app.fin.id)}, ${points()}`, `nextgolia-2050-${points()}`); },
  // The whole game once more, one turn after the other, on the map.
  replay() {
    const old = savedTurns(), el = $('years'); if (!old || !el.hidden) return;
    let i = 0, timer = 0; document.body.classList.add('racing'); el.hidden = false; play('ride');
    if (world) { world.inset(barTop(), 0); world.focus('all'); }
    const stop = () => { clearTimeout(timer); el.onclick = null; el.hidden = true; document.body.classList.remove('racing'); render(true); };
    const step = () => {
      if (i > engine.LAST) return stop();
      const g = old[i].game, did = i ? old[i].game.history[i - 1].plan.builds.filter((b) => !b.up && !b.swap && !b.buyout) : [], names = [...new Set(did.map((b) => placed(b.id, b.at)))];
      el.innerHTML = `<b>${i < engine.LAST ? year(i).from : 2050}</b><em>${names.join(' · ')}</em><span>${t('skip')}</span>`;
      if (world) { world.update(g, engine, null, Math.min(g.turn, engine.LAST - 1), null, null); world.animals(animalsNow(g)); } else updateMap(g, engine);
      meters(g.m); if (i && names.length) play('build'); i++; timer = setTimeout(step, i > engine.LAST ? 2600 : 1700);
    };
    el.onclick = stop; step();
  },
  // Back to the start of one turn. The game goes on from there.
  rewind(d) {
    const old = savedTurns(), i = +d.k; if (!old) return;
    const { mode, level } = app, x = JSON.parse(JSON.stringify(old[i]));
    app = { ...fresh(), mode, level, game: x.game, letter: x.letter, rewound: year(i).from }; play('ride'); fx.wipe(enter);
  },
  // The collection
  book() {
    const b = book.get(), sect = (k, html, n, all) => `<h3>${t('book_' + k)} <b class="count">${n}/${all}</b></h3>${html}`;
    const endings = Object.keys(MOMENTS.endings), beasts = Object.keys(MOMENTS.animals), calls = Object.keys(MOMENTS.calls), chains = chainKeys(), best = Object.entries(b.best).filter(([k]) => TEXT['mode_' + k.split('_')[0]]);
    sheet(`<h2>${t('bookButton')}</h2><p class="small">${t('bookText')}</p>${sect('endings', `<ul class="album">${endings.map((k) => `<li class="${b.endings.includes(k) ? 'got' : ''}">${b.endings.includes(k) ? `<b>${t('end_' + k)}</b>` : '?'}</li>`).join('')}</ul>`, b.endings.length, endings.length)}
      ${sect('nomin', btn('nominBook', t('nm_book'), 'pill'), foundNomin(), allNomin())}
      ${sect('animals', `<div class="album beasts">${beasts.map((k) => { const got = b.animals.includes(k); return `<button data-act="${got ? 'animal' : 'hint'}" data-k="${k}">${animalPic(k, !got)}<b>${got ? t('an_' + k) : '?'}</b></button>`; }).join('')}</div><p class="small">${t('animalGone')}</p>`, b.animals.length, beasts.length)}
      ${sect('calls', `<ul class="album">${calls.map((k) => `<li class="${b.calls.includes(k) ? 'got' : ''}">${b.calls.includes(k) ? `<b>${t('ph_' + k)}</b>` : '?'}</li>`).join('')}</ul>`, b.calls.length, calls.length)}
      ${sect('chains', `<div class="oreline"><u style="--w:${b.chains.length / chains.length * 100}%"></u></div>`, b.chains.length, chains.length)}
      ${best.length ? `<h3>${t('book_best')}</h3><ul class="bill">${best.map(([k, n]) => { const [m, l] = k.split('_'); return `<li><span>${t('mode_' + m)}, ${t('level_' + l).toLowerCase()}</span><b>${n}</b></li>`; }).join('')}</ul>` : ''}`);
  },
  hint() { play('no'); },
  animal(d) {
    const first = note('animals', [d.k]); if (first && !$('sheet').open) redraw(); play(first ? 'found' : 'open');
    sheet(`<div class="head">${animalPic(d.k)}<div>${first ? `<p class="over">${t('animalFound')} ${foundCount()}/${findable()}</p>` : ''}<h2>${t('an_' + d.k)}</h2></div></div><p class="lead">${t(`an_${d.k}_t`)}</p>${sourceLine(d.k)}${SOURCES[d.k + '2'] ? ` ${sourceLine(d.k + '2')}` : ''}<p>${t('animalWhy')}</p>`);
  },
};
