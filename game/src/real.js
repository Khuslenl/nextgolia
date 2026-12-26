// REAL LIFE behind the game: the true name of each project, who is behind it, its published price,
// and the page about the real country. The facts are in country/mongolia-projects.js and text-real.js.

// ---------- One project in one region ----------
const siteOf = (id, at) => { const s = REAL_SITES[id]; return s ? s[at] || s.all || Object.values(s)[0] : null; };
// The words for one place, or the words that fit everywhere.
const siteText = (id, at, end = '') => { const k = [`rp_${id}_${at}${end}`, `rp_${id}${end}`].find((x) => TEXT[x]); return k ? t(k) : ''; };
const nameAt = (id, at) => siteText(id, at) || t(id);
// Before a place is chosen: the real project comes first, and a line says how many places there are.
const firstSite = (id) => { const all = placesFor(id), can = all.filter((at) => !cannot(id, at)), from = can.length ? can : all; return from.find((at) => (siteOf(id, at) || {}).is !== 'idea') || from[0]; };
const kindLine = (id) => { const n = engine.PROJECTS[id].program ? 1 : placesFor(id).length; return n > 1 ? t('kindPlaces', { kind: t(id), n }) : t(id); };
const dollars = (millions) => `$${millions >= 1000 ? millions / 1000 : millions}${prefs.lang === 'mn' ? (millions >= 1000 ? ' тэрбум' : ' сая') : millions >= 1000 ? 'bn' : 'm'}`;
const stateTag = (is) => `<span class="is is-${is}">${t('is_' + is)}</span>`;
// The game's price next to the real one.
function priceLine(id, usd) {
  const cost = engine.costOf(app.game, id), n = cost * engine.C.unit / usd, a = cash(cost);
  return n >= 1.3 ? t('priceMany', { a, n: n < 5 ? +n.toFixed(1) : Math.round(n) }) : n >= 0.77 ? t('priceNear', { a }) : t('pricePart', { a, n: Math.round(n * 100) });
}
function realBlock(id, at) {
  const s = siteOf(id, at); if (!s) return '';
  return `<section class="inreal"><header><h3>${t('inReal')}</h3>${stateTag(s.is)}</header><p>${siteText(id, at, '_n')}</p>
    ${s.usd ? `<p class="usd"><span>${t(s.is === 'idea' ? 'likePrice' : 'realPrice')}</span> <b>${dollars(s.usd)}</b></p><p class="small">${priceLine(id, s.usd)}</p>` : ''}<p class="small from">${s.src.map(sourceLine).join(' ')}</p><p class="small">${t('gameNote')}</p></section>`;
}

// ---------- The page about the real country ----------
const bigNumber = (x) => (prefs.lang === 'mn' ? x.replace(/^(\$?[\d.,]+)m\b/, '$1 сая').replace(/ t$/, ' т').replace(/ l$/, ' л').replace('MW', 'МВт') : x.replace(/ t$/, ' tonnes').replace(/ l$/, ' liters').replace(/^(\$?[\d.,]+)m\b/, '$1 million'));
const realTabs = {
  firms: () => [...new Set(Object.values(FIRMS).map((x) => x.of))].map((of) => `<h3>${t('of_' + of)}</h3><ul class="firms">${Object.entries(FIRMS).filter(([, x]) => x.of === of).map(([k, x]) => `<li><h4>${t('co_' + k)}</h4><p class="who">${t(`co_${k}_o`)}</p><p class="big1"><b>${bigNumber(x.big)}</b> ${t(`co_${k}_b`)}</p><p class="small">${t(`co_${k}_n`)}</p>${x.on.length ? `<p class="small">${t('inGame')} ${x.on.map((id) => t(id === 'mine' ? 'leverMine' : id)).join(', ')}</p>` : ''}<p class="small from">${sourceLine(x.src)}</p></li>`).join('')}</ul>`).join(''),
  sites() {
    const all = Object.entries(REAL_SITES).flatMap(([id, by]) => Object.entries(by).map(([at, s]) => ({ id, at, ...s }))), found = all.filter((s) => s.is !== 'idea').sort((a, b) => (b.usd || 0) - (a.usd || 0)), most = found[0].usd;
    const place = (s) => (s.at === 'all' || engine.PROJECTS[s.id].program ? t(s.id) : `${t(s.id)}, ${t(s.at)}`);
    const row = (s) => `<li><div><b>${nameAt(s.id, s.at)}</b>${s.is === 'idea' ? '' : stateTag(s.is)}</div><small>${place(s)}. ${siteText(s.id, s.at, '_w')}</small>${s.usd && s.is !== 'idea' ? `<p class="bar"><u style="--w:${Math.max(0.6, s.usd / most * 100)}%"></u><b>${dollars(s.usd)}</b></p>` : ''}<details><summary>${t('more')}</summary><p class="small">${siteText(s.id, s.at, '_n')} ${s.src.map(sourceLine).join(' ')}</p></details></li>`;
    const priced = found.filter((s) => s.usd), rest = found.filter((s) => !s.usd);
    return `<p>${t('sitesText')}</p><ul class="sites">${priced.map(row).join('')}</ul><h3>${t('noPrice')}</h3><ul class="sites">${rest.map(row).join('')}</ul><h3>${t('sitesIdeas')}</h3><p class="small">${t('sitesIdeasText')}</p><ul class="sites">${all.filter((s) => s.is === 'idea').map(row).join('')}</ul>`;
  },
  numbers: () => `<p>${t('numbersText')}</p>${realTable()}<ul class="figures many">${NUMBERS.map(([k, n, src]) => `<li><b>${bigNumber(n)}</b><span>${t('nb_' + k)}</span><small>${sourceLine(src)}</small></li>`).join('')}</ul>`,
};
const realActs = {
  realPage(d) {
    const k = realTabs[d.k] ? d.k : 'firms', start = app.step === 'start';
    sheet(`<h2>${t('realPage')}</h2><p class="small">${t('realPageText')}</p><div class="tabs2" role="group">${Object.keys(realTabs).map((x) => `<button data-act="realPage" data-k="${x}" aria-pressed="${x === k}">${t('tab_' + x)}</button>`).join('')}</div>${realTabs[k]()}`, false, start ? undefined : 'realPage');
  },
};
