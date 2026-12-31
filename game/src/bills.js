// PROJECTS AND THE GOVERNMENT: which ministry runs a project, what its minister changes, and the vote in parliament before a big one.
// The rules are in country/mongolia-government.js (leads, knows, work, bills), the words in text-bills.js.
// ui.js puts these screens and buttons together with the others.

const percent = (n) => `${n > 0 ? '+' : '−'}${Math.abs(Math.round(n * 100))}%`;
// A promise or money for a group only counts while the thing it was for is still in the plan.
const dealCounts = (d) => { const p = planNow(); return d.law === 'budget' ? passedBudget() : engine.billsIn(p.builds).includes(d.law) || (p.laws.includes(d.law) && !app.game.laws.includes(d.law)); };
const tidyDeals = () => { if (app.plan.deals) app.plan.deals = app.plan.deals.filter(dealCounts); };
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
function officeBlock(id, vote = true) {
  if (!officeOn()) return ''; const g = app.game, x = engine.ministry(g, id); if (!x.post) return '';
  const y = g.rule.team[x.post], acting = y && y.id === 'now', terms = ministryTerms(x), bill = engine.needsBill(id), v = bill && vote && engine.votesOn(g, id), ok = v && v.yes >= v.need;
  return `<section class="office"><h3>${t('officeTitle')}</h3><div class="oneface">${acting ? letters(actingOf(x.post)) : ministerFace(y && y.id)}<p><small>${t('ministryOf', { post: t('post_' + x.post) })}</small><span>${whoLine(x.post)}</span></p></div>
    ${terms ? `<p class="terms">${terms}</p>` : ''}<p class="small">${x.why.length ? `${x.why.map((w) => t('ow_' + w)).join(' ')}` : t(acting ? 'of_acting' : 'of_same')}</p>
    ${v ? `<p class="hall ${ok ? 'yes' : 'no'}"><b>${t('hallTitle')}</b> ${t(ok ? 'hallYes' : 'hallNo', { n: v.yes, need: v.need })}</p>` : !bill ? `<p class="small">${t('hallNone')}</p>` : ''}</section>`;
}
// For the pages where ministers are chosen and judged: the projects a minister knows, and what that changes.
const knownBy = (id) => { const list2 = ((engine.gov.knows || {})[id] || []).filter((x) => engine.PROJECTS[x]); return officeOn() && list2.length ? `<span class="knows"><b>${t('knowsWell')}</b> ${list(list2.map((x) => t(x)))}. ${t('knowsGives', { price: percent(engine.gov.work.knows.price), power: percent(engine.gov.work.knows.power) })}</span>` : ''; };
// The projects a ministry runs now.
const runsNow = (post) => { const all = app.game.built.filter((b) => (engine.gov.leads[post] || []).includes(b.id)); return officeOn() && all.length ? `<p class="small">${t('runsProjects', { n: all.length })}: ${list(all.slice(0, 4).map((b) => placed(b.id, b.at)))}${all.length > 4 ? '…' : ''}</p>` : ''; };

// The vote itself uses billSheet() in state.js. This is what stands above the votes for a project.
const billWords = (id, at) => `<p>${t('projBillText', { name: placed(id, at), cost: cash(engine.priceOf(sums().trial, app.bill)) })}</p><p class="fact"><b>${t('realFact')}</b> ${t('billFact')} ${sourceLine('billrule')}</p>`;
const billActs = {
  // Yes from parliament: the project goes into the plan.
  passProject(d) {
    const b = app.bill; if (!b || b.id !== d.k) return; const v = engine.votesOn(app.game, b.id, dealsFor(b.id)); if (v.yes < v.need) return;
    app.bill = null; act.add({ k: b.id, at: b.at, who: b.who, fix: b.fix, voted: true });
  },
  dropBill() { app.bill = null; tidyDeals(); $('sheet').close(); redraw(); },
};
// What parliament said about projects, in the results of a turn.
const billNews = (x) => (x.ballots || []).filter((b) => b.over).map((b) => `<p class="hall"><b>${t('hallTitle')}</b> ${t('hallPassed', { what: t(b.law), n: b.n })} ${b.over.length ? t('hallOver', { who: list(b.over.map((g) => t('bloc_' + g))) }) : ''}</p>`).join('');
