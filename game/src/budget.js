// THE GOVERNMENT PAGE: the state budget and its vote, ministers with report cards, the 126 members, and the numbers in charts.
// The rules are in country/mongolia-government.js, the names in country/mongolia-people.js, the words in text-budget.js.
// ui.js puts these screens and buttons together with the others.

const fullName = (id) => nameIn(MINISTERS[id], prefs.lang);
const roleAndName = (id) => (id === 'now' ? t('nowSeat') : `${minister(id)}, ${fullName(id)}`);
// Real people have no portrait in the game, only their letters.
const letters = (name) => { const n = nameIn(name, prefs.lang).replace('. ', '.').split('.'); return `<span class="portrait who">${n[0]}${n[1][0]}</span>`; };
const realOf = (post) => TODAY.cabinet[TODAY.posts[post]];
const partyOf = (name) => { const m = MEMBERS.find((x) => x.name === name); return m ? m.party : null; };
const todayLine = () => `<small>${t('asOf', { day: dayIn(TODAY.asOf) })}. ${['cabinet', 'cabinetnew'].map((id) => linkTo(id)).join(', ')}</small>`;
const linkTo = (id) => `<a href="${SOURCES[id].url}" target="_blank" rel="noopener">${t(SOURCES[id].who)}</a>`;
const dayIn = (iso) => { const [y, m, d] = iso.split('-').map(Number); return prefs.lang === 'mn' ? `${y} оны ${m} дугаар сарын ${d}` : new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); };
const oneDigit = (n) => (Math.round(n * 10) / 10).toFixed(1);

// ---------- One page with four parts ----------
const govTabs = () => ['budget', 'team', ...(app.game.short ? [] : ['parl']), 'data'];
function govSheet(part) {
  const tabs = govTabs(); if (part) app.govTab = part; if (!tabs.includes(app.govTab)) app.govTab = app.step === 'door' ? 'team' : 'budget';
  const now = app.govTab, body = { budget: budgetPart, team: teamPart, parl: parlPart, data: dataPart }[now]();
  sheet(`<h2>${t('govTitle')}</h2><div class="switch govtabs" role="group" aria-label="${t('govTitle')}">${tabs.map((k) => `<button data-act="govTab" data-k="${k}" aria-pressed="${k === now}">${t('tab_' + k)}</button>`).join('')}</div>${body}`, true, 'gov');
}

// ---------- The budget ----------
const passedDial = () => (app.step === 'plan' && app.plan.dial) || {};
const draftDial = () => (app.step === 'plan' && app.budget) || passedDial();
const drafting = () => app.step === 'plan' && !!app.budget && engine.LINES.some((l) => l in app.budget && app.budget[l] !== (l in passedDial() ? passedDial()[l] : app.game.rule.dial[l] || 0));
const lineEffect = (id, n) => (n ? moodsOf({ mood: engine.gov.lines[id][n].like }) : '');
const REST = { in: 12.4, out: 12 }; // the real budget of 2025 without the lines above: 36.3 in, 34.8 out (percent of the economy, source: budget)
function budgetPart() {
  const g = app.game, plan = app.step === 'plan', rows = engine.budgetOf(g, draftDial()), vote = !g.short;
  const total = (tax) => REST[tax ? 'in' : 'out'] + rows.filter((x) => x.tax === tax).reduce((a, x) => a + (x.real || 0) + (tax ? x.coins : -x.coins), 0), into = total(true), out = total(false);
  const row = (x) => {
    const was = g.rule.dial[x.id] || 0, key = (k) => (k < 0 ? 'm' : k), changed = x.n !== was;
    return `<li class="${changed ? 'changed' : ''}"><div class="linehead"><b>${t('line_' + x.id)}</b><span>${x.real ? t('whole', { n: oneDigit(x.share) }) : `<i>${t('noReal')}</i>`}${x.coins ? ` <em class="${x.coins > 0 ? 'yes' : 'no'}">${cash(x.coins, true)}</em>` : ''}</span></div>
      <div class="switch dial" role="group" aria-label="${t('line_' + x.id)}">${[-1, 0, 1].map((k) => `<button data-act="line" data-p="${x.id}" data-k="${k}" aria-pressed="${k === x.n}" ${plan ? '' : 'disabled'}>${t('dial_' + key(k))}</button>`).join('')}</div>${x.n ? `<p class="small">${t(`line_${x.id}_${key(x.n)}`)}</p>${lineEffect(x.id, x.n)}` : ''}</li>`;
  };
  const raised = rows.filter((x) => x.tax && x.n > 0).length, group = (post) => { const list = rows.filter((x) => x.post === post); return `<h3>${post === 'money' ? t('taxesTitle') : t('spendTitle', { post: t('post_' + post) })}</h3>${post === engine.POSTS[1] && officeOn() ? `<p class="small">${t('deskEffect', { n: Math.round(engine.gov.work.more.power * 100) })}</p>` : ''}<ul class="lines">${list.map(row).join('')}</ul>${post === 'money' && raised ? `<p class="small">${t('collectNote', { n: Math.round(engine.collected(g) * 100) })}${raised > engine.gov.taxed.most ? ` <b class="no">${t('taxedNote')}</b>` : ''}</p>` : ''}${post !== 'money' && g.thin[post] > 1 ? `<p class="small no">${t('thinWarn', { n: g.thin[post] })}</p>` : ''}`; };
  let foot = '';
  if (plan && drafting()) {
    const v = engine.votesOn(g, 'budget', dealsFor('budget'), undefined, app.budget), ok = v.yes >= v.need, d = rows.reduce((a, x) => a + x.coins, 0) - engine.budgetOf(g).reduce((a, x) => a + x.coins, 0);
    foot = `<div class="stick draft"><p><b>${t('draftIs')}</b> ${t('draftCoins', { n: cash(d, true) })}${vote ? ` · <span class="${ok ? 'yes' : 'no'}">${t('draftVotes', { yes: v.yes })}</span>` : ''}</p><div class="pair">${btn('undraft', t('draftUndo'), 'pill')}${btn(vote ? 'billBudget' : 'passBudget', t(vote ? 'passIt' : 'passNow'), 'big')}</div></div>`;
  } else if (plan) foot = `<p class="small">${t('draftNone')}</p>`;
  else foot = `<p class="small">${t('budgetPlanOnly')}</p>`;
  const bar = (key, n, rest, cls) => `<div class="flow f-${cls}"><span>${t(key)}</span><u style="--w:${Math.min(100, n * 2)}%"></u><b>${oneDigit(n)}%</b></div>`;
  const passed = plan && !drafting() && engine.changedLines(g, app.plan.dial).length;
  return `${passed ? `<p class="verdict">${t('budgetPassed')}</p>` : ''}<p class="small">${t('budgetText')}</p><div class="flows">${bar('moneyIn', into, 0, 'in')}${bar('moneyOut', out, 0, 'out')}<p class="small">${t('budgetLeft')}: <b class="${into >= out ? 'yes' : 'no'}">${signed(into - out, 1)}%</b>. ${t('budgetBase')}</p></div>
    ${engine.POSTS.map(group).join('')}<ul class="lines rest"><li><div class="linehead"><b>${t('restIn')}</b><span>${t('whole', { n: oneDigit(REST.in) })}</span></div></li><li><div class="linehead"><b>${t('restOut')}</b><span>${t('whole', { n: oneDigit(REST.out) })}</span></div></li></ul>
    <p class="small">${t('budgetSources')} ${['budget', 'education', 'healthspend'].map(sourceLine).join(' ')}</p><p class="fact"><b>${t('taxFacts')}.</b> ${t('realTax_a')} ${t('realTax_b')} ${sourceLine('taxrates')} ${t('realTax_c')} ${sourceLine('tax2027')}</p>${foot}`;
}

// ---------- Ministers ----------
const gradeColor = (n) => (n >= engine.gov.grade.good ? 'good' : n >= engine.gov.grade.weak ? 'fair' : 'weak');
const gradeTag = (n) => `<b class="grade ${gradeColor(n)}">${n}</b>`;
// The last grades as small bars, the newest one bright.
const gradeBars = (list) => `<span class="gradebars" aria-hidden="true">${list.slice(-8).map((x, i, all) => `<i class="${gradeColor(x.score)} ${i === all.length - 1 ? 'last' : ''}" style="--h:${x.score}%"></i>`).join('')}</span>`;
const tipRecord = (g, id) => { const list = g.tips.filter((x) => x.who === id && x.more !== null && x.due < g.turn); return list.length ? `<p class="small">${t('given', { n: list.filter((x) => x.more >= 0.5).length, all: list.length })}</p>` : ''; };
function realChair(p) {
  const name = realOf(p), party = partyOf(name);
  return `<div class="chair">${letters(name)}<div><small>${t('post_' + p)}: ${t(`post_${p}_t`)}</small><h3>${nameIn(name, prefs.lang)}</h3><p class="small">${t('cab_' + TODAY.posts[p])}${party ? `, ${t('electedFrom', { party: t('pt_' + party) })}` : ''}</p><span class="lasts real">${t('realPerson')}</span></div>`;
}
function teamPart() {
  const g = app.game, door = app.step === 'door' && !g.short, anyNow = engine.POSTS.some((p) => (g.rule.team[p] || {}).id === 'now');
  const pick = (p, y) => (door && !g.visits.some((q) => q.post === p) && (engine.hoursLeft(g) || engine.isFree(g, p)) ? btn('pickFor', t(engine.isFree(g, p) ? 'pickOwn' : y ? 'changeIt' : 'pickIt'), 'pill', `data-k="${p}"`) : '');
  const row = (p) => {
    const y = g.rule.team[p];
    if (y && y.id === 'now') return `<li>${realChair(p)}${pick(p, y)}</div></li>`;
    const n = Math.round(g.faith[p]), w = faithWord(n), marks = y ? g.grades[p].filter((x) => x.who === y.id && x.turn >= y.from) : [], last = marks.at(-1);
    return `<li><div class="chair">${ministerFace(y && y.id)}<div><small>${t('post_' + p)}: ${t(`post_${p}_t`)}</small><h3>${y ? fullName(y.id) : t('noMinister')}</h3><p class="small">${y ? `<b>${minister(y.id)}.</b> ${t(`min_${y.id}_t`)}` : t('noMinister_t')}</p>${y ? `<div class="faith f-${w}"><u style="--w:${n}%"></u><span>${t(w)}</span></div>` : ''}</div>${pick(p, y)}</div>
      ${y ? `<div class="report"><span><b>${t('gradeTitle')}</b> <small>${last ? t('gradeOf', { what: t('grade_' + p) }) : t('gradeNone')}</small></span>${last ? gradeBars(marks) + gradeTag(last.score) : ''}</div>${knownBy(y.id)}${runsNow(p)}${y.old ? `<span class="lasts">${t('experienced')}</span>` : ''}${tipRecord(g, y.id)}` : ''}</li>`;
  };
  const others = Object.keys(TODAY.cabinet).filter((k) => !Object.values(TODAY.posts).includes(k));
  return `<p class="small">${t('govText')}${door ? '' : ` ${t('pickLater')}`}</p>${anyNow ? `<div class="realnote"><p class="small">${t('realRule')} ${t('nowSeat_t')}</p>${todayLine()}</div>` : ''}<ul class="cabinet">${engine.POSTS.map(row).join('')}</ul>
    ${g.deals.length ? `<h3>${t('owedTitle')}</h3><ul class="facts">${g.deals.map((d) => `<li class="${engine.holds(g, d.ask, engine.CITY) ? 'yes' : 'no'}">${t('owed', { who: t('p_' + d.bloc), need: need(d.ask), year: year(Math.min(d.by, engine.LAST - 1)).to })}</li>`).join('')}</ul>` : ''}
    ${!g.short && anyNow ? `<details class="real"><summary>${t('restCabinet')} (${others.length})</summary><ul class="names">${others.map((k) => `<li><b>${nameIn(TODAY.cabinet[k], prefs.lang)}</b><small>${t('cab_' + k)}</small></li>`).join('')}</ul>${todayLine()}</details>` : ''}${engine.POSTS.some((p) => engine.minded(g, p)) ? `<p class="small">${t(anyNow ? 'madeUpSome' : 'madeUpRule')}</p>` : ''}${btn('story', t('storyButton'), 'pill')}`;
}

// ---------- Parliament ----------
// The year since when a made-up group sits there. 0 is today's real parliament.
const termOf = (g) => (g.sworn === null ? 0 : 1 + g.chron.filter((c) => c.kind === 'vote' && !c.first && c.year > TODAY.until).length);
const termYear = (term) => TODAY.until + (term - 1) * 4;
function membersOf(g) {
  const term = termOf(g); if (!term || g.sworn === false) return { term: 0, list: MEMBERS.map((m, id) => ({ ...m, id })) };
  // Real members who go on aren't put in a group. The made-up ones fill the other seats, from the biggest group down.
  const kept = g.kept || [], seats = { own: g.seats.own }; for (const b of engine.BLOCS) seats[b] = g.seats[b];
  for (let i = 0; i < kept.length; i++) { const big = Object.keys(seats).sort((a, b) => seats[b] - seats[a])[0]; seats[big] -= 1; }
  return { term, list: [...kept.map((id) => ({ ...MEMBERS[id], id })), ...madeUp(g.seed, engine.random, seats, term, kept.map((id) => MEMBERS[id]))] };
}
const count = (list, key) => list.reduce((o, x) => ({ ...o, [x[key]]: (o[x[key]] || 0) + 1 }), {});
function parlPart() {
  const g = app.game, { term, list } = membersOf(g), choose = g.sworn === false && app.step === 'door', real = !term, keep = app.keep || [];
  const by = count(real ? list : list.filter((x) => x.party), 'party'), parts = real ? Object.keys(TODAY.parties).map((k) => ({ color: TODAY.parties[k], n: by[k] })) : seatParts(g.seats);
  const head = real ? `<ul class="blocs">${Object.keys(TODAY.parties).map((k) => `<li style="--r:${TODAY.parties[k]}"><i></i>${t('pt_' + k)} <b>${by[k]}</b></li>`).join('')}</ul>` : legend(g.seats);
  const line = (m) => {
    if (m.party) return `<li class="is-real ${choose && keep.includes(m.id) ? 'on' : ''}"><i style="--r:${TODAY.parties[m.party]}"></i><span><b>${nameIn(m.name, prefs.lang)}</b><small>${t('pt_' + m.party)}</small></span>${choose ? `<button class="pill keep" data-act="keepOne" data-k="${m.id}" aria-pressed="${keep.includes(m.id)}">${t(keep.includes(m.id) ? 'goesOn' : 'leaves')}</button>` : real ? '' : `<em>${t('realPerson')}</em>`}</li>`;
    const votes = g.ballots.filter((b) => b.turn > 0 && year(b.turn).from >= termYear(term));
    return `<li><i style="--r:${BLOC_COLOR[m.bloc]}"></i><span><b>${nameIn(m.name, prefs.lang)}</b><small>${t('bloc_' + m.bloc)}</small></span><em>${votes.length ? t('memberVotes', { n: votes.filter((b) => m.bloc === 'own' || b.yes.includes(m.bloc)).length, all: votes.length }) : ''}</em></li>`;
  };
  const places = Object.keys(TODAY.members), open = app.openAt || [];
  const roster = places.map((at) => { const here = list.filter((x) => x.at === at); return `<details class="place" data-at="${at}" ${open.includes(at) ? 'open' : ''}><summary>${t('at_' + at)} <b>${here.length}</b></summary><ul class="names members">${here.map(line).join('')}</ul></details>`; }).join('');
  const ballots = g.ballots.filter((b) => b.turn > 0).slice(-8).reverse().map((b) => `<li class="yes"><small>${year(b.turn).from}</small> ${t('ballotLine', { what: b.law === 'budget' ? t('theBudget') : engine.gov.bills[b.law] ? t(b.law) : t('quote', { x: t('law_' + b.law) }), n: b.n })}</li>`).join('');
  return `${choose ? `<div class="choose"><h3>${t('whoGoesOn')}</h3><p>${t('whoGoesOn_t')}</p><p class="small">${t('keepRule')}</p><div class="pair">${btn('keepAll', t('keepAll'), 'pill')}${btn('keepNone', t('keepNone'), 'pill')}</div></div>` : ''}
    <h3>${real ? t('rosterReal') : t('rosterMade', { year: termYear(term) })}</h3>${real ? `<div class="realnote"><p class="small">${t('realRule')} ${t('rosterNote')}</p><small>${t('asOf', { day: dayIn(TODAY.asOf) })}. ${linkTo('members')}, ${linkTo('constituencies')}</small></div>` : `<p class="small">${t('parlText')} ${sourceLine('seats')}</p>`}
    <div class="pairs">${hemicycle(parts, engine.gov.seats.need)}${head}</div>${!real && (g.kept || []).length ? `<p>${t('keptLine', { n: g.kept.length })}</p>` : ''}${real ? `<p class="small">${t('blocsNote')}</p>` : `<p class="small">${t('madeUpRule')}</p>`}
    <h3>${t('roster')}</h3>${roster}${real ? '' : `<h3>${t('votesTitle')}</h3><ul class="facts">${ballots || `<li>${t('votesNone')}</li>`}</ul>`}${choose ? `<div class="stick draft"><p><b>${t('keepCount', { n: keep.length })}</b></p>${btn('swear', t('keepDone'), 'big')}</div>` : ''}`;
}

// ---------- Numbers and charts ----------
// One line over the years, or two in the same unit. Tap it to read a year; the table below holds everything.
const CHART = { w: 320, h: 118, l: 42, r: 12, t: 10, b: 20 };
function lineChart(title, series, { from = null, to = null, digits = 0, dollars = false } = {}) {
  const C = CHART, all = series.flatMap((s) => s.values.map((v) => v[1])), low = from === null ? Math.min(0, ...all) : from, high = to === null ? Math.max(...all, low + 1) : to, xs = series[0].values.map((v) => v[0]), x0 = xs[0], x1 = Math.max(xs.at(-1), x0 + 1);
  const X = (v) => C.l + (v - x0) / (x1 - x0) * (C.w - C.l - C.r), Y = (v) => C.h - C.b - (v - low) / (high - low) * (C.h - C.t - C.b), brief1 = (v) => (dollars ? `$${+(v * 0.2).toFixed(1)}bn` : Math.abs(v) >= 10000 ? Math.round(v / 1000) + 'k' : Math.abs(v) >= 1000 ? (v / 1000).toFixed(1) + 'k' : String(Math.round(v)));
  const ticks = [low, (low + high) / 2, high], fmt = (v) => dollars ? cash(v) : Number(v.toFixed(digits)).toLocaleString('en-US');
  const at = xs.includes(app.chartYear) ? app.chartYear : null, i = at === null ? xs.length - 1 : xs.indexOf(at);
  const now = series.map((s) => `<span>${series.length > 1 ? `<i style="--r:${s.color}"></i>${s.name} ` : ''}<b>${fmt(s.values[i][1])}</b></span>`).join('');
  return `<figure class="chart"><figcaption><b>${title}</b><span class="reads"><small>${xs[i]}</small>${now}</span></figcaption><svg viewBox="0 0 ${C.w} ${C.h}" data-act="chartAt" data-x0="${x0}" data-x1="${x1}" role="img" aria-label="${title}: ${xs[i]}, ${series.map((s) => `${s.name || ''} ${fmt(s.values[i][1])}`).join(', ')}">
    ${ticks.map((v) => `<path class="grid" d="M${C.l} ${Y(v)}H${C.w - C.r}"/><text x="${C.l - 5}" y="${Y(v) + 3.500}" text-anchor="end">${brief1(v)}</text>`).join('')}<text x="${C.l}" y="${C.h - 5}">${x0}</text><text x="${C.w - C.r}" y="${C.h - 5}" text-anchor="end">${x1}</text>
    <path class="cursor" d="M${X(xs[i])} ${C.t}V${C.h - C.b}"/>${series.map((s) => `<path d="M${s.values.map((v) => `${X(v[0]).toFixed(1)} ${Y(v[1]).toFixed(1)}`).join('L')}" stroke="${s.color}" class="ln"/><circle cx="${X(xs[i])}" cy="${Y(s.values[i][1])}" r="4.500" fill="${s.color}"/>`).join('')}</svg></figure>`;
}
function dataPart() {
  const g = app.game, H = g.history; if (!H.length) return `<p>${t('dataNone')}</p>${realFacts()}`;
  const start = H[0].before, y0 = year(0).from, end = (h) => year(h.turn).to, blue = '#3f8fe8', orange = '#d9691e';
  const m = (k) => [[y0, start[k]], ...H.map((h) => [end(h), h.after[k]])], b = (f) => H.map((h) => [end(h), f(h.book)]), one = (values, name) => [{ name, color: blue, values }];
  const metrics = engine.METRICS.filter((k) => k !== 'income' && knows(k)), nums = [['income', 0], ...metrics.map((k) => [k, 0])];
  const charts = (list) => `<div class="charts">${list.join('')}</div>`;
  const table = `<div class="tablebox"><table><thead><tr><th>${t('yearWord')}</th>${nums.map(([k]) => `<th>${t(k)}</th>`).join('')}<th>${t('coinsWord')}</th><th>${t('debt')}</th>${engine.GROUPS.map((k) => `<th>${t('p_' + k)}</th>`).join('')}</tr></thead><tbody>${H.map((h) => `<tr><th>${end(h)}</th>${nums.map(([k]) => `<td>${Math.round(h.after[k]).toLocaleString('en-US')}</td>`).join('')}<td>${cash(h.book.coins)}</td><td>${cash(h.book.debt)}</td>${engine.GROUPS.map((k) => `<td>${h.book.mood[k]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  return `<p class="small">${t('dataText')}</p><h3>${t('dataMoney')}</h3>${charts([lineChart(t('gr_income'), one(m('income')), { from: 0 }), lineChart(t('gr_money'), [{ name: t('coinsWord'), color: blue, values: b((x) => x.coins) }, { name: t('debt'), color: orange, values: b((x) => x.debt) }], { dollars: true }), lineChart(t('gr_flow'), one(b((x) => x.change)), { dollars: true }), ...(g.short ? [] : [lineChart(t('gr_own'), one(b((x) => x.own)), { from: 0, to: 126 })])])}
    <h3>${t('dataCountry')}</h3>${charts([...metrics.map((k) => lineChart(t(k), one(m(k)), { from: 0, to: 100 })), lineChart(t('gr_stoves'), one(b((x) => x.stoves)), { from: 0, digits: 1 })])}
    ${knows('people') ? `<h3>${t('dataMoods')}</h3>${charts(engine.GROUPS.map((k) => lineChart(t('p_' + k), one(b((x) => x.mood[k])), { from: 0, to: 100 })))}` : ''}<details><summary>${t('dataTable')}</summary>${table}</details>${realFacts()}`;
}
function realFacts() {
  const row = (k, n) => `<li><span>${t('realRow_' + k)}</span><b>${t('whole', { n })}</b></li>`;
  return `<h3>${t('realTitle')}</h3><ul class="bill">${row('in', 36.3)}${row('out', 34.8)}${row('mining', '9.0')}${row('debt', 45.1)}${row('ceiling', 60)}</ul><p class="small">${sourceLine('budget')} ${sourceLine('ceiling')}</p>`;
}

// ---------- What ministers suggest, on the planning table ----------
const ideaIn = (x) => { const p = app.plan, [what, id, n] = x.do; return what === 'line' ? !!p.dial && p.dial[id] === n : what === 'law' ? p.laws.includes(id) : what === 'build' ? p.builds.some((b) => b.id === id && !b.up) : what === 'repay' ? p.borrow < 0 : what === 'borrow' ? p.borrow > 0 : p.speed === id; };
const claimWord = (k) => (TEXT['claim_' + k] ? t('claim_' + k) : lower(t(k)));
function tipCards() {
  if (!engine.gov || !knows('gov')) return ''; const list = engine.ideas(app.game).filter((x) => (x.do[0] === 'law' ? knows('laws') : x.do[0] === 'build' ? known(x.do[1]) : ['repay', 'borrow'].includes(x.do[0]) ? knows('money') : true)); if (!list.length) return '';
  return `<section class="tips"><h3>${t('tipsTitle')}</h3><p class="small">${t('tipsText')}</p><ul>${list.map((x) => { const on = ideaIn(x); return `<li class="${on ? 'on' : ''}"><button data-act="hear" data-k="${x.id}">${ministerFace(x.who)}<span><small>${roleAndName(x.who)}</small><b>${t('idea_' + x.id)}</b><span class="what">${t(`idea_${x.id}_t`)}</span><span class="meta">${t('tipSays', { what: claimWord(x.claim) })}</span></span><em>${t(on ? 'tipIn' : 'tipDo')}</em></button></li>`; }).join('')}</ul></section>`;
}
// What came of advice the player took, and the report cards, after a turn.
function reportNews(x) {
  const out = [];
  for (const y of x.tips || []) { const n = y.more, k = n >= 0.5 ? 'tipRight' : n <= -0.5 ? 'tipWrong' : 'tipFlat'; out.push(`<div class="oneface">${ministerFace(y.who)}<p><b class="${n >= 0.5 ? 'yes' : n <= -0.5 ? 'no' : ''}">${t(k, { who: minister(y.who), what: t('idea_' + y.id) })}</b> <small>${t('tipMore', { metric: cap(claimWord(y.claim)), n: signed(n, 1) })}</small></p></div>`); }
  const G = x.grades || {}, posts = engine.POSTS.filter((p) => p in G), who = (p) => { const list = app.game.grades[p]; return list.at(-1).who; };
  if (posts.length && knows('gov')) out.push(`<div class="allgrades"><b>${t('gradeAll')}</b><ul>${posts.map((p) => `<li>${ministerFace(who(p))}<span>${t('post_' + p)}</span>${gradeTag(G[p])}</li>`).join('')}</ul></div>`);
  for (const p of G.old || []) out.push(`<div class="oneface">${ministerFace(who(p))}<p>${t('nowOld', { who: minister(who(p)) })}</p></div>`);
  if (knows('gov')) for (const p of G.weak || []) out.push(`<div class="oneface bad">${ministerFace(who(p))}<p>${t('nowWeak', { who: minister(who(p)) })}</p></div>`);
  return out.join('');
}

// Opening the page again must not jump back to its top.
const stayGov = () => { const y = $('sheet').scrollTop; app.openAt = [...$('sheet').querySelectorAll('.place[open]')].map((e) => e.dataset.at); govSheet(); $('sheet').scrollTop = y; };
const budgetActs = {
  gov: (d) => govSheet((d && d.k) || null),
  govTab(d) { play('pick'); govSheet(d.k); $('sheet').scrollTop = 0; $('sheet').querySelector(`[data-act=govTab][data-k=${d.k}]`).focus({ preventScroll: true }); },
  line(d) { if (app.step !== 'plan') return; app.budget = { ...draftDial(), [d.p]: +d.k }; app.asks = null; play(+d.k > 0 ? 'better' : 'pick'); stayGov(); const b = $('sheet').querySelector(`[data-act=line][data-p=${d.p}][data-k="${d.k}"]`); if (b) b.focus({ preventScroll: true }); },
  undraft() { app.budget = app.asks = null; play('drop'); stayGov(); },
  billBudget: () => billSheet('budget'),
  passBudget() { app.plan.dial = { ...app.budget }; app.budget = app.asks = null; play('law'); redraw(); stayGov(); },
  hear(d) {
    const x = engine.ideas(app.game).find((y) => y.id === d.k); if (!x) return; const [what, id, n] = x.do;
    if (what === 'line') { if (!ideaIn(x)) { app.budget = { ...draftDial(), [id]: n }; app.asks = null; } govSheet('budget'); const e = $('sheet').querySelector(`[data-act=line][data-p=${id}]`); if (e) e.closest('li').scrollIntoView({ block: 'center' }); return; }
    if (what === 'law') return ideaIn(x) ? act.laws() : act.bill({ k: id }); if (what === 'build') return ideaIn(x) ? null : act.arm({ k: id }); if (what === 'speed') return act.mineHelp(); act.money();
  },
  keepOne(d) { const id = +d.k, k = app.keep || []; app.keep = k.includes(id) ? k.filter((x) => x !== id) : [...k, id]; play('pick'); stayGov(); const b = $('sheet').querySelector(`[data-act=keepOne][data-k="${id}"]`); if (b) b.focus({ preventScroll: true }); },
  keepAll() { app.keep = MEMBERS.map((_, i) => i); play('better'); stayGov(); },
  keepNone() { app.keep = []; play('drop'); stayGov(); },
  swear() { app.game = engine.swear(app.game, app.keep || []); app.keep = null; app.openAt = []; play('sign'); redraw(); govSheet('team'); $('sheet').scrollTop = 0; },
  chartAt(d, b, e) { const r = b.getBoundingClientRect(), C = CHART, x = ((e ? e.clientX : r.right) - r.left) / r.width * C.w, part = Math.max(0, Math.min(1, (x - C.l) / (C.w - C.l - C.r))), want = +d.x0 + part * (d.x1 - d.x0), all = app.game.history.map((h) => year(h.turn).to); app.chartYear = all.sort((p, q) => Math.abs(p - want) - Math.abs(q - want))[0]; stayGov(); },
};
