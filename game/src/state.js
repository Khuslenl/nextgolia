// THE GOVERNMENT AT WORK: the desk, the stories, picking ministers, votes and elections. The government page is in budget.js.
// The rules are in country/mongolia-government.js and country/mongolia-stories.js, the words in text-state.js.
// ui.js puts these screens and buttons together with the others.

const MINISTER_FACE = { accountant: ['official', 1], banker: ['boss', 3], trader: ['shop', 2], teacher: ['teacher', 6], doctor: ['doctor', 7], champion: ['champion', 3], engineer: ['worker', 5], boss: ['minechief', 9], inventor: ['inventor', 4], elder: ['elder', 13], scientist: ['scientist', 11], ranger: ['ranger', 2] };
const ministerFace = (id) => (id ? portrait(...MINISTER_FACE[id]) : `<span class="portrait nobody">?</span>`);
const minister = (id) => t(id ? 'min_' + id : 'nobody');
const BLOC_COLOR = { own: '#ffc93d', herders: '#4bf2b8', families: '#ff7a9d', young: '#51c8ff', business: '#b79bff' };

// ---------- Parliament as a picture: one dot for each of the 126 seats ----------
// parts: [{ color, n, off }]. A line stands where the majority begins.
function hemicycle(parts, need) {
  const all = parts.reduce((a, p) => a + p.n, 0), rows = [46, 57, 68, 79, 90, 101], len = rows.reduce((a, r) => a + r, 0), spots = [];
  let left = all; rows.forEach((r, i) => { const n = i === rows.length - 1 ? left : Math.round(all * r / len); left -= n; for (let k = 0; k < n; k++) { const a = Math.PI * (n === 1 ? 0.5 : k / (n - 1)); spots.push([a, 110 - Math.cos(a) * r, 108 - Math.sin(a) * r]); } });
  spots.sort((a, b) => a[0] - b[0]); let i = 0; const dots = parts.flatMap((p) => Array.from({ length: p.n }, () => { const [, x, y] = spots[i++]; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.100" fill="${p.color}" ${p.off ? 'opacity=".22"' : ''}/>`; })).join('');
  const a = Math.PI * need / all;
  return `<svg class="hemi" viewBox="0 0 220 116" aria-hidden="true">${dots}<path d="M${110 - Math.cos(a) * 38} ${108 - Math.sin(a) * 38}L${110 - Math.cos(a) * 109} ${108 - Math.sin(a) * 109}" stroke="#fff" stroke-width="1.600" stroke-dasharray="4 3"/></svg>`;
}
const seatParts = (s) => ['own', ...engine.BLOCS].map((g) => ({ color: BLOC_COLOR[g], n: s[g] }));
const legend = (s) => `<ul class="blocs">${['own', ...engine.BLOCS].map((g) => `<li style="--r:${BLOC_COLOR[g]}"><i></i>${t('bloc_' + g)} <b>${s[g]}</b></li>`).join('')}</ul>`;

// ---------- The desk: what can't wait stands above the people at the door ----------
const chairEmpty = (g) => engine.gov && knows('gov') && !g.short && engine.POSTS.find((p) => !g.rule.team[p] && !g.visits.some((v) => v.post === p));
const electionNow = (g) => (engine.gov && !g.short ? engine.electionIn(g.turn) : null);
const deskWaits = (g) => !!engine.gov && ((g.desk.length > 0 && engine.canSettle(g)) || (engine.hoursLeft(g) > 0 && (!!chairEmpty(g) || (!!electionNow(g) && !g.run))) || (!g.short && (g.sworn === false || engine.POSTS.some((p) => engine.isFree(g, p) && !g.rule.team[p]))));
const anyoneLeft = (g) => (engine.hoursLeft(g) > 0 && engine.waiting(g).length > 0) || deskWaits(g);
function deskItems(g, free) {
  if (!engine.gov) return [];
  const card = (act, k, pic, over, title, note, cls = '') => `<li><button class="visitor urgent ${cls}" data-act="${act}" data-k="${k}" ${free || act === 'gov' || (act === 'pickFor' && engine.isFree(g, k)) || (act === 'scene' && engine.canSettle(g) && !g.visits.some((v) => v.tale)) ? '' : 'disabled'}>${pic}<span><small>${over}</small><b>${title}</b>${note ? `<i>${note}</i>` : ''}</span></button></li>`;
  const year2 = electionNow(g), empty = chairEmpty(g), now = g.short ? [] : engine.POSTS.filter((p) => (g.rule.team[p] || {}).id === 'now');
  return [
    ...g.desk.map((id) => { const x = engine.sceneOf(g, id), key = `s_${id}_${g.tales[id].at}`, who = engine.ministerOf(g, id); return card('scene', id, portrait(x.who, seedOf(key) % 15), `${t(key + '_who')} <em>${t(g.tales[id].path.length ? 'goesOn' : 'urgent')}</em>`, t(key), who ? t('ifSkipped', { who: lower(minister(who)) }) : t('ifSkippedNobody')); }),
    ...(year2 && !g.run ? [card('camp', '', `<span class="portrait ballot">${sign('laws')}</span>`, `<em>${t('campaignCall', { year: year2 })}</em>`, t('campaignCall_t'), '', 'vote-card')] : []),
    ...(g.sworn === false ? [card('gov', 'parl', `<span class="portrait ballot">${sign('people')}</span>`, `<em>${t('todayDesk')}</em>`, t('whoGoesOn'), t('whoGoesOn_t'), 'vote-card')] : []),
    ...(now.length ? [card('gov', 'team', letters(actingOf(now[0])), `<em>${t('todayDesk')}</em>`, t('stillNow'), t(g.turn ? 'stillNow_t' : 'todayDesk_t', { n: now.length }))] : []),
    ...(empty ? [card('pickFor', empty, ministerFace(null), `<em>${t('emptyChair')}</em>`, t('emptyChair_t', { post: t('post_' + empty) }), '')] : []),
  ];
}
const lower = (s) => (prefs.lang === 'mn' ? s[0].toLowerCase() + s.slice(1) : s.replace(/^The /, 'the ').replace(/^Nobody/, 'nobody'));

// ---------- How it came to this ----------
function whyLine(id, tale) {
  const c = tale.why; if (!c) return t('why_none');
  const [kind, a] = c, post = t('post_' + a);
  if (kind === 'nolaw') return t('why_nolaw', { law: t('law_' + a) });
  if (kind === 'thin') return t('why_thin', { post }); if (kind === 'dial') return t(a === 'money' ? 'why_dial_money' : 'why_dial', { post });
  if (kind === 'minister') return t('why_minister', { who: minister(a) });
  if (kind === 'risky') { const y = app.game.rule.team[tale.post]; return y ? t('why_risky', { who: minister(y.id) }) : t('why_none'); }
  if (kind === 'sad') return t('why_sad', { who: t('p_' + a) }); if (kind === 'low') return t('why_low', { metric: t(a) });
  return TEXT['why_' + kind] ? t('why_' + kind) : t('why_none');
}
const stepLine = (id, x) => `<li><small>${year(x.turn).from}</small><span>${x.by ? t('they_did', { who: minister(x.by === 'nobody' ? null : x.by), what: t('quote', { x: t(`s_${id}_${x.scene}_${x.way}`) }) }) : t('you_did', { what: t('quote', { x: t(`s_${id}_${x.scene}_${x.way}`) }) })}</span></li>`;
const chainOf = (id, tale) => `<div class="cause"><h3>${t('howItCame')}</h3><ol class="steps-back"><li class="root"><small>${year(tale.since).from}</small><span>${whyLine(id, tale)}</span></li>${tale.path.map((x) => stepLine(id, x)).join('')}</ol></div>`;
const STORY_SOURCE = { coal: 'coaltheft', dam: 'egiin', sick: 'measles2025', town: 'nalaikh', move: 'cityban', bank: 'savings', dino: 'dino', raise: 'strike2025', cold: 'darkhours', wells: 'gobiwells', leave: 'abroad' };

const stateScreens = {
  // One scene of a story: how it came to this, what is going on now, and what you can do.
  scene() {
    const g = app.game, id = app.guest, tale = g.tales[id], told = app.told, at = told ? told.scene : tale.at, x = engine.stories[id].scenes[at], key = `s_${id}_${at}`, face1 = portrait(x.who, seedOf(key) % 15), who = engine.ministerOf(told ? told.old : g, id);
    if (!told) {
      const tip = engine.advice(g, id), fact = !tale.path.length && TEXT[`s_${id}_fact`] ? `<p class="fact"><b>${t('realFact')}.</b> ${t(`s_${id}_fact`)} ${sourceLine(STORY_SOURCE[id])}</p>` : '';
      const card = (w) => { const y = x.ways[w], open = engine.allowedWay(g, y), poor = g.coins + (y.now || 0) < 0, on = app.pick === w; return `<li><button class="way answer ${on ? 'on' : ''} ${open ? '' : 'shut'}" data-act="lean" data-k="${w}" aria-pressed="${on}" ${open && !poor ? '' : 'disabled'}><b>${t(`${key}_${w}`)}</b><span class="what">${t(`${key}_${w}_t`)}</span><span class="meta">${y.now ? `<span class="tagc">${cash(y.now, true)}</span>` : ''}${y.stay ? `<span class="lasts">${t('until2050')}</span>` : ''}</span>${y.if ? `<span class="only ${open ? 'has' : 'lacks'}"><em>${open ? '✓' : '✗'}</em> ${t('onlyIf', { need: need(y.if) })}</span>` : ''}${tip === w ? `<span class="tip">${ministerFace(who)}${t('pickedBy', { who: minister(who) })}</span>` : ''}</button></li>`; };
      return say(t(key), `${t(key + '_who')}, ${year(g.turn).from} · ${t('s_' + id)}`, '', 'loud') + dock(`<div class="lead1">${coach()}<div class="guest">${face1}<p class="lead">${t(key + '_t')}</p></div>${chainOf(id, tale)}${fact}</div>
        <div class="solve"><p class="small">${t('sceneNote')}</p><ul class="ways three">${Object.keys(x.ways).map(card).join('')}</ul></div>`, 'two news asking',
        btn('back2door', t('notNow'), 'pill') + btn('settle', app.pick ? t('sayIt') : t('pickReply'), 'big', app.pick ? '' : 'disabled'));
    }
    const y = x.ways[told.way], d = told.faith, gone = y.drop && who;
    return say(t(`${key}_${told.way}`), t('s_' + id)) + dock(`<div class="stack"><div class="guest">${face1}<p class="lead">${t(`${key}_${told.way}_r`)}</p></div></div>
      <div class="stack">${gone ? `<p class="verdict no">${t('mustGo', { who: minister(who) })}</p>` : who && Math.abs(d) > 3 ? `<div class="oneface">${ministerFace(who)}<p>${t(d > 0 ? 'faithUp' : 'faithDown', { who: minister(who) })}</p></div>` : ''}${moodsOf(y)}${y.stay ? `<p>${t('staysSo')}</p>` : ''}<p class="small">${t(tale.over ? 'storyEnds' : 'storyGoesOn')}</p></div>`, 'two', btn('next2see', t(anyoneLeft(g) ? 'nextPerson' : onwardWord())));
  },
  // The campaign before an election.
  camp() {
    const g = app.game, C = engine.gov.election.campaign, y = electionNow(g) || year(g.turn).from, now = engine.forecast(g, engine.feelings(g), app.told || null);
    if (app.told) { const w = app.told; return say(t('camp_' + w), t('elecTitle', { year: y })) + dock(`<div class="stack">${hemicycle(seatParts(now), engine.gov.seats.need)}${legend(now)}</div><div class="stack"><p class="lead">${t(`camp_${w}_r`)}</p><p>${t('campNow', { n: now.own })}</p></div>`, 'two', btn('next2see', t(anyoneLeft(g) ? 'nextPerson' : onwardWord()))); }
    const sad = engine.saddest(g), ask = sad && engine.askOf(g, sad);
    const card = (w) => { const on = app.pick === w, seats = engine.forecast(g, engine.feelings(g), w).own; return `<li><button class="way answer ${on ? 'on' : ''}" data-act="lean" data-k="${w}" aria-pressed="${on}" ${engine.mayRun(g, w) ? '' : 'disabled'}><b>${t('camp_' + w)}</b><span class="what">${w === 'promise' ? (ask ? t('camp_promise_t', { who: t('p_' + sad), need: need(ask) }) : t('camp_promise_none')) : t(`camp_${w}_t`)}</span><span class="meta">${C[w].now ? `<span class="tagc">${cash(C[w].now, true)}</span>` : ''}<span class="lasts">${t('campNow', { n: seats })}</span></span></button></li>`; };
    return say(t('campTitle'), t('elecTitle', { year: y }), '', 'loud') + dock(`<div class="lead1">${hemicycle(seatParts(now), engine.gov.seats.need)}${legend(now)}<p>${t('campText', { n: now.own })}</p></div><div class="solve"><ul class="ways three">${Object.keys(C).map(card).join('')}</ul></div>`, 'two news asking', btn('back2door', t('notNow'), 'pill') + btn('run', app.pick ? t('sayIt') : t('pickReply'), 'big', app.pick ? '' : 'disabled'));
  },
};
const moodsOf = (y) => { const list = Object.entries(y.mood || {}).filter(([, n]) => Math.abs(n) >= 3); return list.length ? `<span class="likes">${list.map(([k, n]) => `<span class="${n > 0 ? 'yes' : 'no'}">${face(n > 0 ? 90 : 8)}${t('p_' + k)}</span>`).join('')}</span>` : ''; };

// What was decided without you, on the way to the problem.
const missedNote = (g) => (g.missed && g.missed.length ? `<div class="missed"><h3>${t('meanwhile')}</h3>${g.missed.map((m) => `<div class="oneface">${ministerFace(m.by)}<p><small>${t('meanwhile_t', { who: minister(m.by) })}</small><b>${t(`s_${m.id}_${m.scene}_${m.way}`)}</b> ${t(`s_${m.id}_${m.scene}_${m.way}_r`)}</p></div>`).join('')}</div>` : '');
// The government in the results of a turn: the election, promises, and ministers who left or think about it.
function stateNews(r, g) {
  const x = r.state; if (!x) return ''; const v = x.vote, out = [], need1 = engine.gov.seats.need;
  if (v) { const d = v.now.own - v.was.own; out.push(`<div class="elected"><h3>${t('elecTitle', { year: v.year })}</h3>${hemicycle(seatParts(v.now), need1)}${legend(v.now)}<p><b>${t(d > 0 ? 'elecMore' : d < 0 ? 'elecLess' : 'elecSame', { n: v.now.own, d: Math.abs(d) })}</b> ${t(v.now.own >= need1 ? 'elecMajor' : 'elecMinor')}${v.first ? ` ${t('elecFirst')}` : ''}${v.ask ? ` ${t('elecAsk', { bloc: t('bloc_' + v.ask.bloc), who: lower(minister(v.ask.who)), post: t('post_' + v.ask.post) })}` : ''}</p></div>`); }
  out.push(billNews(x));
  if (knows('gov')) out.push(reportNews(x));
  for (const q of x.quit) out.push(`<div class="oneface bad">${ministerFace(q.who)}<p>${t('newsQuit', { who: minister(q.who) })}</p></div>`);
  for (const d of x.deals) out.push(`<p class="verdict ${d.ok ? '' : 'no'}">${t(d.ok ? 'newsKept' : 'newsBroken', { who: t('p_' + d.bloc) })}</p>`);
  if (knows('gov') && !g.short) for (const p of engine.POSTS) if (engine.minded(g, p) && g.faith[p] < engine.gov.faith.worry) out.push(`<div class="oneface">${ministerFace(g.rule.team[p].id)}<p>${t('newsWorry', { who: minister(g.rule.team[p].id) })}</p></div>`);
  return out.join('') ? `<div class="statenews">${out.join('')}</div>` : '';
}

const faithWord = (n) => (n >= 55 ? 'loyal' : n >= engine.gov.faith.worry ? 'wavers' : 'leaving');
// Everything that happened, year by year: what you did, what others did without you, and what came of it.
function storyList(g) {
  const line = (c) => {
    if (c.kind === 'story') { const k = `s_${c.id}_${c.scene}`; return `<li class="${c.by ? 'without' : 'mine'}">${c.by ? ministerFace(c.by === 'nobody' ? null : c.by) : portrait(engine.stories[c.id].scenes[c.scene].who, seedOf(k) % 15)}<div><small>${year(c.turn).from} · ${t('s_' + c.id)}</small><b>${t(k)}</b><p>${t(c.by ? 'they_did' : 'you_did', { who: minister(c.by === 'nobody' ? null : c.by), what: t('quote', { x: t(`${k}_${c.way}`) }) })}. ${t(`${k}_${c.way}_r`)}</p></div></li>`; }
    const say2 = { hire: () => t('chron_hire', { who: roleAndName(c.who), post: t('post_' + c.post) }), quit: () => t('newsQuit', { who: minister(c.who) }), vote: () => t('chron_vote', { n: c.own }), sworn: () => t('chron_sworn', { n: c.n }), kept: () => t('newsKept', { who: t('p_' + c.bloc) }), broken: () => t('newsBroken', { who: t('p_' + c.bloc) }) }[c.kind]();
    return `<li class="short k-${c.kind}"><div><small>${c.year || year(c.turn).from}</small><b>${say2}</b></div></li>`;
  };
  return g.chron && g.chron.length ? `<ol class="chron">${g.chron.map(line).join('')}</ol>` : `<p>${t('storyNone')}</p>`;
}

// ---------- A law and its votes ----------
// Deals for a budget that is still a draft wait in app.asks, so a budget that already passed keeps its own.
const dealsFor = (law) => (law === 'budget' && app.budget ? app.asks || [] : (app.plan.deals || []).filter((d) => d.law === law));
const setDeals = (law, list) => { if (law === 'budget' && app.budget) app.asks = list; else app.plan.deals = [...(app.plan.deals || []).filter((d) => d.law !== law), ...list]; };
function billSheet(law) {
  const g = app.game, deals = dealsFor(law), money = law === 'budget', proj = app.bill && app.bill.id === law ? app.bill : null, dial = money ? app.budget : null, v = engine.votesOn(g, law, deals, undefined, dial), left = sums().left - (app.plan.laws.includes(law) ? 0 : engine.dealsCost(g, deals)) - (proj ? engine.priceOf(sums().trial, proj) : 0) + (money && passedBudget() ? engine.dealsCost(g, (app.plan.deals || []).filter((d) => d.law === 'budget')) : 0), own = { color: BLOC_COLOR.own, n: g.seats.own }, yes = v.parts.filter((x) => x.yes), no = v.parts.filter((x) => !x.yes), ok = v.yes >= v.need, words = (k, g2) => (proj && TEXT['vwp_' + k] ? `${t('vwp_' + k)} ${TEXT[`bv_${law}_${g2}`] ? t(`bv_${law}_${g2}`) : ''}` : t(money && TEXT['vwb_' + k] ? 'vwb_' + k : 'vw_' + k));
  const pic = hemicycle([own, ...yes.map((x) => ({ color: BLOC_COLOR[x.bloc], n: x.seats })), ...no.map((x) => ({ color: BLOC_COLOR[x.bloc], n: x.seats, off: true }))], v.need);
  const row = (x) => { const cost = engine.dealCost(g, x.bloc), ask = engine.askOf(g, x.bloc), by = year(Math.min(engine.LAST - 1, g.turn + engine.gov.deal.years)).to; return `<li class="${x.yes ? 'aye' : 'nay'}" style="--r:${BLOC_COLOR[x.bloc]}"><div class="who"><b>${t('bloc_' + x.bloc)}</b><span>${t('seatsN', { n: x.seats })}</span></div><p class="small">${x.yes ? '✓' : '✗'} ${words(x.why, x.bloc)}</p>${proj && ok && x.why === 'against' ? `<p class="small">${t('overNote', { n: engine.gov.overruled }).replace('-', '−')}</p>` : ''}${x.deal ? btn('undeal', t('dealOff'), 'pill', `data-k="${law}" data-b="${x.bloc}"`) : x.yes || (ok && !(proj && x.why === 'against')) ? '' : `<div class="offers">${btn('dealWith', t('dealCoins', { n: cash(cost) }), 'pill', `data-k="${law}" data-b="${x.bloc}" data-how="coins" ${left >= cost ? '' : 'disabled'}`)}${ask && !(app.plan.deals || []).some((d) => d.bloc === x.bloc && d.how === 'promise') ? btn('dealWith', `${t('dealPromise', { need: need(ask) })} <small>${t('dealPromise_t', { year: by })}</small>`, 'pill', `data-k="${law}" data-b="${x.bloc}" data-how="promise"`) : ''}</div>`}</li>`; };
  const key = (n) => (n < 0 ? 'm' : n), what = money ? `<p>${t('budgetBill_t')}</p><p class="fact"><b>${t('realFact')}</b> ${t('budgetFact')} ${sourceLine('budgetvote')}</p><h3>${t('billFor')}</h3><ul class="facts">${engine.changedLines(g, dial).map((l) => `<li><b>${t('line_' + l)}: ${t('dial_' + key(dial[l]))}.</b> ${dial[l] ? t(`line_${l}_${key(dial[l])}`) : ''}</li>`).join('')}</ul>` : proj ? billWords(law, proj.at) : `<p>${t(`law_${law}_text`)}</p>`;
  return sheet(`<h2>${money ? t('budgetBill') : proj ? t('projBill') : t('billTitle', { law: t('law_' + law) })}</h2>${what}<div class="pairs">${pic}<p class="count ${ok ? 'yes' : 'no'}"><b>${v.yes}</b> / 126<span>${ok ? t('votesPass') : t('votesShort', { n: v.need - v.yes })}</span></p></div><ul class="votes">${v.parts.map(row).join('')}</ul><p class="small">${t('blocsNote')}</p><div class="pair">${btn(money ? 'gov' : proj ? 'dropBill' : 'laws', t('cancel'), 'pill', money ? 'data-k="budget"' : '')}${btn(proj ? 'passProject' : 'pass', t(proj ? 'passProject' : 'passIt'), 'big', `data-k="${law}" ${ok && left >= 0 ? '' : 'disabled'}`)}</div>`, true);
}

const stateActs = {
  scene(d) { if (!engine.canSettle(app.game)) return; app.guest = d.k; app.pick = null; app.told = null; go('scene', 'open'); },
  settle() {
    if (!app.pick) return; const id = app.guest, old = app.game, post = engine.postOf(old, id), scene = old.tales[id].at, way = app.pick;
    app.game = engine.settle(old, id, way); app.pick = null; app.told = { scene, way, faith: app.game.faith[post] - old.faith[post], old: { rule: old.rule, tales: { [id]: old.tales[id] } } }; go('scene', 'sign');
  },
  camp() { if (!engine.hoursLeft(app.game)) return; app.pick = app.told = null; go('camp', 'open'); },
  run() { if (!app.pick) return; app.game = engine.campaign(app.game, app.pick); app.told = app.pick; app.pick = null; go('camp', 'promise'); },
  story() { sheet(`<h2>${t('storyTitle')}</h2><p class="small">${t('storyText')}</p>${storyList(app.game)}`); },
  pickFor(d) {
    const g = app.game, p = d.k, now = (g.rule.team[p] || {}).id;
    sheet(`<h2>${t('pickTitle', { post: t('post_' + p) })}</h2><p>${t(engine.isFree(g, p) ? 'pickFree' : 'pickText')}</p><p class="small">${t('madeUpRule')}</p><ul class="cabinet pickers">${Object.keys(engine.gov.posts[p]).map((id) => { const x = engine.gov.posts[p][id]; return `<li><button class="chair way" data-act="name" data-p="${p}" data-k="${id}" ${id === now || !engine.mayPick(g, p, id) ? 'disabled' : ''}>${ministerFace(id)}<span><b>${fullName(id)}</b><small>${minister(id)}</small><span class="what">${t(`min_${id}_t`)}</span>${knownBy(id)}<span class="meta">${roadTag(x.road)}${x.risky ? `<span class="lasts bad">${t('risk')}</span>` : ''}${id === now ? `<span class="lasts">${t('inOffice')}</span>` : ''}</span></span></button></li>`; }).join('')}</ul>`);
  },
  name(d) { if (!engine.mayPick(app.game, d.p, d.k)) return; const free = engine.isFree(app.game, d.p); app.game = engine.hire(app.game, d.p, d.k); play('sign'); if (free) { redraw(); return govSheet('team'); } $('sheet').close(); if (anyoneLeft(app.game)) redraw(); else act.next2see(); },
  bill: (d) => billSheet(d.k),
  dealWith(d) { setDeals(d.k, [...dealsFor(d.k), { law: d.k, bloc: d.b, how: d.how }]); play('sign'); billSheet(d.k); },
  undeal(d) { setDeals(d.k, dealsFor(d.k).filter((x) => x.bloc !== d.b)); play('drop'); billSheet(d.k); },
  pass(d) {
    const p = app.plan;
    if (d.k === 'budget') { if (engine.votesOn(app.game, 'budget', dealsFor('budget'), undefined, app.budget).yes < engine.gov.seats.need) return; const deals = dealsFor('budget'); p.dial = { ...app.budget }; app.budget = null; setDeals('budget', deals); app.asks = null; play('law'); redraw(); return govSheet('budget'); }
    if (engine.votesOn(app.game, d.k, dealsFor(d.k)).yes < engine.gov.seats.need) return; if (!p.laws.includes(d.k)) p.laws.push(d.k); play('law'); redraw(); act.laws();
  },
};
