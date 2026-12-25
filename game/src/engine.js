// THE GAME ENGINE. No text and no Mongolia facts live here, so another country can
// reuse it. It only does maths: the same seed and choices always give the same result.
//
// One turn: a problem to solve with helpers, then the plan (mine speed, borrowing, extra crews,
// what to build and where, which laws), then resolve() works out the years. What a building does
// depends on its place. Everything that happens is written down as a chain, so the screens can tell the
// story of what led to what, and the preview tells the player the same things beforehand.
function makeEngine(eco, fac, regions, worlds, help) {
  const METRICS = ['income', 'jobs', 'air', 'skills', 'grass', 'variety', 'delivery'];
  const PROJECTS = { ...fac.projects, ...eco.projects };
  const EVENTS = help.problems;
  const PLACES = Object.keys(regions), LANDS = PLACES.filter((r) => !regions[r].city), CITY = PLACES.find((r) => regions[r].city);
  const LAST = eco.turns.length, YEARS = eco.turns[0].to - eco.turns[0].from + 1;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sum = (list) => list.reduce((a, x) => a + x, 0);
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
    // Every game draws its own problems: about one in four is a happy one, and neighbors on the
    // calendar never look alike. A few hard ones can't come in the first turns.
    const order = [], where = [], suits = (x, i) => !order.includes(x) && (EVENTS[x].late || 0) <= i && (!i || EVENTS[x].look !== EVENTS[order[i - 1]].look);
    const happy = [1, 4, 7, 10].map((i) => i + Math.floor(r() * 2));
    for (let i = 0; i < LAST; i++) {
      const id = pick(Object.keys(EVENTS).filter((x) => suits(x, i) && !!EVENTS[x].good === happy.includes(i)));
      order.push(id); where.push(EVENTS[id].at ? pick(EVENTS[id].at) : null);
    }
    const world = [pick(Object.keys(worlds.good)), pick(Object.keys(worlds.hard))], hard = worlds.hard[world[1]], land = {};
    for (const p of PLACES) land[p] = { people: regions[p].people, grass: regions[p].grass, herd: regions[p].herd + (p === CITY ? 0 : hard.herd || 0) };
    return {
      seed, world, order, where, turn: 0, promise: null, promiseKept: null,
      coins: eco.startCoins, debt: (hard.start || {}).debt || 0, saved: 0, ready: 0,
      ore: eco.ore + (worlds.good[world[0]].ore || 0), stoves: fac.stoves + (hard.stoves || 0),
      m: { ...eco.start, ...fac.start, grass: Math.round(avgGrass(land)) },
      land, built: [], laws: [], level: {}, links: [], think: 0, detectiveDone: false, eventChoice: null, answer: null, tired: [], ideas: [], history: [],
    };
  }
  // Buildings and old turns never change once written, so those lists only need a shallow copy.
  const copyLand = (land) => Object.fromEntries(PLACES.map((r) => [r, { ...land[r] }]));
  const copy = (s) => ({ ...s, m: { ...s.m }, land: copyLand(s.land), built: s.built.slice(), laws: s.laws.slice(), links: s.links.slice(), history: s.history.slice(), level: { ...s.level }, ideas: s.ideas.slice() });
  const eventOf = (s) => s.order[s.turn], placeOf = (s, turn = s.turn) => s.where[turn];
  const conditions = (s) => [worlds.good[s.world[0]], worlds.hard[s.world[1]]];
  const extra = (s, group, id) => sum(conditions(s).map((w) => (w[group] || {})[id] || 0));
  const plus = (s, key) => sum(conditions(s).map((w) => w[key] || 0));
  const boost = (s, id) => conditions(s).reduce((a, w) => a * ((w.boost || {})[id] || 1), 1);
  const law = (s, key) => sum(s.laws.map((l) => eco.laws[l][key] || 0));

  // ---------- What can be built, and where ----------
  const free = (id) => !!(PROJECTS[id].line || PROJECTS[id].program); // needs no space on the map
  const live = (s) => s.built.filter((b) => b.from <= s.turn && !b.isNew); // isNew: only planned, not built yet
  const total = (s, id) => s.built.filter((b) => b.id === id).length;
  const slotsUsed = (s, at) => s.built.filter((b) => b.at === at && !free(b.id)).length;
  // Railway, power line or water at a place: there from the start, or built since.
  const has = (s, line, at, list = live(s)) => regions[at][line] || list.some((b) => b.id === line && b.at === at);
  const missing = (s, id) => (PROJECTS[id].needs || []).map((n) => [].concat(n)).filter((n) => !n.some((x) => live(s).some((b) => b.id === x)));
  const inTime = (s, id) => s.turn + PROJECTS[id].delay < LAST;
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
  const costOf = (s, id) => Math.max(1, PROJECTS[id].cost + (free(id) ? 0 : total(s, id)) + extra(s, 'cost', id) + (s.promiseKept === false ? eco.promise[s.promise.size].extraCost : 0));
  // A building can be made better once: half as strong again, and its team never needs to rest.
  const upCost = (s, id) => PROJECTS[id].cost + eco.upgrade.cost;
  const canUp = (s, id, at) => { const b = live(s).find((x) => x.id === id && x.at === at); return !!b && !free(id) && !b.up; };
  const priceOf = (s, b) => (b.up ? upCost(s, b.id) : costOf(s, b.id));
  const hireCost = (n) => sum(Array.from({ length: n }, (_, i) => eco.hire.cost + i * eco.hire.more)); // extra crews for one turn
  const crews = (s) => eco.crews.filter(([from]) => s.m.delivery >= from).pop()[1];
  // What the mine pays at each speed this turn.
  function mine(s, speed) {
    const dig = Math.min(s.ore, eco.mining[speed].dig);
    return { dig, coins: Math.round(dig * now(s).price * live(s).reduce((a, b) => Math.max(a, PROJECTS[b.id].orePrice || 1), 1)) + (dig ? law(s, 'mineCoins') : 0) };
  }

  // ---------- Solving a problem ----------
  // Who can help: people from the start and everything that runs. key: its name in an answer.
  // rests: helped last turn, so it can't now. fare: coins to get there from another region.
  function helpers(s, turn = s.turn) {
    const spot = placeOf(s, turn), dark = !!(EVENTS[s.order[turn]] || {}).winter, rail = (at) => has(s, 'rail', at), rests = (key) => turn === s.turn && s.tired.includes(key);
    return [
      ...Object.entries(help.basics).map(([id, can]) => ({ key: id, id, at: null, can, fare: 0, rests: rests(id), basic: true })),
      ...live(s).map((b) => { const key = b.id + '@' + b.at; return { key, id: b.id, at: b.at, can: (help.can[b.id] || []).filter((c) => !(dark && c === 'power' && PROJECTS[b.id].weakInWinter)), rests: !b.up && rests(key), up: !!b.up,
        fare: !spot || PROJECTS[b.id].program || spot === b.at || (rail(spot) && rail(b.at)) ? 0 : help.travel }; }),
    ];
  }
  // Which open parts a helper would take care of. A clever idea solves two that nobody expects.
  function tasks(e, parts, h) {
    const open = parts.map((p, i) => i).filter((i) => !parts[i].by), idea = e.idea[0].includes(h.id) ? e.idea[1].filter((i) => open.includes(i)) : [];
    if (h.can.includes('any')) return { list: open.slice(0, 1), idea: false };
    return { list: open.filter((i) => idea.includes(i) || h.can.includes(e.parts[i].need)), idea: idea.some((i) => !h.can.includes(e.parts[i].need)) };
  }
  // An answer is { use: [helper keys], pay: [parts to solve with money] }.
  function solve(s, answer) {
    const e = EVENTS[eventOf(s)], parts = e.parts.map((p) => ({ need: p.need, by: null })), all = helpers(s), used = [];
    let cost = 0, idea = null, price = help.pay;
    for (const key of (answer && answer.use) || []) {
      const h = all.find((x) => x.key === key), job = h && !h.rests && !used.includes(key) ? tasks(e, parts, h) : { list: [] };
      if (!job.list.length) continue;
      for (const i of job.list) { parts[i].by = key; parts[i].idea = job.idea && !h.can.includes(e.parts[i].need); }
      if (job.idea) idea = h.id;
      cost += h.fare; used.push(key);
    }
    for (const i of (answer && answer.pay) || []) if (!parts[i].by) { parts[i].by = 'coins'; cost += price++; }
    return { parts, cost, used, idea, price, solved: parts.every((p) => p.by) };
  }
  // What the problem changes this turn, once it is known who helps.
  const softened = (s, e = EVENTS[eventOf(s)]) => !!e.soft && s.m[e.soft[0]] >= e.soft[1];
  function now(s) {
    const e = EVENTS[eventOf(s)], left = e.parts.filter((p, i) => p.miss && !(s.answer && s.answer.parts[i].by)).map((p) => p.miss);
    return { winter: !!e.winter, power: e.power || 0, price: left.reduce((a, m) => a * (m.price || 1), e.price || 1), heavy: left.reduce((a, m) => a * (m.heavy || 1), 1) };
  }
  // A quick answer for the computer players. how: 0 nobody, 1 free helpers, 2 coins as well.
  function autoAnswer(s, how) {
    const answer = { use: [], pay: [] }; if (!how) return answer;
    for (let n = 0; n < 3; n++) {
      const at = solve(s, answer), worth = (h) => { const list = tasks(EVENTS[eventOf(s)], at.parts, h).list; return list.length && at.cost + h.fare <= s.coins && (how > 1 || !h.fare) ? list.length * 10 - h.fare * 3 - h.can.length + (h.up ? 2 : 0) : 0; };
      const best = helpers(s).filter((h) => !h.rests && !answer.use.includes(h.key)).map((h) => [worth(h), h.key]).sort((a, b) => b[0] - a[0])[0];
      if (!best || best[0] <= 0) break;
      answer.use.push(best[1]);
    }
    if (how > 1) solve(s, answer).parts.forEach((p, i) => { if (!p.by && solve(s, { ...answer, pay: [...answer.pay, i] }).cost <= s.coins) answer.pay.push(i); });
    return answer;
  }
  // The answer, or as much of it as can be paid.
  function allowed(s, answer) {
    const a = { use: (answer.use || []).slice(), pay: (answer.pay || []).slice() };
    while (solve(s, a).cost > s.coins && a.use.length + a.pay.length) (a.pay.length ? a.pay : a.use).pop();
    return a;
  }
  function chooseEvent(s0, answer) {
    const s = copy(s0), done = solve(s, answer);
    if (done.cost > s.coins) throw new Error('Not enough coins');
    s.coins -= done.cost; s.eventChoice = { use: done.used, pay: answer.pay || [] }; s.answer = done;
    if (done.idea && !s.ideas.includes(eventOf(s))) { s.ideas.push(eventOf(s)); s.think = Math.min(100, s.think + help.ideaPoints); }
    return s;
  }
  // Could what runs now take care of every part of a problem? Rest and travel don't count here.
  const abilities = (s) => new Set(helpers(s).flatMap((h) => h.can));
  function ready(s, turn) { const can = abilities(s); return EVENTS[s.order[turn]].parts.map((p) => ({ need: p.need, ok: can.has(p.need) || can.has('any') })); }
  const isReady = (s, turn) => ready(s, turn).every((x) => x.ok);

  // ---------- How well each building runs ----------
  // A plan is { speed, borrow, extra, builds: [{ id, at }], laws: [] }. up: make it better instead.
  function withPlan(s0, plan) {
    const s = copy(s0);
    for (const { id, at, up } of plan.builds) {
      if (up) s.built = s.built.map((b) => (b.id === id && b.at === at ? { ...b, up: true } : b)); else s.built.push({ id, at, from: s.turn + PROJECTS[id].delay });
    }
    s.laws = plan.laws;
    return s;
  }
  // Power for each place. Places on the grid share one pool, the others only have their own.
  // calm: leave this turn's problem out.
  const CALM = { winter: false, power: 0, price: 1, heavy: 1 };
  function powerOf(s, list = live(s), calm = false) {
    const e = calm || s.turn >= LAST ? CALM : now(s), own = {};
    let pool = fac.sparePower + plus(s, 'power') + e.power;
    for (const at of PLACES) own[at] = 0;
    for (const b of list) {
      const p = PROJECTS[b.id], units = p.weakInWinter && e.winter ? 0 : p.power > 0 && b.up ? Math.ceil(p.power * eco.upgrade.power) : p.power || 0;
      if (has(s, 'grid', b.at, list)) pool += units; else own[b.at] += units;
    }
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
      if (p.heavy && !has(s, 'rail', b.at, list)) slow('rail', fac.noRailSpeed);
      if (p.thirsty && !has(s, 'water', b.at, list)) slow('water', fac.noWaterSpeed);
      if (p.pretty && (s.land[b.at].grass < fac.healthy - 10 || list.some((x) => x.at === b.at && x.id === 'copper'))) slow('ugly', fac.uglySpeed);
      if (p.heavy && e.heavy < 1) slow('border', e.heavy);
      if (!calm && !b.up && s.answer && s.answer.used.includes(b.id + '@' + b.at)) slow('busy', help.busySpeed);
      return { ...b, v: v * boost(s, b.id), strong: v * boost(s, b.id) * (b.up ? eco.upgrade.strength : 1), bad };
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
    const count = (at) => Object.values(reasons(s, at, list)).filter(Boolean).length;
    const at = LANDS.filter((x) => s.land[x].people > 1 && count(x) < 2)
      .sort((a, b) => count(a) - count(b) || s.land[a].grass - s.land[b].grass)[0];
    return at || null;
  }

  // ---------- Before you build: what would happen here ----------
  // Every line is something the engine really does, for this place, as things stand now.
  // good: true helps, false hurts, null is just a step in the chain.
  function preview(s, id, at, plan = { builds: [], laws: s.laws }) {
    const next = withPlan(s, { ...plan, builds: [...plan.builds.filter((b) => b.id !== id || b.at !== at), { id, at }] });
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
    if (p.weakInWinter && next.order.slice(s.turn).some((e) => EVENTS[e].winter)) say('dark', false);
    for (const big in PROJECTS) if ((PROJECTS[big].needs || []).some((n) => [].concat(n).includes(id)) && !total(s, big)) out.push({ key: 'opens', big, good: true });
    if (p.line) for (const b of running(s, s.built, true)) if (b.at === at && b.bad.includes(id)) out.push({ key: 'helps', id: b.id, good: true });
    for (const x of help.pairs) if ([x.a, x.b].includes(id)) { const other = x.a === id ? x.b : x.a; if (list.some((b) => b.id === other && b.at === at)) out.unshift({ key: 'pair', pair: x.a + '_' + x.b, id: other, good: true }); }
    return { speed: me.v, lines: out };
  }

  // ---------- One turn ----------
  function resolve(s0, plan) {
    const { speed = 'steady', borrow = 0, extra: more = 0, builds = [], laws = s0.laws } = plan;
    const changed = eco.maxLaws && [...laws.filter((l) => !s0.laws.includes(l)), ...s0.laws.filter((l) => !laws.includes(l))].length;
    let trial = copy(s0), spent = 0;
    for (const { id, at, up } of builds) {
      if (up) { if (!canUp(trial, id, at)) throw new Error('Not allowed: better ' + id); spent += upCost(trial, id); trial.built = trial.built.map((b) => (b.id === id && b.at === at ? { ...b, up: true } : b)); continue; }
      if (blocked({ ...trial, built: trial.built }, id, at)) throw new Error('Not allowed: ' + id + ' ' + at);
      spent += costOf(trial, id);
      trial.built.push({ id, at, from: s0.turn + PROJECTS[id].delay, isNew: true });
      if (missing({ ...s0 }, id).length) throw new Error('Not allowed yet');
    }
    const s = withPlan(s0, { builds, laws }), before = { ...s.m }, landBefore = copyLand(s0.land);
    const dug = mine(s0, speed);
    s.ore -= dug.dig;
    s.debt += borrow;
    s.coins += borrow + dug.coins - spent - hireCost(more);
    if (s.coins < 0 || s.debt < 0 || laws.length > eco.maxLaws || more > eco.hire.most || builds.length + changed > crews(s0) + more) throw new Error('Not allowed');

    // why: every change of a number, with its cause. tale: what happened, where and in order.
    const why = [], tale = [], flags = {};
    const add = (metric, amount, cause) => { if (amount) why.push({ metric, amount, cause }); };
    const tell = (key, at = null, good = false, id = null) => { if (!tale.some((x) => x.key === key && x.at === at)) tale.push({ key, at, good, id }); };

    const evId = eventOf(s), ev = EVENTS[evId], spot = placeOf(s), answer = s.answer || solve(s, null), bill = [];
    const pay = (key, amount) => { if (amount) bill.push([key, amount]); };
    const list = live(s), run = running(s, list), pw = powerOf(s, list), on = (id) => run.some((b) => b.id === id);
    const opened = s.built.filter((b) => b.from === s.turn);

    // The country without you: mining, more young people, more paperwork.
    const pace = dug.dig / eco.mining[speed].dig;
    for (const k in eco.mining[speed].fx) add(k, eco.mining[speed].fx[k] * pace, 'mining');
    if (s.ore === 0 && s0.ore > 0) tell('oregone');
    for (const k in eco.drift) add(k, eco.drift[k] + extra(s, 'drift', k), 'drift');
    // Taxes grow with the country, and buildings cost money to keep open.
    pay('taxes', eco.taxes.base + eco.taxes.double * Math.log2(s.m.income / eco.start.income));
    pay('upkeep', -Math.floor(run.filter((b) => !PROJECTS[b.id].line).length * eco.upkeep));

    // Every building.
    const graze = Object.fromEntries(LANDS.map((r) => [r, []])), eat = (r, amount, cause) => { if (amount && graze[r]) graze[r].push([amount, cause]); };
    const herd = Object.fromEntries(LANDS.map((r) => [r, 0]));
    let covers = 0;
    for (const b of run) {
      const p = PROJECTS[b.id];
      for (const k in p.fx) add(k, p.fx[k] * (p.fx[k] > 0 ? b.strong : b.v), b.id);
      pay('business', (p.coins || 0) * b.strong);
      eat(b.at, p.graze, b.id);
      if (p.herd && b.at in herd && !(p.herd > 0 && laws.some((l) => eco.laws[l].stopHerds))) { herd[b.at] += p.herd; if (p.herd > 0) tell('goats', b.at, false, b.id); }
      if (p.covers) covers += b.id === 'heating' && pw.short(b.at) ? 0 : p.covers * (b.up ? eco.upgrade.strength : 1);
      if (b.id === 'heating' && pw.short(b.at)) tell('cold', b.at);
      for (const x of b.bad) tell('slow_' + x, b.at, false, b.id);
      if (p.big && b.from === s.turn) tell('big', b.at, true, b.id);
      if (p.weakInWinter && ev.winter) tell('dark', b.at);
    }
    for (const x of pairsIn(run)) { for (const k in x.fx) add(k, x.fx[k], 'pair'); pay('business', x.coins); eat(x.at, x.graze, 'pair'); covers += x.covers || 0; tell(`pair_${x.a}_${x.b}`, x.at, true); }
    for (const b of opened) for (const k in PROJECTS[b.id].once) add(k, PROJECTS[b.id].once[k], b.id);
    if (run.length && run.some((b) => PROJECTS[b.id].heavy && b.v >= 1)) tell('trains', run.find((b) => PROJECTS[b.id].heavy && b.v >= 1).at, true);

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
    const f = softened(s0) ? 0.5 : 1; flags.soft = f < 1;
    ev.parts.forEach((p, i) => {
      const got = !!answer.parts[i].by, fx = got ? p.hit : p.miss, k0 = got ? 1 : f;
      for (const k in fx) {
        const amount = fx[k] * k0;
        if (k === 'graze' || k === 'herd') for (const r of spot && spot !== CITY ? [spot] : LANDS) { if (k === 'herd') herd[r] += amount; else eat(r, amount, evId); }
        else if (k === 'coins') pay('problem', amount);
        else if (k === 'stoves') s.stoves += amount;
        else if (!['price', 'heavy'].includes(k)) add(k, amount, evId);
      }
    });
    s.tired = answer.used.filter((key) => !s.built.some((b) => b.up && b.id + '@' + b.at === key));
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

    if (s.debt > eco.tooMuchDebt) { pay('interest', -eco.tooMuchDebtCoins); add('growth', -eco.tooMuchDebtGrowth, 'debt'); tell('debt'); }
    pay('interest', -Math.ceil(s.debt * eco.interest));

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

    let promise = null;
    if (s.turn === eco.promiseTurn && s.promise) {
      const deal = eco.promise[s.promise.size];
      s.promiseKept = promise = s.m[s.promise.metric] >= deal.goals[s.promise.metric];
      if (promise) pay('promise', deal.reward);
      s.m.delivery = clamp(s.m.delivery + (promise ? 5 : -10), 0, 100);
    }
    // Money that can't be paid becomes more debt, so a bad year is never a dead end.
    const coins = Math.round(sum(bill.map((x) => x[1])));
    s.coins += coins;
    let forced = 0;
    if (s.coins < 0) { forced = -s.coins; s.debt += forced; s.coins = 0; }

    const newLinks = [...new Set(tale.map((x) => x.key))].filter((k) => !s.links.includes(k));
    s.links.push(...newLinks);
    s.level = {};
    for (const b of list) s.level[b.id] = (s.level[b.id] || 0) + 1;
    const report = { turn: s.turn, event: evId, spot, answer, builds, speed, dug, opened: opened.map((b) => b.id), why, tale, newLinks, flags,
      before, after: { ...s.m }, landBefore, rate, coins, bill, forced, promise };
    s.history.push({ turn: s.turn, choice: s.eventChoice, plan: { speed, borrow, extra: more, builds, laws }, before, after: { ...s.m } });
    s.turn += 1;
    s.eventChoice = s.answer = null;
    return { state: s, report };
  }

  // Which way a number went. "Same" means it moved less than 1.5 points.
  const direction = (r, k) => {
    const d = r.after[k] - r.before[k];
    return d > 1.5 ? 'up' : d < -1.5 ? 'down' : 'same';
  };
  // The number the player predicts this turn, or null: predicting every turn gets boring.
  const ASK = [1, 3, 5, 6];
  function question(s) {
    const i = eco.objectives ? -1 : ASK.indexOf(s.turn), list = ['air', 'jobs', 'grass', 'variety'];
    return i < 0 ? null : list[(i + Math.floor(random(s.seed + 77)() * list.length)) % list.length];
  }

  // Detective turn: pick a number that fell, its true main cause, and two wrong suspects
  // that did not push it down in the model.
  function detective(s, r) {
    if (eco.objectives) return null;
    const pools = {
      air: ['drift', 'copper', 'tourism', 'wind', 'schools', 'pasture'],
      jobs: ['drift', 'crash', 'dzud', 'wind', 'schools', 'tourism', 'solar'],
      grass: ['drift', 'cashmere', 'video', 'drought', 'wind', 'schools', 'solar'],
    };
    const fell = Object.keys(pools).map((k) => [k, r.after[k] - r.before[k]])
      .filter((x) => x[1] < -1.5).sort((a, b) => a[1] - b[1]);
    const rnd = random(s.seed + 500 + r.turn);
    for (const [metric] of fell) {
      const by = {};
      r.why.filter((w) => w.metric === metric).forEach((w) => { by[w.cause] = (by[w.cause] || 0) + w.amount; });
      const sorted = Object.entries(by).sort((a, b) => a[1] - b[1]);
      const [cause, amount] = sorted[0];
      if (!pools[metric].includes(cause)) continue;
      if (sorted[1] && sorted[1][1] < amount * 0.8) continue; // too close to call
      const wrong = pools[metric].filter((c) => c !== cause && PROJECTS[c] && (by[c] || 0) >= 0).sort(() => rnd() - 0.5).slice(0, 2);
      if (wrong.length < 2) continue;
      return { metric, cause, suspects: [cause, ...wrong].sort(() => rnd() - 0.5) };
    }
    return null;
  }

  // ---------- The Vision 2050 mode: every objective, one by one ----------
  // For each objective: its conditions as they stand now, and whether all of them hold.
  function objectives(s) {
    const run = running(s, live(s), true), out = {};
    const works = (id) => run.filter((b) => b.id === id && b.v >= 0.9).length;
    const now = ([kind, id, n]) => {
      switch (kind) {
        case 'built': return { have: works(id), need: n, slow: run.some((b) => b.id === id && b.v < 0.9) };
        case 'metric': return { have: Math.round(s.m[id]), need: n };
        case 'max': return { have: Math.round(id === 'debt' ? s.debt : homesWithCoal(s, run)), need: n, less: true };
        case 'law': return { have: s.laws.includes(id) ? 1 : 0, need: 1 };
        case 'promise': return { have: s.promiseKept ? 1 : 0, need: 1, lost: s.promiseKept === false };
        case 'lines': return { have: run.filter((b) => b.id === id).length, need: n };
        case 'any': return { have: run.filter((b) => id.includes(b.id)).length, need: n };
        case 'kinds': return { have: id.filter((x) => run.some((b) => b.id === x && b.at === CITY)).length, need: n };
        case 'grass': return { have: LANDS.filter((r) => s.land[r].grass >= fac.healthy).length, need: id };
        default: return { have: s.ready, need: id };
      }
    };
    for (const goal in eco.objectives) for (const id in eco.objectives[goal]) {
      const parts = eco.objectives[goal][id].map((c) => { const x = now(c); return { kind: c[0], id: c[1], ...x, ok: x.less ? x.have <= x.need : x.have >= x.need }; });
      out[id] = { goal, id, parts, done: parts.every((x) => x.ok), part: sum(parts.map((x) => (x.ok ? 1 : x.less ? 0 : clamp(x.have / x.need, 0, 1)))) / parts.length };
    }
    return out;
  }
  const homesWithCoal = (s, run) => Math.max(0, s.stoves - sum(run.map((b) => (PROJECTS[b.id].covers || 0) * (b.up ? eco.upgrade.strength : 1))) - sum(pairsIn(run).map((x) => x.covers || 0)));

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
      values: (s.promiseKept ? g.values[s.promise.size] : 0) + g.values.culture * count('culture'),
      people: 100 * part(s.m.skills, g.people.skills),
      life: 100 * part(s.m.jobs, g.life.jobs),
      economy: g.economy.income * clamp(Math.log(s.m.income / eco.start.income) / Math.log(eco.incomeGoal / eco.start.income), 0, 1) +
        g.economy.varietyPoints * part(s.m.variety, g.economy.variety),
      governance: 100 * part(s.m.delivery, g.governance.delivery),
      green: 100 * part(s.m.grass, g.green.grass),
      safety: g.safety.ready * s.ready + g.safety.rescue * count('rescue'),
      // You only get points for people staying home once something is built there.
      regions: g.regions.busy * busy + Math.min(busy, home) * g.regions.home,
      city: 100 * part(s.m.air, g.city.air),
    };
    for (const k in out) out[k] = Math.round(Math.min(100, out[k]));
    return out;
  }
  // 0 to 1000: 100 for each goal and 100 for good thinking.
  function score(s) {
    if (eco.objectives) { // one point for each finished objective
      const all = Object.values(objectives(s)), done = all.filter((o) => o.done).length;
      return { total: done, country: done, climb: done + sum(all.map((o) => o.part)) * 0.3, of: all.length, debt: 0, think: 0, goals: goals(s) };
    }
    const list = goals(s), names = Object.keys(list), debt = Math.min(200, s.debt * 8);
    const country = Math.max(0, sum(Object.values(list)) - debt);
    names.sort((a, b) => list[b] - list[a]);
    return { total: country + s.think, country, debt, think: s.think, goals: list, best: names[0], worst: names.at(-1) };
  }

  // ---------- Looking back and searching ----------
  // Plays a turn from a wish: { choice, speed, borrow, extra, builds, laws }. choice: an answer to
  // the problem, or 0, 1, 2 for autoAnswer. Anything that isn't allowed is left out, so one early
  // change can be followed to 2050.
  function wish(s, t) {
    s = chooseEvent(s, typeof t.choice === 'object' && t.choice ? allowed(s, t.choice) : autoAnswer(s, t.choice));
    let teams = crews(s), laws = s.laws;
    const borrow = Math.max(t.borrow || 0, -Math.min(s.debt, s.coins)), trial = { ...s, built: s.built.slice() }, builds = [];
    for (const l of t.laws || laws) if (!laws.includes(l) && teams && laws.length < eco.maxLaws) { laws = [...laws, l]; teams--; }
    let left = s.coins + borrow + mine(s, t.speed).coins, more = 0;
    for (const { id, at, up } of t.builds) {
      if (!teams && more < Math.min(t.extra || 0, eco.hire.most) && left > hireCost(more + 1) - hireCost(more)) { left -= hireCost(more + 1) - hireCost(more); more++; teams++; }
      if (!teams) break;
      if (up) {
        if (!canUp(trial, id, at) || upCost(trial, id) > left) continue;
        left -= upCost(trial, id); teams--; builds.push({ id, at, up });
        trial.built = trial.built.map((b) => (b.id === id && b.at === at ? { ...b, up } : b)); continue;
      }
      if (missing(s, id).length || blocked(trial, id, at) || costOf(trial, id) > left) continue;
      left -= costOf(trial, id); teams--;
      builds.push({ id, at }); trial.built.push({ id, at, from: s.turn + PROJECTS[id].delay, isNew: true });
    }
    return resolve(s, { speed: t.speed, borrow, extra: more, builds, laws });
  }
  function replay(seed, promise, turns, from) {
    let s = from;
    if (!s) { s = newGame(seed); s.promise = promise; }
    for (const t of turns) s = wish(s, t).state;
    return s;
  }
  const OPTIONS = Object.keys(PROJECTS).flatMap((id) => PLACES.filter((at) => fits(id, at)).map((at) => ({ id, at })));
  const UPS = OPTIONS.filter((x) => !free(x.id)).map((x) => ({ ...x, up: true }));
  const PROMISES = Object.keys(eco.promise).flatMap((size) => Object.keys(eco.promise[size].goals).map((metric) => ({ size, metric })));

  // Looks back at a finished game. keep: the project that helped most. change: the one
  // different decision that would have helped most.
  function lookBack(s) {
    const turns = s.history.map((h) => ({ choice: h.choice, ...h.plan })), real = score(s).country;
    const start = turns.map((_, i) => i).reduce((list, i) => [...list, i ? replay(0, null, [turns[i - 1]], list[i - 1]) : Object.assign(newGame(s.seed), { promise: s.promise })], []);
    const test = (t, edit) => replay(0, null, turns.slice(t).map((x, i) => (i ? x : { ...x, ...edit })), start[t]);
    let keep = null, change = null;
    const better = (after, info) => { const gain = score(after).country - real; if (gain > 0 && (!change || gain > change.gain)) change = { gain, ...info }; return gain; };
    turns.forEach((x, t) => {
      for (const choice of [0, 2]) better(test(t, { choice }), { turn: t, choice, event: s.order[t] });
      for (const speed in eco.mining) if (speed !== x.speed) better(test(t, { speed }), { turn: t, speed });
      for (const out of [...x.builds, null]) {
        const rest = x.builds.filter((b) => b !== out);
        if (out) {
          const gain = better(test(t, { builds: rest }), { turn: t, out });
          if (!keep || -gain > keep.loss) keep = { turn: t, ...out, loss: -gain };
        }
        for (const b of [...OPTIONS, ...UPS]) {
          if (t + PROJECTS[b.id].delay >= LAST || x.builds.some((y) => y.id === b.id && y.at === b.at)) continue;
          const after = test(t, { builds: [b, ...rest] }), did = after.history[t].plan.builds;
          if (did.length === rest.length + 1 && did.some((y) => y.id === b.id && !y.up === !b.up)) better(after, { turn: t, out, in: b });
        }
      }
    });
    return { keep: keep && keep.loss > 0 ? keep : null, change };
  }
  // A computer player for this exact game. It starts from random plans and keeps improving
  // them. Call step(n) a few times, then read best.
  function searcher(seed, options = OPTIONS, rnd = random(seed * 97 + 3)) {
    const MOST = eco.crews.at(-1)[1] + 1; // more wishes than crews, so there is always a next best
    const some = () => (rnd() < 0.15 ? any(UPS) : any(options)), any = (list) => list[Math.floor(rnd() * list.length)], speeds = Object.keys(eco.mining), lawIds = Object.keys(eco.laws);
    const turn = () => ({ choice: any([0, 1, 2, 2]), extra: any([0, 0, 1, 2]), borrow: any([0, 0, 0, 2, 4]), speed: any(speeds), builds: [some(), some(), some()], laws: rnd() < 0.3 ? [any(lawIds)] : [] });
    const out = { best: -1, state: null, restart, step };
    let plan, promise, now;
    function restart() { plan = Array.from({ length: LAST }, turn); promise = any(PROMISES); now = -1; }
    function step(n) {
      for (let i = 0; i < n; i++) {
        const next = plan.slice(), t = Math.floor(rnd() * LAST), kind = rnd();
        let vow = promise;
        if (kind < 0.58) {
          const builds = next[t].builds.slice();
          if (builds.length > 1 && rnd() < 0.3) builds.splice(Math.floor(rnd() * builds.length), 1);
          else if (builds.length < MOST) builds.splice(Math.floor(rnd() * (builds.length + 1)), 0, some()); else builds[Math.floor(rnd() * MOST)] = some();
          next[t] = { ...next[t], builds };
        } else if (kind < 0.7) { const u = Math.floor(rnd() * LAST); [next[t], next[u]] = [{ ...next[t], builds: next[u].builds }, { ...next[u], builds: next[t].builds }]; }
        else if (kind < 0.78) next[t] = { ...next[t], speed: any(speeds) };
        else if (kind < 0.84) next[t] = { ...next[t], choice: any([0, 1, 2]), extra: any([0, 1, 2]) };
        else if (kind < 0.91) next[t] = { ...next[t], borrow: any(eco.objectives ? [0, 2, 6, -4, -12, -99] : [0, 2, 4, 6]) };
        else if (kind < 0.97) next[t] = { ...next[t], laws: rnd() < 0.4 ? [] : eco.objectives ? [...new Set([...next[t].laws, any(lawIds)])] : [any(lawIds)] };
        else vow = any(PROMISES);
        const s = replay(seed, vow, next), v = score(s), c = v.country, up = v.climb || c;
        if (up >= now) { plan = next; promise = vow; now = up; }
        if (c > out.best) { out.best = c; out.state = s; }
      }
    }
    restart();
    return out;
  }

  return { METRICS, PROJECTS, EVENTS, PLACES, LANDS, CITY, LAST, YEARS, PROMISES, OPTIONS, UPS, eco, fac, regions, help, random, newGame, conditions, eventOf, total, live, has, fits, blocked,
    missing, inTime, slotsUsed, costOf, upCost, canUp, priceOf, hireCost, crews, mine, placeOf, helpers, tasks, solve, autoAnswer, softened, chooseEvent, withPlan, powerOf, running, pairsIn, reasons, leaving, ready, isReady, preview, resolve, free, objectives,
    direction, question, detective, goals, score, wish, replay, lookBack, searcher };
}
