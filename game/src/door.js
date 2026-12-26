// THE PEOPLE AT THE DOOR: who is waiting, their question, your answer, and what kind of country it adds up to.
// The questions and what the answers do are in country/mongolia-choices.js, the words in text-choices.js.
// ui.js puts these screens and buttons together with the others.

// ---------- Portraits: small faces made of flat shapes, like the logo. Made up people ----------
// back: the color behind. coat, trim: the clothes. hair: how it looks. hat: what they wear on the head. face: what else is on it.
const FACES = {
  mother: { coat: '#c02a55', trim: '#ffc93d', hair: 'long' }, grandma: { coat: '#6a3fb0', trim: '#ffc93d', hair: 'gray', hat: 'scarf', old: true },
  elder: { coat: '#2b5d8f', trim: '#ff8a3c', hair: 'gray', hat: 'felt', beard: true, old: true }, father: { coat: '#2f6f5e', trim: '#dfe6ff', hair: 'short' },
  herder: { coat: '#2f4fd0', trim: '#ff8a3c', hair: 'short', hat: 'pointed' }, doctor: { coat: '#f2f5ff', trim: '#4bb8d8', hair: 'bun', badge: true },
  teacher: { coat: '#1f8f8a', trim: '#ffe98a', hair: 'bob', glasses: true }, driver: { coat: '#8a5a2b', trim: '#ffc93d', hair: 'short', hat: 'cap' },
  official: { coat: '#33407a', trim: '#ff5a4d', hair: 'short', tie: true }, boss: { coat: '#23293f', trim: '#ffc93d', hair: 'side', tie: true, glasses: true },
  child: { coat: '#ff8a3c', trim: '#fff', hair: 'tails', small: true }, student: { coat: '#e0366f', trim: '#4bf2b8', hair: 'side', hood: true },
  soldier: { coat: '#4f6b3a', trim: '#ffc93d', hair: 'short', hat: 'beret' }, artist: { coat: '#8f2f7f', trim: '#51c8ff', hair: 'long', hat: 'round' },
  scientist: { coat: '#eef2ff', trim: '#8a4bff', hair: 'bun', glasses: true }, shop: { coat: '#d8573f', trim: '#fff3d0', hair: 'bun', apron: true },
  worker: { coat: '#2f7bff', trim: '#ffc93d', hair: 'short', hat: 'helmet' }, couple: { two: true }, champion: { coat: '#b3242f', trim: '#ffc93d', hair: 'short', hat: 'pointed' }, inventor: { coat: '#1f8f8a', trim: '#ffc93d', hair: 'tails', glasses: true }, ranger: { coat: '#3f6b2f', trim: '#ffe98a', hair: 'bob', hat: 'felt' }, minechief: { coat: '#5a4632', trim: '#ff8a3c', hair: 'short', hat: 'helmet', tie: true }, nomin: { coat: '#8a4bff', trim: '#ffc93d', hair: 'long' },
};
const HAIR = {
  long: '<path d="M22 40q-3-26 18-26t18 26l3 24H19z"/>', bob: '<path d="M22 46q-4-32 18-32t18 32q-4 5-7 2V34H29v14q-4 3-7-2z"/>', gray: '<path d="M24 42q-3-26 16-26t16 26z"/>',
  bun: '<circle cx="40" cy="12" r="7"/><path d="M24 42q-3-26 16-26t16 26z"/>', short: '<path d="M25 36q-2-21 15-21t15 21z"/>', side: '<path d="M24 38q-5-24 17-25 19 1 14 25l-4-10-16 0z"/>',
  tails: '<path d="M25 36q-2-20 15-20t15 20z"/><path d="M22 34l-7 18 9-4zM58 34l7 18-9-4z"/>',
};
const HATS = {
  pointed: '<path d="M22 27l18-22 18 22-18 6z" fill="#c02a55"/><path d="M40 5l18 22-18 6z" fill="#e0366f"/><path d="M19 30q21-11 42 0l-4 6q-17-8-34 0z" fill="#3a2a22"/><circle cx="40" cy="5" r="3" fill="#ffc93d"/>',
  felt: '<path d="M27 26l4-15h18l4 15z" fill="#5a4632"/><path d="M40 11h9l4 15H40z" fill="#6d563e"/><path d="M17 28q23-10 46 0-23 7-46 0z" fill="#463626"/>',
  scarf: '<path d="M21 46q-4-34 19-34t19 34l-6-12q-13-9-26 0z" fill="#ff8a3c"/><path d="M40 12q23 0 19 34l-6-12q-6-5-13-5z" fill="#ffb23d"/>',
  cap: '<path d="M24 27q1-14 16-14t16 14z" fill="#33407a"/><path d="M40 13q15 0 16 14H40z" fill="#45549a"/><path d="M40 25h26q-6 6-26 4z" fill="#1a2350"/>',
  beret: '<path d="M21 27q0-15 21-15t19 13q-20-5-40 2z" fill="#51c8ff"/><path d="M42 12q21 0 19 13-9-3-19-2z" fill="#8adcff"/>',
  round: '<path d="M22 25q2-15 19-14t17 13q-18-6-36 1z" fill="#ff5a4d"/><path d="M41 11q18 1 17 13-8-3-17-3z" fill="#ff8a3c"/><circle cx="40" cy="10" r="2.500" fill="#ffc93d"/>',
  helmet: '<path d="M22 28q0-17 18-17t18 17z" fill="#ffc93d"/><path d="M40 11q18 0 18 17H40z" fill="#ffd95e"/><path d="M19 27h42v4H19z" fill="#ff8a3c"/>',
};
function onePerson(p, seed = 0) {
  const skin = ['#efb68d', '#e3a479', '#d99b74'][seed % 3], dark = ['#d99b74', '#c98a62', '#bd8059'][seed % 3], hair = p.hair === 'gray' ? '#c9cde6' : '#1c1512', s = p.small ? 'translate(6 12) scale(.85)' : '';
  return `<g transform="${s}"><g fill="${hair}">${HAIR[p.hair]}</g><path d="M6 84q0-26 34-26t34 26z" fill="${p.coat}"/><path d="M40 58q34 0 34 26H40z" fill="#0002"/>${p.hood ? `<path d="M22 60q18 12 36 0l-4 12q-14 6-28 0z" fill="#0003"/>` : ''}
    <path d="M34 50h12v10q-6 6-12 0z" fill="${dark}"/><path d="M27 34q0-14 13-14t13 14q0 20-13 21-13-1-13-21z" fill="${skin}"/><path d="M40 20q13 0 13 14 0 20-13 21z" fill="${dark}" opacity=".55"/>
    ${p.hat === 'scarf' ? '' : `<path d="M26 34q-1-16 14-16t14 16q-3-8-10-9-9 3-18 9z" fill="${hair}"/>`}${p.hat ? HATS[p.hat] : ''}
    <g fill="#1c1512"><circle cx="34.500" cy="38" r="1.800"/><circle cx="45.500" cy="38" r="1.800"/></g><path d="M35 47q5 ${p.old ? 2 : 4} 10 0" stroke="#8f3f34" stroke-width="1.800" fill="none" stroke-linecap="round"/>
    ${p.old ? '<path d="M29 43l3 2M51 43l-3 2M31 32h6M43 32h6" stroke="#0003" stroke-width="1.400"/>' : ''}${p.beard ? '<path d="M33 49q7 5 14 0l-4 12h-6z" fill="#e4e7f7"/>' : ''}
    ${p.glasses ? '<g fill="none" stroke="#1a2160" stroke-width="1.600"><circle cx="34" cy="38" r="5"/><circle cx="46" cy="38" r="5"/><path d="M39 38h2"/></g>' : ''}
    ${p.tie ? `<path d="M33 59l7 6 7-6 3 25H30z" fill="#fff"/><path d="M38 65h4l2 14-4 5-4-5z" fill="${p.trim}"/>` : p.apron ? `<path d="M28 66h24v18H28z" fill="${p.trim}"/>` : `<path d="M40 59q-13 6-14 25M40 59l15 6" stroke="${p.trim}" stroke-width="3" fill="none"/>`}${p.badge ? '<path d="M54 70h4v4h4v4h-4v4h-4v-4h-4v-4h4z" fill="#ff5a4d"/>' : ''}</g>`;
}
function portrait(kind, seed = 0) {
  const p = FACES[kind] || FACES.father, sky = ['#3f55e8', '#e0366f', '#1f8f8a', '#ff8a3c', '#6a3fb0'][seed % 5];
  const inside = p.two ? `<g transform="translate(-9 8) scale(.82)">${onePerson({ coat: '#2f7bff', trim: '#ffc93d', hair: 'side' }, 1)}</g><g transform="translate(24 12) scale(.78)">${onePerson({ coat: '#ff5a4d', trim: '#ffe98a', hair: 'long' }, 0)}</g>` : onePerson(p, seed);
  return `<svg class="portrait" viewBox="0 0 80 80" aria-hidden="true"><path d="M0 0h80v80H0z" fill="${sky}"/><path d="M0 0l80 46V0z" fill="#fff" opacity=".16"/><path d="M0 80l34-46L80 80z" fill="#0b1030" opacity=".16"/>${inside}</svg>`;
}
const lookOf = (id) => portrait(engine.ASKS[id].who, seedOf(id) % 15);
// The envoy of another country has no face, only an envelope with the color of nobody.
const ENVOY = '<svg class="portrait" viewBox="0 0 80 80" aria-hidden="true"><path d="M0 0h80v80H0z" fill="#26309a"/><path d="M0 0l80 46V0z" fill="#fff" opacity=".14"/><circle cx="40" cy="40" r="25" fill="none" stroke="#ffc93d" stroke-width="3"/><path d="M15 40h50M40 15q-17 25 0 50M40 15q17 25 0 50M19 28h42M19 52h42" stroke="#ffc93d" stroke-width="2.200" fill="none"/></svg>';

// ---------- The six kinds of country ----------
const ROAD_COLOR = { nomad: '#ffc93d', maker: '#ff8a3c', care: '#ff7a9d', fair: '#51c8ff', open: '#b79bff', green: '#4bf2b8' };
const ROAD_SIGN = { nomad: 'grass', maker: 'work', care: 'people', fair: 'laws', open: 'world', green: 'water' };
const roadTag = (k) => `<span class="road" style="--r:${ROAD_COLOR[k]}">${sign(ROAD_SIGN[k])}${t(`road_${k}_short`)}</span>`;
const roadsOf = (x) => [].concat(x.road || []);
// Six dots: how far the country has gone on one road. The third and the sixth change the rules.
const roadBar = (k, n, fresh = 0) => `<div class="roadbar" style="--r:${ROAD_COLOR[k]}"><span>${sign(ROAD_SIGN[k])}<b>${t('road_' + k)}</b></span><i>${Array.from({ length: 6 }, (_, i) => `<u class="${i < n ? 'on' : ''} ${i === n - 1 && fresh ? 'lit' : ''} ${engine.choices.steps.includes(i + 1) ? 'star' : ''}"></u>`).join('')}</i></div>`;
const becoming = (g) => { const r = engine.gains(g).roads; return Object.keys(r).sort((a, b) => r[b] - r[a]).filter((k) => r[k] >= engine.choices.steps[0]); };

// ---------- What an answer does, in words and signs ----------
// The numbers it helps, as small signs. No plus and minus lists: the story tells the rest.
function helpsOf(x) {
  const f = x.fx || {}, late = (x.later || [])[1] || {}, v = (k) => (f[k] || 0) + (late[k] || 0) / 8;
  const list = [['income', 'money', v('growth') / 0.8], ['jobs', 'work', v('jobs') / 0.5], ['air', 'air', v('air') / 0.4 + (x.covers || 0)], ['skills', 'knowhow', v('skills') / 0.5], ['grass', 'grass', (x.graze || 0) / 0.6], ['variety', 'buyers', v('variety') / 0.5], ['delivery', 'goals', v('delivery') / 0.5], ['power', 'power', (x.power || 0) * 2]];
  return { up: list.filter((y) => y[2] >= 0.55).sort((a, b) => b[2] - a[2]).slice(0, 3), down: list.filter((y) => y[2] <= -0.55) };
}
const likesOf = (x, all) => { const list = Object.entries(x.like || {}).filter(([, n]) => all || Math.abs(n) >= 4); return list.length ? `<span class="likes">${list.map(([k, n]) => `<span class="${n > 0 ? 'yes' : 'no'}">${face(n > 0 ? 90 : 8)}${t('p_' + k)}</span>`).join('')}</span>` : ''; };
const doesOf = (x) => (app.mode === 'vision' && x.does ? Object.keys(x.does) : []);
// What must also be true in 2050 for a decision to finish an objective.
// An answer counts only in a country that has gone that way. n: how far it is on that road, with this answer.
const roadNeed = (x, extra = 0) => { const c = engine.goesWith(app.game, x)[0]; if (!c) return ''; const n = engine.gains(app.game).roads[c[1]] + extra; return n >= c[2] ? '' : t('roadNeed', { what: t('road_' + c[1]), n: c[2] - n }); };
const alsoNeeds = (conds) => engine.unmet(app.game, conds).map((c) => partLine({ kind: c[0], id: c[1], need: c[0] === 'share' ? c[1] : c[2] ?? c[1], have: 0, ok: false }, true)).join(', ');
function answerCard(id, way) {
  const x = engine.ASKS[id].ways[way], on = app.pick === way, poor = app.game.coins + (x.now || 0) < 0, h = helpsOf(x), objs = engine.objectives ? engine.objectives(app.game) : {}, does = doesOf(x);
  const cost = x.now ? `<span class="tagc">${signed(x.now)}${coin}</span>` : '', each = (x.coins || 0) <= -0.3 ? t(x.coins <= -0.9 ? 'costsMuch' : 'costsSome') : (x.coins || 0) >= 0.3 ? t('bringsCoins') : '';
  return `<li><button class="way answer ${on ? 'on' : ''}" data-act="lean" data-k="${way}" aria-pressed="${on}" ${poor ? 'disabled' : ''}><b>${t(`q_${id}_${way}`)}</b><span class="what">${t(`q_${id}_${way}_t`)}</span>
    <span class="meta">${roadsOf(x).map(roadTag).join('')}${cost}${h.up.length ? `<span class="gives" title="${list(h.up.map((y) => t(y[0])))}">${h.up.map((y) => sign(y[1])).join('')}</span>` : ''}</span>${likesOf(x)}${each ? `<small class="each">${each}</small>` : ''}
    ${does.length ? `<small class="fins">${does.map((o) => { const need = [roadNeed(x, 1), alsoNeeds(x.does[o])].filter(Boolean).join(', '); return `<span class="${objs[o].done ? 'old' : ''}">${sign('goals')}<span><b>${t('ob_' + o)}</b>${need ? ` ${t('onlyWith', { need })}` : ''}</span></span>`; }).join('')}</small>` : ''}</button></li>`;
}

// ---------- Screens ----------
const mustSee = (g) => { const o = !g.offer && knows('offers') && engine.offerOf(g); return !!(o && o.demand && engine.hoursLeft(g)); };
const envoyWaits = (g) => !g.offer && knows('offers') && !!engine.offerOf(g);
const SHOWN = () => (app.mode === 'learn' ? 3 : engine.choices.shown - 1);
const doorScreens = {
  door() {
    const g = app.game, left = engine.hoursLeft(g), line = engine.waiting(g), shown = app.crowd ? line : line.slice(0, SHOWN()), last = mustSee(g) && left <= 1, o = envoyWaits(g) && engine.offerOf(g);
    const objs = app.mode === 'vision' ? engine.objectives(g) : null, helps = (id) => objs && Object.values(engine.ASKS[id].ways).some((x) => Object.keys(x.does || {}).some((k) => !objs[k].done));
    const row = (id) => { const own = !!engine.ASKS[id].when; return `<li><button class="visitor ${own ? 'own' : ''}" data-act="guest" data-k="${id}" ${left && !last ? '' : 'disabled'}>${lookOf(id)}<span><small>${t(`q_${id}_who`)}${own ? ` <em>${t('becauseOfYou')}</em>` : ''}</small><b>${t('q_' + id)}</b></span>${helps(id) ? `<i class="flag" title="${t('canFinish')}">${sign('goals')}</i>` : ''}</button></li>`; };
    const envoy = o ? `<li><button class="visitor envoy ${o.demand ? 'must' : ''}" data-act="envoy" ${left ? '' : 'disabled'}>${ENVOY}<span><small>${cap(t(TEXT[`o_${o.id}_from`] ? `o_${o.id}_from` : 'who_' + o.who))} <em>${t(o.demand ? 'wontLeave' : 'envoyHas')}</em></small><b>${t('o_' + o.id)}</b></span></button></li>` : '';
    const n = engine.hours(g), dots = `<span class="hours" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i < left ? 'on' : ''}"></i>`).join('')}</span>`;
    const top = deskItems(g, left && !last), many = g.desk && (g.desk.length || engine.gov), full = top.length > 0;
    return say(t(g.visits.length ? (left ? (many ? 'deskMore' : 'doorMore') : 'deskDone') : many ? 'deskTitle' : 'doorTitle'), `${year(g.turn).from}${past() ? ` · ${t('likeYears', past())}` : ''}`, '', 'loud') + dock(`${coach()}<div class="doorhead"><p>${dots}<b>${t(left === 1 ? 'hoursLeft1' : 'hoursLeft', { n: left })}${g.desk && g.desk.length && !g.visits.some((v) => v.tale) ? ` <i>${t('storyFree')}</i>` : ''}</b></p>${last ? `<p class="stop">${t('mustSee')}</p>` : ''}</div>
      ${full ? `<ul class="line first">${top.join('')}</ul><h3 class="between">${t('peopleWait')}</h3>` : ''}<ul class="line">${o && o.demand ? envoy : ''}${shown.map(row).join('')}${o && !o.demand ? envoy : ''}</ul>${line.length > shown.length ? btn('crowd', t('wholeLine', { n: line.length - shown.length }), 'pill others') : ''}${shown.length || o ? '' : `<p>${t('nobodyWaits')}</p>`}`, 'door-dock',
      (knows('gov') ? btn('gov', t('govButton'), 'pill') : '') + btn('mine47', `${t('myDecisions')} ${Object.keys(g.facts).length}`, 'pill') + (mustSee(g) ? '' : btn('onward', t(left ? 'dayDone' : 'toProblem'), left ? 'big alt' : 'big')));
  },
  ask() {
    const id = app.guest, a = engine.ASKS[id], over = `${t(`q_${id}_who`)}, ${year(app.game.turn).from}`;
    if (!app.told) {
      const fact = TEXT[`q_${id}_fact`] ? `<p class="fact"><b>${t('realFact')}.</b> ${t(`q_${id}_fact`)} ${sourceLine(FACTS['q_' + id])}</p>` : '', own = a.when && a.when.map((c) => (c[0] === 'chose' && app.game.facts[c[1]] && app.game.facts[c[1]].way === c[2] ? t(`q_${c[1]}_${c[2]}`) : c[0] === 'road' ? t('road_' + c[1]) : '')).filter(Boolean);
      return say(t('q_' + id), over, '', 'loud') + dock(`<div class="lead1"><div class="guest">${lookOf(id)}<p class="lead">${t(`q_${id}_t`)}</p></div>${own && own.length ? `<p class="small because">${t('askBecause', { what: own.map((x) => t('quote', { x })).join(' + ') })}</p>` : ''}${fact}</div>
        <div class="solve"><p class="small">${t(hints() ? 'askNoteEasy' : 'askNote')}</p><ul class="ways three">${Object.keys(a.ways).map((w) => answerCard(id, w)).join('')}</ul></div>`, 'two news asking',
        btn('back2door', t('notNow'), 'pill') + btn('decide', app.pick ? t('sayIt') : t('pickReply'), 'big', app.pick ? '' : 'disabled'));
    }
    const { way, had, step } = app.told, x = a.ways[way], g = app.game, roads = engine.gains(g).roads, h = helpsOf(x), now = app.mode === 'vision' ? Object.values(engine.objectives(g)).filter((o) => o.done && !had.includes(o.id)).map((o) => o.id) : [];
    const waits = doesOf(x).filter((o) => !now.includes(o) && !engine.objectives(g)[o].done), turn = step.length ? step.map((k) => `<div class="became" style="--r:${ROAD_COLOR[k]}"><small>${t(roads[k] >= engine.choices.steps[1] ? 'becameMore' : 'became')}</small><h3>${t('road_' + k)}</h3><p>${t(`road_${k}_${roads[k] >= engine.choices.steps[1] ? 'b' : 'a'}`)}</p></div>`).join('') : '';
    return say(t(`q_${id}_${way}`), t('youSaid', { who: t(`q_${id}_who`) })) + dock(`<div class="stack"><div class="guest">${lookOf(id)}<p class="lead">${t(`q_${id}_${way}_r`)}</p></div>${likesOf(x, true)}${x.later ? `<p class="small">${t('comesBack')}</p>` : ''}</div>
      <div class="stack">${turn}${roadsOf(x).map((k) => roadBar(k, roads[k], 1)).join('')}${h.up.length || h.down.length ? `<ul class="facts">${h.up.map((y) => `<li class="yes">${t('helpsMore', { what: t(y[0]) })}</li>`).join('')}${h.down.map((y) => `<li class="no">${t('hurtsSome', { what: t(y[0]) })}</li>`).join('')}</ul>` : ''}
        ${now.length ? `<h3>${t('finished')}</h3><ul class="facts won">${now.map((o) => `<li>${t('ob_' + o)}</li>`).join('')}</ul>` : ''}${waits.length ? `<p class="small">${t('stillNeeds')} ${waits.map((o) => `<b>${t('ob_' + o)}</b> (${[roadNeed(x), alsoNeeds(x.does[o])].filter(Boolean).join(', ')})`).join(', ')}</p>` : ''}</div>`, 'two', btn('next2see', t(engine.hoursLeft(g) && (engine.waiting(g).length || envoyWaits(g)) ? 'nextPerson' : 'toProblem')));
  },
};

// All decisions so far, and the kind of country they add up to. While planning, coins can make one stronger.
function decisionsSheet() {
  const g = app.game, r = engine.gains(g).roads, plan = app.step === 'plan', p = app.plan, sum = plan && sums(), steps = engine.choices.steps, cost = plan && engine.growCost(g, p.grow.length);
  const roads = Object.keys(r).sort((a, b) => r[b] - r[a]).map((k) => `<li>${roadBar(k, r[k])}<p class="small">${r[k] >= steps[0] ? t(`road_${k}_a`) : t('roadNext', { n: steps[0] - r[k] })}${r[k] >= steps[1] ? ` ${t(`road_${k}_b`)}` : ''}</p></li>`).join('');
  const made = Object.keys(g.facts).sort((a, b) => g.facts[b].turn - g.facts[a].turn).map((id) => {
    const f = g.facts[id], on = plan && p.grow.includes(id), can = plan && engine.canGrow(g, id);
    return `<li>${lookOf(id)}<div><small>${year(f.turn).from}, ${t(`q_${id}_who`)}</small><b>${t(`q_${id}_${f.way}`)}${f.up ? ' ★' : ''}</b><p class="small">${t(`q_${id}_${f.way}_r`)}</p>${can ? btn('grow', on ? t('growOff') : `${t('growIt')} ${cost}${coin}`, 'pill', `data-k="${id}" ${on ? 'aria-pressed="true"' : sum.left < cost ? 'disabled' : ''}`) : ''}</div></li>`;
  }).join('');
  return sheet(`<h2>${t('myDecisions')}</h2><p class="small">${t('roadsText')}</p><ul class="roads">${roads}</ul><h3>${t('decided', { n: Object.keys(g.facts).length })}</h3>${plan && made ? `<p class="small">${t('growText')}</p>` : ''}<ul class="made">${made || `<li><p>${t('decidedNone')}</p></li>`}</ul>`);
}

// Every way to finish an objective: by building, by an answer, or by the kind of country it becomes.
function waysTo(o) {
  const g = app.game, now = app.step === 'end' ? [] : engine.doors(g, o.id), build = o.ways.find((w) => !['chose', 'became'].includes(w.parts[0].kind)) || o, mine = o.ways.filter((w) => w !== build), roads = engine.gains(g).roads;
  const state = { open: 'doorOpen', later: 'doorLater', if: 'doorIf' }, waits = [...new Map(now.filter((d) => state[d.is] && !(d.is === 'later' && d.from >= engine.LAST)).map((d) => [d.ask, d])).values()], shut = [...new Set(now.filter((d) => d.is === 'closed').map((d) => d.ask))];
  const become = app.step === 'end' ? [] : Object.entries(engine.choices.roads).flatMap(([k, perks]) => perks.map((p, i) => (p.does && p.does[o.id] && roads[k] < engine.choices.steps[i] ? roadBar(k, roads[k]) : ''))).filter(Boolean);
  const row = (id, note, cls) => `<li class="${cls}">${lookOf(id)}<div><small>${note}</small><b>${t('q_' + id)}</b></div></li>`;
  return `${mine.map((w) => `<h3>${t('wayMine')}</h3>${partList(w)}`).join('')}<h3>${t('wayBuild')}</h3>${partList(build)}${o.done || !(waits.length || shut.length || become.length) ? '' : `<h3>${t('wayDecide')}</h3>${become.length ? `<p class="small">${t('wayRoad', { n: engine.choices.steps.join(` ${t('or')} `) })}</p>${become.join('')}` : ''}<ul class="made small2">${waits.map((d) => row(d.ask, t(state[d.is], { year: year(Math.min(d.from, engine.LAST - 1)).from }), d.is)).join('')}${shut.map((id) => row(id, t('doorShut', { what: t(`q_${id}_${g.facts[id].way}`) }), 'closed')).join('')}</ul>`}`;
}
// At the end: what every unfinished objective was still missing, the closest ones first.
function heldBack() {
  const left = Object.values(engine.objectives(app.game)).filter((o) => !o.done).sort((a, b) => b.part - a.part); if (!left.length) return '';
  const why = (o) => o.parts.filter((x) => !x.ok).map((x) => { const by = ['built', 'lines', 'any'].includes(x.kind) && !x.slow ? Math.max(...[].concat(x.id).map((id) => startBy(id))) : engine.LAST; return partLine(x).replace(` <small>${t('rule')}</small>`, '') + (by >= engine.LAST - 1 ? '' : ` <small>${t('startedBy', { year: year(by).from })}</small>`); }).join(', ');
  const other = (o) => { const d = engine.doors(app.game, o.id).find((x) => ['open', 'later', 'closed'].includes(x.is)); return d ? `<span>${t('otherWay', { what: t('q_' + d.ask) })}</span>` : ''; };
  const row = (o) => `<li><b>${t('ob_' + o.id)}</b><span>${t('wasMissing')} ${why(o)}</span>${other(o)}</li>`;
  return `<p><b>${t('heldTitle', { n: left.length })}</b></p><ul class="held">${left.slice(0, 5).map(row).join('')}</ul>${left.length > 5 ? `<details><summary>${t('heldMore', { n: left.length - 5 })}</summary><ul class="held">${left.slice(5).map(row).join('')}</ul></details>` : ''}`;
}

const doorActs = {
  guest(d) { if (!engine.hoursLeft(app.game)) return; app.guest = d.k; app.pick = null; app.told = null; go('ask', 'open'); },
  envoy() { app.pick = null; go('offer', 'offer'); },
  crowd() { app.crowd = true; redraw('.visitor'); },
  back2door() { app.guest = app.pick = null; go('door', 'close'); },
  decide() {
    if (!app.pick) return; const id = app.guest, way = app.pick, old = app.game, had = app.mode === 'vision' ? Object.values(engine.objectives(old)).filter((o) => o.done).map((o) => o.id) : [], before = engine.gains(old).roads;
    app.game = engine.decide(old, id, way); const after = engine.gains(app.game).roads, step = Object.keys(after).filter((k) => engine.choices.steps.some((n) => before[k] < n && after[k] >= n));
    app.pick = null; app.told = { way, had, step }; go('ask', step.length ? 'goal' : 'sign'); if (step.length) { fx.burst($('panel').querySelector('.became'), 70, 1.6); if (world) world.arrow(1, 1.6, 0); }
  },
  next2see() { app.guest = app.told = null; const g = app.game; if (anyoneLeft(g)) go('door', 'open'); else act.onward(); },
  onward() { if (mustSee(app.game)) return act.envoy(); app.crowd = false; app.guest = app.told = app.pick = null; if (engine.gov) app.game = engine.leaveDesk(app.game); go('news'); },
  mine47: () => decisionsSheet(),
  grow(d) { const p = app.plan; if (p.grow.includes(d.k)) p.grow = p.grow.filter((x) => x !== d.k); else if (sums().left >= engine.growCost(app.game, p.grow.length)) p.grow.push(d.k); play('better'); const y = $('sheet').scrollTop; redraw(); decisionsSheet(); $('sheet').scrollTop = y; },
};
