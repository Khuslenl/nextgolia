// THE GOVERNMENT: the desk, the stories, ministers, budgets, parliament and elections.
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
const deskWaits = (g) => !!engine.gov && ((g.desk.length > 0 && engine.canSettle(g)) || (engine.hoursLeft(g) > 0 && (!!chairEmpty(g) || (!!electionNow(g) && !g.run))));
const anyoneLeft = (g) => (engine.hoursLeft(g) && (engine.waiting(g).length || envoyWaits(g))) || deskWaits(g);
function deskItems(g, free) {
  if (!engine.gov) return [];
  const card = (act, k, pic, over, title, note, cls = '') => `<li><button class="visitor urgent ${cls}" data-act="${act}" data-k="${k}" ${free || act === 'gov' || (act === 'scene' && engine.canSettle(g) && !g.visits.some((v) => v.tale)) ? '' : 'disabled'}>${pic}<span><small>${over}</small><b>${title}</b>${note ? `<i>${note}</i>` : ''}</span></button></li>`;
  const year2 = electionNow(g), empty = chairEmpty(g);
  return [
    ...g.desk.map((id) => { const x = engine.sceneOf(g, id), key = `s_${id}_${g.tales[id].at}`, who = engine.ministerOf(g, id); return card('scene', id, portrait(x.who, seedOf(key) % 15), `${t(key + '_who')} <em>${t(g.tales[id].path.length ? 'goesOn' : 'urgent')}</em>`, t(key), who ? t('ifSkipped', { who: lower(minister(who)) }) : t('ifSkippedNobody')); }),
    ...(year2 && !g.run ? [card('camp', '', `<span class="portrait ballot">${sign('laws')}</span>`, `<em>${t('campaignCall', { year: year2 })}</em>`, t('campaignCall_t'), '', 'vote-card')] : []),
    ...(!g.turn && !g.short ? [card('gov', '', ministerFace(g.rule.team.money && g.rule.team.money.id), `<em>${t('meetGov')}</em>`, engine.POSTS.filter((p) => g.rule.team[p]).map((p, i) => (i ? lower : cap)(minister(g.rule.team[p].id))).join(', '), t('meetGov_t'))] : []),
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
      const card = (w) => { const y = x.ways[w], open = engine.allowedWay(g, y), poor = g.coins + (y.now || 0) < 0, on = app.pick === w; return `<li><button class="way answer ${on ? 'on' : ''} ${open ? '' : 'shut'}" data-act="lean" data-k="${w}" aria-pressed="${on}" ${open && !poor ? '' : 'disabled'}><b>${t(`${key}_${w}`)}</b><span class="what">${t(`${key}_${w}_t`)}</span><span class="meta">${y.now ? `<span class="tagc">${signed(y.now)}${coin}</span>` : ''}${y.stay ? `<span class="lasts">${t('until2050')}</span>` : ''}</span>${y.if ? `<span class="only ${open ? 'has' : 'lacks'}"><em>${open ? '✓' : '✗'}</em> ${t('onlyIf', { need: need(y.if) })}</span>` : ''}${tip === w ? `<span class="tip">${ministerFace(who)}${t('pickedBy', { who: minister(who) })}</span>` : ''}</button></li>`; };
      return say(t(key), `${t(key + '_who')}, ${year(g.turn).from} · ${t('s_' + id)}`, '', 'loud') + dock(`<div class="lead1">${coach()}<div class="guest">${face1}<p class="lead">${t(key + '_t')}</p></div>${chainOf(id, tale)}${fact}</div>
        <div class="solve"><p class="small">${t('sceneNote')}</p><ul class="ways three">${Object.keys(x.ways).map(card).join('')}</ul></div>`, 'two news asking',
        btn('back2door', t('notNow'), 'pill') + btn('settle', app.pick ? t('sayIt') : t('pickReply'), 'big', app.pick ? '' : 'disabled'));
    }
    const y = x.ways[told.way], d = told.faith, gone = y.drop && who;
    return say(t(`${key}_${told.way}`), t('s_' + id)) + dock(`<div class="stack"><div class="guest">${face1}<p class="lead">${t(`${key}_${told.way}_r`)}</p></div></div>
      <div class="stack">${gone ? `<p class="verdict no">${t('mustGo', { who: minister(who) })}</p>` : who && Math.abs(d) > 3 ? `<div class="oneface">${ministerFace(who)}<p>${t(d > 0 ? 'faithUp' : 'faithDown', { who: minister(who) })}</p></div>` : ''}${moodsOf(y)}${y.stay ? `<p>${t('staysSo')}</p>` : ''}<p class="small">${t(tale.over ? 'storyEnds' : 'storyGoesOn')}</p></div>`, 'two', btn('next2see', t(anyoneLeft(g) ? 'nextPerson' : 'toProblem')));
  },
  // The campaign before an election.
  camp() {
    const g = app.game, C = engine.gov.election.campaign, y = electionNow(g) || year(g.turn).from, now = engine.forecast(g, engine.feelings(g), app.told || null);
    if (app.told) { const w = app.told; return say(t('camp_' + w), t('elecTitle', { year: y })) + dock(`<div class="stack">${hemicycle(seatParts(now), engine.gov.seats.need)}${legend(now)}</div><div class="stack"><p class="lead">${t(`camp_${w}_r`)}</p><p>${t('campNow', { n: now.own })}</p></div>`, 'two', btn('next2see', t(anyoneLeft(g) ? 'nextPerson' : 'toProblem'))); }
    const sad = engine.saddest(g), ask = sad && engine.askOf(g, sad);
    const card = (w) => { const on = app.pick === w, seats = engine.forecast(g, engine.feelings(g), w).own; return `<li><button class="way answer ${on ? 'on' : ''}" data-act="lean" data-k="${w}" aria-pressed="${on}" ${engine.mayRun(g, w) ? '' : 'disabled'}><b>${t('camp_' + w)}</b><span class="what">${w === 'promise' ? (ask ? t('camp_promise_t', { who: t('p_' + sad), need: need(ask) }) : t('camp_promise_none')) : t(`camp_${w}_t`)}</span><span class="meta">${C[w].now ? `<span class="tagc">${signed(C[w].now)}${coin}</span>` : ''}<span class="lasts">${t('campNow', { n: seats })}</span></span></button></li>`; };
    return say(t('campTitle'), t('elecTitle', { year: y }), '', 'loud') + dock(`<div class="lead1">${hemicycle(seatParts(now), engine.gov.seats.need)}${legend(now)}<p>${t('campText', { n: now.own })}</p></div><div class="solve"><ul class="ways three">${Object.keys(C).map(card).join('')}</ul></div>`, 'two news asking', btn('back2door', t('notNow'), 'pill') + btn('run', app.pick ? t('sayIt') : t('pickReply'), 'big', app.pick ? '' : 'disabled'));
  },
};
const moodsOf = (y) => { const list = Object.entries(y.mood || {}).filter(([, n]) => Math.abs(n) >= 3); return list.length ? `<span class="likes">${list.map(([k, n]) => `<span class="${n > 0 ? 'yes' : 'no'}">${face(n > 0 ? 90 : 8)}${t('p_' + k)}</span>`).join('')}</span>` : ''; };

// What was decided without you, on the way to the problem.
const missedNote = (g) => (g.missed && g.missed.length ? `<div class="missed"><h3>${t('meanwhile')}</h3>${g.missed.map((m) => `<div class="oneface">${ministerFace(m.by)}<p><small>${t('meanwhile_t', { who: minister(m.by) })}</small><b>${t(`s_${m.id}_${m.scene}_${m.way}`)}</b> ${t(`s_${m.id}_${m.scene}_${m.way}_r`)}</p></div>`).join('')}</div>` : '');
// The government in the results of a turn: the election, promises, and ministers who left or think about it.
function stateNews(r, g) {
  const x = r.state; if (!x) return ''; const v = x.vote, out = [], need1 = engine.gov.seats.need;
  if (v) { const d = v.now.own - v.was.own; out.push(`<div class="elected"><h3>${t('elecTitle', { year: v.year })}</h3>${hemicycle(seatParts(v.now), need1)}${legend(v.now)}<p><b>${t(d > 0 ? 'elecMore' : d < 0 ? 'elecLess' : 'elecSame', { n: v.now.own, d: Math.abs(d) })}</b> ${t(v.now.own >= need1 ? 'elecMajor' : 'elecMinor')}${v.ask ? ` ${t('elecAsk', { bloc: t('bloc_' + v.ask.bloc), who: lower(minister(v.ask.who)), post: t('post_' + v.ask.post) })}` : ''}</p></div>`); }
  for (const q of x.quit) out.push(`<div class="oneface bad">${ministerFace(q.who)}<p>${t('newsQuit', { who: minister(q.who) })}</p></div>`);
  for (const d of x.deals) out.push(`<p class="verdict ${d.ok ? '' : 'no'}">${t(d.ok ? 'newsKept' : 'newsBroken', { who: t('p_' + d.bloc) })}</p>`);
  if (knows('gov') && !g.short) for (const p of engine.POSTS) if (g.rule.team[p] && g.faith[p] < engine.gov.faith.worry) out.push(`<div class="oneface">${ministerFace(g.rule.team[p].id)}<p>${t('newsWorry', { who: minister(g.rule.team[p].id) })}</p></div>`);
  return out.length ? `<div class="statenews">${out.join('')}</div>` : '';
}

// ---------- The government page ----------
const dialOf = (g, post) => (app.step === 'plan' && app.plan.dial && post in app.plan.dial ? app.plan.dial[post] : g.rule.dial[post] || 0);
const faithWord = (n) => (n >= 55 ? 'loyal' : n >= engine.gov.faith.worry ? 'wavers' : 'leaving');
function govSheet() {
  const g = app.game, plan = app.step === 'plan', desk = app.step === 'door' && !g.short;
  const row = (p) => {
    const y = g.rule.team[p], n = Math.round(g.faith[p]), w = faithWord(n), v = dialOf(g, p), key = (k) => (k < 0 ? 'm' : k), name = (k) => t(TEXT[`dial_${p}_${key(k)}`] ? `dial_${p}_${key(k)}` : 'dial_' + key(k));
    return `<li><div class="chair">${ministerFace(y && y.id)}<div><small>${t('post_' + p)}: ${t(`post_${p}_t`)}</small><h3>${y ? minister(y.id) : t('noMinister')}</h3><p class="small">${y ? t(`min_${y.id}_t`) : t('noMinister_t')}</p>${y ? `<div class="faith f-${w}"><u style="--w:${n}%"></u><span>${t(w)}</span></div>` : ''}</div>${desk && !g.visits.some((q) => q.post === p) && engine.hoursLeft(g) ? btn('pickFor', t(y ? 'changeIt' : 'pickIt'), 'pill', `data-k="${p}"`) : ''}</div>
      <div class="switch dial" role="group" aria-label="${t('dialsTitle')}: ${t('post_' + p)}">${[-1, 0, 1].map((k) => `<button data-act="dial" data-p="${p}" data-k="${k}" aria-pressed="${k === v}" ${plan ? '' : 'disabled'}>${name(k)}</button>`).join('')}</div><p class="small">${v ? t(`dial_${p}_${key(v)}_t`) : t('dialSame_t')}${g.thin[p] > 1 ? ` <b class="no">${t('thinWarn', { n: g.thin[p] })}</b>` : ''}</p></li>`;
  };
  return sheet(`<h2>${t('govTitle')}</h2><p>${t('govText')}</p><ul class="cabinet">${engine.POSTS.map(row).join('')}</ul><p class="small">${t('dialsText')}${desk ? '' : ` ${t('pickLater')}`}</p>
    ${g.deals.length ? `<h3>${t('owedTitle')}</h3><ul class="facts">${g.deals.map((d) => `<li class="${engine.holds(g, d.ask, engine.CITY) ? 'yes' : 'no'}">${t('owed', { who: t('p_' + d.bloc), need: need(d.ask), year: year(Math.min(d.by, engine.LAST - 1)).to })}</li>`).join('')}</ul>` : ''}
    ${g.short ? '' : `<h3>${t('parlTitle')}</h3><p class="small">${t('parlText')} ${sourceLine('seats')}</p><div class="pairs">${hemicycle(seatParts(g.seats), engine.gov.seats.need)}${legend(g.seats)}</div>`}${btn('story', t('storyButton'), 'pill')}`, true);
}
// Everything that happened, year by year: what you did, what others did without you, and what came of it.
function storyList(g) {
  const line = (c) => {
    if (c.kind === 'story') { const k = `s_${c.id}_${c.scene}`; return `<li class="${c.by ? 'without' : 'mine'}">${c.by ? ministerFace(c.by === 'nobody' ? null : c.by) : portrait(engine.stories[c.id].scenes[c.scene].who, seedOf(k) % 15)}<div><small>${year(c.turn).from} · ${t('s_' + c.id)}</small><b>${t(k)}</b><p>${t(c.by ? 'they_did' : 'you_did', { who: minister(c.by === 'nobody' ? null : c.by), what: t('quote', { x: t(`${k}_${c.way}`) }) })}. ${t(`${k}_${c.way}_r`)}</p></div></li>`; }
    const say2 = { hire: () => t('chron_hire', { who: minister(c.who), post: t('post_' + c.post) }), quit: () => t('newsQuit', { who: minister(c.who) }), vote: () => t('chron_vote', { n: c.own }), kept: () => t('newsKept', { who: t('p_' + c.bloc) }), broken: () => t('newsBroken', { who: t('p_' + c.bloc) }) }[c.kind]();
    return `<li class="short k-${c.kind}"><div><small>${c.year || year(c.turn).from}</small><b>${say2}</b></div></li>`;
  };
  return g.chron && g.chron.length ? `<ol class="chron">${g.chron.map(line).join('')}</ol>` : `<p>${t('storyNone')}</p>`;
}

// ---------- A law and its votes ----------
const dealsFor = (law) => (app.plan.deals || []).filter((d) => d.law === law);
function billSheet(law) {
  const g = app.game, deals = dealsFor(law), v = engine.votesOn(g, law, deals), left = sums().left, own = { color: BLOC_COLOR.own, n: g.seats.own }, yes = v.parts.filter((x) => x.yes), no = v.parts.filter((x) => !x.yes), ok = v.yes >= v.need;
  const pic = hemicycle([own, ...yes.map((x) => ({ color: BLOC_COLOR[x.bloc], n: x.seats })), ...no.map((x) => ({ color: BLOC_COLOR[x.bloc], n: x.seats, off: true }))], v.need);
  const row = (x) => { const cost = engine.dealCost(g, x.bloc), ask = engine.askOf(g, x.bloc), by = year(Math.min(engine.LAST - 1, g.turn + engine.gov.deal.years)).to; return `<li class="${x.yes ? 'aye' : 'nay'}" style="--r:${BLOC_COLOR[x.bloc]}"><div class="who"><b>${t('bloc_' + x.bloc)}</b><span>${t('seatsN', { n: x.seats })}</span></div><p class="small">${x.yes ? '✓' : '✗'} ${t('vw_' + x.why)}</p>${x.deal ? btn('undeal', t('dealOff'), 'pill', `data-k="${law}" data-b="${x.bloc}"`) : x.yes || ok ? '' : `<div class="offers">${btn('dealWith', t('dealCoins', { n: cost }) + coin, 'pill', `data-k="${law}" data-b="${x.bloc}" data-how="coins" ${left >= cost ? '' : 'disabled'}`)}${ask && !(app.plan.deals || []).some((d) => d.bloc === x.bloc && d.how === 'promise') ? btn('dealWith', `${t('dealPromise', { need: need(ask) })} <small>${t('dealPromise_t', { year: by })}</small>`, 'pill', `data-k="${law}" data-b="${x.bloc}" data-how="promise"`) : ''}</div>`}</li>`; };
  return sheet(`<h2>${t('billTitle', { law: t('law_' + law) })}</h2><p>${t(`law_${law}_text`)}</p><div class="pairs">${pic}<p class="count ${ok ? 'yes' : 'no'}"><b>${v.yes}</b> / 126<span>${ok ? t('votesPass') : t('votesShort', { n: v.need - v.yes })}</span></p></div><ul class="votes">${v.parts.map(row).join('')}</ul><div class="pair">${btn('laws', t('cancel'), 'pill')}${btn('pass', t('passIt'), 'big', `data-k="${law}" ${ok ? '' : 'disabled'}`)}</div>`, true);
}

const stateActs = {
  scene(d) { if (!engine.canSettle(app.game)) return; app.guest = d.k; app.pick = null; app.told = null; go('scene', 'open'); },
  settle() {
    if (!app.pick) return; const id = app.guest, old = app.game, post = engine.postOf(old, id), scene = old.tales[id].at, way = app.pick;
    app.game = engine.settle(old, id, way); app.pick = null; app.told = { scene, way, faith: app.game.faith[post] - old.faith[post], old: { rule: old.rule, tales: { [id]: old.tales[id] } } }; go('scene', 'sign');
  },
  camp() { if (!engine.hoursLeft(app.game)) return; app.pick = app.told = null; go('camp', 'open'); },
  run() { if (!app.pick) return; app.game = engine.campaign(app.game, app.pick); app.told = app.pick; app.pick = null; go('camp', 'promise'); },
  gov: () => govSheet(),
  story() { sheet(`<h2>${t('storyTitle')}</h2><p class="small">${t('storyText')}</p>${storyList(app.game)}`); },
  pickFor(d) {
    const g = app.game, p = d.k, now = (g.rule.team[p] || {}).id;
    sheet(`<h2>${t('pickTitle', { post: t('post_' + p) })}</h2><p>${t('pickText')}</p><ul class="cabinet pickers">${Object.keys(engine.gov.posts[p]).map((id) => { const x = engine.gov.posts[p][id]; return `<li><button class="chair way" data-act="name" data-p="${p}" data-k="${id}" ${id === now || !engine.mayPick(g, p, id) ? 'disabled' : ''}>${ministerFace(id)}<span><b>${minister(id)}</b><span class="what">${t(`min_${id}_t`)}</span><span class="meta">${roadTag(x.road)}${x.risky ? `<span class="lasts bad">${t('risk')}</span>` : ''}${id === now ? `<span class="lasts">${t('inOffice')}</span>` : ''}</span></span></button></li>`; }).join('')}</ul>`);
  },
  name(d) { if (!engine.mayPick(app.game, d.p, d.k)) return; app.game = engine.hire(app.game, d.p, d.k); play('sign'); $('sheet').close(); if (anyoneLeft(app.game)) redraw(); else act.next2see(); },
  dial(d) { if (app.step !== 'plan') return; app.plan.dial = { ...app.plan.dial, [d.p]: +d.k }; play(+d.k > 0 ? 'better' : 'pick'); redraw(); govSheet(); const b = $('sheet').querySelector(`[data-act=dial][data-p=${d.p}][data-k="${d.k}"]`); if (b) b.focus({ preventScroll: true }); },
  bill: (d) => billSheet(d.k),
  dealWith(d) { app.plan.deals = [...(app.plan.deals || []), { law: d.k, bloc: d.b, how: d.how }]; play('sign'); billSheet(d.k); },
  undeal(d) { app.plan.deals = app.plan.deals.filter((x) => x.law !== d.k || x.bloc !== d.b); play('drop'); billSheet(d.k); },
  pass(d) { const p = app.plan; if (engine.votesOn(app.game, d.k, dealsFor(d.k)).yes < engine.gov.seats.need) return; if (!p.laws.includes(d.k)) p.laws.push(d.k); play('law'); redraw(); act.laws(); },
};
