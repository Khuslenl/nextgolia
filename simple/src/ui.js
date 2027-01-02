// THE SCREENS. One thing at a time: what happened, what you answer, what you build, the years go by, what changed.
const KEY = 'nextgolia-simple-2', FULL = 'https://claude.ai/artifact/5vbhMGUmno9FSLUuoDJX35';
const $ = (q) => document.querySelector(q);
const NUMBERS = ['income', 'life', 'land'];
// step: start, how, moment, plan, passed, last, end. past: the country at the beginning of every turn, to go back to.
const game = { step: 'start', s: fresh(), past: [], was: null, hit: null };
const prefs = { lang: 'mn', mute: false, still: matchMedia('(prefers-reduced-motion: reduce)').matches, seen: [], look: 0 };
let see = { tab: 'work', card: null, pick: null, put: null, sure: false }; // what is open on the screen right now; never saved
try { const old = JSON.parse(localStorage.getItem(KEY)); if (old) { Object.assign(prefs, old.prefs); if (old.game && old.game.step !== 'start' && old.game.s.built.every((b) => PROJECTS[b.id])) game.parked = old.game; } } catch { /* saving is not possible here */ }
const save = () => { const { parked, ...now } = game; try { localStorage.setItem(KEY, JSON.stringify({ prefs, game: game.step === 'start' ? parked : now })); } catch { /* keep playing */ } };
const t = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replace(`{${a}}`, b), TEXT[k][prefs.lang === 'mn' ? 1 : 0].replace(' [CHECK MN]', ''));
const link = (f) => `<a href="${f.url.replaceAll('&', '&amp;')}" target="_blank" rel="noopener">${t('source', { w: f.who })}</a>`;
const num = (n) => String(Math.round(n * 10) / 10).replace('-', '−');
const plus = (n) => (n > 0 ? '+' : '') + num(n);
const show = (k, v) => (k === 'income' ? '$' + Math.round(v).toLocaleString('en-US') : String(Math.round(v)));
const brief = (k, v) => (k === 'income' ? `$${(v / 1000).toFixed(1)}k` : String(Math.round(v)));
const big = (act, words, off = false, cls = '') => `<button class="big ${cls}" data-act="${act}" ${off ? 'disabled' : ''}>${words}</button>`;

// ---------- The parts of the full game: map, sound, effects ----------
const speaker = makeSpeaker(() => prefs.mute), play = speaker.play;
const fx = makeFx($('#fx'), () => prefs.still);
const world = makeWorld($('#land'), Math.max(0, (prefs.look || 0) - 1), (n) => { prefs.look = n; save(); });
if (world) world.still(prefs.still);
else { // no 3D on this device: a flat map with a mark for every project
  document.body.classList.add('flat');
  $('#world').innerHTML = `<svg viewBox="0 0 800 410" role="img"><path d="${LAND}"/><g id="marks"></g></svg>`;
}
const sided = matchMedia('(min-width:900px),(min-width:640px) and (max-height:480px)');
const builder = (id) => play(['coal', 'reservoir'].includes(id) ? 'build_power' : BUILD_SOUND[id] ? 'build_' + BUILD_SOUND[id] : 'build');
const VIEW = { start: 'start', how: 'all', plan: 'plan', passed: 'all', last: 'all', end: 'end' };
function paint(move) {
  const s = game.s, m = game.step === 'moment' ? momentOf(s) : null, p = see.card && PROJECTS[see.card];
  if (!world) { const n = {}; $('#marks').innerHTML = s.built.map((b) => { const at = PROJECTS[b.id].at, [x, y] = SITES[at][n[at] = (n[at] ?? -1) + 1]; return `<path class="${PROJECTS[b.id].kind}" d="M${x} ${y - 9}l9 9-9 9-9-9z"/>`; }).join(''); return; }
  world.animals(game.step === 'start' ? Object.keys(WILD_AT) : wildNow(s));
  const map = mapState(s); if (game.step === 'passed' || game.step === 'end' || game.step === 'moment') map.built.forEach((b) => { b.isNew = false; });
  world.update(map, inWorld, m ? m.look : null, s.turn, null);
  world.float(p && !has(s, see.card) ? modelOf(see.card) : null, p && p.at);
  if (move) world.focus(m ? m.view : p ? p.at : VIEW[game.step]);
}
function room(quick) { // tells the map which part of the screen is free
  document.documentElement.style.setProperty('--bar', $('#top').offsetHeight + 'px'); if (!world) return; world.fit();
  const top = $('#top').offsetHeight, panel = $('#panel').offsetHeight;
  if (sided.matches) world.inset(top * 0.7, 0, game.step === 'start' ? $('#panel').offsetWidth * 0.84 : 0, quick); else world.inset(top, game.step === 'start' ? panel * 0.94 : panel, 0, quick);
}

// ---------- The numbers on top ----------
// Income grows by percent, so its bar counts in doublings. The goal line sits at 84% of every bar.
const spot = (k, v) => Math.max(1.5, Math.min(100, (k === 'income' ? Math.log(v / 5000) / Math.log(GOAL.income / 5000) : v / GOAL[k]) * 84));
// What the numbers would be if the player did what is being looked at.
function wouldBe() {
  const s = game.s;
  if (game.step === 'moment' && see.pick) return forecast(answer(s, see.pick));
  if (game.step === 'plan' && see.card && !has(s, see.card)) return forecast(build(s, see.card));
  return null;
}
const ahead = () => (game.step === 'last' ? finish(game.s, see.put) : forecast(game.s));
function meters(at) {
  const s = at || game.s, end = game.step === 'end', far = end || at ? s : ahead(), to = at ? null : wouldBe();
  $('#meters').innerHTML = NUMBERS.map((k) => {
    const d = to ? to[k] - far[k] : 0, moved = Math.abs(d) >= (k === 'income' ? 50 : 0.5), goal = (to || far)[k] >= GOAL[k] - (k === 'income' ? 0.5 : 0.5), a = spot(k, s[k]), f = spot(k, far[k]), n = to ? spot(k, to[k]) : f;
    return `<li class="${goal ? 'done' : ''}"><span>${t(k)}</span><b>${show(k, s[k])}</b><i class="bar" role="img" aria-label="${t('goal')} ${show(k, GOAL[k])}"><i class="far" style="width:${Math.min(f, n)}%"></i>${moved ? `<i class="${d > 0 ? 'plus' : 'minus'}" style="left:${Math.min(f, n)}%;width:${Math.min(100 - Math.min(f, n), Math.max(1, Math.abs(n - f)))}%"></i>` : ''}<i class="at" style="width:${Math.min(a, f)}%"></i>${f < a ? `<i class="fall" style="left:${f}%;width:${a - f}%"></i>` : ''}<u></u></i>
      <small>${end || at ? `${t('goal')} ${brief(k, GOAL[k])}` : `${moved ? `${brief(k, far[k])} <em class="${d > 0 ? 'up' : 'down'}">→ ${brief(k, to[k])}</em>` : t('in2050', { n: brief(k, far[k]) })}`}</small></li>`;
  }).join('');
}
const ICON = { // small signs, straight lines only
  dzud: '<path d="M12 2v20M3.500 7l17 10M20.500 7l-17 10"/>', crash: '<path d="M3 5l7 7 4-3 7 9M21 11v7h-7"/>', dry: '<path d="M12 3l6 10-3 7H9l-3-7z"/>',
  money: '<path d="M12 3l9 9-9 9-9-9zM12 8v8M9 10.500h6M9 13.500h6"/>', power: '<path d="M13 2L5 13h6l-1 9 9-12h-6z"/>', crew: '<path d="M4 15a8 8 0 0 1 16 0h2v3H2v-3zM10 5h4v5"/>',
  on: '<path d="M4 9v6h4l6 5V4L8 9zM17 8v8M20 6v12"/>', off: '<path d="M4 9v6h4l6 5V4L8 9zM17 9l5 6M22 9l-5 6"/>', help: '<path d="M8 8V5h8v6h-4v4M12 18v2"/>', back: '<path d="M14 5l-7 7 7 7"/>' };
const sign = (k) => `<svg class="sign" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
function road() { // the years, and the dangers that are coming
  $('#road').innerHTML = YEARS.slice(0, -1).map((y, i) => { const m = MOMENTS[i], now = game.step === 'end' ? 99 : game.s.turn; return `<li class="${i < now ? 'past' : i === now ? 'now' : ''}">${m && m.danger ? `<button data-danger="${m.id}" aria-label="${t('danger_' + m.id)}">${sign(m.id)}<span>${String(y).slice(2)}</span></button>` : `<span>${String(y).slice(2)}</span>`}</li>`; }).join('') + `<li class="goal ${game.step === 'end' ? 'now' : ''}"><span>2050</span></li>`;
}
function stock() { // money, power and workers, next to where they are spent
  const s = game.s, p = game.step === 'plan' && see.card && !has(s, see.card) ? PROJECTS[see.card] : null, a = game.step === 'moment' && see.pick ? answerEffect(s, see.pick) : null, justTaken = s.loan > RULES.loan.turns;
  const cash = s.money - (p ? p.cost : 0) + (a && a.money ? a.money : 0), watts = power(s) + (p && p.power ? p.power : 0), y = yearly(justTaken ? { ...s, loan: 0 } : s).money, free = RULES.crews - builtNow(s);
  return `<ul class="stock"><li class="${cash < 0 ? 'bad' : ''}">${sign('money')}<span>${t('money')}</span><b>${num(cash)}</b>${game.step === 'last' ? '' : `<small>${plus(y)} ${t('eachturn')}</small>`}</li><li class="${watts < 0 ? 'bad' : ''}">${sign('power')}<span>${t('power')}</span><b>${plus(watts)}</b></li>${game.step === 'plan' ? `<li class="crew" role="img" aria-label="${t('crews')}: ${free}"><span>${t('crews')}</span>${Array.from({ length: RULES.crews }, (_, i) => `<i class="${i < free ? 'free' : ''}">${sign('crew')}</i>`).join('')}</li>` : ''}</ul>`;
}

// ---------- Small pieces ----------
const UNIT = { money: '', inc: '%', life: '', land: '' }, NAME = { money: 'money', inc: 'income', life: 'life', land: 'land' };
const chips = (e, watts) => KEYS.filter((k) => e[k]).map((k) => `<span class="chip ${e[k] > 0 ? 'up' : 'down'}">${t(NAME[k])} <b>${plus(e[k])}${UNIT[k]}</b></span>`).join('') + (watts ? `<span class="chip ${watts > 0 ? 'up' : 'down'}">${t('power')} <b>${plus(watts)}</b></span>` : '');
const picture = (id) => (world ? `<img src="${world.pictures[modelOf(id)]}" alt="">` : `<i class="nopic ${PROJECTS[id].kind}"></i>`);
const partner = (need) => (need === 'clean' ? t('cleanpoints') : t(need));
const words = (s) => s.split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');
const fact = (i) => `<aside><b>${t('fact')}</b><p>${t('fact_' + FACTS[i].id)} ${link(FACTS[i])}</p></aside>`;
// Why something runs at half speed.
function slowOnes(s) {
  const slow = s.built.map((b) => b.id).filter((id) => speed(s, id) < 1), lacks = (id) => PROJECTS[id].needs && !has(s, PROJECTS[id].needs), dark = slow.filter((id) => !lacks(id));
  return [...(dark.length ? [t('slow', { x: dark.map((id) => t(id)).join(', '), why: t('slow_power') })] : []), ...slow.filter(lacks).map((id) => t('slow', { x: t(id), why: t('slow_need', { x: partner(PROJECTS[id].needs) }) }))];
}

function shelf(s) {
  const all = open(s).filter((id) => PROJECTS[id].kind === see.tab).sort((a, b) => has2(s, a) - has2(s, b));
  return `<div class="tabs" role="group">${KINDS.map((k) => { const n = open(s).some((id) => PROJECTS[id].kind === k && PROJECTS[id].from === s.turn && s.turn > 0 && !has2(s, id)); return `<button data-tab="${k}" aria-pressed="${see.tab === k}">${t('k_' + k)}${n ? '<i></i>' : ''}</button>`; }).join('')}</div>
    <div class="cards">${all.map((id) => { const p = PROJECTS[id], b = s.built.find((x) => x.id === id), can = canBuild(s, id); return `<button class="card ${b ? 'owned' : can === 'yes' ? '' : 'off'}" data-card="${id}">${picture(id)}${b ? `<em class="tag">${t(b.turn === s.turn ? 'now' : 'standing')}</em>` : p.from === s.turn && s.turn ? `<em class="tag new">${t('new')}</em>` : ''}<b>${t(id)}</b>${b ? '' : `<span class="price">${sign('money')}${p.cost}</span>`}</button>`; }).join('')}</div>`;
}
const has2 = (s, id) => s.built.some((b) => b.id === id);
function project(s, id) {
  const p = PROJECTS[id], b = s.built.find((x) => x.id === id), next = b ? s : build(s, id), g = gives(next, id), ok = !p.needs || has(next, p.needs), dark = !b && power(next) < 0 && power(next) < power(s), can = canBuild(s, id);
  return `<div class="one"><button class="back" data-act="shut" aria-label="${t('back')}">${sign('back')}</button>${picture(id)}<div><h2>${t(id)}</h2><p>${t(id + '_t')}</p></div></div>
    <p class="chips"><small>${t('eachturn')}</small>${chips(g, p.power)}</p>
    ${p.needs ? `<p class="need ${ok ? 'yes' : 'no'}">${t(ok ? 'needs_ok' : 'needs', { x: partner(p.needs) })}.${ok ? '' : ' ' + t('needs_no')}</p>` : ''}${dark ? `<p class="need no">${t('lowpower')}</p>` : ''}`;
}

// ---------- The screens ----------
const SCREENS = {
  start: () => `<div class="body hero"><p class="over">Nextgolia 2027-2050</p><h1>${words(t('title'))}</h1><p>${t('intro')}</p></div>
    <div class="foot">${game.parked ? big('resume', game.parked.step === 'end' ? t('see') : t('resume', { y: YEARS[game.parked.s.turn] })) + big('new', t('fromnew'), false, 'alt') : big('new', t('start'))}</div><p class="note">${t('note')}</p>`,
  how: () => `<div class="body"><h1>${t('howto')}</h1>${rules()}</div><div class="foot">${big('begin', t('gotit'))}</div>`,
  moment: (s) => {
    const m = momentOf(s);
    return `<div class="body"><p class="over ${m.danger ? 'red' : ''}">${YEARS[s.turn]}</p><h1>${words(t(m.id))}</h1>${game.hit ? `<p>${t(game.hit[1])}</p><p class="chips">${chips(game.hit[2])}</p>` : ''}<h2>${t(m.id + '_i')}</h2>
      <div class="ways">${Object.keys(m.answers).map((id) => {
        const a = m.answers[id], can = canAnswer(s, id), on = see.pick === id, e = answerEffect(s, id);
        return `<button class="way ${can === 'yes' ? '' : 'shut'}" data-pick="${id}" aria-pressed="${on}"><b>${t(id)}</b><span>${t(can === 'need' ? id + '_need' : can === 'money' ? 'cost_no' : e.line || id + '_t')}</span><span class="chips">${chips(e)}${e.each ? `<small>${t('eachturn')}</small>${chips(e.each)}` : ''}</span></button>`;
      }).join('')}</div></div><div class="foot">${big('choose', t(see.pick ? 'choose' : 'pick'), !see.pick)}</div>`;
  },
  plan: (s) => {
    const id = see.card, n = builtNow(s), can = id && canBuild(s, id), now = id && s.built.some((b) => b.id === id && b.turn === s.turn);
    const act = !id ? '' : now ? big('undo', t('undo'), false, 'alt') : can === 'built' ? big('shut', t('back'), false, 'alt') : big('build', can === 'yes' ? t('build', { n: PROJECTS[id].cost }) : can === 'crews' ? t('nocrews') : t('nomoney', { n: num(PROJECTS[id].cost - s.money) }), can !== 'yes');
    const justTaken = s.loan > RULES.loan.turns, loan = s.turn > RULES.loan.last && !s.loan ? '' : `<button class="pill" data-act="loan" ${s.loan && !(justTaken && s.money >= RULES.loan.get) ? 'disabled' : ''}>${justTaken ? t('loan_back') : s.loan ? t('owe', { n: s.loan }) : t('loan')}</button>`;
    return stock() + (id ? `<div class="body">${project(s, id)}</div><div class="foot">${act}</div>`
      : `<div class="body"><div class="head"><h1>${see.sure ? t('sure') : t(n >= RULES.crews ? 'planfull' : s.turn ? 'plan' : 'plan0')}</h1></div>${shelf(s)}${see.sure === 'loan' ? '' : ''}</div><div class="foot">${loan}${big('next', t('next', { y: YEARS[s.turn + 1] }), false, n >= RULES.crews || see.sure || !affordable(s) ? '' : 'alt')}</div>`);
  },
  passed: (s) => {
    const slow = slowOnes(s), m = MOMENTS[s.turn];
    return `<div class="body"><p class="over">${t('passed', { y: YEARS[s.turn] })}</p><h1>${t('passed_t')}</h1><ul class="rows">${NUMBERS.map((k) => `<li><span>${t(k)}</span><span>${show(k, game.was[k])} → <b class="${Math.round(s[k]) >= Math.round(game.was[k]) ? 'up' : 'down'}">${show(k, s[k])}</b></span></li>`).join('')}</ul>${slow.slice(0, 2).map((x) => `<p class="need no">${x}</p>`).join('')}${MOMENTS[s.turn + 1] && MOMENTS[s.turn + 1].danger ? `<p class="need">${t('soon', { x: t('s_' + MOMENTS[s.turn + 1].id) })}</p>` : ''}${fact(s.turn - 1)}</div><div class="foot">${big('go', t('go'))}</div>`;
  },
  last: (s) => {
    const left = Math.floor(s.money) - see.put.income - see.put.life - see.put.land;
    return `<div class="body"><p class="over">2048</p><h1>${words(t('last'))}</h1><p>${t('last_i')} <b class="left">${t('last_left', { n: left })}</b></p><ul class="split">${NUMBERS.map((k) => `<li><span>${t(k)}</span><button data-put="${k}" data-n="-1" ${see.put[k] ? '' : 'disabled'} aria-label="${t('less', { x: t(k) })}">−</button><b>${see.put[k]}</b><button data-put="${k}" data-n="1" ${left ? '' : 'disabled'} aria-label="${t('more', { x: t(k) })}">+</button></li>`).join('')}</ul></div><div class="foot">${big('finish', t('see'), left > 0 && left === Math.floor(s.money))}</div>`;
  },
  end: (s) => {
    const r = reached(s), c = countryOf(s), b = game.best === undefined ? (game.best = better(s)) : game.best;
    return `<div class="body"><p class="over">2050 · ${t('part', { n: score(s) })}</p><h1>${words(t('e' + NUMBERS.map((k) => +r[k]).join('')))}</h1>
      <section class="kind"><small>${t('kind')}</small><h2>${t('c_' + c)}</h2><p>${t(`c_${c}_t`)}</p><small>${t('seen', { n: prefs.seen.length })}</small></section>
      ${b ? `<section><h2>${t('whatif')}</h2><p>${b.a ? t('whatif_t', { y: YEARS[b.turn], a: t(b.a), b: t(b.b) }) : t('whatif_last')}</p><ul class="then">${NUMBERS.map((k) => `<li class="${reached(b.s)[k] ? 'done' : ''}"><span>${t(k)}</span> <b>${show(k, b.s[k])}</b></li>`).join('')}</ul></section>` : ''}
      <section><h2>${t('rewind')}</h2><ol class="again">${YEARS.slice(0, LAST + 1).map((y, i) => `<li><button data-year="${i}"><b>${y}</b><span>${[...s.said.filter(([n]) => n === i).map(([, a]) => t(a)), ...s.built.filter((x) => x.turn === i).map((x) => t(x.id))].join(', ') || t(i === LAST ? 'last_s' : 'nothing')}</span></button></li>`).join('')}</ol></section>
      <section><h2>${t('real')}</h2><p>${t('real_t')}</p>${fact(7)}</section><section><h2>${t('how')}</h2><p>${t('how_t')}</p><p>${t('note')}</p><p><a href="${FULL}" target="_blank" rel="noopener">${t('full')}</a></p></section></div><div class="foot">${big('new', t('again'))}</div>`;
  },
};
const rules = () => `<p class="lead">${t('aim')}</p><ul class="aims">${NUMBERS.map((k) => `<li><span>${t(k)}</span><b>${show(k, GOAL[k])}</b></li>`).join('')}</ul><ol class="rules">${[1, 2, 3, 4, 5, 6].map((n) => `<li>${t('rule' + n)}</li>`).join('')}</ol>`;
const affordable = (s) => open(s).some((id) => canBuild(s, id) === 'yes');

let shown = '';
function draw(quick) {
  const s = game.s, name = game.step + s.turn, same = shown === name, scroll = (q) => { const e = $(q); return e ? [e.scrollTop, e.scrollLeft] : [0, 0]; }, was = scroll('#panel .body'), row = scroll('.cards'), card = see.card;
  document.documentElement.lang = prefs.lang; document.body.dataset.step = game.step; document.body.classList.toggle('still', prefs.still);
  $('#when').textContent = game.step === 'start' || game.step === 'how' ? '' : game.step === 'end' ? '2050' : YEARS[s.turn];
  $('#lang').textContent = prefs.lang === 'mn' ? 'EN' : 'MN'; $('#lang').setAttribute('aria-label', t('other'));
  $('#mute').innerHTML = sign(prefs.mute ? 'off' : 'on'); $('#mute').setAttribute('aria-label', `${t('mute')}: ${t(prefs.mute ? 'off' : 'on')}`);
  $('#help').innerHTML = sign('help'); $('#help').setAttribute('aria-label', t('help')); $('#home').setAttribute('aria-label', t('logo_home'));
  if (!see.put && game.step === 'last') see.put = { income: 0, life: 0, land: 0 };
  road(); if (game.step !== 'start' && game.step !== 'how') meters();
  const panel = $('#panel'); panel.innerHTML = SCREENS[game.step](s);
  panel.classList.toggle('fresh', !same);
  if (same) { const b = $('#panel .body'); if (b && !card) [b.scrollTop] = was; const c = $('.cards'); if (c && see.tab === draw.tab) c.scrollLeft = row[1] || draw.row || 0; if (row[1]) draw.row = row[1]; } else if (shown) panel.focus({ preventScroll: true });
  draw.tab = see.tab; const moved = shown !== name || draw.card !== see.card; draw.card = see.card; shown = name;
  room(quick); paint(moved); save();
}
const go = (step) => { Object.assign(see, { card: null, pick: null, put: null, sure: false }); game.step = step; draw(); };
const sheet = (html) => { const d = $('#sheet'); d.innerHTML = `<div class="sheet" tabindex="-1" autofocus>${html}${big('close', t('close'), false, 'alt')}</div>`; if (!d.open) d.showModal(); d.scrollTop = 0; play('open'); };

// ---------- The turn ----------
function enter() { // a new turn begins: a moment if there is one, then the plan
  game.past = game.past.slice(0, game.s.turn); game.past.push(structuredClone(game.s));
  const m = momentOf(game.s), h = hitOf(game.s);
  game.hit = h; if (m) { game.s = begin(game.s); play(m.sound); go('moment'); } else go(game.s.turn === LAST ? 'last' : 'plan');
}
function ride(from, to, done) { // the years race by over the country while the arrow climbs
  const a = from.turn, y0 = YEARS[a], y1 = YEARS[a + 1], n = y1 - y0 + 1, el = $('#years'), len = 1900; game.was = from; game.s = to;
  if (prefs.still) return done();
  document.body.classList.add('racing'); el.hidden = false; play('ride'); see.card = null; paint(false); // the scaffolding comes down and the projects open
  if (world) { const map = mapState(to); map.built.forEach((b) => { b.isNew = false; }); world.float(null); world.update(map, inWorld, null, to.turn); world.inset($('#top').offsetHeight, 0); world.focus('all'); world.arrow(Math.max(0.15, (a + 1) / YEARS.length), len / 1000, 0); }
  const t0 = performance.now(); let raf = 0, last = 0;
  const end = () => { cancelAnimationFrame(raf); el.onclick = null; el.hidden = true; document.body.classList.remove('racing'); if (world) world.arrow(0, 0.7); done(); };
  const tick = (now) => { const k = Math.min(1, (now - t0) / len), y = y0 + Math.min(n - 1, Math.floor(k * n)), e = 1 - (1 - k) ** 3; if (y !== last) { last = y; el.innerHTML = `<b>${y}</b><span>${t('skip')}</span>`; }
    meters({ income: from.income * (to.income / from.income) ** e, life: from.life + (to.life - from.life) * e, land: from.land + (to.land - from.land) * e }); if (k < 1) raf = requestAnimationFrame(tick); else end(); };
  el.onclick = end; raf = requestAnimationFrame(tick);
}
const ACTS = {
  home() { if (game.step === 'start') return; const { parked, ...now } = game; game.parked = structuredClone(now); fx.wipe(() => go('start')); if (world) world.arrow(1, 2.2, 0, 0.62); },
  new() { play('start'); fx.wipe(() => { Object.assign(game, { s: fresh(), past: [], was: null, hit: null, best: undefined, parked: undefined }); see.tab = 'nature'; if (world) world.arrow(0, 0.7); go('how'); }); },
  resume() { const old = game.parked; fx.wipe(() => { Object.assign(game, old, { parked: undefined, best: undefined }); if (world) world.arrow(0, 0.7); go(game.step === 'how' ? 'how' : game.step); }); },
  begin() { play('pick'); enter(); },
  choose() { game.s = answer(game.s, see.pick); play('sign'); if (world) world.ripple('center'); go('plan'); },
  shut() { see.card = null; play('close'); draw(); },
  build() { const id = see.card; game.s = build(game.s, id); see.card = null; see.sure = false; builder(id); draw(); },
  undo() { game.s = unbuild(game.s, see.card); see.card = null; play('drop'); draw(); },
  loan() { if (game.s.loan) { game.s = payBack(game.s); play('drop'); return draw(); } sheet(`<h2>${t('loan')}</h2><p>${t('loan_t')}</p>${big('take', t('loan'))}`); },
  take() { game.s = borrow(game.s); $('#sheet').close(); play('coins'); draw(); },
  next() {
    if (!see.sure && builtNow(game.s) < RULES.crews && affordable(game.s)) { see.sure = true; play('no'); return draw(); }
    ride(game.s, pass(game.s), () => { play(reached(forecast(game.s)).income ? 'better' : 'build'); go('passed'); });
  },
  go() { enter(); },
  finish() { const from = game.s; ride(from, finish(from, see.put), () => fx.wipe(() => { const c = countryOf(game.s); if (!prefs.seen.includes(c)) prefs.seen.push(c); game.best = undefined; go('end'); play(count(game.s) >= 2 ? 'end_high' : 'end_low'); if (world) world.arrow(Math.max(0.12, score(game.s) / 100), 2.4, 0, sided.matches ? 1 : 0.62); })); },
  mute() { prefs.mute = !prefs.mute; if (prefs.mute) speaker.quiet(); else play('better'); draw(); },
  still() { prefs.still = !prefs.still; if (world) world.still(prefs.still); draw(); ACTS.help(); },
  lang() { prefs.lang = prefs.lang === 'mn' ? 'en' : 'mn'; play('tap'); draw(); },
  help() { sheet(`<h2>${t('howto')}</h2>${rules()}<h2>${t('dangers')}</h2>${MOMENTS.filter((m) => m && m.danger).map((m) => `<p><b>${t('danger_' + m.id)}.</b> ${t(`danger_${m.id}_t`)}</p>`).join('')}<button class="pill" data-act="still">${t('still')}: ${t(prefs.still ? 'off' : 'on')}</button>`); },
  close() { $('#sheet').close(); play('close'); },
};
document.addEventListener('click', (ev) => {
  if (ev.target === $('#sheet')) return ACTS.close();
  const el = ev.target.closest('button'); if (!el || el.disabled) return;
  const d = el.dataset;
  if (d.act) return ACTS[d.act]();
  if (d.tab) { see.tab = d.tab; see.sure = false; play('tap'); draw.row = 0; return draw(); }
  if (d.card) { see.card = d.card; see.sure = false; play('pick'); return draw(); }
  if (d.pick) { if (canAnswer(game.s, d.pick) !== 'yes') return play('no'); see.pick = d.pick; play('pick2'); draw(); const on = $(`[data-pick="${d.pick}"]`); on.focus({ preventScroll: true }); return on.scrollIntoView({ block: 'nearest' }); }
  if (d.put) { see.put[d.put] += +d.n; play(+d.n > 0 ? 'coins' : 'drop'); draw(); const on = $(`[data-put="${d.put}"][data-n="${d.n}"]`); return on.focus({ preventScroll: true }); }
  if (d.danger) return sheet(`<h2>${t('danger_' + d.danger)}</h2><p>${t(`danger_${d.danger}_t`)}</p>`);
  if (d.year) { const s = game.past[+d.year]; if (s) { play('ride'); fx.wipe(() => { game.s = structuredClone(s); if (world) world.arrow(0, 0.7); enter(); }); } }
});
// Touching the map: a project opens its page while you plan, animals and hills jump.
if (world) world.listen((at, ev) => {
  const x = world.thingAt(ev.clientX, ev.clientY); if (!x) { if (at) world.ripple(at); return; }
  const id = x.kind === 'site' && Object.keys(PROJECTS).find((k) => modelOf(k) === x.id); world.poke(x); play('tap');
  if (id && game.step === 'plan') { see.card = id; see.sure = false; draw(); }
}, null);
addEventListener('pointermove', (ev) => { if (world && ev.pointerType === 'mouse') world.lean(ev.clientX / innerWidth * 2 - 1, ev.clientY / innerHeight * 2 - 1); });
addEventListener('resize', () => room(true));
addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && see.card && !$('#sheet').open) ACTS.shut(); });
draw(true); if (world) world.arrow(1, 2.2, 0, sided.matches ? 1 : 0.62);
document.fonts.ready.then(() => room(true));
