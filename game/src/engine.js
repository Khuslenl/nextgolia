// THE GAME ENGINE. No text and no Mongolia facts live here, so another country can
// reuse it. It only does maths: the same seed and choices always give the same result.
//
// One turn: people at the door with questions about the country, a problem to answer without knowing the
// result, then the plan (mine speed, borrowing, extra crews, what to build and where, which laws), then
// resolve() works out the years. What a building does
// depends on its place. Everything that happens is written down as a chain, so the screens can tell the
// story of what led to what, and the preview tells the player the same things beforehand.
function makeEngine(eco, fac, regions, help, ties, choices = { asks: {}, roads: {}, steps: [] }, gov = null, stories = {}) {
  const METRICS = ['income', 'jobs', 'air', 'skills', 'grass', 'variety', 'delivery'];
  const PROJECTS = { ...fac.projects, ...eco.projects }, PARTNERS = Object.keys(ties.partners).filter((p) => p !== 'home');
  const EVENTS = help.problems;
  // Kinds of turns, prices, inflation, the focus of a decade and the starts: country/mongolia-campaign.js.
  const C = eco.campaign, STARTS = Object.keys(C.starts), startOf = (seed) => STARTS[seed % STARTS.length]; // the number of a game also says where it starts
  const PLACES = Object.keys(regions), LANDS = PLACES.filter((r) => !regions[r].city), CITY = PLACES.find((r) => regions[r].city);
  const level = eco.level || {}; // what the difficulty changes
  const LAST = eco.turns.length, YEARS = eco.turns[0].to - eco.turns[0].from + 1;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sum = (list) => list.reduce((a, x) => a + x, 0), r1 = (n) => Math.round(n * 10) / 10;
  const avgGrass = (land) => sum(LANDS.map((r) => land[r].grass)) / LANDS.length;

  function random(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  function newGame(seed) {
    const r = random(seed), pick = (list) => list[Math.floor(r() * list.length)];
    const start = startOf(seed), from = C.starts[start], kinds = drawKinds(random(seed * 29 + 3));
    // Only some turns have a problem. The start brings two of its own, and one of them all may be a happy one.
    const order = [], where = [], turnsOf = kinds.map((k, i) => (k === 'crisis' ? i : -1)).filter((i) => i >= 0), happy = turnsOf[1 + Math.floor(r() * (turnsOf.length - 1))], own = shuffle(from.problems, r).slice(0, 2);
    const suits = (x, i) => !order.includes(x) && (EVENTS[x].late || 0) * LAST / 12 <= i && !(eco.past && eco.past.some((y) => y.event === x)), ids = Object.keys(EVENTS).filter((x) => x !== 'calm');
    for (let i = 0; i < LAST; i++) {
      if (kinds[i] !== 'crisis') { order.push('calm'); where.push(null); continue; }
      const good = i === happy && seed % 3 > 0, list = ids.filter((x) => suits(x, i) && !!EVENTS[x].good === good), mine = own.filter((x) => list.includes(x));
      const id = (eco.past && eco.past[i].event) || (mine.length ? mine[0] : pick(list)); // in the Real life level, some turns already have their problem
      order.push(id); where.push(EVENTS[id].at ? pick(EVENTS[id].at) : null);
    }
    const land = {}, away = from.move || 0; // move: people who already left every region for the city
    for (const p of PLACES) land[p] = { people: regions[p].people + (p === CITY ? away * LANDS.length : -away), grass: regions[p].grass + (p === CITY ? 0 : from.land || 0), herd: regions[p].herd + (p === CITY ? 0 : from.herd || 0) };
    return {
      rules: 25, // the version of the rules, for saved games
      seed, start, kinds, order, where, turn: 0, promise: from.promise, dates: [], promiseKept: null, focus: null, inflation: C.inflation.start, bank: 'normal', table: [],
      coins: eco.startCoins, debt: (from.start || {}).debt || 0, saved: 0, ready: 0,
      ore: Math.round(eco.ore * (1 + (from.ore || 0) / 40)), stoves: fac.stoves + (from.stoves || 0) + away,
      m: { ...eco.start, ...fac.start, ...from.m, grass: Math.round(avgGrass(land)) },
      land, built: [], laws: [], level: {}, links: [], think: 0, detectiveDone: false, eventChoice: null, answer: null, later: [], history: [],
      // The world outside: how much each partner trusts you, what else ties you to it, and cheap loans.
      trust: Object.fromEntries(PARTNERS.map((p) => [p, ties.trust.start])), lean: {}, soft: 0,
      // The people at the door: what was decided and when, who was seen this turn, and the order they stand in.
      facts: {}, visits: [], line: shuffle(Object.keys(ASKS), random(seed * 41 + 9)),
      ...(gov ? newState(seed) : {}),
      // Offers: the order they may come in, the ones already heard, the answer of this turn, and what was signed.
      deck: shuffle(Object.keys(ties.offers), r), heard: [], offer: null, pacts: [], squeeze: null, demanded: -9, asked: 0,
      prices: Object.fromEntries(Object.keys(ties.markets.list).map((k) => [k, k === 'metal' && eco.past ? eco.past.map((y) => Math.round(y.price * 100)) : wave(r)])), mood: {},
    };
  }
  const shuffle = (list, r) => { const out = list.slice(); for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
  // An empty mine can't have a copper boom or crash, so the ones still to come make room for other problems.
  function noMine(s) {
    const r = random(s.seed * 17 + s.turn); s.order = s.order.slice(); s.where = s.where.slice();
    s.order.forEach((id, i) => {
      if (i <= s.turn || !EVENTS[id].mine) return;
      const near = [s.order[i - 1], s.order[i + 1]].filter(Boolean).map((x) => EVENTS[x].look), fits = (strict) => Object.keys(EVENTS).filter((x) => !EVENTS[x].mine && !s.order.includes(x) && !!EVENTS[x].good === !!EVENTS[id].good && !(strict && near.includes(EVENTS[x].look)));
      const list = fits(true).length ? fits(true) : fits(false); if (!list.length) return;
      s.order[i] = list[Math.floor(r() * list.length)]; const at = EVENTS[s.order[i]].at; s.where[i] = at ? at[Math.floor(r() * at.length)] : null;
    });
  }
  // The price of what is sold abroad, turn by turn. 100 is a usual year. It goes up and down in slow waves.
  function wave(r) {
    const W = C.prices, high = W.wave[0] + r() * (W.wave[1] - W.wave[0]), long = W.period[0] + r() * (W.period[1] - W.period[0]), up = r() < 0.5 ? 1 : -1;
    return Array.from({ length: LAST + 3 }, (_, i) => Math.round(clamp(100 + up * high * Math.sin(2 * Math.PI * i / long) + (i ? (r() * 2 - 1) * W.noise : 0), W.low, W.high)));
  }
  // What each turn is about. Two of the same kind never follow each other, and a game never opens with a problem or a summit.
  function drawKinds(r) {
    const K = C.kinds; if (K.fixed) return K.fixed.slice();
    const open = Array.from({ length: LAST }, (_, i) => i).filter((i) => !K.review.includes(i)); let best = null, top = -99;
    for (let n = 0; n < 60; n++) {
      const bag = shuffle(K.bag, r), out = Array(LAST).fill('review'); open.forEach((i, k) => { out[i] = bag[k]; });
      const v = -9 * (['crisis', 'summit'].includes(out[0]) + (out.at(-1) !== 'crisis' && out.at(-1) !== 'build')) - 5 * out.filter((k, i) => i && k === out[i - 1]).length - (eco.past ? out.filter((k, i) => k === 'crisis' && !eco.past[i].event).length : 0);
      if (v > top) { top = v; best = out; } if (v === 0) break;
    }
    return best;
  }
  // Buildings and old turns never change once written, so those lists only need a shallow copy.
  const copyLand = (land) => Object.fromEntries(PLACES.map((r) => [r, { ...land[r] }]));
  const copy = (s) => ({ ...s, m: { ...s.m }, land: copyLand(s.land), built: s.built.slice(), laws: s.laws.slice(), links: s.links.slice(), history: s.history.slice(), level: { ...s.level }, later: s.later.slice(), trust: { ...s.trust }, lean: { ...s.lean }, visits: s.visits.slice(), heard: s.heard.slice(), pacts: s.pacts.slice(), mood: { ...s.mood }, ...(gov ? { faith: { ...s.faith }, thin: { ...s.thin }, grades: { ...s.grades }, seats: { ...s.seats }, deals: s.deals.slice(), tales: { ...s.tales }, desk: s.desk.slice(), chron: s.chron.slice() } : {}) });
  const eventOf = (s) => s.order[s.turn], placeOf = (s, turn = s.turn) => s.where[turn];
  const kindOf = (s, turn = s.turn) => s.kinds[turn] || 'build';
  const conditions = (s) => [C.starts[s.start]];
  const extra = (s, group, id) => sum(conditions(s).map((w) => (w[group] || {})[id] || 0));
  const plus = (s, key) => sum(conditions(s).map((w) => w[key] || 0));
  const boost = (s, id) => conditions(s).reduce((a, w) => a * ((w.boost || {})[id] || 1), 1) * gains(s).list.reduce((a, g) => a * ((g.x.boost || {})[id] || 1), 1);
  const law = (s, key) => sum(s.laws.map((l) => eco.laws[l][key] || 0));

  // ---------- The people at the door: decisions that hold until the end ----------
  const ASKS = choices.asks, TALK = eco.asks || { hours: 0, coins: 1 };
  const span = (n) => (n ? Math.max(1, Math.round(n * LAST / 12)) : 0); // the questions are written for the long game of twelve turns
  // Everything the player's decisions do now: the answers themselves, and what the kind of country they add up to brings.
  // facts is never changed in place, so the list is only worked out once for each country.
  const known = new WeakMap(), NO_RULE = {};
  // Coins can make a decision stronger once: what it brings grows, what it costs stays.
  const grown = (x, up) => (up ? stronger(x, TALK.grow.strength) : x);
  const stronger = (x, by) => { const more = (v) => (v > 0 ? v * by : v || 0); return { ...x, coins: more(x.coins), graze: more(x.graze), covers: more(x.covers), fx: Object.fromEntries(Object.entries(x.fx || {}).map(([k, v]) => [k, more(v)])) }; };
  const canGrow = (s, id) => !!s.facts[id] && !s.facts[id].up && s.facts[id].turn <= s.turn && Object.entries(ASKS[id].ways[s.facts[id].way]).some(([k, v]) => (['coins', 'graze', 'covers'].includes(k) ? v > 0 : k === 'fx' && Object.values(v).some((n) => n > 0)));
  const growCost = (s, n = 0) => TALK.grow.cost + TALK.grow.more * (Object.values(s.facts).filter((f) => f.up).length + n);
  const growAll = (s, ids) => { if (ids && ids.length) { s.facts = { ...s.facts }; for (const id of ids) s.facts[id] = { ...s.facts[id], up: true }; } };
  function gains(s) {
    const rule = s.rule || NO_RULE; if (!known.has(s.facts)) known.set(s.facts, new WeakMap());
    if (known.get(s.facts).has(rule)) return known.get(s.facts).get(rule);
    const roads = Object.fromEntries(Object.keys(choices.roads).map((k) => [k, 0])), list = [];
    for (const id in s.facts) { const x = grown(ASKS[id].ways[s.facts[id].way], s.facts[id].up); list.push({ ask: id, way: s.facts[id].way, x }); for (const k of [].concat(x.road || [])) roads[k] += 1; }
    for (const k in roads) choices.steps.forEach((n, i) => { if (roads[k] >= n) list.push({ road: k, step: i, x: choices.roads[k][i] }); });
    if (gov) list.push(...ruling(rule));
    const out = { roads, list }; known.get(s.facts).set(rule, out); return out;
  }
  // An answer finishes an objective only in a country that has gone that way: its road must have come to the first step.
  const goesWith = (s, x) => { const r = gains(s).roads, k = [].concat(x.road || []).sort((a, b) => r[b] - r[a])[0]; return k ? [['road', k, choices.steps[0]]] : []; };
  const got = (s, key) => sum(gains(s).list.map((g) => g.x[key] || 0)), any = (s, key) => gains(s).list.some((g) => g.x[key]), gotIn = (s, group, id) => sum(gains(s).list.map((g) => (g.x[group] || {})[id] || 0));
  const hours = (s) => (C.hours[kindOf(s)] || 0) + (kindOf(s) === 'people' ? got(s, 'hours') : 0), took = (s) => s.visits.filter((v) => !v.free).length - (s.visits.some((v) => v.tale) ? 1 : 0), hoursLeft = (s) => Math.max(0, hours(s) - took(s));
  // The first story of a turn takes no time, so there is always a chance to decide one yourself.
  const canSettle = (s) => (kindOf(s) !== 'summit' && hoursLeft(s) > 0) || !s.visits.some((v) => v.tale);
  const isOpen = (s, id) => { const a = ASKS[id]; return !s.facts[id] && (a.when ? a.when[a.any ? 'some' : 'every']((c) => holds(s, c, CITY)) : s.turn >= span(a.from)); };
  // Who is waiting. First the people your own decisions brought, then the others.
  const waiting = (s) => { if (kindOf(s) !== 'people') return []; const all = s.line.filter((id) => isOpen(s, id)); return [...all.filter((id) => ASKS[id].when), ...all.filter((id) => !ASKS[id].when)]; };
  function decide(s0, id, way) {
    const x = (ASKS[id] || { ways: {} }).ways[way]; if (!x || !isOpen(s0, id) || !hoursLeft(s0) || s0.coins + (x.now || 0) < 0) throw new Error('Not allowed: ' + id + ' ' + way);
    const s = copy(s0); s.facts = { ...s.facts, [id]: { way, turn: s.turn } }; s.visits.push({ ask: id, way });
    s.coins += x.now || 0; s.stoves = Math.max(0, s.stoves + (x.stoves || 0));
    for (const k in x.lean) s.lean[k] = (s.lean[k] || 0) + x.lean[k];
    if (x.later) s.later.push({ turn: s.turn + span(x.later[0]), fx: x.later[1], ask: id, way, ok: x.ok, no: x.no, at: ASKS[id].at });
    return s;
  }
  // For the computer players: about how good an answer is now.
  function valueOfWay(s, id, way, list) {
    const x = ASKS[id].ways[way], n = LAST - s.turn, road = gains(s).roads; if (s.coins + (x.now || 0) < 0) return -99;
    const does = list ? Object.keys(x.does || {}).filter((o) => list[o] && !list[o].done).length : 0;
    return n * (worth(x.fx) * 0.7 + (x.coins || 0) * TALK.coins * 1.3 + (x.graze || 0) * 1.2 + (x.covers || 0) * 0.8 + (x.power || 0) * 0.5) + (x.now || 0) * 1.4 + (x.later ? worth(x.later[1]) * (!x.ok || holds(s, x.ok) ? 1 : -0.5) : 0) + sum(Object.values(x.like || {})) * 0.5 + does * 9 + sum([].concat(x.road || []).map((k) => (road[k] < 6 ? road[k] * 1.5 : 0)));
  }
  const growValue = (s, id) => { const x = ASKS[id].ways[s.facts[id].way], up = (o) => Object.fromEntries(Object.entries(o || {}).filter((e) => e[1] > 0)); return worth(up(x.fx)) + Math.max(0, x.coins || 0) * TALK.coins * 1.5 + Math.max(0, x.graze || 0) + (x.covers || 0); };
  // One visit by a computer player. mind: 1 the best looking answer, or { ways: { question: answer }, rank: { question: number }, offer, offerRank }.
  function visitBy(s, mind) {
    const time = hoursLeft(s) > 0, line = time ? waiting(s).filter((id) => mind === 1 || (mind.ways || {})[id]) : [], offers = time ? offersOf(s) : []; let best = null;
    const put = (v, x) => { if (!best || v > best[0]) best = [v, x]; };
    if (mind === 1) { const list = eco.objectives && objectives(s); for (const id of line) for (const way in ASKS[id].ways) put(valueOfWay(s, id, way, list), { ask: id, way }); for (const o of offers) { const how = autoOffer(s, 1, o); if (how !== 'no' || o.demand) put(valueOf(s, how, o) * 1.2 + (o.demand ? 50 : 0), { offer: how, id: o.id }); } }
    else { for (const id of line) if (s.coins + (ASKS[id].ways[mind.ways[id]].now || 0) >= 0) put(mind.rank[id] || 0, { ask: id, way: mind.ways[id] }); if (mind.offer) for (const o of offers) { const how = autoOffer(s, mind.offer, o), v = valueOf(s, how, o); if (v > -9 && (how !== 'no' || o.demand)) put(o.demand ? 99 : (mind.offerRank || 0) + v / 99, { offer: how, id: o.id }); } }
    if (gov) for (const [v, x] of stateVisits(s)) put(mind === 1 ? v : 0.6 + v / 16, x);
    return best && best[0] > -99 ? best[1] : null;
  }
  function visit(s, v) {
    if (v.keep) return s.sworn === false ? swear(s, v.keep) : s;
    if (v.tale ? !canSettle(s) : !hoursLeft(s) && !(v.post && isFree(s, v.post))) return s;
    if (v.tale) return s.desk.includes(v.tale) && canPick(s, v.tale, v.way) ? settle(s, v.tale, v.way) : s;
    if (v.post) return mayPick(s, v.post, v.who) ? hire(s, v.post, v.who) : s;
    if (v.run) return mayRun(s, v.run) ? campaign(s, v.run) : s;
    if (v.ask) return isOpen(s, v.ask) && s.coins + (ASKS[v.ask].ways[v.way].now || 0) >= 0 ? decide(s, v.ask, v.way) : s;
    const o = offerOf(s, v.id); if (!o || !hoursLeft(s)) return s;
    const how = autoOffer(s, v.offer, o), x = talks(s, how, o); return answerOffer(s, x && s.coins + (x.gets.coins || 0) < 0 ? 'no' : how, o.id);
  }

  // ---------- The government: ministers, budgets, stories, parliament and elections ----------
  const POSTS = gov ? Object.keys(gov.posts) : [], BLOCS = gov ? Object.keys(gov.seats.blocs) : [], LINES = gov ? Object.keys(gov.lines) : [];
  // Today's real ministers have no traits: the game says nothing about what they are like.
  const PLAIN = { road: null, brings: {}, glad: [], mad: [] }, traits = (post, id) => (id === 'now' ? PLAIN : gov.posts[post][id]), minded = (s, post) => !!s.rule.team[post] && s.rule.team[post].id !== 'now';
  function newState(seed) {
    // Every country begins with another government and another set of stories, so no two games are alike. The same seed gives the same ones.
    // Acting ministers are in office first ('now'). They bring nothing and lose nothing, until the player picks somebody or the years run out.
    const book = shuffle(Object.keys(stories), random(seed * 53 + 11)).slice(0, gov.stories);
    return { rule: { team: Object.fromEntries(POSTS.map((p) => [p, { id: 'now', from: 0 }])), dial: {}, marks: [] }, vacant: [], kept: null, sworn: null, grades: Object.fromEntries(POSTS.map((p) => [p, []])), tips: [], said: [], ballots: [], faith: Object.fromEntries(POSTS.map((p) => [p, gov.faith.start])), thin: Object.fromEntries(POSTS.map((p) => [p, 0])),
      seats: eco.quiet ? { ...gov.seats.first } : { own: gov.seats.own, ...gov.seats.blocs }, deals: [], run: null, missed: [], tales: {}, desk: [], chron: [], book };
  }
  // Everything the government adds every turn, in the same words as an answer. rule is never changed in place.
  const ruling = (rule) => [
    ...POSTS.map((p) => { const y = rule.team[p], x = y ? traits(p, y.id).brings : gov.empty; return { state: 'minister', post: p, id: y && y.id, x: y && y.old ? stronger(x, gov.grade.strength) : x }; }),
    ...LINES.filter((l) => rule.dial[l]).map((l) => ({ state: 'dial', line: l, post: gov.lines[l].post, n: rule.dial[l], x: gov.lines[l][rule.dial[l]] })),
    ...(LINES.filter((l) => gov.lines[l].tax && rule.dial[l] > 0).length > gov.taxed.most ? [{ state: 'taxed', x: gov.taxed.x }] : []),
    ...rule.marks.map((m) => ({ state: 'story', ...m, x: stories[m.tale].scenes[m.scene].ways[m.way].stay })),
  ];
  // Which way the budget of a whole ministry goes: -1 less, 0 about the same, 1 more.
  const stance = (rule, post) => Math.sign(sum(LINES.filter((l) => gov.lines[l].post === post).map((l) => rule.dial[l] || 0)));
  // A higher tax only brings what the government really collects.
  const collected = (s) => gov.collect.from + s.m.delivery * gov.collect.per;
  const riskyPost = (s, turn = s.turn) => POSTS.find((p) => { const y = s.rule.team[p]; return y && traits(p, y.id).risky && turn - y.from >= span(traits(p, y.id).risky); });
  const faithIn = (s, post, n) => { if (minded(s, post)) s.faith[post] = clamp(s.faith[post] + n, 0, 100); };
  const sceneOf = (s, id) => stories[id].scenes[s.tales[id].at], wayOf = (s, id, way) => sceneOf(s, id).ways[way];
  const postOf = (s, id) => (s.tales[id] && s.tales[id].post) || stories[id].post;
  const ministerOf = (s, id) => { const p = postOf(s, id); return minded(s, p) ? s.rule.team[p].id : null; };
  const allowedWay = (s, x) => !x.if || holds(s, x.if, CITY), canPick = (s, id, way) => { const x = wayOf(s, id, way); return !!x && allowedWay(s, x) && s.coins + (x.now || 0) >= 0; };
  // What the minister would do, or null. And what happens when nobody asks you.
  const advice = (s, id) => { const who = ministerOf(s, id); return who ? Object.keys(sceneOf(s, id).ways).find((w) => (wayOf(s, id, w).by || []).includes(who) && allowedWay(s, wayOf(s, id, w))) || null : null; };
  const without = (s, id) => advice(s, id) || sceneOf(s, id).left;
  // One scene of a story is decided. alone: the minister did it, because you had no time.
  function settle(s0, id, way, alone) {
    const s = copy(s0), t = s.tales[id], x = wayOf(s, id, way), tip = advice(s, id), post = postOf(s, id);
    s.coins += x.now || 0; if (s.coins < 0) { s.debt -= s.coins; s.coins = 0; }
    s.stoves = Math.max(0, s.stoves + (x.stoves || 0));
    for (const k in x.once) s.m[k] = clamp(s.m[k] + x.once[k], 0, 100);
    for (const k in x.mood) s.mood[k] = (s.mood[k] || 0) + x.mood[k];
    for (const k in x.lean) s.lean[k] = (s.lean[k] || 0) + x.lean[k];
    for (const k in x.trust) s.trust[k] = clamp(s.trust[k] + x.trust[k], 0, ties.trust.most);
    for (const k in x.faith) faithIn(s, k, x.faith[k]);
    if (x.blame) faithIn(s, post, x.blame); else if (!alone && tip) faithIn(s, post, tip === way ? gov.faith.asked : gov.faith.ignored);
    if (x.stay) s.rule = { ...s.rule, marks: [...s.rule.marks, { tale: id, scene: t.at, way }] };
    if (x.drop && minded(s, post)) s.rule = { ...s.rule, team: { ...s.rule.team, [post]: null } };
    const step = { turn: s.turn, scene: t.at, way, ...(alone ? { by: ministerOf(s0, id) || 'nobody' } : {}) }, due = x.next ? s.turn + Math.max(1, span(x.next[1])) : 0;
    s.tales[id] = { ...t, path: [...t.path, step], ...(x.next && due < LAST ? { at: x.next[0], due } : { over: true }) };
    s.desk = s.desk.filter((y) => y !== id); s.chron.push({ kind: 'story', id, ...step });
    if (!alone) s.visits.push({ tale: id, scene: t.at, way });
    return s;
  }
  // Leaving the desk: what nobody had time for goes on without you, and the minister decides.
  function leaveDesk(s0) {
    // Nobody said who goes on after 2028: then the whole old parliament makes room.
    let s = s0.sworn === false ? swear(s0, []) : s0; for (const id of s0.desk) { const way = without(s, id), one = { id, scene: s.tales[id].at, way, by: ministerOf(s, id) }; s = settle(s, id, way, true); s.missed = [...s.missed, one]; }
    return s;
  }
  // Which stories want you this turn: the ones that go on, and one new one if something you did or left undone set it off.
  function openDesk(s) {
    const due = Object.keys(s.tales).filter((id) => !s.tales[id].over && s.tales[id].due <= s.turn).sort((a, b) => s.tales[a].due - s.tales[b].due), most = s.short ? 1 : 2;
    s.run = null; s.missed = []; const kind = kindOf(s);
    // A problem leaves no time for anything else. Building years and reviews only hear how the running stories go on.
    s.desk = kind === 'crisis' || kind === 'summit' ? [] : due.slice(0, kind === 'people' ? most : 1);
    if (kind === 'crisis' || kind === 'summit' || (kind !== 'people' && s.desk.length) || s.desk.length >= most || s.turn < (s.short ? 2 : 1) || s.turn > LAST - 2) return;
    const going = Object.values(s.tales).filter((t) => !t.over).length; if (going > 2) return;
    // The story with the strongest reason goes first, so what you do decides what you get.
    const cause = (id) => { const x = stories[id], no = (x.start || []).find((c) => !holds(s, c, CITY)), one = (x.any || []).find((c) => holds(s, c, CITY)); return no || (x.any && !one) ? null : { why: one || (x.start || [])[0] || null, weight: (one && !['minister'].includes(one[0]) ? 2 : 0) + (x.start ? 1 : 0) }; };
    const list = s.book.filter((id) => !s.tales[id] && s.turn >= span(stories[id].from)).map((id) => [id, cause(id)]).filter((x) => x[1]).sort((a, b) => b[1].weight - a[1].weight);
    if (!list.length) return; const [id, c] = list[0];
    s.tales[id] = { at: Object.keys(stories[id].scenes)[0], due: s.turn, since: s.turn, why: c.why, post: stories[id].post === 'risky' ? riskyPost(s) : stories[id].post, path: [] }; s.desk.push(id);
  }
  // Ministers. A new one costs an hour, and starts with fresh trust.
  // The first own minister after an acting one takes no time to pick.
  const isFree = (s, post) => !s.short && ((s.rule.team[post] || {}).id === 'now' || s.vacant.includes(post)), freePost = (s) => !!gov && POSTS.some((p) => isFree(s, p));
  const mayPick = (s, post, who) => !!gov.posts[post] && !!gov.posts[post][who] && (s.rule.team[post] || {}).id !== who && (hoursLeft(s) > 0 || isFree(s, post)) && !s.visits.some((v) => v.post === post);
  function hire(s0, post, who) { const s = copy(s0), free = isFree(s0, post); s.vacant = s.vacant.filter((p) => p !== post); s.rule = { ...s.rule, team: { ...s.rule.team, [post]: { id: who, from: s.turn } } }; s.faith[post] = gov.faith.start; s.visits.push({ post, who, ...(free ? { free } : {}) }); s.chron.push({ kind: 'hire', turn: s.turn, post, who }); return s; }
  // After the 2028 election: which members of the first parliament go on (a list of ids). It only matters how many, never who.
  function swear(s0, keep) {
    const s = copy(s0), T = gov.today, x = keep.length >= gov.seats.all * T.share ? T.back : T.fresh; s.kept = keep; s.sworn = true; s.visits.push({ keep, free: true });
    for (const k in x.m) s.m[k] = clamp(s.m[k] + x.m[k], 0, 100); for (const k in x.mood) s.mood[k] = (s.mood[k] || 0) + x.mood[k];
    s.chron.push({ kind: 'sworn', turn: s.turn, n: keep.length }); return s;
  }
  // The budget: which lines a plan changes, and what that means for each group.
  const changedLines = (s, dial) => (dial ? LINES.filter((l) => l in dial && dial[l] !== (s.rule.dial[l] || 0)) : []);
  const likeOf = (l, n, g) => (n ? (gov.lines[l][n].like || {})[g] || 0 : 0);
  // ---------- Projects: which ministry runs them ----------
  const DESK = gov ? Object.fromEntries(POSTS.flatMap((p) => gov.leads[p].map((id) => [id, p]))) : {}, NOBODY = { post: null, who: null, why: [], price: 0, power: 0, turn: 0 };
  // What the ministry in charge changes for a project, with every reason. An experienced minister only speeds up what they know.
  function ministry(s, id) {
    const post = DESK[id]; if (!post || eco.quiet || !s.rule) return NOBODY; const y = s.rule.team[post];
    const why = [], n = post === 'money' ? 0 : stance(s.rule, post), // the lines of the finance ministry are taxes, not a budget of its own
       knows = !!y && (gov.knows[y.id] || []).includes(id), last = y && s.grades[post].filter((x) => x.who === y.id && x.turn >= y.from).at(-1);
    if (!y) why.push('vacant'); if (knows) why.push('knows'); if (knows && y.old) why.push('old');
    if (last && last.score >= gov.grade.good) why.push('good'); if (last && last.score < gov.grade.weak) why.push('weak');
    if (n) why.push(n > 0 ? 'more' : 'less');
    const all = (k) => sum(why.map((w) => gov.work[w][k] || 0)); return { post, who: y ? y.id : null, why, price: all('price'), power: all('power'), turn: all('turn') };
  }
  // ---------- Parliament: one vote on the whole plan of a turn ----------
  const isDebated = (id) => !!gov && !!gov.bills[id]; // big projects that some groups are strongly for or against
  const GRP = gov ? ties.people.groups : {}, leaning = (view) => (view > 0 ? gov.weigh.good : view < 0 ? gov.weigh.bad : 0);
  const likes = (f) => Object.fromEntries(BLOCS.map((g) => [g, f(g)]));
  const likesProject = (id) => likes((g) => (GRP[g].has[id] || 0) + leaning((gov.bills[id] || {})[g]));
  // Everything in a plan that parliament votes on, and what each group thinks of it.
  function agenda(s, { builds = [], laws = s.laws, dial = null }) {
    return [
      ...builds.filter((b) => !b.up && !b.swap && !b.buyout).map((b) => ({ kind: 'build', id: b.id, at: b.at, like: likesProject(b.id) })),
      ...laws.filter((l) => !s.laws.includes(l)).map((l) => ({ kind: 'law', id: l, like: likes((g) => leaning((gov.views[l] || {})[g])) })),
      ...s.laws.filter((l) => !laws.includes(l)).map((l) => ({ kind: 'undo', id: l, like: likes((g) => -leaning((gov.views[l] || {})[g]) * gov.weigh.undo) })),
      ...changedLines(s, dial).map((l) => ({ kind: 'line', id: l, n: dial[l], like: likes((g) => likeOf(l, dial[l], g) - likeOf(l, s.rule.dial[l] || 0, g)) })),
    ];
  }
  // The ministers who bring a group's votes: only while they are loyal.
  const friendsOf = (s, g) => POSTS.filter((p) => minded(s, p) && gov.friends[s.rule.team[p].id] === g && s.faith[p] >= gov.faith.worry);
  // How parliament votes on a plan: { builds, laws, dial, deals }. asked: is there anything to vote on. ok: the plan can go ahead.
  function parliament(s, plan, felt = feelings(s)) {
    const V = gov.vote, items = agenda(s, plan), deals = plan.deals || [];
    const parts = BLOCS.map((g) => {
      const why = items.filter((x) => x.like[g]).map((x) => ({ ...x, n: x.like[g] })), like = clamp(sum(why.map((x) => x.n)), -V.most, V.most), friends = friendsOf(s, g), deal = deals.find((d) => d.bloc === g), mood = felt[g].mood;
      const part = clamp(V.base - V.tired * s.turn / LAST + (mood - 50) * V.mood + like * V.like + friends.length * V.team + (deal ? V.deal : 0), 0, 1);
      return { bloc: g, seats: s.seats[g], yes: Math.round((deal ? Math.max(part, V.deal) : part) * s.seats[g]), mood, like, why, friends, deal: deal ? deal.how : null };
    });
    // Some of your own members have voters who lose from the plan.
    const lost = parts.filter((x) => x.like < 0 && !x.deal), rebels = Math.round(s.seats.own * clamp(sum(lost.map((x) => -x.like)) * V.rebel, 0, 0.5));
    const yes = s.seats.own - rebels + sum(parts.map((x) => x.yes)), need = gov.seats.need, asked = items.length > 0 && s.turn >= (eco.votesFrom || 0);
    return { items, parts, own: s.seats.own, rebels, yes, need, asked, ok: !asked || yes >= need, broad: asked && yes >= V.broad, over: parts.filter((x) => x.like <= V.over && !x.deal).map((x) => x.bloc) };
  }
  // What a deal in money costs. A group that loses a lot from the plan wants twice as much.
  const dealCost = (x) => Math.max(1, Math.ceil(x.seats / gov.deal.seats)) * (x.like <= gov.vote.over ? 2 : 1), dealsCost = (v) => sum(v.parts.filter((x) => x.deal === 'coins').map(dealCost));
  // The first thing on a group's list that isn't true yet and wasn't promised already.
  const askOf = (s, bloc) => gov.wants[bloc].find((c) => !holds(s, c, CITY) && !s.deals.some((d) => d.bloc === bloc)) || null;
  // Gets a majority for a plan without the player: first with money for groups, and if that isn't enough, by leaving out what costs the most votes.
  function settleVotes(s, p, left) {
    let { builds, laws, dial, deals = [] } = p; const felt = feelings(s), vote = (x) => parliament(s, { builds, laws, dial, deals, ...x }, felt);
    const prices = (list) => { const t = { ...s, built: s.built.slice() }; return sum(list.map((b) => { const n = priceOf(t, b); t.built = put(s, t.built, b, true); return n; })); }, purse = left + prices(builds);
    for (;;) {
      const v = vote({}), rest = purse - prices(builds) - (v.asked ? dealsCost(v) : 0);
      if (rest < 0 && deals.length) { deals = []; continue; } // old deals that nobody can pay for any more
      if (v.ok) return { builds, laws, dial, deals: v.asked ? deals : [], left: rest };
      const paid = (g) => ({ law: 'plan', bloc: g, how: 'coins' }), can = v.parts.filter((x) => !x.deal).map((x) => ({ g: x.bloc, cost: dealCost(x), n: vote({ deals: [...deals, paid(x.bloc)] }).yes - v.yes })).sort((a, b) => b.n / b.cost - a.n / a.cost), add = [];
      let yes = v.yes, cost = 0; for (const c of can) { if (yes >= v.need) break; if (c.n > 0) { add.push(paid(c.g)); yes += c.n; cost += c.cost; } }
      if (yes >= v.need && cost <= rest && vote({ deals: [...deals, ...add] }).ok) return { builds, laws, dial, deals: [...deals, ...add], left: rest - cost };
      const outs = [
        ...builds.filter((b) => !b.up && !b.swap && !b.buyout).map((b) => ({ builds: builds.filter((x) => x !== b) })),
        ...laws.filter((l) => !s.laws.includes(l)).map((l) => ({ laws: laws.filter((x) => x !== l) })), ...s.laws.filter((l) => !laws.includes(l)).map((l) => ({ laws: [...laws, l] })),
        ...changedLines(s, dial).map((l) => ({ dial: Object.fromEntries(Object.entries(dial).filter(([k]) => k !== l)) })),
      ].map((x) => [vote(x).yes, x]).sort((a, b) => b[0] - a[0])[0][1];
      if (outs.laws) laws = outs.laws; if (outs.dial) dial = outs.dial;
      if (outs.builds) { const t = { ...s, laws, built: s.built.slice() }; builds = outs.builds.filter((b) => { if (stop(t, b)) return false; t.built = put(s, t.built, b, true); return true; }); }
    }
  }

  // ---------- Report cards and suggestions ----------
  // How things stand in a ministry, 0 to 100.
  const standing = (m, post, x) => ({ money: 55 + x.coins * 3 - x.debt * 3, people: (m.skills + m.jobs) / 2, works: m.delivery * 0.6 + x.running * 40, land: (m.grass + m.air) / 2 }[post]);
  function gradeAll(s, before, x) {
    const G = gov.grade, out = {};
    for (const p of POSTS) {
      if (!minded(s, p)) continue; const who = s.rule.team[p].id, level = clamp(standing(s.m, p, x), 0, 100), change = p === 'money' ? 0 : standing(s.m, p, x) - standing(before, p, x), score = Math.round(clamp(level * G.level + G.base + change * G.change, 0, 100));
      s.grades[p] = [...s.grades[p], { turn: s.turn, who, score, level: Math.round(level), change: Math.round(change * 10) / 10 }]; out[p] = score;
      const mine = s.grades[p].filter((y) => y.who === who && y.turn >= s.rule.team[p].from), avg = (n) => sum(mine.slice(-n).map((y) => y.score)) / n;
      if (!s.rule.team[p].old && mine.length >= G.turns && avg(G.turns) >= G.good) { s.rule = { ...s.rule, team: { ...s.rule.team, [p]: { ...s.rule.team[p], old: true } } }; out.old = [...(out.old || []), p]; }
      if (mine.length >= G.weakTurns && mine.slice(-G.weakTurns).every((y) => y.score < G.weak)) { for (const g in G.weakMood) s.mood[g] = (s.mood[g] || 0) + G.weakMood[g]; out.weak = [...(out.weak || []), p]; }
    }
    return out;
  }
  // The number a suggestion is about, so it can be checked later.
  const claimOf = (s, k) => (k === 'coins' ? s.coins - s.debt - s.soft : k === 'debt' ? -(s.debt + s.soft) : k === 'power' ? powerOf(s, live(s), true).pool : s.m[k]);
  const canDo = (s, [what, x, n]) => (what === 'line' ? (s.rule.dial[x] || 0) !== n : what === 'law' ? !s.laws.includes(x) && s.laws.length < eco.maxLaws : what === 'build' ? !!PROJECTS[x] && PLACES.some((at) => fits(x, at) && !blocked(s, x, at)) : what === 'repay' ? s.debt + s.soft > 0 && s.coins > 0 : what === 'speed' ? s.ore > 0 : s.debt + s.soft < eco.tooMuchDebt);
  // What the ministers suggest this turn. Nothing is random: each one goes through their own list, and never repeats it soon.
  function ideas(s) {
    if (!gov) return []; const out = [];
    for (let i = 0; i < POSTS.length && out.length < gov.ideasMost; i++) {
      const post = POSTS[(i + s.turn) % POSTS.length]; if (!minded(s, post)) continue; const who = s.rule.team[post].id, list = gov.ideas[who], ids = Object.keys(list);
      const id = ids.find((y) => !s.said.some((a) => a.id === y && (a.taken || s.turn - a.turn < gov.ideasRest)) && canDo(s, list[y].do) && (list[y].if || []).every((c) => holds(s, c, CITY)));
      if (id) out.push({ id, post, who, ...list[id] });
    }
    return out;
  }
  const didIt = (s0, plan, [what, x, n]) => (what === 'line' ? !!plan.dial && plan.dial[x] === n && (s0.rule.dial[x] || 0) !== n : what === 'law' ? plan.laws.includes(x) && !s0.laws.includes(x) : what === 'build' ? plan.builds.some((b) => b.id === x && !b.up && !b.swap && !b.buyout) : what === 'repay' ? plan.borrow < 0 : what === 'borrow' ? plan.borrow > 0 : plan.speed === x);
  const undone = (plan, [what, x]) => (what === 'line' ? { ...plan, dial: Object.fromEntries(Object.entries(plan.dial).filter(([l]) => l !== x)) } : what === 'law' ? { ...plan, laws: plan.laws.filter((l) => l !== x) } : what === 'build' ? { ...plan, builds: plan.builds.filter((b) => b.id !== x) } : what === 'speed' ? { ...plan, speed: 'steady' } : { ...plan, borrow: 0 });
  // How much a suggestion really changes the number it is about: the same years, once with it and once without it. null: can't be told.
  function effect(s0, plan, x, turns) {
    const run = (p) => { let s = resolve(s0, { ...p, tell: false }).state; for (let i = 1; i < turns && s.turn < LAST; i++) s = wish(s, { choice: 0, speed: 'steady', builds: [] }).state; return claimOf(s, x.claim); };
    try { return Math.round((run(plan) - run(undone(plan, x.do))) * 10) / 10; } catch { return null; }
  }
  // Remember what was suggested and what was done. tell: work out whether the claims are true (only for people, it takes time).
  function hearIdeas(s, s0, plan) {
    for (const x of ideas(s0)) {
      const taken = didIt(s0, plan, x.do); s.said = [...s.said, { id: x.id, turn: s.turn, taken }]; if (minded(s, x.post)) faithIn(s, x.post, taken ? gov.ideaTaken : gov.ideaIgnored);
      if (!taken) continue; const turns = Math.min(LAST - s.turn, 2 + (x.do[0] === 'build' ? waits(x.do[1]) : 0));
      s.tips = [...s.tips, { id: x.id, post: x.post, who: x.who, claim: x.claim, turn: s.turn, due: s.turn + turns - 1, more: plan.tell ? effect(s0, plan, x, turns) : null }];
    }
  }
  const checkTips = (s) => s.tips.filter((x) => x.due === s.turn && x.more !== null); // the ones whose time has come
  // The whole budget in percent of the economy: the real one, and what the player's changes add or take.
  const budgetOf = (s, dial = {}) => LINES.map((l) => { const x = gov.lines[l], n = l in dial ? dial[l] : s.rule.dial[l] || 0, coins = n ? x[n].coins * (x.tax && x[n].coins > 0 ? collected(s) : 1) * TALK.coins : 0; return { id: l, post: x.post, tax: !!x.tax, n, coins, real: x.real || null, share: x.real ? x.real + (x.tax ? coins : -coins) : null }; });
  // The year of an election during a turn, or null: every four years, like in real life. The first one comes after the first turn.
  const electionIn = (turn) => { const y = eco.turns[turn]; if (!gov || !y || !turn) return null; for (let i = y.from; i <= y.to; i++) if (i % 4 === 0) return i; return null; };
  const firstVote = () => { const y = eco.turns[0]; for (let i = y.from; i <= y.to; i++) if (i % 4 === 0) return i; return null; }; // the 2028 election: nobody runs a campaign for it yet
  const mayRun = (s, way) => !!electionIn(s.turn) && !s.short && !s.run && !!gov.election.campaign[way] && s.coins + (gov.election.campaign[way].now || 0) >= 0 && hoursLeft(s) > 0;
  const saddest = (s) => { const f = feelings(s); return BLOCS.slice().sort((a, b) => f[a].mood - f[b].mood).find((g) => askOf(s, g)) || null; };
  function campaign(s0, way) {
    const s = copy(s0), x = gov.election.campaign[way], g = x.owes && saddest(s); s.coins += x.now || 0; s.run = way; s.visits.push({ run: way });
    if (g) s.deals.push({ bloc: g, ask: askOf(s, g), by: s.turn + gov.deal.years, law: null });
    return s;
  }
  // How many seats you would win if people felt like this.
  function forecast(s, felt = feelings(s), run = s.run) {
    const e = gov.election, x = run && e.campaign[run], more = run === 'first' ? e.first : !x ? e.quiet : x.by ? clamp((s.m[x.by] - x.from) * x.per, 0, x.most) : x.seats;
    const own = Math.round(clamp(e.base + (moodOf(felt) - 50) * e.feel + more, e.least, e.most)), w = BLOCS.map((g) => Math.max(8, 112 - felt[g].mood)), all = sum(w), out = { own };
    let left = gov.seats.all - own; BLOCS.forEach((g, i) => { out[g] = i === BLOCS.length - 1 ? left : Math.round((gov.seats.all - own) * w[i] / all); left -= out[g]; });
    return out;
  }
  // The end of a turn for the government. Everything that happened goes into the report.
  function govern(s, { felt, deals }) {
    const out = { missed: s.missed, quit: [], deals: [], vote: null, laws: [] }, F = gov.faith;
    for (const d of deals) if (d.how === 'promise') { const ask = askOf(s, d.bloc); if (ask) s.deals.push({ bloc: d.bloc, ask, by: s.turn + gov.deal.years, law: d.law }); }
    for (const d of s.deals.slice()) { const ok = holds(s, d.ask, CITY); if (!ok && s.turn < d.by) continue; s.deals = s.deals.filter((x) => x !== d); s.mood[d.bloc] = (s.mood[d.bloc] || 0) + (ok ? gov.deal.kept : gov.deal.broken); if (!ok) s.m.delivery = clamp(s.m.delivery + gov.deal.brokenWork, 0, 100); out.deals.push({ ...d, ok }); s.chron.push({ kind: ok ? 'kept' : 'broken', turn: s.turn, bloc: d.bloc, ask: d.ask }); }
    // Ministers: what they are glad or angry about, and the decisions they believe in or don't.
    const roads = s.visits.filter((v) => v.ask).flatMap((v) => [].concat(ASKS[v.ask].ways[v.way].road || []));
    for (const p of POSTS) {
      const y = s.rule.team[p]; if (!minded(s, p)) continue; const x = gov.posts[p][y.id];
      s.faith[p] += (F.home - s.faith[p]) * F.back;
      if (x.glad.some((c) => holds(s, c, CITY))) faithIn(s, p, F.glad);
      if (x.mad.some((c) => holds(s, c, CITY))) faithIn(s, p, F.mad);
      for (const r of roads) if (r === x.road) faithIn(s, p, F.same); else if (gov.clash[x.road] === r) faithIn(s, p, F.against);
      if (s.faith[p] < F.quit && !s.short) { out.quit.push({ post: p, who: y.id }); s.rule = { ...s.rule, team: { ...s.rule.team, [p]: null } }; s.chron.push({ kind: 'quit', turn: s.turn, post: p, who: y.id }); }
    }
    for (const p of POSTS) s.thin[p] = stance(s.rule, p) < 0 && p !== 'money' ? s.thin[p] + 1 : 0;
    const first = !s.short && !s.turn && firstVote(), year = !s.short && (first || electionIn(s.turn));
    if (year) {
      // In 2028 the term of the first parliament ends. At the election after that, the last of its members leave, and so do the acting ministers.
      if (first) s.sworn = false; else if (POSTS.some((p) => (s.rule.team[p] || {}).id === 'now')) { const gone = POSTS.filter((p) => (s.rule.team[p] || {}).id === 'now'); s.vacant = gone; s.rule = { ...s.rule, team: { ...s.rule.team, ...Object.fromEntries(gone.map((p) => [p, null])) } }; }
      if (!first) { s.kept = []; s.sworn = true; }
      const was = s.seats, now = forecast(s, felt, first ? 'first' : s.run), top = BLOCS.slice().sort((a, b) => now[b] - now[a])[0]; s.seats = now; out.vote = { year, first: !!first, was, now, run: s.run, mood: moodOf(felt), ask: null };
      if (!first && now.own < gov.election.weak) { const [post, who] = gov.election.asks[top]; if ((s.rule.team[post] || {}).id !== who) { out.vote.ask = { bloc: top, post, who, out: (s.rule.team[post] || {}).id || null }; s.rule = { ...s.rule, team: { ...s.rule.team, [post]: { id: who, from: s.turn + 1 } } }; s.faith[post] = F.start; } }
      s.chron.push({ kind: 'vote', turn: s.turn, year, own: now.own, was: was.own, ask: out.vote.ask });
    }
    return out;
  }
  // For the computer players: how good a way of a story is, against what would happen without them.
  const valueOfScene = (s, x) => worth(x.once) + (x.now || 0) * 1.5 + sum(Object.values(x.mood || {})) * 0.25 + (x.drop ? -3 : 0) + (x.stay ? (LAST - s.turn) * (worth(x.stay.fx) * 0.7 + (x.stay.coins || 0) * TALK.coins * 1.3 + (x.stay.graze || 0) * 1.2 + (x.stay.covers || 0) * 0.8 + (x.stay.power || 0) * 0.5) + sum(Object.values(x.stay.like || {})) * 0.5 : 0);
  function stateVisits(s) {
    const out = [];
    if (canSettle(s)) for (const id of s.desk) { const base = valueOfScene(s, wayOf(s, id, without(s, id))); for (const way in sceneOf(s, id).ways) if (canPick(s, id, way)) out.push([4 + valueOfScene(s, wayOf(s, id, way)) - base, { tale: id, scene: s.tales[id].at, way }]); }
    for (const p of POSTS) if (!s.rule.team[p] || isFree(s, p)) Object.keys(gov.posts[p]).forEach((who, i) => { if (mayPick(s, p, who) && !gov.posts[p][who].risky) out.push([isFree(s, p) ? 60 + (s.seed + i) % 3 : 6, { post: p, who }]); });
    if (electionIn(s.turn) && !s.short && !s.run && hoursLeft(s)) { const way = s.m.delivery > 60 ? 'record' : 'travel'; if (mayRun(s, way)) out.push([8, { run: way }]); }
    return out;
  }

  // ---------- What can be built, and where ----------
  const free = (id) => !!(PROJECTS[id].line || PROJECTS[id].program); // needs no space on the map
  const live = (s) => s.built.filter((b) => b.from <= s.turn && !b.isNew); // isNew: only planned, not built yet
  const total = (s, id) => s.built.filter((b) => b.id === id).length;
  const slotsUsed = (s, at) => s.built.filter((b) => b.at === at && !free(b.id)).length;
  // Railway, power line or water at a place: there from the start, or built since.
  const has = (s, line, at, list = live(s)) => regions[at][line] || list.some((b) => b.id === line && b.at === at);
  const missing = (s, id) => (PROJECTS[id].needs || []).map((n) => [].concat(n)).filter((n) => !n.some((x) => live(s).some((b) => b.id === x)));
  const inTime = (s, id) => s.turn + opensIn(s, id, null) < LAST;
  const fits = (id, at) => (PROJECTS[id].program ? at === (PROJECTS[id].at || CITY) : PROJECTS[id].line ? !regions[at][id] : PROJECTS[id].where.includes(at));
  // Why something can't be built: null means it can.
  function blocked(s, id, at) {
    if (!fits(id, at)) return 'place';
    if (s.built.some((b) => b.id === id && (b.at === at || PROJECTS[id].big || PROJECTS[id].program))) return 'built';
    if (!inTime(s, id)) return 'late';
    if (missing(s, id).length) return 'needs';
    if (!free(id) && slotsUsed(s, at) >= regions[at].slots) return 'full';
    return null;
  }
  // Inflation makes everything dearer, and the focus of the decade makes its own projects cheaper.
  const dearer = (s) => 1 + Math.max(0, s.inflation - C.inflation.dear) * C.inflation.more, focused = (s, id) => (s.focus && C.focus[s.focus.id].projects.includes(id) ? 1 - C.focus[s.focus.id].less : 1);
  const listCost = (s, id) => Math.max(1, PROJECTS[id].cost + (free(id) ? 0 : total(s, id)) + (PROJECTS[id].deal ? level.bigCost || 0 : 0) + extra(s, 'cost', id) - gotIn(s, 'cheap', id));
  const costOf = (s, id) => r1(listCost(s, id) * dearer(s) * focused(s, id) * (1 + ministry(s, id).price));
  // A building can be made better once: half as strong again, and its team never needs to rest.
  const upCost = (s, id) => r1((PROJECTS[id].cost + eco.upgrade.cost) * dearer(s) * focused(s, id) * (1 + ministry(s, id).price));
  const canUp = (s, id, at) => { const b = live(s).find((x) => x.id === id && x.at === at); return !!b && !free(id) && !b.up; };
  // What one line of a plan costs now: a better building, a new buyer, buying a company out, or a new project.
  const priceOf = (s, b) => (b.up ? upCost(s, b.id) : b.swap ? 1 : b.buyout ? PROJECTS[b.id].cost : payNow(s, b.id, b.who));
  const hireCost = (n) => sum(Array.from({ length: n }, (_, i) => eco.hire.cost + i * eco.hire.more)); // extra crews for one turn
  // Work crews this turn. The answer to the problem can keep one of them busy.
  const crews = (s) => eco.crews.filter(([from]) => s.m.delivery >= from).pop()[1] + got(s, 'crew') + (C.crew[kindOf(s)] || 0) + (s.broad ? 1 : 0) - (s.answer ? s.answer.crew : 0);
  // What the mine pays at each speed this turn.
  function mine(s, speed) {
    const dig = Math.min(s.ore, eco.mining[speed].dig);
    const world = marginAt(priceOfGoods(s, 'mine'), C.prices.digs) * eco.oreValue, wait = s.squeeze === ties.mineBuyer ? ties.demand.wait : 1;
    return { dig, coins: r1(dig * now(s).price * world * wait * live(s).reduce((a, b) => Math.max(a, PROJECTS[b.id].orePrice || 1), 1)) + (dig ? law(s, 'mineCoins') : 0) };
  }

  // ---------- What must be true ----------
  // Checks one condition from the country's files, in the region at. No text here: the screens say it in words.
  function holds(s, [kind, ...x], at, turn = s.turn) {
    switch (kind) {
      case 'line': return !!has(s, x[0], x[1] || at || CITY);
      case 'has': return live(s).some((b) => x.includes(b.id));
      case 'here': return live(s).some((b) => x.includes(b.id) && b.at === at);
      case 'm': return Math.round(s.m[x[0]]) >= x[1];
      case 'law': return s.laws.includes(x[0]);
      case 'power': return spare(s, turn) >= x[0];
      case 'grass': return LANDS.some((r) => r !== at && s.land[r].grass >= fac.healthy);
      case 'green': return s.land[at].grass >= fac.healthy;
      case 'grassIn': return Math.round(s.land[x[0]].grass) >= x[1];
      case 'debt': return s.debt + s.soft <= x[0];
      case 'nohas': return !live(s).some((b) => x.includes(b.id));
      case 'count': return live(s).filter((b) => x.slice(1).includes(b.id)).length >= x[0];
      case 'buyers': return new Set(live(s).filter((b) => b.who && b.who.buy).map((b) => b.who.buy)).size >= x[0];
      case 'share': return influence(s)[x[0]] <= x[1];
      case 'chose': { const f = s.facts[x[0]]; return !!f && f.way === x[1] && s.turn - f.turn >= span(x[2]); }
      case 'road': return gains(s).roads[x[0]] >= x[1];
      case 'nolaw': return !s.laws.includes(x[0]);
      case 'thin': return !!gov && s.thin[x[0]] >= x[1];
      case 'dial': return !!gov && stance(s.rule, x[0]) === x[1];
      case 'minister': return !!gov && Object.values(s.rule.team).some((y) => y && y.id === x[0] && turn - y.from >= span(x[1]));
      case 'risky': return !!gov && !!riskyPost(s, turn);
      case 'owes': return s.debt + s.soft >= x[0];
      case 'low': return Math.round(s.m[x[0]]) <= x[1];
      case 'dark': return powerOf(s, live(s), true).pool <= x[0];
      case 'crowded': return s.land[CITY].people - regions[CITY].people >= x[0];
      case 'sad': return feelings(s)[x[0]].mood <= x[1];
      case 'bare': return LANDS.some((r) => s.land[r].grass < fac.bareBelow);
      case 'mining': return s.ore > 0;
      case 'greens': return LANDS.filter((r) => s.land[r].grass >= fac.healthy).length >= x[0];
      case 'rural': return sum(LANDS.map((r) => s.land[r].people)) >= x[0];
      case 'spare': return powerOf(s, live(s), true).pool >= x[0];
      default: return s.trust[x[0]] >= ties.trust.friend;
    }
  }
  // Power left over during the problem of a turn.
  function spare(s, turn = s.turn) {
    const e = EVENTS[s.order[turn]], dark = e.winter ? sum(live(s).filter((b) => PROJECTS[b.id].weakInWinter && has(s, 'grid', b.at)).map((b) => PROJECTS[b.id].power)) : 0;
    return powerOf(s, live(s), true).pool + (e.power || 0) - dark;
  }

  // ---------- Answering a problem ----------
  // An answer is { ways: [ids] }. It says for each way whether it works here and now, and if not, why:
  // the condition that failed, or 'clash' when two ways ruin each other.
  function solve(s, answer, turn = s.turn) {
    const e = EVENTS[s.order[turn]], at = placeOf(s, turn), ids = [...new Set((answer && answer.ways) || [])].filter((id) => e.ways[id]).slice(0, help.picks);
    const clash = e.clash.some((pair) => pair.every((id) => ids.includes(id)));
    const ways = ids.map((id) => { const why = clash ? 'clash' : asks(e.ways[id], turn).find((c) => !holds(s, c, at, turn)) || null; return { id, ok: !why, why }; });
    // Some dangers are taken care of by an earlier decision. kept: which one, for each danger.
    const kept = e.parts.map((_, i) => { const g = gains(s).list.find((y) => ((y.x.holds || {})[s.order[turn]] || []).includes(i)); return g ? g.ask : null; });
    const stopped = e.parts.map((_, i) => !!kept[i] || ways.some((w) => w.ok && e.ways[w.id].stops.includes(i)));
    return { ways, stopped, kept, clash, cost: sum(ids.map((id) => wayCost(e.ways[id], turn))), crew: sum(ids.map((id) => e.ways[id].crew || 0)), solved: !!stopped.length && stopped.every(Boolean) };
  }
  // What the problem changes this turn, once it is known what was stopped.
  const softened = (s, e = EVENTS[eventOf(s)]) => !!e.soft && holds(s, METRICS.includes(e.soft[0]) ? ['m', ...e.soft] : e.soft, CITY);
  // Problems get harder: a plan that needs a high number needs a little more of it every few years.
  const LATER = (level.rise || 0) * (eco.rise || 1), DEARER = level.rise && eco.dearer;
  // The bill grows with the country too, in the long game.
  const wayCost = (way, turn) => way.cost + (DEARER && way.cost > 0 && turn >= DEARER.from ? DEARER.more : 0);
  const asks = (way, turn) => (way.if || []).map((c) => (c[0] === 'm' ? ['m', c[1], c[2] + Math.round(LATER * (help.rises[c[1]] || 0) * clamp((turn - 1) / (LAST - 2), 0, 1))] : c));
  function now(s) {
    const e = EVENTS[eventOf(s)], bought = ((s.answer && s.answer.ways) || []).some((w) => w.ok && e.ways[w.id].power), left = e.parts.filter((p, i) => p.miss && !(s.answer && s.answer.stopped[i])).map((p) => p.miss);
    return { winter: !!e.winter, power: bought ? 0 : e.power || 0, bought, price: left.reduce((a, m) => a * (m.price || 1), e.price || 1), heavy: Math.max(left.reduce((a, m) => a * (m.heavy || 1), 1), ...pactsOn(s).map((p) => p.heavy || 0)) };
  }
  const pairsOf = (e) => { const ids = Object.keys(e.ways); return [...ids.map((id) => [id]), ...ids.flatMap((a, i) => ids.slice(i + 1).map((b) => [a, b]))]; };
  // About how good or bad a list of changes is. Only for the computer players.
  const WORTH = { growth: 1, jobs: 1.5, skills: 1.5, variety: 1.2, delivery: 1.2, air: 1, graze: 0.4, grazeAway: 0.3, grazeSouth: 0.3, herd: -4, stoves: -3, coins: 1.6, ore: 0.8, price: 0, heavy: 0 };
  const worth = (fx) => sum(Object.entries(fx || {}).map(([k, v]) => v * (WORTH[k] || 0)));
  // A quick answer for the computer players. how: 0 nothing, 1 the best that costs no coins, 2 the best.
  function autoAnswer(s, how) {
    if (!how) return { ways: [] };
    const e = EVENTS[eventOf(s)];
    let best = [0, []];
    for (const ids of pairsOf(e)) {
      const r = solve(s, { ways: ids });
      if (r.cost > (how > 1 ? s.coins : 0) || r.crew >= crews(s) || r.ways.some((w) => !w.ok)) continue;
      const v = sum(e.parts.map((p, i) => (r.stopped[i] ? worth(p.hit) - worth(p.miss) : 0))) - r.cost * 1.6 - r.crew * 5 + sum(ids.map((id) => worth(e.ways[id].side) + worth((e.ways[id].later || [])[1]))) + (r.solved ? 5 : 0);
      if (v > best[0]) best = [v, ids];
    }
    return { ways: best[1] };
  }
  // The answer, or as much of it as can be paid.
  function allowed(s, answer) {
    const ways = (answer.ways || []).slice();
    while (ways.length && (solve(s, { ways }).cost > s.coins || solve(s, { ways }).crew > crews(s))) ways.pop();
    return { ways };
  }
  function chooseEvent(s0, answer) {
    if (gov) s0 = leaveDesk(s0);
    const s = copy(s0), done = solve(s, answer);
    if (done.cost > s.coins || done.crew > crews(s0)) throw new Error('Not enough coins');
    s.coins -= done.cost; s.eventChoice = { ways: done.ways.map((w) => w.id) }; s.answer = done;
    if (done.solved) s.think = Math.min(100, s.think + eco.thinkSolved);
    return s;
  }
  // The most dangers of a turn that any two ways could stop, with the country as it is now.
  function ready(s, turn) { return kindOf(s, turn) !== 'crisis' ? 3 : Math.max(...pairsOf(EVENTS[s.order[turn]]).map((ids) => solve(s, { ways: ids }, turn).stopped.filter(Boolean).length)); }
  const isReady = (s, turn) => ready(s, turn) === 3;

  // ---------- Between turns ----------
  // A small change from one of the moments between turns: { coins, think, mood, m, later: [turns, changes], id, how, at }.
  // It is written down with the turn, so looking back at the game can repeat it.
  function gift(s0, x) {
    const s = copy(s0);
    s.coins = Math.max(0, s.coins + (x.coins || 0)); s.think = Math.min(100, s.think + (x.think || 0));
    for (const k in x.mood) s.mood[k] = (s.mood[k] || 0) + x.mood[k];
    for (const k in x.m) s.m[k] = clamp(s.m[k] + x.m[k], 0, 100);
    if (x.later) s.later.push({ turn: s.turn + x.later[0], fx: x.later[1], moment: x.id, how: x.how, at: x.at || CITY });
    s.gifts = [...(s.gifts || []), x];
    return s;
  }

  // ---------- Setting up a big project: who pays, who buys, who works there ----------
  const DEALS = ties.deals, rows = (id) => PROJECTS[id].deal || [];
  const usual = (id) => (rows(id).length ? Object.fromEntries(rows(id).map((k) => [k, { pay: 'own', buy: 'china', work: 'local' }[k]])) : undefined);
  // Why a choice isn't possible here: the condition that fails, or null.
  function dealStop(s, id, at, row, choice) {
    const d = DEALS[row][choice], fail = (d.if || []).find((c) => !holds(s, c, at));
    if (fail) return fail;
    if (d.ifLaws && d.ifLaws.some((l) => s.laws.includes(l))) return ['nolaw', d.ifLaws.find((l) => s.laws.includes(l))];
    if (d.ifLaws && s.m.delivery < d.leaves + 2) return ['m', 'delivery', d.leaves + 2];
    if (d.most && s.built.filter((b) => b.who && b.who.buy === choice && (b.id !== id || b.at !== at)).length >= d.most) return ['most', d.most];
    return row === 'work' && choice === 'abroad' && s.laws.includes('local') ? ['nolaw', 'local'] : null;
  }
  // The foreign company that would like to pay for a project. Every place and project has its own.
  function company(s, id, at) { const list = ties.companies, r = random(s.seed * 31 + Object.keys(PROJECTS).indexOf(id) * 7 + PLACES.indexOf(at)); return list[Math.floor(r() * list.length)]; }
  const payNow = (s, id, who) => {
    const cost = costOf(s, id), d = DEALS.pay[(who && who.pay) || 'own'];
    return d.now !== undefined ? r1(cost * d.now) : Math.max(1, r1(cost - (d.less || 0)));
  };
  // How many turns until a project works. Some can't open before a certain year.
  const waits = (id, who, turn = 0) => Math.max(PROJECTS[id].delay + (PROJECTS[id].deal ? level.bigWait || 0 : 0) + ((who && DEALS.pay[who.pay] && DEALS.pay[who.pay].wait) || 0), PROJECTS[id].opens ? eco.turns.findIndex((y) => y.from >= PROJECTS[id].opens) - turn : 0);
  // The same in this country: a ministry without a minister takes longer, an experienced one is sooner. Nothing opens before its year.
  const opensIn = (s, id, who) => Math.max(0, PROJECTS[id].opens ? waits(id, null, s.turn) : 0, waits(id, who, s.turn) + ministry(s, id).turn);
  // Puts one line of a plan into a list of buildings. isNew: only planned, not built yet.
  function put(s, built, b, isNew) {
    const change = (edit) => built.map((x) => (x.id === b.id && x.at === b.at ? { ...x, ...edit(x) } : x));
    if (b.up) return change(() => ({ up: true }));
    if (b.swap) return change((x) => ({ who: { ...x.who, buy: b.swap }, moved: s.turn }));
    if (b.buyout) return change((x) => ({ who: { ...x.who, pay: 'own' }, left: false }));
    const who = rows(b.id).length ? { ...usual(b.id), ...b.who } : undefined;
    if (who && who.pay === 'investor') [who.from, who.land] = company(s, b.id, b.at);
    return [...built, { id: b.id, at: b.at, from: s.turn + opensIn(s, b.id, who), ...(b.fix && MARKET[b.id] && { fix: Math.round(priceOfGoods(s, b.id) * C.prices.fixed) }), ...(who && { who }), ...(isNew && { isNew }) }];
  }
  // How a deal changes what a building brings: coins and growth are shared, some things are added.
  function terms(b, first) {
    const out = { keep: 1, coins: 0, growth: 1, jobs: 1, fx: {} }, w = b.who; if (!w) return out;
    const buy = DEALS.buy[w.buy] || {}, pay = DEALS.pay[w.pay] || {}, work = DEALS.work[w.work] || {};
    out.growth = (buy.growth || 1) * (pay.growth || 1);
    if (w.pay === 'investor') out.keep = pay.coins;
    out.coins = (buy.coins || 0) * out.keep;
    if (w.pay === 'shares') out.dividend = pay.coins;
    if (w.work === 'abroad') out.jobs = work.jobs;
    out.fx = { variety: buy.variety || 0, jobs: (buy.jobs || 0) + (w.work === 'abroad' ? 0 : work.jobs || 0), skills: work.skills || 0 };
    return out;
  }

  // ---------- What the world buys ----------
  const MARKET = Object.fromEntries(Object.entries(ties.markets.list).flatMap(([k, ids]) => ids.map((id) => [id, k])));
  // The price of what a building sells, in this turn. 100 is a usual year.
  const priceOfGoods = (s, id, turn = s.turn) => { const k = id === 'mine' ? 'metal' : MARKET[id]; return k ? s.prices[k][Math.min(turn, s.prices[k].length - 1)] : 100; };
  // What the player can see of the years ahead: the next turn is known, the ones after it are a range. In the Real life level nobody knows.
  function priceSeen(s, k, turn) {
    const p = s.prices[k][Math.min(turn, s.prices[k].length - 1)], far = turn - s.turn; if (far <= 0) return [p, p]; if (eco.past) return null;
    const wide = C.prices.error * (far - 1), off = Math.round((random(s.seed * 7 + turn * 13 + k.length)() * 2 - 1) * wide * 0.7); return [Math.max(C.prices.low, p + off - wide), Math.min(C.prices.high, p + off + wide)];
  }
  // What is left of a price once the work is paid: a small change of the price is a big change of the profit.
  const marginAt = (price, cost) => (price - cost) / (100 - cost);
  // How much more or less a building earns because of it. A fixed price never moves, and people at home always pay the same.
  const market = (s, b) => marginAt((b.fix ? b.fix : b.who && b.who.buy === 'home' ? 100 : any(s, 'sells') ? Math.max(100, priceOfGoods(s, b.id)) : priceOfGoods(s, b.id)), C.prices.makes);

  // ---------- Offers from other countries ----------
  const pactsOn = (s) => s.pacts.filter((p) => p.from <= s.turn && s.turn < p.until);
  const countOf = (s, ids) => live(s).filter((b) => ids.includes(b.id)).length;
  const fair = (s, o) => { const w = o.sign, p = w.pact || {}; return s.trust[o.who] >= ties.trust.closed && s.turn >= (o.from || 0) && s.turn < LAST - (o.early || 1) && s.ore >= -((w.once || {}).ore || 0) && (p.keep || []).every((c) => c[0] === 'law' || holds(s, c)) && !(w.coins < 0 && s.coins < -w.coins); };
  // Who comes to the table this turn: { id, who, demand }. A partner with too much of a say demands
  // something, everyone else makes an offer. The same rule holds for every partner.
  // At a summit up to three partners put an offer on the table. They stay there until you have no time left.
  function setTable(s) {
    s.table = []; if (kindOf(s) !== 'summit') return;
    const last = s.heard.length ? ties.offers[s.heard.at(-1)].who : null, left = s.deck.filter((id) => !s.heard.includes(id) && fair(s, ties.offers[id])).sort((a, b) => (ties.offers[a].who === last) - (ties.offers[b].who === last));
    for (const id of left) if (s.table.length < C.table && !s.table.some((x) => ties.offers[x].who === ties.offers[id].who)) s.table = [...s.table, id];
    for (const id of left) if (s.table.length < C.table && !s.table.includes(id)) s.table = [...s.table, id];
  }
  const offersOf = (s) => { if (kindOf(s) !== 'summit') return []; const d = demandOf(s); return [...(d ? [d] : []), ...s.table.filter((id) => !s.heard.includes(id)).map((id) => ({ id, ...ties.offers[id] }))]; };
  const offerOf = (s, id) => { const list = offersOf(s); return (id ? list.find((o) => o.id === id) : list[0]) || null; };
  function demandOf(s) {
    const share = influence(s), big = PARTNERS.slice().sort((a, b) => share[b] - share[a])[0];
    if (s.turn >= ties.demand.from && share[big] >= ties.heavy && s.turn - s.demanded >= ties.demand.pause) { const ids = Object.keys(ties.demands), id = ids[s.asked % ids.length]; return { id, who: big, demand: true, no: ties.demand.no, ...ties.demands[id] }; }
    return null;
  }
  // What an answer to the offer brings. how: 'sign', 'talk' (ask for more) or 'no'.
  function talks(s, how, o = offerOf(s)) {
    if (!o) return null;
    const why = how === 'talk' && !any(s, 'talk') ? (o.talk.if || []).find((c) => !holds(s, c)) || null : null;
    return { id: o.id, who: o.who, how, demand: !!o.demand, ok: !why, why, gets: why ? { ...(o.demand ? o.no : {}), trust: ties.trust.failed } : how === 'no' ? { trust: ties.trust.no, ...o.no } : { trust: ties.trust[how], ...o[how] } };
  }
  function answerOffer(s0, how, id) {
    const o = offerOf(s0, id), done = talks(s0, how, o); if (!done) return { ...copy(s0), offer: { id: null } };
    const s = copy(s0), w = done.gets;
    if (s.coins + (w.coins || 0) < 0) throw new Error('Not enough coins');
    if (o.demand) { s.demanded = s.turn; s.asked += 1; } else s.heard.push(o.id);
    s.coins += w.coins || 0; s.soft += w.soft || 0; s.trust[o.who] = clamp(s.trust[o.who] + w.trust, 0, ties.trust.most);
    for (const k in w.lean) s.lean[k] = (s.lean[k] || 0) + w.lean[k];
    for (const k in w.mood) s.mood[k] = (s.mood[k] || 0) + w.mood[k];
    if (w.squeeze) s.squeeze = o.who;
    if (w.pact) { const p = w.pact, from = s.turn + (p.after || 0); s.pacts.push({ id: o.id, who: o.who, how, ...p, from, until: from + p.turns, ...(p.task && { goal: countOf(s, p.task.ids) + p.task.more }) }); }
    if (w.once) s.later.push({ turn: s.turn, fx: w.once, offer: o.id, at: w.at || null, quiet: true });
    if (w.later) s.later.push({ turn: s.turn + w.later[0], fx: w.later[1], back: w.back, offer: o.id, how, at: w.at || null });
    s.offer = done; s.visits.push({ offer: how, id: o.id, ...(o.demand ? { free: true } : {}) });
    return s;
  }
  // For the computer players: how good an answer looks. Influence, trust and duties count too.
  function valueOf(s, how, o) {
    const x = talks(s, how, o); if (!x || !x.ok) return -9;
    const w = x.gets, p = w.pact || {}, n = Math.max(0, Math.min(LAST - s.turn - (p.after || 0), p.turns || 0)), share = influence(s)[x.who], small = eco.taxes.base > 5 ? 0.6 : 1;
    if (s.coins + (w.coins || 0) < 0) return -9;
    return (w.coins || 0) * 1.4 * small - (w.soft || 0) * 1.1 * small + n * ((p.coins || 0) * 1.3 * small + worth(p.fx) * 0.7 + (p.power || 0) * 0.5) + worth(w.once) + (w.later ? worth(w.later[1]) : 0) + (w.trust || 0) * 0.15 - sum(Object.entries(w.lean || {}).map(([k, v]) => v * (k === x.who && share > 30 ? 2.2 : 0.6))) - (p.keep || []).length * 4 - (w.squeeze ? 7 : 0) - (p.task ? 3 : 0);
  }
  const autoOffer = (s, how, o) => (typeof how === 'string' ? how : how === 0 ? 'no' : ['sign', 'talk', 'no'].map((k) => [valueOf(s, k, o), k]).sort((a, b) => b[0] - a[0])[0][1]);

  // ---------- The people: four groups, and how they feel from 0 to 100 ----------
  const GROUPS = Object.keys(ties.people.groups);
  // Every reason with its size, so the screens can say what bothers them most.
  function feelings(s, run = running(s, live(s), true)) {
    const out = {};
    for (const g of GROUPS) {
      const x = ties.people.groups[g], why = [];
      for (const k in x.m) why.push([k, (s.m[k] - (k in eco.start ? eco.start[k] : k === 'grass' ? START_GRASS : fac.start[k])) * x.m[k]]);
      for (const l in x.laws) if (s.laws.includes(l) && !(l === 'coal' && run.some((b) => PROJECTS[b.id].covers))) why.push(['law_' + l, x.laws[l]]);
      for (const id in x.has) { const n = run.filter((b) => b.id === id && b.v >= 0.9).length; if (n) why.push([id, Math.min(2, n) * x.has[id]]); }
      why.push(['hope', -x.hope * s.turn * (level.hope || 1)]); // people get used to what they have
      if (s.mood[g]) why.push(['before', s.mood[g]]);
      const like = clamp(gotIn(s, 'like', g), -20, 20); if (like) why.push(['choices', like]);
      out[g] = { mood: Math.round(clamp(50 + sum(why.map((w) => w[1])), 0, 100)), why: why.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])) };
    }
    return out;
  }
  const moodOf = (felt) => Math.round(sum(GROUPS.map((g) => felt[g].mood)) / GROUPS.length);
  const START_GRASS = sum(LANDS.map((r) => regions[r].grass)) / LANDS.length;

  // ---------- Who has a say: every partner's share of the influence, in percent ----------
  function influence(s) {
    const p = ties.pull, w = { ...ties.partners }, add = (who, n) => { w[who] = Math.max(0.3, (w[who] || 0) + n); };
    if (!s.ore) add('china', -p.mineLeft);
    for (const b of live(s)) {
      if (b.who && b.who.buy) add(b.who.buy, b.who.buy === 'home' ? p.home : p.buyer);
      if (b.who && b.who.pay === 'investor') add(b.who.from, p.investor);
      if (p.russiaFuel[b.id]) add('russia', p.russiaFuel[b.id]);
      if (PROJECTS[b.id].power > 0) add('russia', p.ownPower);
      if (p.abroad[b.id]) add('third', p.abroad[b.id]);
    }
    add('banks', s.soft * p.debt);
    for (const k in s.lean) add(k, s.lean[k]);
    const all = sum(Object.values(w));
    return Object.fromEntries(Object.entries(w).map(([k, v]) => [k, v / all * 100]));
  }

  // ---------- How well each building runs ----------
  // A plan is { speed, borrow, extra, builds: [{ id, at }], laws: [] }. up: make it better instead.
  function withPlan(s0, plan) {
    const s = copy(s0);
    for (const b of plan.builds) s.built = put(s, s.built, b);
    s.laws = plan.laws; growAll(s, plan.grow); if (plan.focus) s.focus = { id: plan.focus, turn: s0.turn }; if (gov && plan.dial) s.rule = { ...s.rule, dial: { ...s.rule.dial, ...plan.dial } };
    return s;
  }
  // Power for each place. Places on the grid share one pool, the others only have their own.
  // calm: leave this turn's problem out.
  const CALM = { winter: false, power: 0, price: 1, heavy: 1 };
  function powerOf(s, list = live(s), calm = false) {
    const e = calm || s.turn >= LAST ? CALM : now(s), own = {};
    let pool = fac.sparePower + plus(s, 'power') + e.power + sum(pactsOn(s).map((p) => p.power || 0)) + got(s, 'power');
    for (const at of PLACES) own[at] = 0;
    for (const b of list) {
      const p = PROJECTS[b.id], units = p.weakInWinter && e.winter ? 0 : p.power > 0 && b.up ? Math.ceil(p.power * eco.upgrade.power) : p.power || 0;
      if (has(s, 'grid', b.at, list)) pool += units; else own[b.at] += units;
    }
    if (e.bought) pool = Math.max(0, pool); // bought from the neighbors: enough for this turn
    return { pool, own, short: (at) => (has(s, 'grid', at, list) ? pool < 0 : own[at] < 0) };
  }
  // Every building with its speed and what holds it back or helps it here.
  function running(s, list = live(s), calm = false) {
    const e = calm || s.turn >= LAST ? CALM : now(s), pw = powerOf(s, list, calm), left = {};
    for (const at of PLACES) left[at] = s.land[at].people;
    return list.map((b) => {
      const p = PROJECTS[b.id], bad = [];
      let v = 1;
      const slow = (why, by) => { bad.push(why); v *= by; };
      if (p.crew) { left[b.at] -= p.crew; if (left[b.at] < 0) slow('people', fac.noWorkersSpeed); }
      if (p.power < 0 && pw.short(b.at)) slow(has(s, 'grid', b.at, list) ? 'power' : 'grid', fac.shortPowerSpeed);
      if (p.thirsty && !s.ore) slow('ore', fac.noOreSpeed);
      if (p.heavy && !has(s, 'rail', b.at, list)) slow('rail', fac.noRailSpeed);
      if (p.thirsty && !has(s, 'water', b.at, list)) slow('water', fac.noWaterSpeed);
      if (p.pretty && (s.land[b.at].grass < fac.healthy - 10 || list.some((x) => x.at === b.at && x.id === 'copper'))) slow('ugly', fac.uglySpeed);
      if (p.heavy && e.heavy < 1 && !(b.who && b.who.buy === 'home')) slow('border', e.heavy);
      if (b.left) slow('left', fac.noWorkersSpeed);
      if (!calm && s.squeeze && b.who && b.who.buy === s.squeeze) slow('squeezed', ties.demand.wait);
      if (!calm && b.who && b.who.work === 'local' && b.from === s.turn) slow('new', DEALS.work.local.slowStart);
      return { ...b, v: v * boost(s, b.id), strong: v * boost(s, b.id) * (b.up ? eco.upgrade.strength : 1) * (1 + ministry(s, b.id).power), sells: calm ? 1 : market(s, b), bad };
    });
  }
  // Neighbors that help each other: both run well in the same region.
  const pairsIn = (run) => help.pairs.flatMap((p) => PLACES.filter((at) => [p.a, p.b].every((id) => run.some((b) => b.id === id && b.at === at && b.v >= 0.9))).map((at) => ({ ...p, at })));
  // Which countryside place loses people next, and what would make them stay.
  function reasons(s, at, list = live(s)) {
    const here = list.filter((b) => b.at === at);
    return { work: here.some((b) => PROJECTS[b.id].crew), life: here.some((b) => PROJECTS[b.id].stay), grass: s.land[at].grass >= fac.healthy };
  }
  function leaving(s, list = live(s)) {
    if (any(s, 'stay')) return null; // a country where nobody has to leave the countryside
    const count = (at) => Object.values(reasons(s, at, list)).filter(Boolean).length;
    const at = LANDS.filter((x) => s.land[x].people > 1 && count(x) < 2)
      .sort((a, b) => count(a) - count(b) || s.land[a].grass - s.land[b].grass)[0];
    return at || null;
  }

  // ---------- Before you build: what would happen here ----------
  // Every line is something the engine really does, for this place, as things stand now.
  // good: true helps, false hurts, null is just a step in the chain.
  function preview(s, id, at, plan = { builds: [], laws: s.laws }, who) {
    const next = withPlan(s, { ...plan, builds: [...plan.builds.filter((b) => b.id !== id || b.at !== at), { id, at, who }] });
    next.turn = Math.max(...next.built.map((b) => b.from), next.turn); // look when it is finished
    const list = next.built, p = PROJECTS[id], me = running(next, list, true).find((b) => b.id === id && b.at === at), out = [];
    const say = (key, good) => out.push({ key, good });
    for (const b of me.bad) say('bad_' + b, false);
    if (p.crew && !me.bad.includes('people')) say('ok_people', true);
    if (p.power < 0 && !me.bad.includes('power') && !me.bad.includes('grid')) say('ok_power', true);
    if (p.heavy && !me.bad.includes('rail')) say('ok_rail', true);
    if (p.power > 0 && !has(next, 'grid', at, list)) say('bad_stranded', false);
    if (p.herd > 0) say(s.laws.includes('herds') ? 'herd_law' : 'herd_up', s.laws.includes('herds') ? true : false);
    if (p.herd < 0) say('herd_down', true);
    if (id === 'copper' && list.some((b) => b.at === at && PROJECTS[b.id].pretty)) say('spoils', false);
    if (at !== CITY && (p.crew || p.stay) && !p.line) say('stay', true);
    if (id === 'schools' && s.m.jobs < eco.brainDrain.jobsBelow) say('drain', false);
    if (id === 'heating' && powerOf(next, list, true).pool < 0) say('cold', false);
    if (p.weakInWinter && !eco.past && next.order.slice(s.turn).some((e) => EVENTS[e].winter)) say('dark', false);
    for (const big in PROJECTS) if ((PROJECTS[big].needs || []).some((n) => [].concat(n).includes(id)) && !total(s, big)) out.push({ key: 'opens', big, good: true });
    if (p.line) for (const b of running(s, s.built, true)) if (b.at === at && b.bad.includes(id)) out.push({ key: 'helps', id: b.id, good: true });
    for (const x of help.pairs) if ([x.a, x.b].includes(id)) { const other = x.a === id ? x.b : x.a; if (list.some((b) => b.id === other && b.at === at)) out.unshift({ key: 'pair', pair: x.a + '_' + x.b, id: other, good: true }); }
    return { speed: me.v, lines: out };
  }

  // ---------- One turn ----------
  // Why a line of a plan isn't possible, or null.
  function stop(s, b) {
    const old = s.built.find((x) => x.id === b.id && x.at === b.at);
    if (b.up) return canUp(s, b.id, b.at) ? null : 'better';
    if (b.swap) return old && old.who && old.who.buy && old.who.buy !== b.swap && !dealStop(s, b.id, b.at, 'buy', b.swap) ? null : 'swap';
    if (b.buyout) return old && old.who && old.who.pay === 'investor' ? null : 'buyout';
    if (missing(s, b.id).length) return 'needs';
    if (s.turn + opensIn(s, b.id, b.who) >= LAST) return 'late';
    return blocked(s, b.id, b.at) || (rows(b.id).some((r) => dealStop(s, b.id, b.at, r, (b.who || usual(b.id))[r])) ? 'deal' : null);
  }
  function resolve(s0, plan) {
    const { speed = 'steady', borrow = 0, bank = s0.bank, focus = null, extra: more = 0, builds = [], laws = s0.laws, grow = [], deals = [], dial = null } = plan;
    const changed = eco.maxLaws && [...laws.filter((l) => !s0.laws.includes(l)), ...s0.laws.filter((l) => !laws.includes(l))].length;
    let trial = copy(s0), spent = 0, bought = 0;
    let loans = 0;
    for (const b of builds) {
      const no = stop(trial, b); if (no) throw new Error('Not allowed: ' + no + ' ' + b.id + ' ' + b.at);
      const price = priceOf(trial, b); spent += price; bought += price;
      if (b.who && b.who.pay === 'loan') loans += costOf(trial, b.id) - price;
      trial.built = put(s0, trial.built, b, true);
    }
    grow.forEach((id, i) => { if (!canGrow(s0, id) || grow.indexOf(id) !== i) throw new Error('Not allowed: grow ' + id); spent += growCost(s0, i); });
    // loose and guess: only a forecast, before the vote.
    const hall = gov && !plan.loose ? parliament(s0, { builds, laws, dial, deals }) : null; if (hall && !hall.ok && !plan.guess) throw new Error('Not allowed: votes'); if (hall && hall.asked) spent += dealsCost(hall);
    if (focus && kindOf(s0) !== 'review') throw new Error('Not allowed: focus');
    const s = withPlan(s0, { builds, laws, grow, dial, focus }), before = { ...s.m }, landBefore = copyLand(s0.land);
    const dug = mine(s0, speed);
    s.ore -= dug.dig;
    const first = Math.min(s.debt, -borrow); // paying back: the expensive debt goes first
    if (borrow < 0) { s.debt -= first; s.soft -= -borrow - first; } else s.debt += borrow;
    s.debt = r1(s.debt); s.soft = r1(s.soft + loans);
    s.coins = r1(s.coins + borrow + dug.coins - spent - hireCost(more)); s.bank = bank;
    if (s.coins < 0 || s.soft < 0 || laws.length > eco.maxLaws || more > eco.hire.most || (!plan.loose && builds.length + changed > crews(s0) + more)) throw new Error('Not allowed');

    // why: every change of a number, with its cause. tale: what happened, where and in order.
    const why = [], tale = [], flags = {};
    const add = (metric, amount, cause) => { if (amount) why.push({ metric, amount, cause }); };
    const tell = (key, at = null, good = false, id = null) => { if (!tale.some((x) => x.key === key && x.at === at)) tale.push({ key, at, good, id }); };

    const evId = eventOf(s), ev = EVENTS[evId], spot = placeOf(s), answer = s.answer || solve(s, null), bill = [];
    const pay = (key, amount) => { if (amount) bill.push([key, amount]); };
    // Dealing with a partner builds trust. Leaving a buyer costs some.
    const trust = (who, n) => { if (who in s.trust) s.trust[who] = clamp(s.trust[who] + n, 0, ties.trust.most); };
    for (const b of builds) { if (b.swap) { const old = s0.built.find((x) => x.id === b.id && x.at === b.at); trust(old.who.buy, -6); trust(b.swap, 3); } else if (b.who && !b.up) trust(b.who.buy, 3); }
    // A foreign company leaves when the rules it signed up for change.
    const rules = DEALS.pay.investor;
    for (const b of s.built) if (b.who && b.who.pay === 'investor' && !b.left && (rules.ifLaws.some((l) => laws.includes(l)) || s.m.delivery < rules.leaves)) { b.left = true; trust(b.who.from, -10); tell('left', b.at, false, b.id); }
    const list = live(s), run = running(s, list), pw = powerOf(s, list), on = (id) => run.some((b) => b.id === id);
    const opened = s.built.filter((b) => b.from === s.turn);

    const p2 = (p) => { s.pacts = s.pacts.filter((x) => x !== p); };
    // The country without you: mining, more young people, more paperwork.
    const pace = dug.dig / eco.mining[speed].dig;
    for (const k in eco.mining[speed].fx) add(k, eco.mining[speed].fx[k] * pace, 'mining');
    if (!s.ore && !s.empty) { s.empty = true; tell('oregone'); }
    const rest = gains(s).list.flatMap((g) => g.x.rest || []), calm = any(s, 'calm');
    for (const k in eco.drift) add(k, Math.max(eco.drift[k] + extra(s, 'drift', k), rest.includes(k) ? 0 : -99), 'drift');
    if (eco.past) add('growth', eco.past[s.turn].growth, 'worldnews');
    // Taxes grow with the country, and buildings cost money to keep open.
    pay('taxes', eco.taxes.base + eco.taxes.double * Math.log2(s.m.income / eco.start.income));
    pay('upkeep', -Math.floor(run.filter((b) => !PROJECTS[b.id].line).length * eco.upkeep));

    // The focus of these ten years, and what the interest rate does.
    if (s.focus) { const F = C.focus[s.focus.id]; for (const k in F.fx) add(k, F.fx[k], 'focus'); }
    add('growth', C.inflation.bank[bank].growth, 'bank');
    if (s.inflation > C.inflation.angry) add('growth', -(s.inflation - C.inflation.angry) * C.inflation.slows, 'inflation');

    // Every building.
    const graze = Object.fromEntries(LANDS.map((r) => [r, []])), eat = (r, amount, cause) => { if (amount && graze[r]) graze[r].push([amount, cause]); };
    const herd = Object.fromEntries(LANDS.map((r) => [r, 0]));
    if (s.focus && C.focus[s.focus.id].graze) for (const r of LANDS) eat(r, C.focus[s.focus.id].graze, 'focus');
    let covers = 0;
    for (const b of run) {
      const p = PROJECTS[b.id], deal = terms(b);
      for (const k in p.fx) add(k, p.fx[k] * (p.fx[k] > 0 ? b.strong * (deal[k] || 1) * (k === 'growth' ? b.sells : 1) : b.v), b.id);
      for (const k in deal.fx) add(k, deal.fx[k] * b.v, b.id);
      pay('business', ((p.coins || 0) * deal.keep + deal.coins) * b.strong * b.sells);
      if (deal.dividend) { pay('business', deal.dividend); add('delivery', b.v >= 0.9 ? DEALS.pay.shares.good : DEALS.pay.shares.slow, 'shares'); }
      eat(b.at, p.graze, b.id);
      if (p.herd && b.at in herd && !(p.herd > 0 && laws.some((l) => eco.laws[l].stopHerds))) { herd[b.at] += p.herd; if (p.herd > 0 && b.from === s.turn) tell('goats', b.at, false, b.id); }
      if (p.covers) covers += b.id === 'heating' && pw.short(b.at) ? 0 : p.covers * (b.up ? eco.upgrade.strength : 1);
      if (b.id === 'heating' && pw.short(b.at)) tell('cold', b.at);
      for (const x of b.bad) tell('slow_' + x, b.at, false, b.id);
      if (p.big && b.from === s.turn) tell('big', b.at, true, b.id);
      if (p.weakInWinter && ev.winter) tell('dark', b.at);
    }
    for (const x of pairsIn(run)) { for (const k in x.fx) add(k, x.fx[k], 'pair'); pay('business', x.coins); eat(x.at, x.graze, 'pair'); covers += x.covers || 0; tell(`pair_${x.a}_${x.b}`, x.at, true); }
    for (const b of opened) for (const k in PROJECTS[b.id].once) add(k, PROJECTS[b.id].once[k], b.id);
    if (run.length && run.some((b) => PROJECTS[b.id].heavy && b.v >= 1)) tell('trains', run.find((b) => PROJECTS[b.id].heavy && b.v >= 1).at, true);

    // What was decided at the door, this turn and before.
    for (const { x, state, line } of gains(s).list) { const tax = line && gov.lines[line].tax; for (const k in x.fx) add(k, x.fx[k], state ? 'state' : 'choices'); pay(state === 'dial' ? (tax ? 'tax' : 'spend') : state ? 'state' : 'choices', (x.coins || 0) * TALK.coins * (tax && x.coins > 0 ? collected(s0) : 1)); for (const r of LANDS) eat(r, x.graze, 'choices'); covers += x.covers || 0; }

    // Agreements with other countries. Break what you promised and they end, and nobody forgets it.
    for (const p of pactsOn(s)) {
      const broken = (p.keep || []).find((c) => !holds(s, c));
      if (broken) { p2(p); trust(p.who, ties.trust.broken); tell('pact_broken', null, false, p.id); continue; }
      for (const k in p.fx) add(k, p.fx[k], 'pacts');
      pay('pacts', p.coins || 0);
      for (const id in p.per) { const n = sum(run.filter((b) => b.id === id).map((b) => b.v)); pay('pacts', (p.per[id].coins || 0) * n); add('growth', (p.per[id].growth || 0) * n, 'pacts'); }
      if (s.turn === p.until - 1) {
        const won = !p.task || countOf(s, p.task.ids) >= p.goal;
        if (p.task) pay('pacts', p.task[won ? 'win' : 'lose']);
        trust(p.who, won ? ties.trust.kept : ties.trust.broken); tell(won ? 'pact_kept' : 'pact_missed', null, won, p.id);
      }
    }
    if (s.squeeze) tell('squeezed', null, false, s.squeeze);
    // The people. An unhappy group slows the country down, a happy one helps.
    const felt = feelings(s, run);
    for (const g of GROUPS) {
      const x = ties.people.groups[g], mood = felt[g].mood, side = mood < ties.people.low ? 'low' : mood > ties.people.high ? 'high' : null;
      if (side === 'low' && calm) continue;
      if (side) { for (const k in x[side]) if (k === 'coins') pay('business', x[side][k]); else if (k === 'graze') LANDS.forEach((r) => eat(r, x[side][k], 'people')); else add(k, x[side][k], 'people'); tell(side + '_' + g, null, side === 'high'); }
    }
    for (const g in s.mood) s.mood[g] = Math.abs(s.mood[g]) < 1 ? 0 : s.mood[g] * ties.people.forget;

    // Laws.
    for (const l of laws) { for (const k in eco.laws[l].fx) add(k, eco.laws[l].fx[k], 'law_' + l); pay('laws', eco.laws[l].coins); }
    let stoves = Math.max(0, s.stoves - covers);
    if (laws.includes('coal')) {
      stoves *= eco.laws.coal.stoves;
      if (!covers) { add('skills', eco.laws.coal.coldSkills, 'law_coal'); tell('coldlaw', CITY); }
    }

    // The problem. Parts taken care of pay off or do no harm, the others hurt.
    flags.ready = answer.solved;
    if (answer.solved) { s.ready += 1; for (const k in help.solved) add(k, help.solved[k], 'solved'); }
    const f = (softened(s0) ? 0.5 : 1) * (ev.good ? 1 : (level.damage || 1) * C.hit); flags.soft = softened(s0);
    // Carries out a list of changes, whatever they are, in the region they belong to.
    const other = LANDS.filter((r) => r !== spot).sort((a, b) => s.land[b].grass - s.land[a].grass)[0];
    const change = (fx, cause, at, k0 = 1) => {
      for (const k in fx) {
        const amount = fx[k] * k0;
        if (k === 'graze' || k === 'herd') for (const r of at && at !== CITY ? [at] : LANDS) { if (k === 'herd') herd[r] += amount; else eat(r, amount, cause); }
        else if (k === 'grazeAway') eat(other, amount, cause); else if (k === 'grazeSouth') eat('south', amount, cause);
        else if (k === 'coins') pay('problem', amount);
        else if (k === 'stoves') s.stoves = Math.max(0, s.stoves + amount);
        else if (k === 'ore') s.ore = Math.max(0, s.ore + amount);
        else if (!['price', 'heavy'].includes(k)) add(k, amount, cause);
      }
    };
    ev.parts.forEach((p, i) => change(answer.stopped[i] ? p.hit : p.miss, evId, spot, answer.stopped[i] ? 1 : f));
    for (const w of answer.ways) {
      const way = ev.ways[w.id];
      if (!w.ok) { change(way.fail, evId, spot); continue; }
      change(way.side, evId, spot);
      for (const k in way.lean) s.lean[k] = (s.lean[k] || 0) + way.lean[k];
      for (const k in way.mood) s.mood[k] = (s.mood[k] || 0) + way.mood[k];
      if (way.later) s.later.push({ turn: s.turn + way.later[0], fx: way.later[1], event: evId, way: w.id, at: spot });
    }
    // What earlier answers bring back.
    for (const x of s.later.filter((y) => y.turn === s.turn)) {
      if (x.offer) { // the late result of an agreement, unless the country wasn't ready for it
        const ok = !x.back || holds(s, x.back); if (ok) change(x.fx, 'pacts', x.at || CITY);
        if (!x.quiet) tale.push({ key: ok ? 'offer_later' : 'offer_lost', at: x.at, good: ok && worth(x.fx) > 0, id: x.offer, how: x.how });
        continue;
      }
      if (x.ask) { // what a decision brings back years later, good or bad
        const ok = !x.ok || holds(s, x.ok), fx = ok ? x.fx : x.no; change(fx, 'choices', x.at === 'city' ? CITY : x.at); tale.push({ key: ok ? 'ask_later' : 'ask_lost', at: null, good: worth(fx) > 0, id: x.ask + '_' + x.way }); continue;
      }
      if (x.moment) { change(x.fx, 'later', x.at); tale.push({ key: 'moment', at: null, good: worth(x.fx) > 0, id: x.moment + '_' + x.how }); continue; }
      change(x.fx, 'later', x.at); tale.push({ key: 'later', at: x.at === CITY ? null : x.at, good: worth(x.fx) > 0, id: x.event + '_' + x.way });
    }
    s.later = s.later.filter((x) => x.turn > s.turn);
    if (eco.mining[speed].graze) eat(LANDS.find((r) => regions[r].slots && r === 'south') || LANDS[0], eco.mining[speed].graze * pace, 'mining');
    // Grass, place by place: it grows back, the animals eat it.
    const at0 = avgGrass(s.land);
    for (const r of LANDS) {
      const L = s.land[r], bare = L.grass < fac.bareBelow, first = regions[r].herd;
      const parts = [[bare ? fac.bareRegrow : fac.regrow, 'regrow'], [-fac.eats * Math.min(L.herd, first), 'drift'], [-fac.eats * Math.max(0, L.herd - first), 'herd'], ...graze[r]];
      let d = sum(parts.map((x) => x[0]));
      if (d > 0) d *= clamp((100 - L.grass) / 45, 0, 1);
      const extraHerd = L.herd > first, plant = run.some((b) => b.at === r && b.id === 'cashmere');
      for (const [amount, cause] of parts) add('grass', amount / LANDS.length, cause === 'herd' ? (extraHerd && plant ? 'cashmere' : 'drift') : cause);
      L.grass = clamp(L.grass + d, 0, 100);
      L.herd = clamp(L.herd + herd[r], 1, fac.maxHerd);
      if (landBefore[r].grass >= fac.healthy && L.grass < fac.healthy) tell('thin', r);
      if (landBefore[r].grass >= fac.bareBelow && L.grass < fac.bareBelow) tell('bare', r);
      if (landBefore[r].grass < fac.healthy && L.grass >= fac.healthy) tell('green', r, true);
    }

    // People move. Work, a good life and healthy grass keep them; with fewer than two, they go.
    const from = leaving({ ...s, land: { ...s.land } }, list);
    if (from) {
      s.land[from].people -= 1; s.land[CITY].people += 1; s.stoves += 1;
      const r = reasons(s, from, list);
      tell(!r.grass ? 'moved_grass' : !r.work ? 'moved_work' : 'moved_life', from);
      tell('morestoves', CITY);
    }
    for (const r of LANDS) if (s.land[r].people < regions[r].people && Object.values(reasons(s, r, list)).every(Boolean) && s.land[CITY].people > regions[CITY].people) {
      s.land[r].people += 1; s.land[CITY].people -= 1; s.stoves = Math.max(0, s.stoves - 1); tell('returned', r, true);
    }

    // Smoke, and what it does to children.
    add('air', fac.airClears, 'windclears');
    add('air', -fac.smokePerStove * stoves, 'drift');
    if (before.air < fac.smokeSick.airBelow) { add('skills', fac.smokeSick.skills, 'smoke'); add('jobs', fac.smokeSick.jobs, 'smoke'); tell('sick', CITY); }
    if (covers && stoves < fac.stoves - 2) tell('cleaner', CITY, true);

    // Skilled people: good for growth, unless there is nothing for them to do.
    add('growth', (s.m.skills - eco.start.skills) * eco.skillGrowth, 'skills');
    if (on('schools') && s.m.jobs < eco.brainDrain.jobsBelow) { add('skills', eco.brainDrain.skills, 'leaving'); add('growth', eco.brainDrain.growth, 'leaving'); tell('abroad'); }

    if (s.debt + s.soft > eco.tooMuchDebt) { pay('interest', -eco.tooMuchDebtCoins); add('growth', -eco.tooMuchDebtGrowth, 'debt'); tell('debt'); }
    pay('interest', -Math.ceil(s.debt * eco.interest + s.soft * ties.lowInterest));

    // Add it up. Getting from good to perfect is slower than getting from bad to good.
    const all = (k) => sum(why.filter((w) => w.metric === k).map((w) => w.amount));
    // Income grows by a percentage each year. More growth points help less and less, because no
    // country keeps growing faster than a certain speed.
    const points = all('growth'), g = eco.growth, rate = points > 0 ? g.most * points / (points + g.half) : points * g.shrink;
    for (const w of why) if (w.metric === 'growth' && points) w.amount *= rate / points; // now in % a year
    s.m.income = Math.round(s.m.income * (1 + rate / 100) ** YEARS);
    for (const k of METRICS) {
      if (k === 'income' || k === 'grass') continue;
      let d = all(k);
      const [most, slows] = eco.limits[k] || [100, 50], room = (most - s.m[k]) / slows;
      if (d > 0) d *= clamp(room, 0, 1);
      s.m[k] = clamp(s.m[k] + d, k === 'jobs' ? 35 : 0, Math.max(s.m[k], most));
    }
    s.m.grass = clamp(s.m.grass + avgGrass(s.land) - at0, 0, 100);

    // Prices follow what was spent: more than the country can build with makes everything dearer.
    const heat = heatOf(s0, bought + hireCost(more), bank), wasInflation = s.inflation; s.inflation = r1(s.inflation + (heat - s.inflation) * C.inflation.move);

    // The government after these years: seats, promises, loyalty.
    if (gov) hearIdeas(s, s0, { speed, borrow, extra: more, builds, laws, grow, deals, dial, tell: plan.tell });
    const state = gov ? govern(s, { felt, deals }) : null;
    // Money that can't be paid becomes more debt, so a bad year is never a dead end.
    // The promise you started with has three dates.
    let promise = null; const P = C.promise, due = promiseAt(s.turn);
    if (due >= 0) {
      promise = holds(s, s.promise[due], CITY); s.dates = [...s.dates, promise]; if (due === 1) s.promiseKept = promise;
      if (promise) pay('promise', P.pay); else s.m.delivery = clamp(s.m.delivery + P.miss.delivery, 0, 100);
      for (const g of GROUPS) s.mood[g] = (s.mood[g] || 0) + (promise ? P.mood : P.miss.mood);
    }
    const coins = r1(sum(bill.map((x) => x[1])));
    s.coins = r1(s.coins + coins);
    let forced = 0;
    if (s.coins < 0) { forced = Math.ceil(-s.coins); s.debt += forced; s.coins = r1(s.coins + forced); }
    if (gov) { s.broad = !!hall && hall.broad; if (hall && hall.asked) { for (const g of hall.over) s.mood[g] = (s.mood[g] || 0) + gov.overruled; state.ballot = { turn: s.turn, n: hall.yes, yes: { own: hall.own - hall.rebels, ...Object.fromEntries(hall.parts.map((x) => [x.bloc, x.yes])) }, of: { ...s0.seats }, items: hall.items.map((x) => [x.kind, x.id]), over: hall.over, broad: hall.broad }; s.ballots = [...s.ballots, state.ballot]; } state.grades = gradeAll(s, before, { coins, debt: s.debt + s.soft, running: run.length ? run.filter((b) => b.v >= 0.9).length / run.length : 1 }); state.tips = checkTips(s); }

    const newLinks = [...new Set(tale.map((x) => x.key))].filter((k) => !s.links.includes(k));
    s.links.push(...newLinks);
    s.level = {};
    for (const b of list) s.level[b.id] = (s.level[b.id] || 0) + 1;
    const report = { turn: s.turn, event: evId, spot, answer, offer: s.offer, visits: s.visits, felt, builds, speed, dug, opened: opened.map((b) => b.id), why, tale, newLinks, flags,
      before, after: { ...s.m }, landBefore, rate, coins, bill, forced, promise, due, inflation: [wasInflation, s.inflation], kind: kindOf(s0), state };
    s.history.push({ turn: s.turn, gifts: s0.gifts, choice: s.eventChoice, visits: s.visits, plan: { speed, borrow, bank, focus, extra: more, builds, laws, grow, deals, dial }, inflation: s.inflation, before, after: { ...s.m }, book: { coins: s.coins, debt: s.debt + s.soft, change: coins, bill: bill.reduce((o, [k, n]) => ({ ...o, [k]: (o[k] || 0) + n }), {}), mood: Object.fromEntries(GROUPS.map((g) => [g, felt[g].mood])), own: gov ? s.seats.own : 0, power: pw.pool, stoves: s.stoves, people: s.land[CITY].people } });
    if (!s.ore && !eco.past) noMine(s);
    s.turn += 1;
    s.eventChoice = s.answer = s.offer = s.squeeze = s.gifts = null; s.visits = [];
    if (gov) openDesk(s); setTable(s);
    return { state: s, report };
  }

  // Where inflation is heading: what is spent, against what the country can build with. The interest rate and a dear year on the market move it too.
  const roomIn = (s) => C.room * (level.room || 1) + s.turn * C.inflation.grows * (12 / LAST);
  const heatOf = (s, spent, bank = s.bank) => clamp(C.inflation.base + Math.max(0, spent - roomIn(s)) * C.inflation.push + C.inflation.bank[bank].goal + ({ fuel: 5, prices: 6, border: 4 }[eventOf(s)] || 0) * (level.damage || 1), C.inflation.low, C.inflation.high);
  // Which date of the promise ends with this turn, or -1.
  const promiseAt = (turn) => C.promise.years.findIndex((y) => eco.turns.findIndex((x) => x.to >= y) === turn);
  // Three ways to spend the next ten years: where the country is furthest behind, second furthest, and what it does best.
  function focusOf(s) { const g = goals(s), list = Object.keys(C.focus).filter((k) => !s.focus || s.focus.id !== k).sort((a, b) => g[C.focus[a].goal] - g[C.focus[b].goal] || a.localeCompare(b)); return [list[0], list[1], list.at(-1)]; }

  // ---------- Looking ahead ----------
  // The country year by year up to 2050 if this plan is carried out and nothing more is built. New problems,
  // visitors and offers are left out, because nobody can know them. Prices are what the player can see of them. Returns the state after every turn.
  function project(s0, plan) {
    const hide = (list, by) => list.map((x, i) => (i <= s0.turn ? x : by));
    const guess = Object.fromEntries(Object.entries(s0.prices).map(([k, list]) => [k, list.map((x, i) => { const seen = i < s0.turn ? [x, x] : priceSeen(s0, k, i); return seen ? Math.round((seen[0] + seen[1]) / 2) : 100; })]));
    const out = [], first = { ...s0, prices: guess, order: hide(s0.order, 'calm'), kinds: hide(s0.kinds, 'build'), book: [], desk: [], tales: {} };
    let s; try { s = resolve(first, { ...plan, tell: false, guess: true }).state; } catch { return null; }
    for (out.push(s); s.turn < LAST; out.push(s)) s = wish(s, { choice: 0, speed: plan.speed || 'steady', bank: plan.bank, builds: [] }).state;
    return out;
  }
  const worthOf = (s) => s.coins - s.debt - s.soft;
  // The business case of one project: the same years with it and without it. It doesn't ask if there is money or a crew for it now.
  // money: what it adds up to by the end of every turn. back: the turn in which it has paid for itself, or null.
  // share: how many percent points it adds to the nine goals by 2050.
  // How near the country is, 0 to 100. With all 47 objectives, a half-finished one counts for half.
  const average = (s) => { const list = eco.objectives ? Object.values(objectives(s)).map((o) => (o.done ? 100 : 100 * o.part)) : Object.values(goals(s)); return sum(list) / list.length; };
  const loosely = (s, plan) => project({ ...s, coins: s.coins + 200 }, { ...plan, loose: true });
  function businessCase(s, plan, b, base = loosely(s, plan)) {
    const next = loosely(s, { ...plan, builds: [...plan.builds, b] }); if (!base || !next) return null;
    const money = next.map((x, i) => r1(worthOf(x) - worthOf(base[i]))), end = next.length - 1, back = money.findIndex((v, i) => v >= 0 && money.slice(i).every((w) => w >= 0));
    return { money, back: back < 0 ? null : s.turn + back, total: money[end], each: end ? r1((money[end] - money[0]) / end) : money[0], share: (average(next[end]) - average(base[end])), m: Object.fromEntries(METRICS.map((k) => [k, next[end].m[k] - base[end].m[k]])), power: powerOf(next[end], live(next[end]), true).pool - powerOf(base[end], live(base[end]), true).pool };
  }

  // ---------- The Vision 2050 mode: every objective, one by one ----------
  // For each objective: its conditions as they stand now, and whether all of them hold.
  function reader(s) {
    const run = running(s, live(s), true);
    const works = (id) => run.filter((b) => b.id === id && b.v >= 0.9).length;
    return ([kind, id, n]) => {
      switch (kind) {
        case 'built': return { have: works(id), need: n, slow: run.some((b) => b.id === id && b.v < 0.9) };
        case 'metric': return { have: Math.round(s.m[id]), need: n };
        case 'max': return { have: Math.round(id === 'debt' ? s.debt + s.soft : homesWithCoal(s, run)), need: n, less: true };
        case 'law': return { have: s.laws.includes(id) ? 1 : 0, need: 1 };
        case 'share': return { have: Math.round(Math.max(...PARTNERS.map((p) => influence(s)[p]))), need: id, less: true };
        case 'promise': return { have: s.promiseKept ? 1 : 0, need: 1, lost: s.promiseKept === false };
        case 'lines': return { have: run.filter((b) => b.id === id).length, need: n };
        case 'any': return { have: run.filter((b) => id.includes(b.id)).length, need: n };
        case 'kinds': return { have: id.filter((x) => run.some((b) => b.id === x && b.at === CITY)).length, need: n };
        case 'road': return { have: gains(s).roads[id], need: n };
        case 'grass': return { have: LANDS.filter((r) => s.land[r].grass >= fac.healthy).length, need: id };
        default: return { have: s.ready, need: id };
      }
    };
  }
  const fine = (x) => (x.less ? x.have <= x.need : x.have >= x.need);
  const unmet = (s, conds) => { const now = reader(s); return conds.filter((c) => !fine(now(c))); };
  function objectives(s) {
    const now = reader(s), out = {};
    for (const goal in eco.objectives) for (const id in eco.objectives[goal]) {
      // The usual way, and the ways that earlier decisions opened. The closest one counts.
      const ways = [[null, eco.objectives[goal][id]], ...gains(s).list.filter((g) => g.x.does && g.x.does[id]).map((g) => [g, [...g.x.does[id], ...(g.ask ? goesWith(s, g.x) : [])]])].map(([via, conds]) => {
        const parts = conds.map((c) => { const x = now(c); return { kind: c[0], id: c[1], ...x, ok: fine(x) }; });
        if (via) parts.unshift({ kind: via.ask ? 'chose' : 'became', id: via.ask ? via.ask + '_' + via.way : via.road, have: 1, need: 1, ok: true });
        return { parts, done: parts.every((x) => x.ok), part: sum(parts.map((x) => (x.ok ? 1 : x.less ? 0 : clamp(x.have / x.need, 0, 1)))) / parts.length };
      });
      out[id] = { goal, id, ways, ...ways.reduce((a, b) => (+b.done > +a.done || (b.done === a.done && b.part > a.part) ? b : a)) };
    }
    return out;
  }
  // The decisions that could finish an objective: open now, coming later, or closed by another answer.
  const doors = (s, id) => Object.keys(ASKS).flatMap((ask) => Object.keys(ASKS[ask].ways).filter((way) => (ASKS[ask].ways[way].does || {})[id]).map((way) => { const f = s.facts[ask]; return { ask, way, conds: ASKS[ask].ways[way].does[id], is: f ? (f.way === way ? 'chosen' : 'closed') : isOpen(s, ask) ? 'open' : ASKS[ask].when ? 'if' : 'later', from: span(ASKS[ask].from) }; }));
  const homesWithCoal = (s, run) => Math.max(0, s.stoves - got(s, 'covers') - sum(run.map((b) => (PROJECTS[b.id].covers || 0) * (b.up ? eco.upgrade.strength : 1))) - sum(pairsIn(run).map((x) => x.covers || 0)));

  // ---------- The score: the nine goals of Vision 2050 ----------
  function goals(s) {
    if (eco.objectives) {
      const all = Object.values(objectives(s)), out = {};
      for (const g in eco.objectives) { const list = all.filter((o) => o.goal === g); out[g] = Math.round(100 * list.filter((o) => o.done).length / list.length); }
      return out;
    }
    const g = eco.goals, part = (v, [from, to]) => clamp((v - from) / (to - from), 0, 1), count = (id) => Math.min(2, s.level[id] || 0);
    const busy = PLACES.filter((r) => s.built.filter((b) => b.at === r && !free(b.id)).length >= 2).length;
    const home = PLACES.filter((r) => s.land[r].people >= regions[r].people).length;
    const out = {
      values: s.dates.filter(Boolean).length * g.values.promise + g.values.culture * count('culture'),
      people: 100 * part(s.m.skills, g.people.skills),
      life: 100 * part(s.m.jobs, g.life.jobs),
      economy: g.economy.income * clamp(Math.log(s.m.income / eco.start.income) / Math.log(eco.incomeGoal / eco.start.income), 0, 1) +
        g.economy.varietyPoints * part(s.m.variety, g.economy.variety),
      governance: 100 * part(s.m.delivery, g.governance.delivery),
      green: 100 * part(s.m.grass, g.green.grass),
      safety: g.safety.ready * s.ready + g.safety.rescue * count('rescue') + g.safety.balance * part(Math.max(...PARTNERS.map((p) => influence(s)[p])), g.safety.share),
      // You only get points for people staying home once something is built there.
      regions: g.regions.busy * busy + Math.min(busy, home) * g.regions.home,
      city: 100 * part(s.m.air, g.city.air),
    };
    for (const k in out) out[k] = Math.round(Math.min(100, out[k]));
    return out;
  }
  // 0 to 100 percent: the average of the nine goals. Debt takes some away. country: the same, not rounded, for comparing.
  function score(s) {
    if (eco.objectives) { // one point for each finished objective
      const all = Object.values(objectives(s)), done = all.filter((o) => o.done).length;
      return { total: done, country: done, climb: done + sum(all.map((o) => o.part)) * 0.3, of: all.length, debt: 0, goals: goals(s) };
    }
    const list = goals(s), names = Object.keys(list), debt = Math.min(400, Math.round(s.debt * 8 + s.soft * 4));
    const country = Math.max(0, sum(Object.values(list)) - debt);
    names.sort((a, b) => list[b] - list[a]);
    return { total: Math.round(country / names.length), country, debt, goals: list, best: names[0], worst: names.at(-1) };
  }

  // ---------- Looking back and searching ----------
  // Plays a turn from a wish: { choice, speed, borrow, extra, builds, laws }. choice: an answer to
  // the problem, or 0, 1, 2 for autoAnswer. Anything that isn't allowed is left out, so one early
  // change can be followed to 2050.
  function wish(s, t) {
    for (const x of t.gifts || []) s = gift(s, x);
    // visits: the list of people seen, or a mind for visitBy. offer: only the answer to the envoy.
    if (t.offer !== undefined) s = visit(s, { offer: t.offer });
    if (Array.isArray(t.visits)) for (const v of t.visits) s = visit(s, v);
    else if (t.visits) while (hoursLeft(s) || (gov && (freePost(s) || (s.desk.length && canSettle(s))))) { const v = visitBy(s, t.visits); if (!v) break; const n = visit(s, v); if (n === s) break; s = n; }
    if (gov) s = leaveDesk(s);
    s = chooseEvent(s, typeof t.choice === 'object' && t.choice ? allowed(s, t.choice) : autoAnswer(s, t.choice));
    let teams = crews(s), laws = s.laws;
    const borrow = Math.max(t.borrow || 0, -Math.min(s.debt + s.soft, s.coins)), trial = { ...s, built: s.built.slice() }, builds = [];
    let left = s.coins + borrow + mine(s, t.speed).coins, more = 0;
    for (const l of t.laws || laws) if (!laws.includes(l) && teams && laws.length < eco.maxLaws) { laws = [...laws, l]; teams--; }
    for (const b of t.builds) {
      if (!teams && more < Math.min(t.extra || 0, eco.hire.most) && left > hireCost(more + 1) - hireCost(more)) { left -= hireCost(more + 1) - hireCost(more); more++; teams++; }
      if (!teams) break;
      if (stop({ ...trial, laws }, b) || priceOf(trial, b) > left) continue;
      left -= priceOf(trial, b); teams--; builds.push(b);
      trial.built = put(s, trial.built, b, true);
    }
    // Parliament votes on all of it together. Deals that were agreed before still count.
    const set = gov ? settleVotes(s, { builds, laws, dial: t.dial || null, deals: (t.deals || []).filter((d) => d.how !== 'promise' || askOf(s, d.bloc)) }, left) : { builds, laws, dial: null, deals: [], left }; left = set.left;
    // grow: which decisions to put coins into, or a number: how many coins to keep.
    const grow = [], list = Array.isArray(t.grow) ? t.grow : t.grow === undefined ? [] : Object.keys(s.facts).filter((id) => canGrow(s, id)).sort((a, b) => growValue(s, b) - growValue(s, a));
    for (const id of list) if (canGrow(s, id) && !grow.includes(id) && left - growCost(s, grow.length) >= (Array.isArray(t.grow) ? 0 : t.grow)) { left -= growCost(s, grow.length); grow.push(id); }
    // The focus of a review, and an interest rate that fits: both can be left to common sense.
    const focus = kindOf(s) === 'review' ? (t.focus && C.focus[t.focus] ? t.focus : focusOf(s)[0]) : null, bank = t.bank || (s.inflation > C.inflation.angry ? 'tight' : 'normal');
    return resolve(s, { speed: t.speed, borrow, bank, focus, extra: more, builds: set.builds, laws: set.laws, grow, deals: set.deals, dial: set.dial });
  }
  function replay(seed, turns, from) {
    let s = from;
    if (!s) s = newGame(seed);
    for (const t of turns) s = wish(s, t).state;
    return s;
  }
  const OPTIONS = Object.keys(PROJECTS).flatMap((id) => PLACES.filter((at) => fits(id, at)).map((at) => ({ id, at })));
  const UPS = OPTIONS.filter((x) => !free(x.id)).map((x) => ({ ...x, up: true }));

  // Looks back at a finished game. keep: the project that helped most. change: the one
  // different decision that would have helped most.
  // It is a generator, because it takes seconds: call next() for one more try, so the page can keep drawing.
  // most: how many other projects it tries. The same game always gives the same answer.
  function* lookBack(s, most = eco.objectives ? 500 : 900) {
    const turns = s.history.map((h) => ({ gifts: h.gifts, choice: h.choice, visits: h.visits, ...h.plan })), real = score(s).country;
    const start = turns.map((_, i) => i).reduce((list, i) => [...list, i ? replay(0, [turns[i - 1]], list[i - 1]) : newGame(s.seed)], []);
    const test = (t, edit) => replay(0, turns.slice(t).map((x, i) => (i ? x : { ...x, ...edit })), start[t]);
    let keep = null, change = null;
    const better = (after, info) => { const gain = score(after).country - real; if (gain > 0 && (!change || gain > change.gain)) change = { gain, ...info }; return gain; };
    for (const [t, x] of turns.entries()) {
      for (const [i, v] of x.visits.entries()) {
        const other = v.post || v.run || v.keep ? [] : v.tale ? Object.keys(stories[v.tale].scenes[v.scene].ways).filter((way) => way !== v.way).map((way) => ({ ...v, way })) : v.ask ? Object.keys(ASKS[v.ask].ways).filter((way) => way !== v.way).map((way) => ({ ask: v.ask, way })) : ['sign', 'talk', 'no'].filter((how) => how !== v.offer).map((how) => ({ offer: how, id: v.id }));
        for (const w of other) yield better(test(t, { visits: x.visits.map((y, j) => (j === i ? w : y)) }), { turn: t, visit: w });
      }
      yield; for (const choice of [0, 2]) better(test(t, { choice }), { turn: t, choice, event: s.order[t] });
      for (const speed in eco.mining) if (speed !== x.speed) yield better(test(t, { speed }), { turn: t, speed });
    }
    // What each project was worth, and the weakest one of every turn.
    const tries = [], rnd = random(s.seed + 5);
    for (const [t, x] of turns.entries()) {
      let weak = null;
      for (const out of x.builds) {
        yield; const gain = better(test(t, { builds: x.builds.filter((b) => b !== out) }), { turn: t, out });
        if (!keep || -gain > keep.loss) keep = { turn: t, ...out, loss: -gain };
        if (!weak || gain > weak.gain) weak = { out, gain };
      }
      for (const b of [...OPTIONS, ...UPS]) if (t + PROJECTS[b.id].delay < LAST && !x.builds.some((y) => y.id === b.id && y.at === b.at)) for (const out of [null, ...(weak ? [weak.out] : [])]) tries.push([rnd(), t, b, out]);
    }
    // Then other projects, next to the others or instead of the weakest.
    for (const [, t, b, out] of tries.sort((a, c) => a[0] - c[0]).slice(0, most)) {
      yield; const rest = turns[t].builds.filter((y) => y !== out), after = test(t, { builds: [b, ...rest] }), did = after.history[t].plan.builds;
      if (did.length === rest.length + 1 && did.some((y) => y.id === b.id && !y.up === !b.up)) better(after, { turn: t, out, in: b });
    }
    return { keep: keep && keep.loss > 0 ? keep : null, change };
  }
  // A computer player for this exact game. It starts from random plans and keeps improving
  // them. Call step(n) a few times, then read best.
  function searcher(seed, options = OPTIONS, rnd = random(seed * 97 + 3)) {
    const MOST = eco.crews.at(-1)[1] + 1; // more wishes than crews, so there is always a next best
    const mindOf = () => ({ ways: Object.fromEntries(Object.keys(ASKS).map((id) => [id, any(Object.keys(ASKS[id].ways))])), rank: Object.fromEntries(Object.keys(ASKS).map((id) => [id, rnd()])), offer: any([1, 'talk', 'no', null]), offerRank: rnd() });
    const some = () => { if (rnd() < 0.15) return any(UPS); const b = any(options); return rows(b.id).length ? { ...b, who: deal(b.id) } : b; }, any = (list) => list[Math.floor(rnd() * list.length)], speeds = Object.keys(eco.mining), lawIds = Object.keys(eco.laws), deal = (id) => Object.fromEntries(rows(id).map((r) => [r, any(Object.keys(DEALS[r]))]));
    const turn = () => ({ choice: any([0, 1, 2, 2]), extra: any([0, 0, 1, 2]), grow: any([0, 3, 6, 99]), borrow: any([0, 0, 0, 2, 4]), speed: any(speeds), builds: [some(), some(), some()], laws: rnd() < 0.3 ? [any(lawIds)] : [], ...(gov && rnd() < 0.25 ? { dial: { [any(LINES)]: any([-1, 0, 1, 1]) } } : {}) });
    const out = { best: -1, state: null, restart, step };
    let plan, now, mind;
    function restart() { plan = Array.from({ length: LAST }, turn); mind = mindOf(); now = -1; }
    function step(n) {
      for (let i = 0; i < n; i++) {
        const next = plan.slice(), t = Math.floor(rnd() * LAST), kind = rnd();
        let head = mind;
        if (rnd() < 0.35) { // change a decision, or when it is made
          head = { ...mind, ways: { ...mind.ways }, rank: { ...mind.rank } }; const id = any(Object.keys(ASKS)), k = rnd();
          if (k < 0.45) head.ways[id] = any(Object.keys(ASKS[id].ways)); else if (k < 0.9) head.rank[id] = rnd() < 0.5 ? rnd() + 1 : rnd(); else { head.offer = any([1, 'talk', 'no', null]); head.offerRank = rnd() * 2; }
        } else if (kind < 0.58) {
          const builds = next[t].builds.slice();
          if (builds.length > 1 && rnd() < 0.3) builds.splice(Math.floor(rnd() * builds.length), 1);
          else if (builds.length < MOST) builds.splice(Math.floor(rnd() * (builds.length + 1)), 0, some()); else builds[Math.floor(rnd() * MOST)] = some();
          next[t] = { ...next[t], builds };
        } else if (kind < 0.7) { const u = Math.floor(rnd() * LAST); [next[t], next[u]] = [{ ...next[t], builds: next[u].builds }, { ...next[u], builds: next[t].builds }]; }
        else if (kind < 0.76) next[t] = { ...next[t], speed: any(speeds) };
        else if (kind < 0.78) next[t] = { ...next[t], dial: gov ? { ...next[t].dial, [any(LINES)]: any([-1, 0, 1]) } : null };
        else if (kind < 0.84) next[t] = { ...next[t], choice: any([0, 1, 2]), extra: any([0, 1, 2]), grow: any([0, 3, 6, 99]) };
        else if (kind < 0.91) next[t] = { ...next[t], borrow: any(eco.objectives ? [0, 2, 6, -4, -12, -99] : [0, 2, 4, 6]) };
        else if (kind < 0.94) next[t] = { ...next[t], focus: any(Object.keys(C.focus)), bank: any([undefined, undefined, 'cheap', 'normal', 'tight']) };
        else next[t] = { ...next[t], laws: rnd() < 0.4 ? [] : eco.objectives ? [...new Set([...next[t].laws, any(lawIds)])] : [any(lawIds)] };
        const s = replay(seed, next.map((x) => ({ ...x, visits: head }))), v = score(s), c = v.country, up = v.climb || c;
        if (up >= now) { plan = next; mind = head; now = up; }
        if (c > out.best) { out.best = c; out.state = s; }
      }
    }
    restart();
    return out;
  }

  return { C, STARTS, project, businessCase, loosely, average, worthOf, startOf, kindOf, priceOfGoods, priceSeen, marginAt, MARKET, offersOf, demandOf, listCost, dearer, focusOf, heatOf, roomIn, promiseAt, METRICS, PROJECTS, EVENTS, PLACES, LANDS, CITY, LAST, YEARS, OPTIONS, UPS, eco, fac, regions, help, random, newGame, conditions, eventOf, total, live, has, fits, blocked,
    goesWith, unmet, missing, inTime, slotsUsed, costOf, upCost, canUp, priceOf, hireCost, crews, mine, placeOf, holds, spare, solve, autoAnswer, softened, asks, wayCost, chooseEvent, withPlan, put, stop, rows, usual, dealStop, company, waits, terms, influence, PARTNERS, ties, offerOf, talks, answerOffer, pactsOn, countOf, feelings, moodOf, level, GROUPS, powerOf, running, pairsIn, reasons, leaving, ready, isReady, preview, resolve, gift, free, objectives, ASKS, choices, gains, hours, hoursLeft, canSettle, isOpen, waiting, decide, visit, visitBy, doors, span, canGrow, growCost, growValue,
    gov, stories, POSTS, BLOCS, settle, leaveDesk, hire, campaign, advice, without, sceneOf, ministerOf, postOf, canPick, allowedWay, mayPick, mayRun, parliament, agenda, likesProject, friendsOf, settleVotes, isDebated, ministry, opensIn, dealCost, dealsCost, askOf, electionIn, forecast, saddest, riskyPost, LINES, minded, isFree, swear, changedLines, budgetOf, collected, stance, ideas, firstVote, claimOf,
    goals, score, wish, replay, lookBack, searcher };
}
