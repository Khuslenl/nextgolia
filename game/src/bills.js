// PROJECTS AND THE GOVERNMENT: which ministry runs a project, what its minister changes, and the vote of parliament on the whole plan.
// The rules are in country/mongolia-government.js (leads, knows, work, vote, bills), the words in text-bills.js.
// ui.js puts these screens and buttons together with the others.

const percent = (n) => `${n > 0 ? '+' : '−'}${Math.abs(Math.round(n * 100))}%`;
// Parliament votes on every plan. In the guided game that starts a few turns in.
const hallOn = () => !!engine.gov && knows('votes');
let feels = { of: null }; // how people feel now: the same for every question on one screen
const feelsNow = () => { if (feels.of !== app.game) feels = { of: app.game, felt: engine.feelings(app.game) }; return feels.felt; };
const hallNow = (plan = planNow()) => engine.parliament(app.game, plan, feelsNow());
// How many votes a plan wins or loses if one more thing is in it.
const votesWith = (more) => hallNow({ ...planNow(), ...more }).yes - hallNow().yes;
const votesForProject = (id, at) => votesWith({ builds: [...planNow().builds, { id, at }] });
const votesForLaw = (l) => { const p = planNow(); return votesWith({ laws: p.laws.includes(l) ? p.laws.filter((x) => x !== l) : [...p.laws, l] }); };
const votesTag = (n) => `<em class="tally ${n > 0 ? 'yes' : n < 0 ? 'no' : ''}">${n ? t(Math.abs(n) === 1 ? 'votes1' : 'votesN', { n: signed(n) }) : t('votes0')}</em>`;
// What the groups think of a project, on its page.
function voteLine(id, at) {
  if (!hallOn()) return ''; const like = engine.likesProject(id), say2 = (g) => `<li class="${like[g] > 0 ? 'yes' : 'no'}"><b>${t('bloc_' + g)}</b> ${TEXT[`bv_${id}_${g}`] ? t(`bv_${id}_${g}`) : t(like[g] > 0 ? 'voteFor' : 'voteAgainst')}</li>`, rows = engine.BLOCS.filter((g) => like[g]).sort((a, b) => like[b] - like[a]);
  return `<section class="hallbox"><h3>${t('hallTitle')} ${votesTag(votesForProject(id, at))}</h3>${rows.length ? `<ul>${rows.map(say2).join('')}</ul>` : `<p class="small">${t('voteNobody')}</p>`}</section>`;
}
// What the ministry in charge changes, in numbers. x: engine.ministry().
function ministryTerms(x) {
  const out = [];
  if (x.price) out.push([x.price < 0, `${t('of_price')} ${percent(x.price)}`]);
  if (Math.abs(x.power) > 0.001) out.push([x.power > 0, `${t('of_power')} ${percent(x.power)}`]);
  if (x.turn) out.push([x.turn < 0, t(x.turn < 0 ? 'of_sooner' : 'of_later')]);
  return out.map(([good, text]) => `<b class="${good ? 'yes' : 'no'}">${text}</b>`).join('');
}
const whoLine = (post) => { const y = app.game.rule.team[post]; return !y ? t('noMinister') : y.id === 'now' ? `${t('nowSeat')}, ${nameIn(actingOf(post), prefs.lang)}` : `${minister(y.id)}, ${fullName(y.id)}`; };
const officeOn = () => !!engine.gov && !engine.eco.quiet && !!app.game.rule;
// On the page of a project: who carries it out, and whether parliament would agree.
function officeBlock(id) {
  if (!officeOn()) return ''; const g = app.game, x = engine.ministry(g, id); if (!x.post) return '';
  const y = g.rule.team[x.post], acting = y && y.id === 'now', terms = ministryTerms(x);
  return `<section class="office"><h3>${t('officeTitle')}</h3><div class="oneface">${acting ? letters(actingOf(x.post)) : ministerFace(y && y.id)}<p><small>${t('ministryOf', { post: t('post_' + x.post) })}</small><span>${whoLine(x.post)}</span></p></div>
    ${terms ? `<p class="terms">${terms}</p>` : ''}<p class="small">${x.why.length ? `${x.why.map((w) => t('ow_' + w)).join(' ')}` : t(acting ? 'of_acting' : 'of_same')}</p></section>`;
}
// For the pages where ministers are chosen and judged: the projects a minister knows, and what that changes.
const knownBy = (id) => { const list2 = ((engine.gov.knows || {})[id] || []).filter((x) => engine.PROJECTS[x]); return officeOn() && list2.length ? `<span class="knows"><b>${t('knowsWell')}</b> ${list(list2.map((x) => t(x)))}. ${t('knowsGives', { price: percent(engine.gov.work.knows.price), power: percent(engine.gov.work.knows.power) })}</span>` : ''; };
// The projects a ministry runs now.
const runsNow = (post) => { const all = app.game.built.filter((b) => (engine.gov.leads[post] || []).includes(b.id)); return officeOn() && all.length ? `<p class="small">${t('runsProjects', { n: all.length })}: ${list(all.slice(0, 4).map((b) => placed(b.id, b.at)))}${all.length > 4 ? '…' : ''}</p>` : ''; };

// ---------- The vote on the plan ----------
const itemName = (x) => (x.kind === 'build' ? placed(x.id, x.at) : x.kind === 'line' ? `${t('line_' + x.id)}: ${lower(t('dial_' + (x.n < 0 ? 'm' : x.n)))}` : x.kind === 'undo' ? t('undoLaw', { law: t('law_' + x.id) }) : t('law_' + x.id));
// The plan without one of its parts.
function without1(p, x) {
  if (x.kind === 'build') return { ...p, builds: p.builds.filter((b) => b.id !== x.id || b.at !== x.at) };
  if (x.kind === 'line') return { ...p, dial: Object.fromEntries(Object.entries(p.dial).filter(([l]) => l !== x.id)) };
  return { ...p, laws: x.kind === 'law' ? p.laws.filter((l) => l !== x.id) : [...p.laws, x.id] };
}
// Projects that can start now and would win the most votes.
function winners(sum) {
  const at = (id) => placesFor(id).find((r) => !cannot(id, r, sum)); if (sum.crews < 1) return [];
  return Object.keys(engine.PROJECTS).filter((id) => known(id) && !app.plan.builds.some((b) => b.id === id)).map((id) => [id, at(id)]).filter((x) => x[1]).map(([id, r]) => [id, votesForProject(id, r)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4);
}
function hallSheet() {
  const g = app.game, p = planNow(), plan = app.step === 'plan', v = hallNow(), sum = sums(), short = v.need - v.yes, deals = p.deals || [];
  const dots = [{ color: BLOC_COLOR.own, n: v.own - v.rebels }, ...v.parts.map((x) => ({ color: BLOC_COLOR[x.bloc], n: x.yes })), ...v.parts.map((x) => ({ color: BLOC_COLOR[x.bloc], n: x.seats - x.yes, off: true })), { color: BLOC_COLOR.own, n: v.rebels, off: true }];
  const chip = (x) => `<span class="${x.n > 0 ? 'yes' : 'no'}">${x.n > 0 ? '+' : '−'} ${itemName(x)}</span>`, top = (list) => list.slice().sort((a, b) => Math.abs(b.n) - Math.abs(a.n)).slice(0, 4);
  const offers = (x) => { const cost = engine.dealCost(x), ask = engine.askOf(g, x.bloc), by = year(Math.min(engine.LAST - 1, g.turn + engine.gov.deal.years)).to, gain = hallNow({ ...p, deals: [...deals, { law: 'plan', bloc: x.bloc, how: 'coins' }] }).yes - v.yes; if (gain < 1) return null;
    return [gain, `<div class="offers">${btn('dealWith', `${t('dealCoins', { n: cash(cost) })}`, 'pill', `data-b="${x.bloc}" data-how="coins" ${sum.left >= cost ? '' : 'disabled'}`)}${ask ? btn('dealWith', `${t('dealPromise', { need: need(ask) })} <small>${t('dealPromise_t', { year: by })}</small>`, 'pill', `data-b="${x.bloc}" data-how="promise"`) : ''}</div>`]; };
  const row = (x) => { const deal = !x.deal && plan && v.asked ? offers(x) : null, hard = v.over.includes(x.bloc);
    return `<li class="${x.yes * 2 >= x.seats ? 'aye' : 'nay'}" style="--r:${BLOC_COLOR[x.bloc]}"><div class="who"><b>${face(x.mood)}${t('bloc_' + x.bloc)}</b><span>${t('yesOf', { n: x.yes, all: x.seats })}</span></div><u class="share" style="--w:${Math.round(x.yes / x.seats * 100)}%"></u>
      ${x.why.length || x.friends.length || x.deal ? `<p class="why2">${x.deal ? `<span class="yes">+ ${t('dealDone')}</span>` : ''}${top(x.why).map(chip).join('')}${x.friends.map((post) => `<span class="yes">+ ${lower(minister(g.rule.team[post].id))}</span>`).join('')}</p>` : `<p class="small">${t(v.items.length ? 'voteNothing' : 'voteEmpty')}</p>`}
      ${hard && plan ? `<p class="small">${t('overNote', { n: Math.abs(engine.gov.overruled) })}</p>` : ''}${x.deal && plan ? btn('undeal', t('dealOff'), 'pill', `data-b="${x.bloc}"`) : ''}${deal ? `<details><summary>${t('dealAnyway')} <em class="tally yes">${t(deal[0] === 1 ? 'votes1' : 'votesN', { n: signed(deal[0]) })}</em></summary>${deal[1]}</details>` : ''}</li>`; };
  const items = plan && v.items.length ? `<h3>${t('hallItems')}</h3><ul class="hallitems">${v.items.map((x, i) => [v.yes - hallNow(without1(p, x)).yes, x, i]).sort((a, b) => a[0] - b[0]).map(([n, x, i]) => `<li><span>${itemName(x)}</span>${votesTag(n)}${btn('leaveOut', t('leaveOut'), 'pill', `data-i="${i}"`)}</li>`).join('')}</ul>` : '';
  const best = plan && !v.broad ? winners(sum) : [], win = best.length ? `<h3>${t('hallWin')}</h3><ul class="shelf">${best.map(([id, n]) => `<li><button class="thumb" data-act="winWith" data-k="${id}">${pic(id)}<span class="price">${cash(engine.costOf(sum.trial, id))}</span><b>${t(id)}</b>${votesTag(n)}</button></li>`).join('')}</ul>` : '';
  const word = !v.asked ? t('hallQuiet') : v.broad ? t('hallBroad') : v.ok ? t('votesPass') : t(short === 1 ? 'votesShort1' : 'votesShort', { n: short });
  sheet(`<h2>${t('hallAsk')}</h2><p>${t('hallText')}</p><div class="pairs">${hemicycle(dots, v.need)}<p class="count ${v.ok ? 'yes' : 'no'}"><b>${v.yes}</b> / 126<span>${word}</span></p></div>
    ${v.ok ? '' : `<p class="lead">${t('hallHelp')}</p>`}${v.ok ? '' : win}<ul class="votes"><li class="aye" style="--r:${BLOC_COLOR.own}"><div class="who"><b>${t('bloc_own')}</b><span>${t('yesOf', { n: v.own - v.rebels, all: v.own })}</span></div><p class="small">${v.rebels ? t(v.rebels === 1 ? 'rebels1' : 'rebels', { n: v.rebels }) : t('ownYes')}</p></li>${v.parts.map(row).join('')}</ul>
    ${items}${v.ok ? win : ''}<details><summary>${t('hallHow')}</summary><p class="small">${t('hallHow_t')} ${t('hallBroad_t', { n: engine.gov.vote.broad })}</p><p class="fact"><b>${t('realFact')}</b> ${t('budgetFact')} ${sourceLine('budgetvote')} ${t('billFact')} ${sourceLine('billrule')}</p></details>
    ${plan && v.ok && v.asked ? `<div class="stick">${btn('build', t('goLabel', { year: g.turn + 1 < engine.LAST ? year(g.turn + 1).from : 2050 }), 'big', sum.left >= 0 ? '' : 'disabled')}</div>` : ''}`, true);
}
// The same page again after a small change, without losing the place.
const stayHall = () => { const y = $('sheet').scrollTop, open = [...$('sheet').querySelectorAll('details')].map((e) => e.open); hallSheet(); $('sheet').querySelectorAll('details').forEach((e, i) => { e.open = !!open[i]; }); $('sheet').scrollTop = y; };
const billActs = {
  hall() { play('open'); const first = !app.saw.hall; app.saw.hall = true; if (first && app.step === 'plan') redraw(); hallSheet(); $('sheet').scrollTop = 0; },
  dealWith(d) { if (app.step !== 'plan' || (app.plan.deals || []).some((x) => x.bloc === d.b)) return; app.plan.deals = [...(app.plan.deals || []), { law: 'plan', bloc: d.b, how: d.how }]; play('sign'); redraw(); stayHall(); },
  undeal(d) { app.plan.deals = app.plan.deals.filter((x) => x.bloc !== d.b); play('drop'); redraw(); stayHall(); },
  leaveOut(d) { const x = hallNow().items[+d.i]; if (!x) return; Object.assign(app.plan, without1(app.plan, x)); play('drop'); redraw(); stayHall(); },
  winWith(d) { $('sheet').close(); act.arm(d); },
};
// What parliament said, in the results of a turn.
const billNews = (x) => { const b = x.ballot; return !b || !knows('votes') ? '' : `<p class="hall"><b>${t('hallTitle')}</b> ${t('hallPassed', { n: b.n })}${b.broad ? ` ${t('hallBroadNews')}` : ''}${b.over.length ? ` ${t('hallOver', { who: list(b.over.map((g) => t('bloc_' + g))) })}` : ''}</p>`; };
// Whose votes a minister brings, on the pages where ministers are chosen and judged.
const bringsVotes = (id) => { const g = (engine.gov.friends || {})[id]; return g && hallOn() ? `<span class="knows"><b>${t('bringsVotes')}</b> ${t('bloc_' + g)} (${t('votesN', { n: '+' + Math.round(app.game.seats[g] * engine.gov.vote.team) })})</span>` : ''; };
