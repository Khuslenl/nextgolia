// NOMIN'S LIFE, the screens: her card after each turn, her page with the letters, her 2050, the endings found
// and "what if". The rules are in country/mongolia-nomin.js, the steps in story.js, the words in text-nomin.js.

// ---------- How she looks: her age, her work and the place behind her ----------
const NOMIN_LOOK = {
  child: { coat: '#ff5a4d', trim: '#ffc93d', hair: 'tails', small: true }, teen: { coat: '#2f7bff', trim: '#ffc93d', hair: 'bob', hood: true }, young: { coat: '#d98a1f', trim: '#fff3d0', hair: 'long' },
  build: { coat: '#2f6fe0', trim: '#ffc93d', hair: 'bob', hat: 'helmet' }, heal: { coat: '#f2f5ff', trim: '#4bb8d8', hair: 'bun', badge: true }, land: { coat: '#3f7b3a', trim: '#ffe98a', hair: 'long', hat: 'felt' }, art: { coat: '#8f2f7f', trim: '#51c8ff', hair: 'long', hat: 'round' },
  science: { coat: '#eef2ff', trim: '#8a4bff', hair: 'bun', glasses: true }, office: { coat: '#33407a', trim: '#ffc93d', hair: 'bun', tie: true }, teach: { coat: '#1f8f8a', trim: '#ffe98a', hair: 'bob', glasses: true },
  taxi: { coat: '#8a5a2b', trim: '#ffc93d', hair: 'bob', hat: 'cap' }, work: { coat: '#c9523a', trim: '#fff3d0', hair: 'bun', apron: true }, plain: { coat: '#5b6ba8', trim: '#dfe6ff', hair: 'long' }, away: { coat: '#6a3fb0', trim: '#ffe98a', hair: 'long', glasses: true },
};
const GER = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 12h20v9H0z" fill="#d9dcea"/><path d="M-1 12L10 4l11 8z" fill="#f6f7fc"/><path d="M8 14h4v7H8z" fill="#ff8a3c"/></g>`;
const NOMIN_PLACE = {
  ger: `<path d="M0 0h80v80H0z" fill="#3d4d75"/><path d="M0 46l22-18 18 12 20-16 20 16v40H0z" fill="#33426a"/>${GER(2, 40, 0.8)}${GER(62, 36, 0.8)}`,
  steppe: `<path d="M0 0h80v80H0z" fill="#4b7aa6"/><path d="M0 44q20-14 42-3t38-7v46H0z" fill="#4f8a54"/><path d="M0 58q30-12 80-2v24H0z" fill="#3f7546"/>${GER(3, 34, 0.75)}`,
  gobi: '<path d="M0 0h80v80H0z" fill="#7d6a8c"/><path d="M0 48q18-16 34-4 18-18 46-6v42H0z" fill="#c98a4e"/><path d="M0 62q30-14 80-4v22H0z" fill="#b0733c"/>',
  ub: '<path d="M0 0h80v80H0z" fill="#41578a"/><path d="M2 30h13v50H2zM17 42h9v38h-9zM56 38h9v42h-9zM67 22h11v58H67z" fill="#2b3a66"/><path d="M5 35h3v3H5zM10 42h3v3h-3zM70 28h3v3h-3zM73 38h3v3h-3zM59 44h3v3h-3z" fill="#ffc93d"/>',
  land: '<path d="M0 0h80v80H0z" fill="#4b7aa6"/><circle cx="66" cy="15" r="7" fill="#ffc93d"/><path d="M0 42l16-14 16 12 20-18 28 20v38H0z" fill="#4a7f63"/><path d="M0 60q34-12 80-2v22H0z" fill="#3f7546"/>',
  away: '<path d="M0 0h80v80H0z" fill="#5a4a86"/><path d="M0 24h11v56H0zM13 10h9v70h-9zM58 16h9v64h-9zM69 6h11v74H69z" fill="#3d3168"/><path d="M3 30h3v3H3zM15 17h3v3h-3zM61 23h3v3h-3zM73 14h3v3h-3zM73 26h3v3h-3zM15 30h3v3h-3z" fill="#ffc93d"/>',
};
const nominFace = (look, place) => `<svg class="portrait" viewBox="0 0 80 80" aria-hidden="true">${calm(`${NOMIN_PLACE[place] || NOMIN_PLACE.ub}${onePerson(NOMIN_LOOK[look])}`)}</svg>`;
// Her face on one page of her life.
const faceAt = (p, home, age) => (p.id === 'end' ? nominFace(NOMIN.endings[p.end].look, p.place) : nominFace(age < 14 ? 'child' : age < 18 ? 'teen' : age < 24 ? 'young' : p.dream, p.place || (p.abroad ? 'away' : home)));

// ---------- Her life so far ----------
const nominOf = (g = app.game) => (g && g.nomin && g.nomin.snaps ? g.nomin : null);
const lifeOf = (says) => { const n = nominOf(); return n ? nominLife(n.home, n.snaps, says || n.says) : []; };
const whenOf = (id) => letterTurns(engine.eco.turns).find((l) => l.id === id) || { age: 33, year: 2050, turn: engine.LAST - 1 };
// The newest letter stays open for an answer until the next one comes.
const openLetter = () => { const p = lifeOf().at(-1); return p && p.id !== 'end' ? p : null; };
const letterWaits = () => { const p = openLetter(); return !!p && !p.said; };
const adviceOf = (p, k) => t(`na_${p.id}_${k}`);
const meansOf = (p, k) => t(p.id === 'way' && k === 'start' ? `na_way_start_${p.dream}` : `na_${p.id}_${k}_t`);

const quoted = (s) => (prefs.lang === 'mn' ? `«${s.replace(/«/g, '“').replace(/»/g, '”')}»` : `“${s.replace(/“/g, '‘').replace(/”/g, '’')}”`);

// ---------- The card after a turn ----------
function nominCard() {
  const p = openLetter(); if (!p || app.letter !== p.id) return '';
  return `<div class="story nomin">${faceAt(p, nominOf().home, whenOf(p.id).age)}<div><h3>${p.said ? t('nm_age', { age: whenOf(p.id).age }) : t('nm_new')}</h3><p>${p.said ? quoted(t(`na_${p.id}_${p.way}_r`)) : t(p.ask)}</p>${btn('nomin', t(p.said ? 'nm_open' : 'nm_read'), p.said ? 'pill' : 'pill gold')}</div></div>`;
}

// ---------- Her page ----------
const needNames = (k) => list(NOMIN.field[k].filter((id) => engine.PROJECTS[id]).map((id) => t(id)));
function nominNeeds() {
  const N = NOMIN.needs, s = nominSees(engine, app.game), p = openLetter(), dream = p ? p.dream : NOMIN.homes[nominOf().home].dream, r = (v) => Math.round(v);
  const rows = [[s.has.includes(dream), t('nm_need_field', { list: needNames(dream) })], [r(s.jobs) >= N.jobs, t('nm_need_jobs', { n: N.jobs }), r(s.jobs) + '%'], [s.near >= N.near, t('nm_need_near', { n: N.near }), s.near], [r(s.air) >= N.air, t('nm_need_air', { n: N.air }), r(s.air)], [r(s.fair) >= N.fair, t('nm_need_fair', { n: N.fair }), r(s.fair)]];
  return `<h3>${t('nm_needs')}</h3><ul class="wants">${rows.map(([ok, text, now]) => `<li class="${ok ? 'yes' : ''}"><i>${ok ? '✓' : ''}</i><span>${text}</span>${now === undefined || ok ? '' : `<b>${t('nm_now', { n: now })}</b>`}</li>`).join('')}</ul>`;
}
const whyNot = (no) => t('nm_closed', { what: no === 'schools' ? t('schools') : no === 'money' ? t('nm_money') : no === 'near' ? t('nm_need_near', { n: NOMIN.needs.near }) : t('nm_need_jobs', { n: NOMIN.needs.jobs }) });
const pastPage = (p) => `<li>${faceAt(p, nominOf().home, whenOf(p.id).age)}<div><small>${t('nm_age', { age: whenOf(p.id).age })}, ${whenOf(p.id).year}</small><p>${t(p.line)}</p><p class="told"><b>${t(!p.said ? 'nm_alone' : p.said === p.way ? 'nm_you' : 'nm_changed')}:</b> ${adviceOf(p, p.way)}</p></div></li>`;
const endingBox = (p, title) => `<div class="her50">${faceAt(p, nominOf().home, 33)}<div><p class="over">${title}</p><h3>${t('ne_' + p.end)}</h3><p>${t(`ne_${p.end}_t`)}</p>${p.family.length ? `<p class="small">${p.family.map((k) => t(k)).join(' ')}</p>` : ''}</div></div>`;
const foundNomin = () => book.get().nomin.filter((k) => NOMIN.endings[k]).length, allNomin = () => Object.keys(NOMIN.endings).length;
const collectionRow = () => `<div class="foundrow"><div class="oreline"><u style="--w:${foundNomin() / allNomin() * 100}%"></u></div>${btn('nominBook', t('nm_found', { n: foundNomin(), all: allNomin() }), 'pill')}</div>`;
function letterPage(p) {
  const at = whenOf(p.id);
  return `<article class="letter">${faceAt(p, nominOf().home, at.age)}<div><small>${t('nm_age', { age: at.age })}, ${at.year}</small><p>${t(p.line)}</p><p class="asks">${t(p.ask)}</p></div></article>
    <h3>${t('nm_ask')}</h3><div class="tells">${p.ways.map(({ k, no }) => `<button class="pickone" data-act="tell" data-k="${k}" aria-pressed="${p.said === k}" ${no ? 'disabled' : ''}><b>${adviceOf(p, k)}</b><span>${meansOf(p, k)}</span>${no ? `<em>${whyNot(no)}</em>` : ''}</button>`).join('')}</div>
    <div id="reply" aria-live="polite">${p.said ? `<p class="reply"><b>${t('nomin')}:</b> ${quoted(t(`na_${p.id}_${p.way}_r`))}</p>` : `<p class="small">${t('nm_self')}</p>`}</div>`;
}
function nominSheet() {
  const pages = lifeOf(), now = openLetter(), past = now ? pages.slice(0, -1) : pages, next = letterTurns(engine.eco.turns).find((l) => l.turn >= app.game.turn), home = nominOf() ? nominOf().home : homeOf(engine.startOf(app.game.seed));
  const wait = `<p class="small">${next && next.id !== 'end' ? t('nm_waits', { year: next.year }) : t('nm_last')}</p>`;
  sheet(`<h2>${t('nm_title')}</h2>${now ? `${letterPage(now)}${now.said ? wait : ''}${nominNeeds()}` : `<article class="letter">${nominFace('child', home)}<div><small>${t('nm_age', { age: 10 })}, 2027</small><p>${t('nh_' + home)}</p><p>${t('nm_meet')}</p></div></article><p class="small">${t('nm_first')}</p>`}
    ${past.length ? `<h3>${t('nm_past')}</h3><ol class="lifeline">${past.slice().reverse().map(pastPage).join('')}</ol>` : ''}${collectionRow()}<p class="small">${t('nm_made')}</p>`, false, 'nomin');
}

// ---------- 2050 ----------
const herEnd = () => { const p = lifeOf().at(-1); return p && p.id === 'end' ? p : null; };
function nominFinal() {
  const p = herEnd(); if (!p) return '';
  return `<div class="stack final50">${endingBox(p, `${t('nm_2050')}, 33`)}${app.fin.freshLife ? `<p class="verdict">${t('nm_fresh')}</p>` : ''}<div class="pair">${btn('nominEnd', t('nm_open'), 'pill')}${btn('nominPicture', t('nm_picture'), 'pill')}</div></div>`;
}
// Her whole life, with every answer open to change. d: a letter and the other answer.
function nominEndSheet(stay) {
  const real = lifeOf(), own = Object.fromEntries(real.filter((p) => p.way).map((p) => [p.id, p.way])), other = app.nif || {}, changed = Object.keys(other).length > 0, pages = lifeOf({ ...own, ...other }), end = pages.at(-1), y = $('sheet').scrollTop;
  sheet(`<h2>${t('nm_title')}</h2><div class="stuck">${faceAt(end, nominOf().home, 33)}<div><p class="over">${changed ? t('nm_would') : `${t('nm_2050')}, 33`}</p><h3>${t('ne_' + end.end)}</h3></div></div><div class="endtext"><p>${t(`ne_${end.end}_t`)}</p><p class="small">${end.family.map((k) => t(k)).join(' ')}</p>${changed ? btn('nominReal', t('nm_real'), 'pill') : ''}</div>
    <h3>${t('nm_if')}</h3><p class="small">${t('nm_ifText')}</p><ol class="lifeline">${pages.slice(0, -1).map((p) => `<li>${faceAt(p, nominOf().home, whenOf(p.id).age)}<div><small>${t('nm_age', { age: whenOf(p.id).age })}, ${whenOf(p.id).year}</small><p>${t(p.line)}</p><p class="asks">${t(p.ask)}</p><div class="other">${p.ways.map(({ k, no }) => `<button data-act="nominIf" data-id="${p.id}" data-k="${k}" aria-pressed="${p.way === k}" ${no ? `disabled title="${whyNot(no)}"` : ''}>${adviceOf(p, k)}</button>`).join('')}</div></div></li>`).join('')}</ol>${collectionRow()}<p class="small">${t('nm_made')}</p>`);
  if (stay) $('sheet').scrollTop = y;
}
// Her picture to keep: the same look as the country's picture in extras.js.
async function drawNomin() {
  const c = document.createElement('canvas'), x = c.getContext('2d'), W = 1080, H = 1350, pad = 64, p = herEnd(); c.width = W; c.height = H;
  await cardFonts(); const line = pen(x, W, pad), bg = x.createLinearGradient(0, 0, 0, H); [[0, '#0b1030'], [0.6, '#26309a'], [1, '#8a3a6a']].forEach(([a, k]) => bg.addColorStop(a, k)); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const svg = (html) => loadPicture('data:image/svg+xml,' + encodeURIComponent(html.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560"'))), home = nominOf().home;
  const faces = await Promise.all([svg(nominFace(NOMIN.endings[p.end].look, p.place)), ...lifeOf().slice(0, -1).slice(-7).map((q) => svg(faceAt(q, home, whenOf(q.id).age)))]), mark = await loadPicture(logoPicture());
  if (mark) x.drawImage(mark, pad - 10, 34, 330, 330 * mark.height / mark.width);
  x.textAlign = 'right'; x.font = '700 30px Onest'; x.fillStyle = '#c3c8f2'; x.fillText('2027–2050', W - pad, 86); x.textAlign = 'left';
  if (faces[0]) x.drawImage(faces[0], pad, 150, 480, 480); faces.slice(1).forEach((f, i) => { if (f) x.drawImage(f, 580 + (i % 2) * 112, 150 + Math.floor(i / 2) * 124, 100, 100); });
  let y = line(`${t('nm_2050')}, 33`, 710, 32, 700, '#ffc93d'); y = line(t('ne_' + p.end), y + 44, 74, 800, '#fff', { family: 'Dawn', high: 1.08 }); y = line(t(`ne_${p.end}_t`), y + 4, 39, 600, '#e6e8ff', { high: 1.3 });
  if (p.family.length) line(p.family.map((k) => t(k)).join(' '), y + 18, 31, 500, '#c3c8f2', { high: 1.3, rows: 5 });
  line(t('nm_cardAsk'), H - 76, 30, 800, '#ffc93d', { rows: 1 }); line(t('nm_made'), H - 34, 18, 500, '#c3c8f2', { rows: 1 }); return c;
}

const nominActs = {
  nomin() { if (app.step === 'end') return act.nominEnd(); nominSheet(); },
  // Your answer. It can be changed until the next letter comes.
  tell(d) {
    const g = app.game, p = openLetter(); if (!p || !p.ways.some((w) => w.k === d.k && !w.no)) return;
    g.nomin = { ...g.nomin, says: { ...g.nomin.says, [p.id]: d.k } }; play('pick'); store.set({ app, prefs });
    const y = $('sheet').scrollTop; nominSheet(); $('sheet').scrollTop = y; const b = $('sheet').querySelector(`[data-act=tell][data-k=${d.k}]`); if (b) b.focus({ preventScroll: true }); const r = $('reply'); if (r) r.scrollIntoView({ block: 'nearest', behavior: prefs.still ? 'auto' : 'smooth' });
    const card = $('now').querySelector('.story.nomin'); if (card) card.outerHTML = nominCard(); sideMenu();
  },
  nominEnd() { app.nif = null; nominEndSheet(); },
  nominIf(d) { app.nif = { ...app.nif, [d.id]: d.k }; play('pick'); nominEndSheet(true); const b = $('sheet').querySelector(`[data-id=${d.id}][data-k=${d.k}]`); if (b) b.focus({ preventScroll: true }); },
  nominReal() { app.nif = null; play('drop'); nominEndSheet(true); },
  nominBook() {
    const got = book.get().nomin;
    sheet(`<h2>${t('nm_book')}</h2><p>${t('nm_found', { n: foundNomin(), all: allNomin() })}</p><div class="lives">${Object.keys(NOMIN.endings).reverse().map((k) => { const on = got.includes(k); return `<button data-act="nominHint" data-k="${k}" class="${on ? 'got' : ''}">${nominFace(NOMIN.endings[k].look, NOMIN.endings[k].hint.includes('place_land') ? 'land' : NOMIN.endings[k].hint.includes('place_away') ? 'away' : 'ub')}<b>${on ? t('ne_' + k) : '?'}</b></button>`; }).join('')}</div>`);
  },
  nominHint(d) {
    const e = NOMIN.endings[d.k], on = book.get().nomin.includes(d.k); play('open');
    sheet(`<h2>${on ? t('ne_' + d.k) : t('nm_unknown')}</h2>${on ? `<p>${t(`ne_${d.k}_t`)}</p>` : `<p>${t('nm_hint')}</p><ul class="dots-list">${e.hint.map((h) => `<li>${t('na_' + h)}</li>`).join('')}</ul><p class="small">${t('nm_hintLand')}</p>`}${btn('nominBook', `${BACK}${t('nm_book')}`, 'pill tomenu')}`);
  },
  async nominPicture() { const c = await drawNomin(); play('better'); saveSheet(c, t('nm_picture'), t('ne_' + herEnd().end), 'nextgolia-nomin'); },
};
