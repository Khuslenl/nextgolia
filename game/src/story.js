// NOMIN'S LIFE, the steps. It is worked out only from two things kept in the game: what the country was like
// at each letter (snaps) and what the player answered (says). The same two always give the same life, so a
// "what if" is the same sum with another answer. The rules are in country/mongolia-nomin.js.
const homeOf = (start) => Object.keys(NOMIN.homes).find((k) => NOMIN.homes[k].starts.includes(start)) || 'ger';
// Which letter comes at the end of which turn.
function letterTurns(turns) {
  const list = NOMIN.letters.filter((l) => turns.length >= 8 || !l.long), out = []; let n = 0;
  turns.forEach((y, i) => { const l = i === turns.length - 1 ? list.at(-1) : list[n]; if (l && y.age >= l.from && (l.id !== 'end' || i === turns.length - 1)) { out.push({ turn: i, id: l.id, age: y.age, year: y.to }); n++; } });
  return out;
}
// What she sees of the country when she writes.
function nominSees(engine, s) {
  const live = engine.live(s), per = {}; for (const b of live) if (!engine.PROJECTS[b.id].program) per[b.at] = (per[b.at] || 0) + 1;
  const plan = s.history.length ? s.history.at(-1).plan : {};
  return { jobs: s.m.jobs, air: s.m.air, fair: s.m.delivery, skills: s.m.skills, schools: live.some((b) => b.id === 'schools'), grass: s.m.grass, near: Math.max(0, ...Object.keys(per).filter((p) => p !== engine.CITY).map((p) => per[p])), dig: plan.speed === 'fast', has: Object.keys(NOMIN.field).filter((k) => NOMIN.field[k].some((id) => live.some((b) => b.id === id))) };
}
const rounded = (v) => Math.round(v); // she goes by the whole numbers that the player sees
function nominLife(home, snaps, says) {
  const x = { home }, pages = [], N = NOMIN.needs, H = NOMIN.homes[home];
  for (const l of NOMIN.letters) {
    const s = snaps[l.id]; if (!s) continue;
    const jobs = rounded(s.jobs) >= N.jobs, air = rounded(s.air) >= N.air, mine = s.has.includes(x.dream || H.dream), dream = x.dream || H.dream;
    if (l.id === 'end') {
      const y = { ...x, dream, study: x.study || 'home', way: x.way || 'safe', place: x.place || 'ub', jobs, ok: jobs && mine, fair: rounded(s.fair) >= N.fair, skills: rounded(s.skills) >= NOMIN.space };
      y.back = y.place === 'away' && y.test === 'back'; if (y.back) y.place = 'ub';
      const id = Object.keys(NOMIN.endings).find((k) => NOMIN.endings[k].if(y)), away = y.place === 'away', good = y.place === 'land' || air;
      pages.push({ id: 'end', end: id, dream, place: y.place, family: [x.mom && 'nf_mom_' + (x.mom === 'go' ? (jobs && !away ? 'home' : 'far') : away ? 'left' : x.mom === 'work' ? 'work' : 'near'), x.love && 'nf_love_' + (x.love === 'yes' ? (away ? 'away' : good ? 'air' : 'smoke') : x.love)].filter(Boolean) });
      break;
    }
    const abroad = l.id === 'test' && x.place === 'away', yes = (v) => (v ? 'y' : 'n');
    const line = {
      dream: () => `nl_${home}_${yes(home === 'ger' ? rounded(s.air) >= 45 : home === 'steppe' ? rounded(s.grass) >= 50 : !s.dig)}`,
      mom: () => `nl_mom_${dream}_${yes(mine)}`, study: () => 'nl_study_' + (x.mom || 'none'), way: () => 'nl_way_' + (x.study || 'home'),
      place: () => `nl_place_${x.way || 'safe'}_${x.way === 'help' ? '' : yes(x.way === 'start' ? mine : jobs && mine)}`,
      love: () => `nl_love_${x.place || 'ub'}_${yes(x.place === 'land' ? s.near >= N.town : x.place === 'away' ? jobs : air)}`,
      test: () => (abroad ? 'nl_back_' + yes(jobs) : 'nl_test_' + (jobs ? dream : 'hard')),
    }[l.id]();
    // closed: what is missing before this answer is possible.
    const closed = { mom_work: !jobs && 'jobs', study_home: !s.schools && 'schools', study_abroad: x.mom === 'stay' && 'money', place_land: s.near < N.near && 'near' };
    const ways = (abroad ? l.away : l.ways).map((k) => ({ k, no: closed[`${l.id}_${k}`] || null })), said = says[l.id], open = (k) => ways.some((w) => w.k === k && !w.no);
    const own = { dream: H.dream, mom: jobs ? 'work' : 'go', study: open('home') ? 'home' : 'trade', way: 'safe', place: 'ub', love: 'yes', test: abroad ? (jobs ? 'back' : 'stay') : 'wait' }[l.id];
    const way = said && open(said) ? said : own;
    pages.push({ id: l.id, line, ask: abroad ? 'nq_back' : 'nq_' + l.id, ways, way, said: said || null, dream: l.id === 'dream' ? way : dream, place: x.place || null, abroad: x.study === 'abroad' && !x.place });
    x[l.id] = way;
  }
  return pages;
}
// Called when the years of a turn are over: is there a letter?
function nominWrites(engine, state, turn) {
  const l = letterTurns(engine.eco.turns).find((q) => q.turn === turn), old = state.nomin || { home: homeOf(engine.startOf(state.seed)), snaps: {}, says: {} };
  state.nomin = l ? { ...old, snaps: { ...old.snaps, [l.id]: nominSees(engine, state) } } : old;
  return l ? l.id : null;
}
