// THINGS TO TOUCH: animals and machines on the map that jump when tapped, flying to a region, looking
// back along the timeline, the project that floats over the map before it is built,
// the buttons that turn the map, and the keyboard. Nothing here changes the rules of the game.

// ---------- Touching the map ----------
const TOUCH_SOUND = { goat: 'herd', camel: 'herd', train: 'train', temple: 'bell', truck: 'build_factory', mine: 'build_factory', site: 'crew', lake: 'build_water', wild: 'herd', peak: 'build_wind' };
// A tap on the map. A thing jumps, and a tap on the land flies there. A second tap on the same region
// shows the whole country again. Some screens use a tap for something else first (see openRegion in ui.js).
let flown = null;
function touch(at, e) {
  if (!world || !e || app.tour !== null) return false;
  const x = world.thingAt(e.clientX, e.clientY);
  if (x) {
    if (x.kind === 'wild' && app.step !== 'start' && !book.get().animals.includes(x.id) && animalsNow(app.game).includes(x.id)) { act.animal({ k: x.id }); return true; }
    world.poke(x); play(TOUCH_SOUND[x.kind] || 'pick'); return true;
  }
  if (app.step === 'plan' || (!at && !flown)) return false;
  const back = !at || flown === at; flown = back ? null : at; play(back ? 'close' : 'open');
  if (back) world.home(); else { world.visit(at); setTimeout(() => { if (flown === at) world.ripple(at); }, 700); } lookChanged(); return true;
}

// ---------- Looking back along the timeline ----------
let peek = null; // the part of the timeline that is shown on the map, or null for now
function pastCountry(i) {
  const g = app.game, s = turns.get(); if (i + 1 === g.turn) return g;
  const x = s.seed === g.seed && s.mode === app.mode && s.level === app.level && s.list[i + 1]; return x && x.game.turn === i + 1 ? x.game : null;
}
function lookAt(i) {
  const g = pastCountry(i); if (!g || i === peek) return; peek = i; play('tap'); if ($('sheet').open) $('sheet').close();
  document.body.classList.add('peeking'); $('panel').querySelectorAll('.seam [data-i]').forEach((b) => b.classList.toggle('seen', +b.dataset.i === i));
  $('then').innerHTML = `<b>${year(i).to}</b><span>${t('climb')} ${ofAll(points(g))}</span><em>${t('thenBack')}</em>`; $('then').hidden = false; meters(g.m);
  if (world && onPhone()) world.inset(barTop(), 90);
  if (world) { world.focus(app.step === 'end' ? 'end' : 'all'); world.animals(animalsNow(g)); world.update(g, engine, null, g.turn); } else updateMap(g, engine);
}
// Back to now. quiet: the screen is about to be drawn again anyway.
function lookNow(quiet) { if (peek === null) return; peek = null; document.body.classList.remove('peeking'); $('then').hidden = true; if (!quiet) { play('close'); render(false); if (world) world.focus(viewNow()); } }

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
const LOOK = { layersOpen: 'M12 3l9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5', bigMap: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', turnLeft: 'M19 12a7 7 0 1 1-2.500-5.400M17 3v4.500h-4.500', turnRight: 'M5 12a7 7 0 1 0 2.500-5.400M7 3v4.500h4.500', zoomIn: 'M12 5v14M5 12h14', zoomOut: 'M5 12h14', lookHome: 'M4 11l8-7 8 7M6.500 9.500V20h11V9.500' };
const lookButtons = () => { $('look').innerHTML = Object.keys(LOOK).map((k) => `<button data-act="${k}" aria-label="${t(k)}" title="${t(k)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${LOOK[k]}"/></svg>${k === 'bigMap' ? `<b>${t('smallMap')}</b>` : ''}</button>`).join(''); };
// The map on the whole screen, without the panel. Pressing the button again, or going on, brings the panel back.
function wideMap(on) { if (!world || document.body.classList.contains('wide') === on) return; document.body.classList.toggle('wide', on); measure(); sizes = { at: 0 }; for (const el of $('tags').children) el.near = null; if (on) world.zoom(innerWidth < innerHeight * 0.9 ? 0.6 : 0.9); }
const lookChanged = () => { if (world) document.body.classList.toggle('looked', world.moved()); };

// ---------- Dangers, one after the other ----------
let showing = [];
function showdown(stopped, end) {
  showing.forEach(clearTimeout); showing = []; if (prefs.still) return play(end);
  stopped.forEach((ok, i) => showing.push(setTimeout(() => { if (app.step !== 'outcome') return; play(ok ? 'law' : 'no'); }, 520 + i * 480)));
  showing.push(setTimeout(() => { if (app.step === 'outcome') play(end); }, 620 + stopped.length * 480));
}

const handActs = {
  then(d) { if (+d.i === peek) lookNow(); else lookAt(+d.i); },
  now() { lookNow(); },
  // A line of the story: fly there. Tap it again to see the whole country.
  look(d, b) {
    if (peek !== null) lookNow(true); const on = b.getAttribute('aria-pressed') === 'true'; $('panel').querySelectorAll('.tale [data-act=look]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', String(!on)); play(on ? 'close' : 'open'); if (!world) return; world.focus(on ? 'all' : d.k); if (!on) setTimeout(() => world.ripple(d.k), 700);
  },
  bigMap() { const on = !document.body.classList.contains('wide'); if (!on && !SIDED.matches && layerOn()) return act.layerOff(); play(on ? 'open' : 'close'); wideMap(on); if (!on) act.lookHome(); },
  turnLeft() { world.turn(-0.5); play('tap'); lookChanged(); }, turnRight() { world.turn(0.5); play('tap'); lookChanged(); },
  zoomIn() { world.zoom(0.75); play('tap'); lookChanged(); }, zoomOut() { world.zoom(1.34); play('tap'); lookChanged(); },
  lookHome() { flown = null; world.home(); play('close'); lookChanged(); },
};

// ---------- The keyboard and the mouse ----------
let keyed = false; // the last choice was made with a number key, so Enter goes on instead of undoing it
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || document.body.classList.contains('racing')) return;
  const open = $('sheet').open, box = open ? $('sheet') : $('panel'), seen = (q) => [...box.querySelectorAll(q)].filter((b) => !b.disabled && b.offsetParent), hit = (b) => { if (!b) return; e.preventDefault(); b.click(); };
  if (/^[1-9]$/.test(e.key) && app.tour === null) { const b = seen(open ? '.pickone,.modes .door,.law,.thumb' : '.way,.doors .door,.trio .door,.pickone,.shelf .thumb,.cards .pick')[e.key - 1]; if (b) { hit(b); keyed = true; } return; }
  if (e.key === 'Enter') { if (!keyed && e.target.closest('button,a,summary')) return; keyed = false; if (app.tour !== null && !$('tour').hidden) return hit($('bubble').querySelector('.big')); return hit(seen(open ? '.stick .big' : '.foot .big,.play').at(-1)); }
  if (e.key === 'Escape') { if (open) return; if (document.body.classList.contains('wide')) return act.bigMap(); if (peek !== null) return lookNow(); if (app.step === 'plan' && app.arm) return act.disarm(); if (app.step === 'plan' && app.at) return act.back(); if (flown) { flown = null; world.home(); lookChanged(); } return; }
  if (open) return;
  const k = e.key.toLowerCase(), does = { h: 'help', '?': 'help', m: 'mute', ...(world ? { ...(app.step === 'start' ? {} : { f: 'bigMap' }), arrowleft: 'turnLeft', arrowright: 'turnRight', '+': 'zoomIn', '=': 'zoomIn', '-': 'zoomOut', 0: 'lookHome' } : {}) }[k];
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
