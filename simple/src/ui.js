// THE SCREEN: one question at a time. Everything the player sees is drawn by draw().
const KEY = 'nextgolia-simple-1', FULL = 'https://claude.ai/artifact/5vbhMGUmno9FSLUuoDJX35';
const $ = (q) => document.querySelector(q);
const game = { lang: 'mn', picks: [], step: 'start', look: null };
// step: start, ask, result (what the answer did), trouble (a bad year), end
try { const old = JSON.parse(localStorage.getItem(KEY)); if (old && Array.isArray(old.picks) && old.picks.every((p, i) => QUESTIONS[i] && QUESTIONS[i].answers[p])) Object.assign(game, old, { look: null }); if (game.step !== 'start' && game.step !== 'end') game.back = game.step; if (game.step !== 'end') game.step = 'start'; } catch { /* saving is not possible here */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ lang: game.lang, picks: game.picks, step: game.step === 'start' ? game.back || 'start' : game.step })); } catch { /* keep playing */ } };
const t = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replace(`{${a}}`, b), TEXT[k][game.lang === 'mn' ? 1 : 0].replace(' [CHECK MN]', ''));
const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
const show = (k, v) => (k === 'income' ? money(v) : String(Math.round(v)));
const NUMBERS = ['income', 'life', 'land'];

// The country before the answer, after it, and after the bad year.
function now() {
  const q = game.picks.length - 1;
  if (game.step === 'start' || !game.picks.length) return { s: game.step === 'start' ? fresh() : play(game.picks) };
  if (game.step === 'ask' || game.step === 'end') return { s: play(game.picks) };
  const before = play(game.picks.slice(0, -1)), after = choose(before, q, game.picks[q]), bad = trouble(after, q);
  return game.step === 'result' ? { was: before, s: after, bad } : { was: after, s: bad.next, bad };
}

const spot = (k, v) => Math.max(0, Math.min(100, v / GOAL[k] * 80)); // every goal line sits at 80% of the bar
function meters(s, to, was) {
  return NUMBERS.map((k) => {
    const a = spot(k, was ? was[k] : s[k]), b = spot(k, to ? to[k] : s[k]), up = b >= a, v = to || s, moved = (to || was) && Math.round(to ? to[k] - s[k] : s[k] - was[k]);
    return `<li class="${v[k] >= GOAL[k] ? 'done' : ''}"><span>${t(k)}</span><b class="${moved ? (moved > 0 ? 'up' : 'down') : ''}">${show(k, v[k])}</b><i class="bar"><i style="width:${Math.min(a, b)}%"></i>${moved ? `<i class="${up ? 'plus' : 'minus'}" style="left:${Math.min(a, b)}%;width:${Math.abs(b - a)}%"></i>` : ''}<u></u></i><small>${t('goal')} ${show(k, GOAL[k])}</small></li>`;
  }).join('');
}
const marks = (k, v) => { const n = Math.abs(v), c = k === 'income' ? (n >= 15 ? 3 : n >= 8 ? 2 : n >= 3 ? 1 : 0) : (n >= 10 ? 3 : n >= 6 ? 2 : n >= 2 ? 1 : 0); return c ? `<em class="${v > 0 ? 'up' : 'down'}">${(v > 0 ? '▲' : '▼').repeat(c)}</em>` : '<em>–</em>'; };
const chips = (e) => `<span class="chips">${NUMBERS.map((k) => `<span>${t(k)} ${marks(k, k === 'income' ? e.inc : e[k])}</span>`).join('')}</span>`;
const big = (act, words, off) => `<button class="big" data-act="${act}" ${off ? 'disabled' : ''}>${words}</button>`;
const fact = (id) => `<aside><b>${t('fact')}</b> ${t('fact_' + id)} <a href="${FACTS[id].url.replaceAll('&', '&amp;')}" target="_blank" rel="noopener">${t('source', { w: FACTS[id].who })}</a></aside>`;
let winners = 0;
const ways = () => { if (!winners) { let all = [[]]; QUESTIONS.forEach((q) => { all = all.flatMap((p) => Object.keys(q.answers).map((a) => [...p, a])); }); winners = all.filter((p) => count(play(p)) === 3).length; } return winners; };

const SCREENS = {
  start: () => `<div class="body"><h1>${t('title')}</h1><p>${t('intro')}</p><h2>${t('aim')}</h2><ul class="aims">${NUMBERS.map((k) => `<li><span><b>${t(k)}</b><small>${t(k + '_d')}</small></span><span class="from">${show(k, START[k])} <i>→</i> <b>${show(k, GOAL[k])}</b></span></li>`).join('')}</ul></div>
    <div class="foot">${game.back ? big('resume', t('resume', { y: YEARS[game.picks.length - (game.back === 'ask' ? 0 : 1)] })) + `<button class="plain" data-act="again">${t('again')}</button>` : big('again', t('start'))}<p class="note">${t('note')}</p></div>`,
  ask: (n) => {
    const q = game.picks.length, Q = QUESTIONS[q];
    return `<div class="body"><h1>${t(Q.id)}</h1><p>${t(Q.id + '_i')}</p><div class="answers">${Object.keys(Q.answers).map((id) => {
      const e = effect(n.s, q, id), on = game.look === id;
      return `<button data-look="${id}" aria-pressed="${on}"><b>${t(id)}</b>${on ? `<span class="why ${e.line ? (e.good ? 'up' : 'down') : ''}">${t(e.line || id + '_t')}</span>` : ''}${chips(e)}</button>`;
    }).join('')}</div></div><div class="foot">${big('choose', t(game.look ? 'choose' : 'pick'), !game.look)}</div>`;
  },
  result: () => {
    const q = game.picks.length - 1, id = game.picks[q];
    return `<div class="body"><h2 class="year">${t(id)}</h2><h1 class="said">${t(id + '_r')}</h1>${fact(QUESTIONS[q].id)}</div><div class="foot">${big('next', onward())}</div>`;
  },
  trouble: (n) => `<div class="body bad"><h2 class="year">${n.bad.year}</h2><h1>${t(n.bad.id)}</h1><p class="lead">${t(n.bad.line)}</p></div><div class="foot">${big('next', onward())}</div>`,
  end: (n) => {
    const r = reached(n.s), b = better(game.picks);
    const row = (s, old) => NUMBERS.map((k) => `<li class="${s[k] >= GOAL[k] ? 'done' : ''}"><span>${t(k)}</span> <b>${show(k, s[k])}</b>${s[k] >= GOAL[k] ? ' ✓' : ''}</li>`).join('');
    return `<div class="body"><h2 class="year">2050</h2><h1>${t('e' + NUMBERS.map((k) => +r[k]).join(''))}</h1><p>${t('ways', { n: ways() })}</p>
      ${b ? `<section><h2>${t('whatif')}</h2><p>${t('whatif_t', { y: YEARS[b.q], a: t(b.was), b: t(b.id) })}</p><ul class="then">${row(b.s)}</ul><button class="plain line" data-back="${b.q}">${t('back', { y: YEARS[b.q] })}</button></section>` : ''}
      <section><h2>${t('yours')}</h2><ol>${game.picks.map((id, q) => `<li><button data-back="${q}"><span>${YEARS[q]}</span> ${t(id)}</button></li>`).join('')}</ol></section>
      <section><h2>${t('real')}</h2><p>${t('real_t')} <a href="${FACTS.income.url.replaceAll('&', '&amp;')}" target="_blank" rel="noopener">${FACTS.income.who}</a>, <a href="${FACTS.goal.url}" target="_blank" rel="noopener">${FACTS.goal.who}</a></p></section>
      <section><h2>${t('how')}</h2><p>${t('how_t')}</p><p>${t('note')}</p><p><a href="${FULL}" target="_blank" rel="noopener">${t('full')}</a></p></section></div><div class="foot">${big('again', t('again'))}</div>`;
  },
};
// The words on the button that leads to the next screen.
function onward() {
  const q = game.picks.length - 1, n = now();
  if (game.step === 'result' && n.bad) return t('go');
  return q === QUESTIONS.length - 1 ? t('see') : t('next', { y: YEARS[q + 1] });
}

let shown = '';
function draw() {
  const n = now(), q = game.picks.length, ask = game.step === 'ask', to = ask && game.look ? choose(n.s, q, game.look) : null;
  document.documentElement.lang = game.lang;
  document.body.dataset.step = game.step;
  const no = game.step === 'start' ? 0 : ask ? q + 1 : q, year = game.step === 'end' ? 2050 : game.step === 'trouble' ? n.bad.year : YEARS[Math.max(0, no - 1)];
  $('#when').innerHTML = game.step === 'start' ? '' : `<b>${year}</b>`;
  $('#steps').innerHTML = game.step === 'start' ? '' : QUESTIONS.map((_, i) => `<i class="${i < no ? 'on' : ''}"></i>`).join('');
  $('#steps').setAttribute('aria-label', t('step', { n: Math.max(1, no) }));
  $('#lang').textContent = t('other'); $('#lang').lang = game.lang === 'mn' ? 'en' : 'mn';
  $('#home').setAttribute('aria-label', t('logo_home'));
  $('#meters').innerHTML = meters(n.s, to, n.was);
  $('#scene').setAttribute('aria-label', t('scene'));
  $('#scene').innerHTML = scene(to || n.s, game.picks, ask ? game.look : null, game.step === 'trouble' ? n.bad.id : '');
  const top = $('.body') ? $('.body').scrollTop : 0, same = shown === game.step + q;
  $('#panel').innerHTML = SCREENS[game.step](n);
  if (same) $('.body').scrollTop = top;
  else if (shown) $('#panel').focus({ preventScroll: true });
  shown = game.step + q;
  save();
}
function go(step) { game.step = step; game.look = null; game.back = null; draw(); }
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('button'); if (!el) return;
  const { act, look, back } = el.dataset;
  if (look) { game.look = look; draw(); const on = $(`[data-look="${look}"]`); on.focus({ preventScroll: true }); on.scrollIntoView({ block: 'nearest' }); return; }
  if (back) { game.picks = game.picks.slice(0, +back); return go('ask'); }
  if (act === 'lang') { game.lang = game.lang === 'mn' ? 'en' : 'mn'; return draw(); }
  if (act === 'home') { if (game.step !== 'start') { const was = game.step; game.step = 'start'; game.look = null; game.back = was === 'end' ? null : was; draw(); } return; }
  if (act === 'again') { game.picks = []; return go('ask'); }
  if (act === 'resume') return go(game.back);
  if (act === 'choose' && game.look) { game.picks = [...game.picks, game.look]; return go('result'); }
  if (act === 'next') {
    if (game.step === 'result' && now().bad) return go('trouble');
    return go(game.picks.length === QUESTIONS.length ? 'end' : 'ask');
  }
});
draw();
