// THINGS TO TOUCH: people, animals and machines on the map that answer a tap, looking back along the
// timeline, ribbons on new buildings, the project that floats over the map before it is built,
// the buttons that turn the map, and the keyboard. Nothing here changes the rules of the game.

// ---------- Voices on the map ----------
// What is touched says one line about how things really are. The words are in text.js (v_...).
let talk = null, hushed = 0, spoken = 0;
function speak(who, text, thing, long = 5200) {
  clearTimeout(hushed); const box = $('voice'); if (!world) return;
  box.innerHTML = `<small>${who}</small><p>${text}</p>`; box.hidden = false; box.classList.remove('fresh'); void box.offsetWidth; box.classList.add('fresh');
  talk = { thing, wide: box.offsetWidth / 2 + 6, high: box.offsetHeight }; world.talker(thing); hushed = setTimeout(hush, long);
}
function hush() { clearTimeout(hushed); if (!talk) return; talk = null; $('voice').hidden = true; if (world) world.talker(null); }
// The bubble stays over its place while the map moves, and stays on the screen.
function holdVoice(places) {
  if (!talk || !places.voice) return; const [x, y] = places.voice, low = $('panel').querySelector('.dock'), floor = low ? low.getBoundingClientRect().top : innerHeight, half = Math.min(talk.wide, innerWidth / 2);
  const X = Math.max(half, Math.min(innerWidth - half, x)), under = y - talk.high < (innerWidth < 900 ? 168 : 96) && y + 40 + talk.high < floor, Y = under ? y + 40 : Math.max(talk.high + 74, Math.min(floor - 6, y - 8));
  $('voice').style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,${under ? 0 : -100}%)`; $('voice').classList.toggle('under', under); $('voice').style.setProperty('--tail', `${Math.max(-half + 22, Math.min(half - 22, x - X))}px`);
}
const landWord = (g, at) => `${grassWord(g.land[at].grass)}`;
function voiceOf(x) {
  const g = peek === null ? app.game : pastCountry(peek), has = (...ids) => engine.has ? ids.some((id) => g.built.some((b) => b.id === id && b.from < g.turn)) : false, say2 = (who, key, vars) => [t('vw_' + who), t('v_' + key, vars)], ore = g.ore / engine.eco.ore;
  if (x.kind === 'goat') return say2('goat', 'goat_' + landWord(g, x.at));
  if (x.kind === 'land') return x.at === engine.CITY ? voiceOf({ kind: spoken % 2 ? 'ger' : 'tower' }) : say2('herder', engine.leaving(g) === x.at ? 'herder_leave' : 'herder_' + landWord(g, x.at));
  if (x.kind === 'wild') return [t('an_' + x.id), t('v_wild')];
  if (x.kind === 'train') return say2('driver', x.id ? 'train_new' : 'train_old');
  if (x.kind === 'truck') return say2('truck', ore > 0.45 ? 'truck_a' : 'truck_b');
  if (x.kind === 'mine') return say2('miner', ore > 0.62 ? 'mine_much' : ore > 0.3 ? 'mine_less' : 'mine_low');
  if (x.kind === 'ger') return say2('family', has('insulation', 'heating') ? 'ger_warm' : g.m.air >= 55 ? 'ger_clear' : 'ger_smoke');
  if (x.kind === 'tower') return say2('office', g.m.jobs >= 60 ? 'jobs_many' : g.m.jobs < 50 ? 'jobs_few' : 'jobs_some');
  if (x.kind === 'sail') return say2('window', g.m.air < 50 ? 'glass_gray' : 'glass_clear');
  if (x.kind === 'site') {
    const b = g.built.find((y) => y.id === x.id && y.at === x.at), name = t(x.id); if (!b) return say2('worker', 'site_ok0');
    if (!x.done) return [name, app.ribbons.some((r) => r.id === x.id && r.at === x.at) ? t('v_site_ribbon') : t('v_site_wait', { year: b.from < engine.LAST ? year(b.from).from : 2050 })];
    const run = engine.running(g, g.built, true).find((y) => y.id === x.id && y.at === x.at); return [name, run && run.bad.length ? t('bad_' + run.bad[0]) : t('v_site_ok' + spoken % 2)];
  }
  return say2(x.kind, x.kind);
}
const VOICE_SOUND = { goat: 'bleat', camel: 'bleat', train: 'whistle', temple: 'bell', truck: 'build_factory', mine: 'build_factory', site: 'crew', lake: 'build_water', wild: 'found', peak: 'build_wind' };
// A tap on the map. Some screens use it for something else first (see openRegion in ui.js).
function touch(at, e) {
  if (!world || !e || app.tour !== null) return false;
  let x = world.thingAt(e.clientX, e.clientY); if (!x && at) x = { kind: 'land', at, ...world.spotAt(at) };
  if (!x) { hush(); return false; }
  spoken += 1; prefs.touched = true; world.poke({ r: 1, ...x });
  if (x.kind === 'site' && !x.done) { const i = app.ribbons.findIndex((r) => r.id === x.id && r.at === x.at); if (i >= 0) { act.cut({ i }); return true; } }
  if (x.kind === 'wild' && app.step !== 'start' && !book.get().animals.includes(x.id) && animalsNow(app.game).includes(x.id)) { act.animal({ k: x.id }); return true; }
  play(VOICE_SOUND[x.kind] || 'pick'); const [who, text] = voiceOf(x); speak(who, text, x); return true;
}
// Once, on the first screen: a line that says the map can be touched.
let invited = 0;
function invite() { clearTimeout(invited); if (!world || prefs.touched || prefs.still) return; invited = setTimeout(() => { if (app.step === 'start' && !talk && !$('sheet').open) speak(t('vw_goat'), t('tapHint'), { kind: 'land', ...world.spotAt('east') }, 9000); }, 3200); }

// ---------- Looking back along the timeline ----------
let peek = null; // the part of the timeline that is shown on the map, or null for now
function pastCountry(i) {
  const g = app.game, s = turns.get(); if (i + 1 === g.turn) return g;
  const x = s.seed === g.seed && s.mode === app.mode && s.level === app.level && s.list[i + 1]; return x && x.game.turn === i + 1 ? x.game : null;
}
function lookAt(i) {
  const g = pastCountry(i); if (!g || i === peek) return; peek = i; hush(); play('tap');
  document.body.classList.add('peeking'); $('panel').querySelectorAll('.seam [data-i]').forEach((b) => b.classList.toggle('seen', +b.dataset.i === i));
  $('then').innerHTML = `<b>${year(i).to}</b><span>${t('climb')} ${points(g)}/${outOf()}</span><em>${t('thenBack')}</em>`; $('then').hidden = false; meters(g.m);
  if (world) { world.wrap([]); world.focus(app.step === 'end' ? 'end' : 'all'); world.animals(animalsNow(g)); world.update(g, engine, null, g.turn); } else updateMap(g, engine);
}
// Back to now. quiet: the screen is about to be drawn again anyway.
function lookNow(quiet) { if (peek === null) return; peek = null; document.body.classList.remove('peeking'); $('then').hidden = true; if (!quiet) { play('close'); render(false); if (world) world.focus(viewNow()); } }

// ---------- New buildings: cut the ribbon ----------
// Only for show: the building works the same if nobody cuts it.
function findRibbons(r) {
  const g = app.game; app.cuts = 0;
  app.ribbons = g.built.filter((b) => b.from === r.turn && !engine.PROJECTS[b.id].program).slice(0, 5).map((b) => { const free = engine.free(b.id); return { id: b.id, at: b.at, slot: free ? undefined : g.built.filter((x) => x.at === b.at && !engine.free(x.id)).indexOf(b) }; });
}
const SCISSORS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8l12 11M8 16L20 5" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><circle cx="5.500" cy="6" r="3" fill="none" stroke="currentColor" stroke-width="2.400"/><circle cx="5.500" cy="18" r="3" fill="none" stroke="currentColor" stroke-width="2.400"/></svg>';
const ribbonTags = () => app.ribbons.map((r, i) => `<button class="tag ribbon" data-act="cut" data-i="${i}" data-pin="${r.slot === undefined ? `${r.id}-${r.at}` : `${r.at}-${r.slot}`}" aria-label="${t('cutRibbon')}: ${t(r.id)}">${SCISSORS}<b>${t(r.id)}</b></button>`).join('');
const wrappedNow = () => (app.step === 'results' ? app.ribbons.map((r) => `${r.id}@${r.at}`) : []);

// ---------- Before it is built ----------
// Which numbers a project pushes up or down. Only the direction, never how much.
function pushes(id) {
  const p = engine.PROJECTS[id], f = { ...p.fx }, out = {}; if (p.covers) f.air = 1; if (p.herd < 0 || p.graze > 0) f.grass = 1; if (p.herd > 0 || p.graze < 0) f.grass = -1;
  for (const k in f) if (Math.abs(f[k]) >= 0.5) out[k === 'growth' ? 'income' : k] = Math.sign(f[k]); return out;
}
let aimed = null;
function showPushes(id) { if (id === aimed && id === null) return; aimed = id; const go = id ? pushes(id) : {}; $('meters').querySelectorAll('.meter').forEach((m) => { const n = go[m.dataset.k]; m.classList.toggle('goes-up', n > 0); m.classList.toggle('goes-down', n < 0); }); }
function hover(at) { if (world) world.float(app.arm && at && fit(app.arm, at).is !== 'no' ? app.arm : null, at); }

// ---------- The map's own buttons ----------
const LOOK = { turnLeft: 'M19 12a7 7 0 1 1-2.500-5.400M17 3v4.500h-4.500', turnRight: 'M5 12a7 7 0 1 0 2.500-5.400M7 3v4.500h4.500', zoomIn: 'M12 5v14M5 12h14', zoomOut: 'M5 12h14', lookHome: 'M4 11l8-7 8 7M6.500 9.500V20h11V9.500' };
const lookButtons = () => { $('look').innerHTML = Object.keys(LOOK).map((k) => `<button data-act="${k}" aria-label="${t(k)}" title="${t(k)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${LOOK[k]}"/></svg></button>`).join(''); };
const lookChanged = () => { if (world) document.body.classList.toggle('looked', world.moved()); };

// ---------- Dangers, one after the other ----------
let showing = [];
function showdown(stopped, end) {
  showing.forEach(clearTimeout); showing = []; if (prefs.still) return play(end);
  stopped.forEach((ok, i) => showing.push(setTimeout(() => { if (app.step !== 'outcome') return; play(ok ? 'law' : 'no'); const el = $('panel').querySelectorAll('.face3 li')[i]; if (el && ok) fx.burst(el, 14, 0.8); }, 520 + i * 480)));
  showing.push(setTimeout(() => { if (app.step === 'outcome') play(end); }, 620 + stopped.length * 480));
}

const handActs = {
  then(d) { if (+d.i === peek) lookNow(); else lookAt(+d.i); },
  now() { lookNow(); },
  cut(d) {
    const r = app.ribbons[+d.i]; if (!r) return; app.ribbons.splice(+d.i, 1); app.cuts += 1; const last = !app.ribbons.length;
    paintCountry(); tags(); play(BUILD_SOUND[r.id] ? 'build_' + BUILD_SOUND[r.id] : 'build'); setTimeout(play, 420, last ? 'found' : 'better');
    if (world) { world.party(r.at, r.slot); const x = { kind: 'site', ...world.spotAt(r.at) }; const y = r.slot !== undefined && world.siteAt(r.at, r.slot); speak(t(r.id), t('v_open' + (app.game.seed + app.game.turn + app.cuts) % 3), y || x, 3800); }
    const el = $('panel').querySelector('.ribbons'); if (el && last) el.remove(); store.set({ app, prefs });
  },
  // A line of the story: fly there. Tap it again to see the whole country.
  look(d, b) {
    if (peek !== null) lookNow(true); const on = b.getAttribute('aria-pressed') === 'true'; $('panel').querySelectorAll('.tale [data-act=look]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', String(!on)); hush(); play(on ? 'close' : 'open'); if (!world) return; world.focus(on ? 'all' : d.k); if (!on) setTimeout(() => world.ripple(d.k), 700);
  },
  turnLeft() { world.turn(-0.5); play('tap'); lookChanged(); }, turnRight() { world.turn(0.5); play('tap'); lookChanged(); },
  zoomIn() { world.zoom(0.75); play('tap'); lookChanged(); }, zoomOut() { world.zoom(1.34); play('tap'); lookChanged(); },
  lookHome() { world.home(); play('close'); lookChanged(); },
};

// ---------- The keyboard and the mouse ----------
let keyed = false; // the last choice was made with a number key, so Enter goes on instead of undoing it
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || document.body.classList.contains('racing')) return;
  const open = $('sheet').open, box = open ? $('sheet') : $('panel'), seen = (q) => [...box.querySelectorAll(q)].filter((b) => !b.disabled && b.offsetParent), hit = (b) => { if (!b) return; e.preventDefault(); b.click(); };
  if (/^[1-9]$/.test(e.key) && app.tour === null) { const b = seen(open ? '.pickone,.modes .door,.law,.thumb' : '.way,.doors .door,.trio .door,.pickone,.shelf .thumb,.cards .pick')[e.key - 1]; if (b) { hit(b); keyed = true; } return; }
  if (e.key === 'Enter') { if (!keyed && e.target.closest('button,a,summary')) return; keyed = false; if (app.tour !== null && !$('tour').hidden) return hit($('bubble').querySelector('.big')); return hit(seen(open ? '.stick .big' : '.foot .big,.play').at(-1)); }
  if (e.key === 'Escape') { if (open) return; if (peek !== null) return lookNow(); if (app.step === 'plan' && app.arm) return act.disarm(); if (app.step === 'plan' && app.at) return act.back(); return hush(); }
  if (open) return;
  const k = e.key.toLowerCase(), does = { h: 'help', '?': 'help', m: 'mute', ...(world ? { arrowleft: 'turnLeft', arrowright: 'turnRight', '+': 'zoomIn', '=': 'zoomIn', '-': 'zoomOut', 0: 'lookHome' } : {}) }[k];
  if (does && !(k.startsWith('arrow') && e.target.closest('.seam'))) { e.preventDefault(); act[does](); }
});
document.addEventListener('pointerdown', () => { keyed = false; }, true);
// Slide a finger along the timeline to run through the years.
let sliding = false;
document.addEventListener('pointerdown', (e) => { sliding = !!e.target.closest('.seam [data-act=then]'); });
document.addEventListener('pointerup', () => { sliding = false; }); document.addEventListener('pointercancel', () => { sliding = false; });
document.addEventListener('pointermove', (e) => {
  if (sliding) { const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest('.seam [data-act=then]'); if (b && +b.dataset.i !== peek) { lookAt(+b.dataset.i); slid = true; } }
  if (e.pointerType !== 'mouse') return;
  if (world) world.lean(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
  const on = e.target.closest ? e.target : document.body, card = app.step === 'plan' && !app.arm && on.closest('.thumb[data-act=arm],.pick'); showPushes(app.arm || (card ? card.dataset.k : null));
  if (app.step === 'plan' && app.arm && !e.buttons) { const tag = on.closest('.tag'); hover(tag ? tag.dataset.k : on.id === 'land' ? world.pick(e.clientX, e.clientY) : null); }
  const way = app.step === 'news' && on.closest('.way[data-k]'), aim = way ? engine.EVENTS[engine.eventOf(app.game)].ways[way.dataset.k].stops : []; if (app.step === 'news') $('panel').querySelectorAll('.parts li').forEach((li, i) => li.classList.toggle('eyed', aim.includes(i)));
  // The hand shows what can be touched. Looking is cheap, but not for every small move.
  if (on.id === 'land' && !e.buttons && performance.now() - felt0 > 90) { felt0 = performance.now(); on.style.cursor = (app.step === 'plan' && !app.at) || world.thingAt(e.clientX, e.clientY) ? 'pointer' : ''; }
});
let felt0 = 0, slid = false;
