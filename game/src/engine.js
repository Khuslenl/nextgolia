// THE GAME ENGINE. No text and no Mongolia facts live here, so another country can
// reuse it. It only does maths: the same seed and choices always give the same result.
function makeEngine(eco, fac) {
  const METRICS = ['income', 'jobs', 'air', 'skills', 'grass', 'variety'];
  const PROJECTS = { ...fac.projects, ...eco.projects };
  const EVENTS = { ...fac.events, ...eco.events };
  const LAST = eco.turns.length;
  const MAX_LEVEL = 2, MAX_PICKS = 3;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const PROMISES = { air: 55, jobs: 63, variety: 50 }; // rule: needed by the end of turn 3

  function random(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  function newGame(seed) {
    const r = random(seed);
    const order = Object.keys(EVENTS);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return {
      seed, turn: 0, order, promise: null, promiseKept: null,
      coins: eco.startCoins, debt: 0,
      m: { ...eco.start, ...fac.start },
      level: {}, building: [], links: [], think: 0, detectiveDone: false,
      eventChoice: null, coinsBeforeEvent: eco.startCoins, history: [],
    };
  }
  const copy = (s) => JSON.parse(JSON.stringify(s));
  const eventOf = (s) => s.order[s.turn];
  const total = (s, id) => (s.level[id] || 0) + s.building.filter((b) => b.id === id).length;

  // The projects on the table this turn: a random few of those that can still be finished.
  function offer(s) {
    const r = random(s.seed * 13 + s.turn * 101 + 5);
    return Object.keys(PROJECTS).map((id) => [r(), id])
      .filter(([, id]) => total(s, id) < MAX_LEVEL && s.turn + PROJECTS[id].delay < LAST)
      .sort((a, b) => a[0] - b[0]).slice(0, eco.offered).map((x) => x[1]);
  }

  function costOf(s, id) {
    return PROJECTS[id].cost + total(s, id) + (s.promiseKept === false ? eco.promise.extraCost : 0);
  }
  function canChoose(s, i) {
    return s.coins + (EVENTS[eventOf(s)].options[i].cash || 0) >= 0;
  }
  function chooseEvent(s0, i) {
    const s = copy(s0), o = EVENTS[eventOf(s)].options[i];
    s.coinsBeforeEvent = s.coins;
    s.coins += o.cash || 0;
    s.debt += o.debt || 0;
    s.eventChoice = i;
    return s;
  }

  // Power left over if everything finished were running. Includes a blackout this turn.
  function power(s, level = s.level) {
    let p = fac.sparePower;
    const e = EVENTS[eventOf(s)];
    for (const id in level) if (!(PROJECTS[id].weakInWinter && e && e.winter)) p += PROJECTS[id].power * level[id];
    if (e && e.power) p += e.power;
    return p;
  }
  // What will be running when this turn is resolved.
  function levelsAfter(s, picks) {
    const level = { ...s.level };
    for (const b of s.building) if (b.ready <= s.turn) level[b.id] = (level[b.id] || 0) + 1;
    for (const id of picks) if (!PROJECTS[id].delay) level[id] = (level[id] || 0) + 1;
    return level;
  }

  // Plays one turn. picks = project ids, borrow = coins borrowed (minus = paid back).
  function resolve(s0, picks, borrow = 0) {
    const s = copy(s0), before = { ...s.m };
    const spent = picks.reduce((a, id) => a + costOf(s0, id), 0);
    s.debt += borrow;
    s.coins += borrow - spent;
    if (s.coins < 0 || s.debt < 0 || picks.length > MAX_PICKS || picks.some((id) => !offer(s0).includes(id))) throw new Error('Not allowed');

    const opened = [];
    for (const id of picks) s.building.push({ id, ready: s.turn + PROJECTS[id].delay });
    s.building = s.building.filter((b) => {
      if (b.ready > s.turn) return true;
      s.level[b.id] = (s.level[b.id] || 0) + 1;
      opened.push(b.id);
      return false;
    });

    // Every change is written down with its cause. The results text, the links and the
    // detective turn all read this list, so they always tell the truth about the model.
    const why = [], found = [], flags = {};
    const add = (metric, amount, cause) => { if (amount) why.push({ metric, amount, cause }); };
    const link = (id) => { if (!found.includes(id)) found.push(id); };

    const evId = eventOf(s), ev = EVENTS[evId], opt = ev.options[s.eventChoice || 0];
    const shortage = power(s) < 0;
    const factoryLevels = Object.keys(s.level).filter((id) => PROJECTS[id].factory);

    add('growth', eco.miningGrowth[s.turn], 'mining');
    for (const k in eco.drift) add(k, eco.drift[k], 'drift');
    for (const k in fac.drift) add(k, fac.drift[k], 'drift');

    let coins = eco.miningCoins[Math.min(s.turn + 1, LAST - 1)];
    const rail = s.level.rail || 0;
    for (const id in s.level) {
      const p = PROJECTS[id], n = s.level[id];
      let good = n;
      if (p.sells && rail) { good *= 1 + eco.railBoost * rail; link('rail'); }
      if (p.sells && opt.boom && id !== 'copper') { good *= eco.boomPenalty; link('boom'); }
      if (id === 'tourism' && s.m.air < eco.tourismAir.bad) { good *= eco.tourismAir.factor; link('smog'); }
      if (id === 'meat' && evId === 'dzud') { good = 0; link('frozen'); }
      if (p.factory && shortage && !opt.factoriesFirst) { good *= fac.shortPowerSpeed; link('power'); flags.shortage = true; }
      for (const k in p.fx) {
        const sells = ['growth', 'jobs', 'variety'].includes(k);
        const cold = id === 'heating' && k === 'air' && shortage;
        if (cold) { link('cold'); flags.cold = true; }
        add(k, p.fx[k] * (cold ? n * fac.coldHomesAir : sells ? good : n), id);
      }
      if (p.weakInWinter && ev.winter) link('dark');
      coins += p.coins * good;
    }
    for (const id of opened) for (const k in PROJECTS[id].once) add(k, PROJECTS[id].once[k], id);
    if (s.level.cashmere) link('goats');
    add('growth', (s.m.skills - eco.start.skills) * eco.skillGrowth, 'skills');

    if (s.level.schools && s.m.jobs < eco.brainDrain.jobsBelow) {
      add('skills', eco.brainDrain.skills, 'leaving');
      add('growth', eco.brainDrain.growth, 'leaving');
      link('leaving');
    }

    // The event. Past choices change how hard it hits.
    let f = 1;
    if (evId === 'dzud') {
      if (before.grass >= ev.goodGrass) { f *= ev.softFactor; flags.softer = true; }
      if (s0.level.cashmere) { f *= ev.goatFactor; if (!flags.softer) flags.worse = true; }
      f *= opt.factor;
    }
    if (evId === 'crash') {
      if (before.variety >= ev.softVariety) { f *= 0.5; flags.softer = true; }
      if (s0.coinsBeforeEvent >= eco.startCoins + ev.softCoins) { f *= 0.6; flags.softer = true; }
      if (f === 1) flags.worse = true;
    }
    if (evId === 'video') {
      if (before.air < ev.needAir) { f = 0.4; flags.worse = true; link('smog'); }
      if (s.level.tourism) { f *= 1.5; flags.softer = true; }
    }
    if (evId === 'blackout') flags[shortage ? 'worse' : 'softer'] = true;
    for (const k of ['growth', 'jobs', 'air', 'skills', 'grass', 'variety']) {
      const base = (ev[k] || 0) * f;
      const own = (opt[k] || 0) * (evId === 'video' && k !== 'grass' ? f : 1);
      add(k, base + own, evId);
    }
    if (shortage) add('air', opt.shortAir, evId);
    coins += (ev.coins || 0) * f;

    if (s.debt > eco.tooMuchDebt) {
      coins -= eco.tooMuchDebtCoins;
      add('growth', -eco.tooMuchDebtGrowth, 'debt');
      link('debt');
    }
    const interest = Math.ceil(s.debt * eco.interest);
    coins = Math.round(coins) - interest;

    // Add it up. Getting from good to perfect is slower than getting from bad to good.
    const sum = (k) => why.filter((w) => w.metric === k).reduce((a, w) => a + w.amount, 0);
    const growth = sum('growth');
    s.m.income = Math.round(s.m.income * (1 + growth / 100));
    for (const k of METRICS) {
      if (k === 'income') continue;
      let d = sum(k);
      const room = k === 'jobs' ? (80 - s.m[k]) / 23 : (100 - s.m[k]) / 50;
      if (d > 0) d *= clamp(room, 0, 1);
      s.m[k] = clamp(s.m[k] + d, k === 'jobs' ? 35 : 0, k === 'jobs' ? 80 : 100);
    }

    const newLinks = found.filter((l) => !s.links.includes(l));
    s.links.push(...newLinks);
    let promise = null;
    if (s.turn === 2 && s.promise) {
      s.promiseKept = s.m[s.promise] >= PROMISES[s.promise];
      if (s.promiseKept) coins += eco.promise.reward;
      promise = s.promiseKept;
    }
    // Money that can't be paid becomes more debt, so a bad year is never a dead end.
    s.coins += coins;
    let forced = 0;
    if (s.coins < 0) { forced = -s.coins; s.debt += forced; s.coins = 0; }

    const report = { turn: s.turn, event: evId, choice: s.eventChoice, picks, opened, why, newLinks, flags,
      before, after: { ...s.m }, growth, coins, interest, forced, promise, shortage };
    s.history.push({ turn: s.turn, event: evId, choice: s.eventChoice, picks, borrow, before, after: { ...s.m } });
    s.turn += 1;
    s.eventChoice = null;
    return { state: s, report };
  }

  // Which way a number went. "Same" means it moved less than 1.5 points.
  const direction = (r, k) => {
    const d = r.after[k] - r.before[k];
    return d > 1.5 ? 'up' : d < -1.5 ? 'down' : 'same';
  };
  // The number the player predicts this turn: varied, and never the same twice in a row.
  function question(s) {
    const list = ['air', 'jobs', 'grass', 'variety'];
    const shift = Math.floor(random(s.seed + 77)() * list.length);
    return list[(s.turn + shift) % list.length];
  }

  // Detective turn: pick a number that fell, its true main cause, and two wrong suspects
  // that did not push it down in the model.
  function detective(s, r) {
    const pools = {
      air: ['drift', 'copper', 'tourism', 'wind', 'schools', 'pasture'],
      jobs: ['drift', 'crash', 'dzud', 'wind', 'schools', 'tourism', 'solar'],
      grass: ['drift', 'cashmere', 'dzud', 'video', 'wind', 'schools', 'solar'],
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
      const wrong = pools[metric].filter((c) => c !== cause && (by[c] || 0) >= 0 &&
        (PROJECTS[c] || c === 'drift') && c !== 'drift')
        .sort(() => rnd() - 0.5).slice(0, 2);
      if (wrong.length < 2) continue;
      return { metric, cause, suspects: [cause, ...wrong].sort(() => rnd() - 0.5) };
    }
    return null;
  }

  // Score, 0 to 1000: 900 for the country and 100 for thinking.
  function score(s) {
    const part = {
      income: clamp(Math.log(s.m.income / 9000) / Math.log(eco.incomeGoal / 9000), 0, 1),
      ...Object.fromEntries(Object.entries(eco.scale).map(([k, [low, high]]) => [k, clamp((s.m[k] - low) / (high - low), 0, 1)])),
    };
    const v = METRICS.map((k) => Math.max(0.04, part[k]));
    const balanced = Math.exp(v.reduce((a, x) => a + Math.log(x), 0) / v.length); // multiplied together
    const debt = Math.min(200, s.debt * 8);
    const country = Math.max(0, Math.round(900 * balanced - debt));
    const sorted = METRICS.slice().sort((a, b) => part[b] - part[a]);
    return { total: country + s.think, country, debt, think: s.think, part, best: sorted[0], worst: sorted[5] };
  }

  return { METRICS, PROJECTS, EVENTS, PROMISES, LAST, MAX_LEVEL, MAX_PICKS, eco, fac, random, newGame,
    eventOf, total, costOf, canChoose, chooseEvent, offer, power, levelsAfter, resolve, direction, question, detective, score };
}
