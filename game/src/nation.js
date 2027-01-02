// THE COUNTRY IN REAL NUMBERS: how many people live in each province, how many have work, how big the
// economy and the budget are, and the map views that show it. Everything here is worked out from the game
// and from the real data in country/mongolia-provinces.js. Nothing here changes the rules.

const yearOf = (g) => (g.turn < engine.LAST ? year(g.turn).from : 2050);
// People in a year, in thousands.
function peopleIn(y) {
  const list = NATION.people, i = Math.max(1, list.findIndex((p) => p[0] >= y)), [a, b] = [list[i - 1], list[i]];
  return a[1] * (b[1] / a[1]) ** ((y - a[0]) / (b[0] - a[0]));
}
// The country as this game began.
const firstLand = () => pastGames()[0].land;
// People in every province, in thousands. When workers leave a region they move to Ulaanbaatar.
function homes(g) {
  const was = firstLand(), all = peopleIn(yearOf(g)), more = all / NATION.people[0][1], out = {}; let rest = all;
  for (const id in PROVINCES) { if (id === 'ub') continue; const r = TERRAIN.provinces[id].r, gone = r === engine.CITY ? 0 : was[r].people - g.land[r].people; out[id] = PROVINCES[id].people * more * Math.max(0.3, 1 - NATION.leave * gone); rest -= out[id]; }
  return { ...out, ub: rest };
}
const herdsOf = (g) => engine.LANDS.reduce((a, r) => a + g.land[r].herd, 0);
const herd0 = () => { const was = firstLand(); return engine.LANDS.reduce((a, r) => a + was[r].herd, 0); };
const gdpOf = (g) => g.m.income * peopleIn(yearOf(g)) / 1e6; // billion dollars
const workersOf = (g) => g.m.jobs / 100 * peopleIn(yearOf(g)) * NATION.over15; // thousands
const nation = { people: (g) => peopleIn(yearOf(g)), gdp: gdpOf, work: workersOf, city: (g) => homes(g).ub / peopleIn(yearOf(g)) * 100, herd: (g) => NATION.herd * Math.max(0.15, herdsOf(g) / herd0()), grass: (g) => g.m.grass, power: (g) => engine.spare(g) * NATION.unit, debt: (g) => g.debt + g.soft, inflation: (g) => g.inflation };

// ---------- Writing big numbers ----------
const bigCash = (bn) => cash(bn * 1000 / engine.C.unit);
const whole = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, ',');
const folk = (k, digits = 2) => (k >= 1000 ? t('million', { n: (k / 1000).toFixed(digits) }) : whole(k < 100 ? Math.round(k * 10) * 100 : Math.round(k) * 1000));
const watts = (units, sign = false) => `${units < 0 ? '−' : sign && units ? '+' : ''}${whole(Math.abs(units) * NATION.unit)} ${t('mw')}`;
const say2 = { people: (v) => folk(v), work: (v) => folk(v), gdp: bigCash, city: (v) => `${v.toFixed(1)}%`, herd: (v) => t('million', { n: v.toFixed(1) }), grass: (v) => `${Math.round(v)}%`, power: (v) => watts(v / NATION.unit), debt: (v) => cash(v), inflation: (v) => `${v.toFixed(1)}%` };
// How a number moved since 2027: in people, dollars or percent points.
const moved2 = { people: (d) => folk(d), work: (d) => folk(d), gdp: bigCash, city: (d) => d.toFixed(1), herd: (d) => t('million', { n: d.toFixed(1) }), grass: (d) => String(Math.round(d)), power: (d) => watts(d / NATION.unit), debt: (d) => cash(d), inflation: (d) => d.toFixed(1) };
const LESS = { debt: 1, inflation: 1 }, PLAIN = { people: 1, city: 1, herd: 1 }; // lower is better; neither good nor bad

// The country at the start of the game, and at every turn until now.
function pastGames() { const s = turns.get(), g = app.game; return s.seed === g.seed && s.mode === app.mode && s.level === app.level ? [...s.list.slice(0, g.turn).map((x) => x.game), g] : [g]; }
const spark = (list) => { if (list.length < 2) return ''; const a = Math.min(...list), b = Math.max(...list), h = b - a || 1; return `<svg class="spark" viewBox="0 0 64 20" aria-hidden="true"><path d="M${list.map((v, i) => `${(2 + i / (list.length - 1) * 58).toFixed(1)} ${(17 - (v - a) / h * 14).toFixed(1)}`).join('L')}"/><circle cx="60" cy="${(17 - (list.at(-1) - a) / h * 14).toFixed(1)}" r="2.500"/></svg>`; };
function statTile(k, all = pastGames()) {
  const v = all.map(nation[k]), now = v.at(-1), d = now - v[0], text = moved2[k](Math.abs(d)), none = all.length < 2 || !/[1-9]/.test(text), good = (d > 0) !== !!LESS[k];
  return `<li><span>${t('n_' + k)}</span><b>${say2[k](now)}</b><small>${none ? '&nbsp;' : `<em class="${PLAIN[k] ? '' : good ? 'yes' : 'no'}">${d > 0 ? '+' : '−'}${text}</em> ${t('since', { year: yearOf(all[0]) })}`}</small>${spark(v)}</li>`;
}

// What a change means for the whole country: how many more people have work, or how much bigger the economy is.
function inPeople(k, r) {
  const a = yearOf({ turn: r.turn }), b = r.turn + 1 < engine.LAST ? year(r.turn + 1).from : 2050, of = k === 'jobs' ? (v, y) => v / 100 * peopleIn(y) * NATION.over15 : (v, y) => v * peopleIn(y) / 1e6, d = of(r.after[k], b) - of(r.before[k], a), n = `${d < 0 ? '−' : '+'}${k === 'jobs' ? folk(Math.abs(d)) : bigCash(Math.abs(d))}`;
  return t(k === 'jobs' ? 'inJobs' : 'inEconomy', { n });
}
// The province where a project stands, or where it will stand.
function provinceOf(id, at) {
  if (!world || engine.free(id)) return ''; const list0 = planned().built.filter((b) => b.at === at && !engine.free(b.id)), i = list0.findIndex((b) => b.id === id), p = world.siteProvince(at, i < 0 ? list0.length : i);
  return p && p !== 'ub' ? `, ${t('provIn', { name: t('prov_' + p) })}` : '';
}

// ---------- The page about the country now ----------
function countryPage() {
  const g = app.game, at = ['news', 'outcome'].includes(app.step) && engine.placeOf(g), run = engine.live(g), all = pastGames(), first = homes(all[0]), now = homes(g), y = yearOf(g);
  const here = (x) => run.filter((b) => b.at === x && !['rail', 'grid', 'water'].includes(b.id));
  const line = (x) => ['rail', 'grid', 'water'].map((k) => { const ok = engine.has(g, k, x); return `<li class="${ok ? 'yes' : 'no'}">${t((ok ? 'yes_' : 'no_') + k)}</li>`; }).join('') + (x === engine.CITY ? '' : `<li class="${grassWord(g.land[x].grass) === 'good' ? 'yes' : 'no'}">${t('grass_' + grassWord(g.land[x].grass))}</li>`);
  const names = (x) => { const list0 = [...new Set(here(x).map((b) => placed(b.id, b.at)))]; return `<p class="small"><b>${t('stands')}</b> ${list0.length ? list(list0) : t('nothingBuilt')}</p>`; };
  const table = (x) => `<table class="provs"><thead><tr><th></th><th>${t('n_people')}</th><th>${all.length > 1 ? t('since', { year: yearOf(all[0]) }) : ''}</th><th>${t('lifeShort')}</th></tr></thead><tbody>${Object.keys(PROVINCES).filter((id) => TERRAIN.provinces[id].r === x).map((id) => { const d = (now[id] / first[id] - 1) * 100; return `<tr><th>${t('prov_' + id)}</th><td>${folk(now[id])}</td><td>${all.length > 1 ? `<em class="${d < -0.5 ? 'no' : d > 0.5 ? 'yes' : ''}">${signed(d, 1)}%</em>` : ''}</td><td>${PROVINCES[id].life.toFixed(1)}</td></tr>`; }).join('')}</tbody></table>`;
  const region = (x) => `<details class="land" ${x === at ? 'open' : ''}><summary><b>${t(x)}</b><span>${folk(Object.keys(PROVINCES).filter((id) => TERRAIN.provinces[id].r === x).reduce((a, id) => a + now[id], 0))}</span></summary><ul class="facts">${line(x)}</ul>${names(x)}${table(x)}</details>`;
  const index = ['skills', 'variety', 'delivery'].filter(knows).map((k) => `<li><span>${t(k)}</span><b>${show(k, g.m[k])}</b></li>`).join('');
  sheet(`<h2>${t('countryIn', { year: y })}</h2>${at ? `<h3>${t('herePlace', { place: t(at) })}</h3><ul class="facts">${line(at)}</ul>${names(at)}` : ''}
    <ul class="state">${['people', 'gdp', 'work', 'city', 'herd', 'grass', ...(knows('power') ? ['power'] : []), ...(knows('inflation') ? ['inflation'] : []), ...(knows('money') ? ['debt'] : [])].map((k) => statTile(k, all)).join('')}</ul>
    ${world && app.step !== 'end' ? `<div class="seemap"><b>${t('seeOnMap')}</b><div>${Object.keys(LAYERS).map((k) => btn('layer', t('lay_' + k), 'pill', `data-k="${k}"`)).join('')}</div></div>` : ''}
    <h3>${t('byRegion')}</h3><div class="lands">${engine.PLACES.slice().sort((a, b) => (b === at) - (a === at)).map(region).join('')}</div>
    <ul class="bill">${index}<li><span>${t('lawsButton')}</span><b>${g.laws.map((l) => t('law_' + l)).join(', ') || '0'}</b></li></ul>
    <details><summary>${t('whereFrom')}</summary><p class="small">${t('nationNote')}</p>${['yearbook', 'bulletin', 'un2024', 'herd2025'].map(sourceLine).join('<br>')}</details>`, false, 'country');
}

// ---------- Map views: the same country, colored by one number ----------
const STEPS = ['#22305c', '#2f5a86', '#3d8f9a', '#8dbf83', '#f0cf6b'], LEAVE = ['#c4493f', '#d98a6a', '#8d93a8', '#6fb39a', '#2f9e7c'];
const LAYERS = {
  people: { colors: STEPS, steps: [70, 90, 110, 200], of: (id, c) => c.now[id], text: (v) => folk(v) },
  moves: { colors: LEAVE, steps: [-10, -2, 2, 10], of: (id, c) => (c.now[id] / PROVINCES[id].people / (c.all / NATION.people[0][1]) - 1) * 100, text: (v) => `${signed(Math.abs(v) < 0.5 ? 0 : v)}%` },
  grass: { colors: ['#8a4a34', '#b98246', '#c9ae5c', '#8fae5a', '#4f9455'], steps: [35, 45, 55, 65], of: (id, c) => (id === 'ub' ? null : c.g.land[TERRAIN.provinces[id].r].grass), text: (v) => (v === null ? '' : `${Math.round(v)}%`) },
  power: { colors: ['#30365a', '#f0cf6b'], steps: [0.5], of: (id, c) => +engine.has(c.g, 'grid', TERRAIN.provinces[id].r), text: (v) => t(v ? 'gridYes' : 'gridNo') },
};
const view = { layer: null, at: null };
const canLayer = () => !!world && !['start', 'end'].includes(app.step) && !(app.step === 'plan' && (app.arm || app.at));
const layerOn = () => (canLayer() ? view.layer : null);
const layerCtx = () => { const g = app.step === 'plan' ? planned() : app.game; return { g, now: homes(g), all: peopleIn(yearOf(g)) }; };
const colorOf = (L, v) => (v === null ? '#454b63' : L.colors[L.steps.filter((s) => v >= s).length]);
function layerPaint() { const k = layerOn(); if (!k) return null; const L = LAYERS[k], c = layerCtx(); return (id) => colorOf(L, L.of(id, c)); }
const layerTags = () => { const L = LAYERS[layerOn()], c = layerCtx(); return Object.keys(PROVINCES).map((id) => { const v = L.of(id, c); return `<button class="tag prov ${view.at === id ? 'on' : ''}" data-act="prov" data-k="${id}" data-pin="prov-${id}"><b>${t('prov_' + id)}</b><span>${L.text(v)}</span></button>`; }).join(''); };
// The box in the corner of the map: which view is on, what the colors mean, and the province you tapped.
function layerBox() {
  const box = $('layers'), k = layerOn(); box.hidden = !k; if (!k) { box.innerHTML = ''; return; }
  const L = LAYERS[k], c = layerCtx(), id = view.at, r = id && TERRAIN.provinces[id].r, names = L.steps.length === 1 ? [t('gridNo'), t('gridYes')] : L.colors.map((_, i) => t(`lay_${k}_${i}`));
  const slots = id ? c.g.built.filter((b) => !engine.free(b.id) && siteOf(c.g, b) === id) : [];
  box.innerHTML = `<div class="laybar"><div class="switch">${Object.keys(LAYERS).map((x) => `<button data-act="layer" data-k="${x}" aria-pressed="${x === k}">${t('lay_' + x)}</button>`).join('')}<button data-act="layerOff" aria-label="${t('layerOff')}" title="${t('layerOff')}">×</button></div>
    <ul class="scale5">${L.colors.map((col, i) => `<li><i style="background:${col}"></i>${names[i]}</li>`).join('')}</ul></div>
    ${id ? `<div class="provbox"><h3>${t('prov_' + id)}</h3><ul class="bill"><li><span>${t('n_people')}</span><b>${folk(c.now[id])}</b></li><li><span>${t('lifeLong')}</span><b>${PROVINCES[id].life.toFixed(1)}</b></li>${id === 'ub' ? '' : `<li><span>${t('grassIn', { place: t(r) })}</span><b>${Math.round(c.g.land[r].grass)}%</b></li>`}</ul>${slots.length ? `<p class="small"><b>${t('stands')}</b> ${list(slots.map((b) => t(b.id)))}</p>` : ''}${app.step === 'plan' ? btn('fromProv', t('planFor', { place: t(r) }), 'pill', `data-k="${r}"`) : ''}</div>` : `<p class="small provbox">${t('tapProvince')}</p>`}`;
}
// The province a building stands in: the same place as on the map.
function siteOf(g, b) { const i = g.built.filter((x) => x.at === b.at && !engine.free(x.id)).findIndex((x) => x.id === b.id); return i < 0 || !world ? null : world.siteProvince(b.at, i); }
const nationActs = {
  layer(d) { if ($('sheet').open) $('sheet').close(); if (app.step === 'plan' && (app.arm || app.at)) { app.arm = app.at = null; go('plan'); } view.layer = d.k; play('pick'); if (!SIDED.matches) wideMap(true); redrawMap(); world.focus('all'); },
  layerOff() { view.layer = view.at = null; if (!SIDED.matches) wideMap(false); play('close'); redrawMap(); world.focus(viewNow()); },
  layersOpen() { if (view.layer) nationActs.layerOff(); else nationActs.layer({ k: 'people' }); },
  prov(d) { view.at = view.at === d.k ? null : d.k; play('tap'); redrawMap(); },
  fromProv(d) { view.layer = view.at = null; layerBox(); act.region({ k: d.k }); },
};
function redrawMap() { document.body.classList.toggle('layered', !!layerOn()); paintCountry(); layerBox(); tags(); sizes = { at: 0 }; world.wake(); }
