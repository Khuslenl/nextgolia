// MONGOLIA: difficulty levels, and the real years 2001 to 2024. Looked after by both owners.
// In the Real life level, 2027 to 2050 follows what really happened from 2001 to 2024: 24 years each.
// It is not a forecast. Nobody knows what 2027 to 2050 will bring. (rule)
const HISTORY = {
  from: 2001,
  // real: average copper price of each year, US dollars per tonne (source: pastcopper)
  copper: [1580, 1560, 1779, 2863, 3676, 6731, 7132, 6963, 5164, 7538, 8823, 7959, 7331, 6863, 5510, 4868, 6170, 6530, 6010, 6175, 9317, 8829, 8491, 9142],
  // real: how much Mongolia's economy grew each year, percent (source: pastgrowth)
  growth: [2.95, 4.73, 7, 10.63, 7.25, 8.56, 10.25, 8.9, -1.27, 6.37, 17.29, 12.32, 11.65, 7.89, 2.38, 1.49, 5.64, 7.74, 5.6, -4.56, 1.64, 5.03, 7.42, 5.12],
  // [year, the problem of the game that fits, name of its text and source]. Turns without one get a made-up problem.
  events: [[2001, 'dzud', 'zud2001'], [2004, 'boom', 'boom2004'], [2008, 'crash', 'crash2008'], [2010, 'dzud', 'zud2010'], [2013, 'dino', 'dino2013'],
    [2016, 'measles', 'measles2016'], [2020, 'border', 'border2020'], [2021, 'dust', 'dust2021'], [2022, 'prices', 'prices2022'], [2023, 'flood', 'flood2023']],
};

// What each level changes. All rule. Nothing here means the normal game.
// tested: how our simulated players do (game/README.md): the careful one in percent of the way, then the objectives of 47
// for one who knows the game well and for one in a first game.
// damage: how hard a problem hits. rise: how much more a plan asks for by 2050, in points. hope: how fast people expect more. coins, taxes: times the usual.
// room: how much can be spent before prices rise, times the usual.
// drift: how fast things get worse by themselves. heavy: from which share a partner starts making demands.
// hints: the screens show which plans would work. past: follow the real years. bigWait, bigCost: for projects that need a deal.
const LEVELS = {
  easy: { room: 1.4, tested: [76, 45, 34], hints: true, damage: 0.6, hope: 0.6, coins: 1.7, taxes: 1.6, drift: 0.8 },
  normal: { tested: [71, 44, 26], rise: 14 },
  hard: { room: 0.8, tested: [68, 42, 18], damage: 1.4, rise: 14, hope: 1.3, coins: 0.75, taxes: 0.75, drift: 1.2, heavy: -5 },
  real: { room: 0.75, tested: [73, 42, 18], coins: 0.65, taxes: 0.6, damage: 1.6, rise: 16, hope: 1.3, past: true, bigWait: 1, bigCost: 1 },
  impossible: { room: 0.6, tested: [65, 40, 15], damage: 1.7, rise: 18, hope: 1.5, coins: 0.7, taxes: 0.65, drift: 1.35, heavy: -8, bigCost: 1 },
};

// The rules of one level: [economics, world], changed as above.
function levelRules(eco, ties, level) {
  const x = LEVELS[level] || {}, out = { ...eco, level: x }, times = (v, k) => Math.round(v * k * 10) / 10;
  if (x.coins) out.startCoins = Math.round(eco.startCoins * x.coins);
  if (x.taxes) out.taxes = { ...eco.taxes, base: times(eco.taxes.base, x.taxes) };
  if (x.drift) out.drift = Object.fromEntries(Object.entries(eco.drift).map(([k, v]) => [k, v < 0 ? v * x.drift : v]));
  if (x.past) {
    const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length, all = mean(HISTORY.growth), used = [];
    const years = eco.turns.map((t) => [t.from, t.to].map((y) => y - eco.turns[0].from)), part = (list, [a, b]) => mean(list.slice(a, b + 1));
    out.past = years.map((y, i) => {
      const now = part(HISTORY.copper, y), before = i ? part(HISTORY.copper, years[i - 1]) : now, from = HISTORY.from + y[0], to = HISTORY.from + y[1];
      const hit = HISTORY.events.find((e) => e[0] >= from && e[0] <= to && !used.includes(e[2])); if (hit) used.push(hit[2]);
      // rule: half of the real change in the copper price, compared with the turn before, and 0.6 growth points for each percent above or below the average of the 24 years
      return { from, to, change: now / before - 1, price: Math.max(0.7, Math.min(1.5, 1 + (now / before - 1) / 2)), grew: part(HISTORY.growth, y), growth: (part(HISTORY.growth, y) - all) * 0.6, event: hit ? hit[1] : null, key: hit ? hit[2] : null };
    });
  }
  return [out, x.heavy ? { ...ties, heavy: ties.heavy + x.heavy } : ties];
}
