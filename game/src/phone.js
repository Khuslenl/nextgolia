// PHONES: the same game, one thing at a time. Computers and phones held sideways never use this file.
// A screen that is too long becomes a few pages with one button. Choices show their names, and open when tapped.
// The map is either big or not there at all. Numbers and settings wait behind two buttons at the top.
// The screens themselves are made in the other files. Here they are only arranged again.

const PHONE = matchMedia('(max-width:639px)');
const onPhone = () => PHONE.matches && !['start', 'end'].includes(app.step);
const BACK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.500 4l-6 6 6 6"/></svg>';
const backTo = (a, extra = '') => `<button class="pill prev" data-act="${a}" ${extra} aria-label="${t('mob_back')}">${BACK}</button>`;

// ---------- Planning ----------
const canAdd = (sum) => sum.crews > 0 && Object.keys(engine.PROJECTS).some((id) => known(id) && placesFor(id).some((at) => !cannot(id, at, sum)));
const phonePlan = {
  // The map, what is left to spend, and the next thing to do as the biggest button.
  home() {
    const g = app.game, p = app.plan, sum = sums(), some = p.builds.length + p.grow.length, more = canAdd(sum);
    const chips = p.builds.map((b, i) => `<button class="chip" data-act="drop" data-i="${i}" aria-label="${t('remove')}: ${placed(b.id, b.at)}">${b.up ? '★ ' : b.swap || b.buyout ? '⇄ ' : ''}${t(b.id)} ×</button>`).join('') + p.grow.map((id) => `<button class="chip" data-act="grow" data-k="${id}" aria-label="${t('remove')}: ${t(`q_${id}_${g.facts[id].way}`)}">★ ${t(`q_${id}_${g.facts[id].way}`)} ×</button>`).join('');
    const add = (cls) => btn('projects', t(some ? 'mob_add' : 'mob_choose'), cls), go = goButton();
    return `<div class="say"><h2 tabindex="-1" class="plain">${t(sum.left < 0 ? 'mob_short' : !more ? 'mob_ready' : some ? 'mob_more' : 'mob_first')}</h2></div>` + dock(`${some ? '' : phoneTip()}${electionLine()}${chips ? `<div class="queue">${chips}</div>` : ''}
      <div class="purse"><p class="left" aria-live="polite"><b>${cash(sum.left)}</b><span>${t('coinsLeft')}</span></p><button class="hire ${sum.crews ? '' : 'spent'}" data-act="hire" aria-label="${t('hireCrew')}"><b class="crews">${Array.from({ length: sum.allCrews }, (_, i) => crew.replace('"crew"', `"crew ${i < sum.crews ? '' : 'used'}"`)).join('')}<i>+</i></b><span>${t('crews')}</span></button>${sum.power < 0 ? `<p class="warn"><b>${watts(sum.power)}</b><span>${t('power')}</span></p>` : ''}${hallOn() ? votesTile() : ''}</div>`, 'home',
    `${more ? add('big') : go}<div class="under2">${more ? go.replace('class="big', 'class="big alt') : add('big alt')}${knows('mine') ? btn('desk2', t('half_eco'), 'big alt', 'data-k="eco"') : ''}</div>`);
  },
  // All projects as a list to read down.
  projects() {
    const sum = sums();
    return `<div class="say"><p class="over">${t('mob_have', { money: cash(sum.left), n: sum.crews })}</p><h2 tabindex="-1" class="plain">${t('mob_which')}</h2></div>` + dock(`${app.mode === 'vision' ? board(sum) : fixes(sum)}${['for', undefined].includes(app.mode === 'vision' ? app.tab : app.fix) ? tipCards() : ''}`, 'plist', btn('home', t('mob_back'), 'big alt'));
  },
  eco() { return `<div class="say"><h2 tabindex="-1" class="plain">${t('half_eco')}</h2></div>` + dock(economyDesk(), 'desk', btn('home', t('mob_back'), 'big alt')); },
  // Where to build it: the best place first, the same places on the map above.
  place() {
    const id = app.arm, sum = sums(), rows = placesFor(id).map((at) => { const f = fit(id, at, sum), c = f.is === 'no' ? null : caseOf(id, at); return { at, f, c }; }).sort((a, b) => (b.c ? b.c.share : -99) - (a.c ? a.c.share : -99));
    return `<div class="say"><p class="over">${t(id)}, ${cash(engine.costOf(sum.trial, id))}</p><h2 tabindex="-1" class="plain">${t('whereTo')}</h2></div>` + dock(`<p class="small">${t(id + '_text')}</p><ul class="places">${rows.map(({ at, f, c }) => `<li><button class="place1 ${f.is}" data-act="region" data-k="${at}"><b>${t(at)}</b><span>${f.no || (c ? `<em class="${c.share > 0 ? 'yes' : 'no'}">${points1(c.share)}</em> ${c.back === null ? '' : t('backShort', { year: year(c.back).to })}` : t('fit_' + f.is))}</span></button></li>`).join('')}</ul>`, 'where', btn('disarm', t('mob_back'), 'big alt'));
  },
};
// The short lessons, with a button that opens what they talk about.
const PHONE_TIPS = { l1: ['desk2', 'data-k="eco"'], l2: ['people', ''], l3: ['hall', ''], l4: ['world', ''], lhall: ['hall', ''] };
function phoneTip() {
  const text = coach(), key = Object.keys(PHONE_TIPS).find((k) => text.includes(t(k))); if (!key) return '';
  const [a, extra] = PHONE_TIPS[key]; return `<div class="coach"><p>${t('mob_' + key)}</p>${btn(a, t('mob_open'), 'pill', extra)}</div>`;
}
const phonePanel = () => `<div id="now">${app.step !== 'plan' || app.at ? screens[app.step]() : phonePlan[app.arm ? 'place' : app.pane || 'home']()}</div>`;

// ---------- Arranging a screen ----------
function phoneShape() {
  const now = $('now'), dock = now.querySelector('.dock'), box = dock && dock.querySelector('.in'), foot = dock && dock.querySelector('.foot'), body = document.body;
  body.classList.remove('full'); if (!box) return;
  if (foot && foot.querySelector('.hub')) foot.querySelector('.hub').remove();
  if (app.step === 'plan') { body.classList.toggle('full', !app.at && !app.arm && (!!app.pane || now.offsetHeight > $('panel').clientHeight - 90)); if (app.pane === 'eco') foldLevers(box); if (!app.at && !app.arm && !app.pane && world && body.classList.contains('full')) box.insertAdjacentHTML('beforeend', btn('bigMap', t('mob_map'), 'pill')); return; } // a very small phone: the map is one tap away
  foldWays(box);
  box.querySelectorAll('.changes+details,.hope .small').forEach((e) => { if (app.step === 'results') e.remove(); }); // all numbers are one tap away, at the top
  box.querySelectorAll('.tale [data-act=look]').forEach((b) => { b.disabled = true; }); // no map behind this page
  if (!foot || ['moment', 'door', 'summit'].includes(app.step)) { body.classList.toggle('full', now.offsetHeight > $('panel').clientHeight - 150); return; }
  const mid = box.querySelector('.ways') && box.querySelector('.ways').closest('.solve'), units = [];
  const walk = (el) => { for (const c of [...el.children]) { if (c === mid) continue; if (c.matches('.stack,.lead1')) walk(c); else if (units.length && (units.at(-1).at(-1).matches('h3') || c.matches('details'))) units.at(-1).push(c); else units.push([c]); } };
  walk(box); const late = mid ? units.filter((u) => u[0].matches('.after')) : [], first = units.filter((u) => !late.includes(u));
  if (mid) { box.append(mid, ...late.flat()); }
  // How much fits under the title and above the button?
  const say = now.querySelector('.say'), title = say.querySelector('h2'), gap = 13, room = $('panel').clientHeight - say.offsetHeight - foot.offsetHeight - 30;
  box.classList.add('folded'); const high = (u) => u.reduce((n, e) => n + e.offsetHeight + gap, 0), sizes = first.map(high), end = mid ? mid.offsetHeight + high(late.flat()) + gap : 0; box.classList.remove('folded');
  const all = sizes.reduce((a, b) => a + b, 0) + end, pages = [], choice = mid ? [mid, ...late.flat()] : [];
  if (all <= room) pages.push({ has: [...first.flat(), ...choice] });
  else {
    // Each part goes on the first page with room for it, but nothing jumps ahead to the very first page. A short last line never gets a page of its own.
    first.forEach((u, i) => { const p = pages.find((x, k) => (k || pages.length < 2) && x.used + sizes[i] <= room + (k ? 0 : 30)); if (p) { p.has.push(...u); p.used += sizes[i]; } else pages.push({ has: [...u], used: sizes[i] }); });
    const end2 = pages.at(-1); if (pages.length > 1 && end2.used < 100) { pages.pop(); if (mid) choice.push(...end2.has); else pages.at(-1).has.push(...end2.has); }
    if (mid) { box.append(...choice); pages.push({ has: choice }); } else pages.forEach((x) => box.append(...x.has));
  }
  const list = pages.map((x) => x.has).filter((x) => x.length), last = list.length - 1, at = app.flip = Math.max(0, Math.min(app.flip || 0, last));
  list.forEach((x, i) => { if (i !== at) x.forEach((e) => e.classList.add('off')); });
  body.classList.toggle('full', last > 0 || all > room - 130);
  if (!last) return;
  let over = say.querySelector('.over'); if (!over) { over = document.createElement('p'); over.className = 'over'; say.prepend(over); }
  // The page with the choices says in its title what to do.
  if (mid && at === last) { const ask = mid.querySelector('h3'); if (ask && ['news', 'review'].includes(app.step)) { const left = mid.querySelector('.who .left'); over.textContent = title.textContent + (left ? ` · ${left.textContent}` : ''); title.textContent = ask.textContent; (ask.closest('.who') || ask).remove(); } if (app.step === 'news') mid.prepend(miniDangers(box)); }
  over.insertAdjacentHTML('beforeend', `<i class="pg" aria-label="${t('mob_page', { n: at + 1, all: list.length })}">${list.map((_, i) => `<u class="${i <= at ? 'on' : ''}"></u>`).join('')}</i>`);
  if (at < last) { [...foot.children].forEach((e) => { if (at || !e.matches('.pill')) e.classList.add('off'); }); foot.insertAdjacentHTML('beforeend', btn('flip', t(mid && at === last - 1 ? 'mob_decide' : 'mob_on'), 'big', `data-to="${at + 1}"`)); }
  else foot.querySelectorAll('.pill').forEach((e) => e.classList.add('off'));
  if (at) foot.insertAdjacentHTML('afterbegin', backTo('flip', `data-to="${at - 1}"`));
}
// Only the names of the dangers, with the ones your picks would stop lit up.
function miniDangers(box) { const e = box.querySelector('.parts').cloneNode(true); e.className = 'parts less'; e.querySelectorAll('small,.nums2,.by').forEach((x) => x.remove()); return e; }
// The ways to answer a problem: a tap opens one to read, and its own button picks it. Two can be picked.
function foldWays(box) {
  for (const b of box.querySelectorAll('.way[data-act=way]')) {
    const k = b.dataset.k, on = app.draft.includes(k), off = b.disabled, open = app.openWay === k;
    b.dataset.act = 'openWay'; b.disabled = false; b.removeAttribute('aria-pressed'); b.setAttribute('aria-expanded', String(open)); b.classList.toggle('open', open); b.classList.toggle('dim', off);
    if (open) b.insertAdjacentHTML('afterend', btn('way', t(on ? 'mob_undo' : 'mob_take'), on ? 'big alt' : 'big', `data-k="${k}" ${off ? 'disabled' : ''}`));
  }
}
// The economy: four closed rows, each opens to its chart and its choice.
function foldLevers(box) {
  box.querySelectorAll('.lever').forEach((s, i) => { const d = document.createElement('details'), sum = document.createElement('summary'), head = s.querySelector('header'); d.className = 'lever'; d.dataset.i = i; d.open = app.lever === i; sum.append(...head.childNodes); head.remove(); d.append(sum, ...s.childNodes); s.replaceWith(d); d.addEventListener('toggle', () => { if (d.open) app.lever = i; else if (app.lever === i) app.lever = null; }); });
}

// ---------- The top of the screen ----------
// The years of this turn, and how far along the game is.
const phoneYears = () => { const i = app.step === 'results' ? app.report.turn : Math.min(app.game.turn, engine.LAST - 1), y = year(i); return `<b>${y.from}–${y.to}</b><span class="beads" role="img" aria-label="${t('turnOf', { n: i + 1, all: engine.LAST })}">${Array.from({ length: engine.LAST }, (_, k) => `<i class="${k < i ? 'past' : k === i ? 'now' : ''}"></i>`).join('')}</span>`; };
// Vision 2050 today, and while planning what this plan would bring by 2050.
function phoneScore() {
  if (app.step === 'brief') return ''; const n = points(), see = app.step === 'plan' ? outlook() : null, end = see && (see.plan || see.none).at(-1), d = app.step === 'results' && app.was !== null ? n - app.was : 0;
  return `<button class="climb" data-act="state" aria-label="${t('mob_state')}. ${t('climbTitle')}: ${ofAll(n)}"><span>${t(end ? 'mob_by50' : 'climb')}</span><b>${end ? `<s>${app.mode === 'vision' ? n : ofAll(n)}</s> ${ofAll(nearness(end))}` : ofAll(n)}</b>${d ? `<i class="${d > 0 ? 'good' : 'poor'}">${signed(d)}</i>` : ''}</button>`;
}

// The guided first turn on a phone. What each part means: TOUR in ui.js.
const PHONE_TOUR = [
  { step: 'plan', at: '[data-act=projects]', key: 'p1', until: () => !!app.plan && (!!app.pane || !!app.arm || app.plan.builds.length > 0) },
  { step: 'plan', at: '.shelf li:first-child .thumb', key: 'p2', until: () => !!app.plan && (!!app.arm || app.plan.builds.length > 0) },
  { step: 'plan', at: '.places', key: 'p3', until: () => !!app.plan && app.plan.builds.length > 0 },
  { step: 'plan', at: '.purse', key: 'd' },
  { step: 'plan', at: '#score', key: 'p5' },
  { step: 'plan', at: '.foot>[data-act=build]', key: 'e', until: () => app.step !== 'plan' }, // waits until nothing more can be added
  { step: 'results', at: '.hope', key: 'p7' },
];

const phoneActs = {
  flip(d) { app.flip = +d.to; app.openWay = null; play('tap'); redraw(); $('panel').querySelector('.in').scrollTop = 0; ($('panel').querySelector('h2') || $('panel')).focus({ preventScroll: true }); },
  openWay(d) { app.openWay = app.openWay === d.k ? null : d.k; redraw(`[data-act=openWay][data-k="${d.k}"]`); const e = $('panel').querySelector('.way.open'); if (e) e.parentNode.scrollIntoView({ block: 'nearest' }); },
  projects() { app.pane = 'projects'; go('plan', 'tap'); },
  home() { app.pane = null; go('plan', 'close'); },
  // Everything you may want to look up, on one page: the years, the forecast and all seven numbers.
  state() {
    sheet(`<h2>${t('mob_state')}</h2>${['brief', 'moment'].includes(app.step) ? '' : seam()}${menuOpen() ? outlookBar() : ''}<div class="meters2">${$('meters').innerHTML}</div><p class="small">${t('mob_tapNumber')}</p>${btn('goals', t('goalsTitle'), 'pill')}`);
  },
};
function phoneMenu() {
  const row = (a, icon, name, value = '') => `<button class="mrow" data-act="${a}">${sign(icon)}<span>${name}</span>${value ? `<b>${value}</b>` : ''}</button>`;
  sheet(`<h2>${t('menu')}</h2>${menuOpen() ? `<h3>${t('hubButton')}</h3><nav class="mrows" aria-label="${t('hubTitle')}">${row('state', 'trust', t('mob_state'))}${countryPages().map((k) => row(k, COUNTRY[k][0], t({ ahead: 'mob_ahead', country: 'mob_country' }[k] || COUNTRY[k][1]), pageCount(k))).join('')}</nav>` : ''}
    <h3>${t('mob_settings')}</h3><div class="mrows">${row('help', 'help', t('helpTitle'))}${row('lang', 'world', prefs.lang === 'mn' ? 'English' : 'Монгол')}${row('sound', prefs.mute ? 'mute' : 'sound', t('sound'), t(prefs.mute ? 'off' : 'on'))}${row('still', 'any', t('motion'), t(prefs.still ? 'on' : 'off'))}${row('book', 'any', t('bookButton'))}${row('about', 'knowhow', t('numbers'))}${row('again', 'menu', t('toStart'))}</div>`);
}
// The browser's bars come and go and change the height: arrange the screen again when it matters.
let tallness = innerHeight, settle = 0;
function phoneResize() { if (!onPhone() || Math.abs(innerHeight - tallness) < 50) return; clearTimeout(settle); settle = setTimeout(() => { tallness = innerHeight; if (!$('sheet').open && !document.body.classList.contains('racing') && peek === null) redraw(); }, 250); }
