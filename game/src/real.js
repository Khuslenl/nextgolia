// THE PAGE "REAL MONGOLIA": the real projects, companies and numbers behind the game, with prices and sources.
// RULE (both owners decided it in December 2026): real names stay on this page. The game itself uses plain names, such as
// "Copper plant". The facts are in country/mongolia-projects.js and text-real.js.

// The words for one place, or the words that fit everywhere.
const siteText = (id, at, end = '') => { const k = [`rp_${id}_${at}${end}`, `rp_${id}${end}`].find((x) => TEXT[x]); return k ? t(k) : ''; };
const dollars = (millions) => `$${millions >= 1000 ? millions / 1000 : millions}${prefs.lang === 'mn' ? (millions >= 1000 ? ' тэрбум' : ' сая') : millions >= 1000 ? 'bn' : 'm'}`;
const stateTag = (is) => `<span class="is is-${is}">${t('is_' + is)}</span>`;
// The game's price next to the real one, while a game is running.
function priceLine(id, usd) {
  const cost = engine.costOf(app.game, id), n = cost * engine.C.unit / usd, a = cash(cost);
  return n >= 1.3 ? t('priceMany', { a, n: n < 5 ? +n.toFixed(1) : Math.round(n) }) : n >= 0.77 ? t('priceNear', { a }) : t('pricePart', { a, n: Math.round(n * 100) });
}
const bigNumber = (x) => (prefs.lang === 'mn' ? x.replace(/^(\$?[\d.,]+)m\b/, '$1 сая').replace(/ t$/, ' т').replace(/ l$/, ' л').replace('MW', 'МВт') : x.replace(/ t$/, ' tonnes').replace(/ l$/, ' liters').replace(/^(\$?[\d.,]+)m\b/, '$1 million'));
const realTabs = {
  firms: () => [...new Set(Object.values(FIRMS).map((x) => x.of))].map((of) => `<h3>${t('of_' + of)}</h3><ul class="firms">${Object.entries(FIRMS).filter(([, x]) => x.of === of).map(([k, x]) => `<li><h4>${t('co_' + k)}</h4><p class="who">${t(`co_${k}_o`)}</p><p class="big1"><b>${bigNumber(x.big)}</b> ${t(`co_${k}_b`)}</p><p class="small">${t(`co_${k}_n`)}</p>${x.on.length ? `<p class="small">${t('inGame')} ${x.on.map((id) => t(id === 'mine' ? 'leverMine' : id)).join(', ')}</p>` : ''}<p class="small from">${sourceLine(x.src)}</p></li>`).join('')}</ul>`).join(''),
  sites() {
    const all = Object.entries(REAL_SITES).flatMap(([id, by]) => Object.entries(by).map(([at, s]) => ({ id, at, ...s }))), found = all.filter((s) => s.is !== 'idea').sort((a, b) => (b.usd || 0) - (a.usd || 0)), most = found[0].usd;
    const place = (s) => (s.at === 'all' || engine.PROJECTS[s.id].program ? t(s.id) : `${t(s.id)}, ${t(s.at)}`);
    const row = (s) => `<li data-site="${s.id}"><div><b>${siteText(s.id, s.at)}</b>${s.is === 'idea' ? '' : stateTag(s.is)}</div><small>${place(s)}. ${siteText(s.id, s.at, '_w')}</small>${s.usd && s.is !== 'idea' ? `<p class="bar"><u style="--w:${Math.max(0.6, s.usd / most * 100)}%"></u><b>${dollars(s.usd)}</b></p>` : ''}<details><summary>${t('more')}</summary><p class="small">${siteText(s.id, s.at, '_n')} ${s.src.map(sourceLine).join(' ')}</p>${s.usd ? `<p class="small">${s.is === 'idea' ? `${t('likePrice')}: <b>${dollars(s.usd)}</b>. ` : ''}${app.game && app.step !== 'start' ? priceLine(s.id, s.usd) : ''}</p>` : ''}</details></li>`;
    const priced = found.filter((s) => s.usd), rest = found.filter((s) => !s.usd);
    return `<p>${t('sitesText')}</p><ul class="sites">${priced.map(row).join('')}</ul><h3>${t('noPrice')}</h3><ul class="sites">${rest.map(row).join('')}</ul><h3>${t('sitesIdeas')}</h3><p class="small">${t('sitesIdeasText')}</p><ul class="sites">${all.filter((s) => s.is === 'idea').map(row).join('')}</ul><h3>${t('sitesAbroad')}</h3><ul class="sites">${Object.entries(REAL_OFFERS).map(([k, src]) => `<li><p class="small">${t('ro_' + k)} ${src.map(sourceLine).join(' ')}</p></li>`).join('')}</ul>`;
  },
  numbers: () => `<p>${t('numbersText')}</p>${realTable()}<ul class="figures many">${NUMBERS.map(([k, n, src]) => `<li><b>${bigNumber(n)}</b><span>${t('nb_' + k)}</span><small>${sourceLine(src)}</small></li>`).join('')}</ul>`,
};
const realActs = {
  realPage(d) {
    const k = realTabs[d.k] ? d.k : 'firms', start = app.step === 'start';
    sheet(`<h2>${t('realPage')}</h2><p class="small">${t('realPageText')}</p><div class="tabs2" role="group">${Object.keys(realTabs).map((x) => `<button data-act="realPage" data-k="${x}" aria-pressed="${x === k}">${t('tab_' + x)}</button>`).join('')}</div>${realTabs[k]()}`, false, start ? undefined : 'realPage');
    // From the page of a project: open the real ones like it.
    const like = d.site ? [...$('sheet').querySelectorAll(`[data-site="${d.site}"]`)] : []; for (const li of like) li.querySelector('details').open = true; if (like[0]) like[0].scrollIntoView({ block: 'center' });
  },
};
