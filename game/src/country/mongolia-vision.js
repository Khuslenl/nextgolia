// MONGOLIA: the Vision 2050 mode. Looked after by both owners.
// The 9 goals and 47 objectives are the real ones, named as on the official site
// (https://vision2050.gov.mn/eng/index.html, read by a program on 2026-12-25). How the game
// checks each one is a game rule. Only the income line (38,359 US dollars) is an official number.
const VISION = {
  // Twelve turns of two years, and Nomin's age at the end of each one.
  turns: Array.from({ length: 12 }, (_, i) => ({ from: 2027 + i * 2, to: 2028 + i * 2, age: 11 + i * 2 })),
  startCoins: 20,
  rise: 1.6, dearer: { from: 6, more: 1 }, // rule: plans for problems ask for more in a longer game, and from the seventh turn (2039) those that cost coins cost one more
  ore: 60, // rule: twelve turns instead of eight, so the same mine is dug in more steps
  taxes: { base: 5, double: 2.8 }, // rule: the budget is bigger here, because there is much more to build
  // rule: four more turns than the short game, so each project moves the numbers a little less
  limits: { jobs: [73, 50], variety: [82, 110], skills: [90, 100], air: [100, 50], delivery: [100, 70] },
  drift: { growth: 3, jobs: -2.4, skills: -0.9, variety: 0.3, delivery: -2 },
  crews: [[0, 4], [50, 5], [70, 6], [85, 7]],
  maxLaws: 5,
  asks: { hours: 2, coins: 1, grow: { cost: 4, more: 1, strength: 1.6 } }, // rule: time for two people at the door each turn
  slots: { west: 6, north: 7, center: 9, east: 6, south: 6 }, // rule: more room than in the short game

  // program: a national project. It needs no place on the map and can be done once. All rule.
  projects: {
    hospital:  { where: ['west', 'north', 'center', 'east', 'south'], cost: 3, delay: 0, crew: 1, stay: true, fx: { jobs: 0.6, skills: 0.8 } },
    housing:   { where: ['center', 'north'], cost: 4, delay: 0, covers: 2, power: -1, fx: { growth: 1, jobs: 0.8 } },
    sports:    { where: ['west', 'north', 'center', 'east', 'south'], cost: 2, delay: 0, stay: true, fx: { skills: 0.4, jobs: 0.3 } },
    farm:      { where: ['north', 'center', 'east'], cost: 3, delay: 0, crew: 1, coins: 1, power: -1, fx: { growth: 1.5, jobs: 1, variety: 1.5 } },
    port:      { deal: ['pay', 'work'], where: ['east', 'south'], cost: 4, delay: 0, crew: 1, coins: 2, power: -1, heavy: true, fx: { growth: 3, jobs: 1, variety: 1.5 } },
    guard:     { where: ['west', 'east', 'south'], cost: 2, delay: 0, fx: { jobs: 0.5 } },
    reservoir: { where: ['north', 'west'], cost: 4, delay: 1, graze: 1, power: 1, fx: { jobs: 0.3 } },
    satellite: { big: true, where: ['north', 'south'], cost: 5, delay: 0, crew: 1, power: -1, covers: 2, needs: ['housing', 'rail'], fx: { growth: 3, jobs: 2, air: 0.6 } },
    script:    { program: true, cost: 2, delay: 0, fx: { skills: 0.4 } },
    research:  { program: true, cost: 2, delay: 0, fx: { skills: 0.6 } },
    diaspora:  { program: true, cost: 2, delay: 0, fx: { growth: 1, skills: 0.8 } },
    kinder:    { program: true, cost: 3, delay: 0, fx: { jobs: 1.4, skills: 0.6 } },
    startup:   { program: true, cost: 3, delay: 0, coins: 1, fx: { growth: 1.5, jobs: 1.5, variety: 1.5 } },
    loans:     { program: true, cost: 3, delay: 0, fx: { growth: 1, jobs: 0.8, variety: 0.8 } },
    exchange:  { program: true, cost: 4, delay: 0, coins: 1, fx: { growth: 2, variety: 0.8 } },
    fund:      { program: true, cost: 9, delay: 0, coins: 2, fx: {} },
    emongolia: { program: true, cost: 3, delay: 0, fx: { delivery: 4 } },
    civil:     { program: true, cost: 2, delay: 0, fx: { delivery: 3 } },
    justice:   { program: true, cost: 2, delay: 0, fx: { delivery: 1.5 } },
    cyber:     { program: true, cost: 3, delay: 0, needs: ['emongolia'], fx: { jobs: 0.4, variety: 0.4 } },
    restore:   { program: true, cost: 3, delay: 0, at: 'south', graze: 2, fx: { jobs: 0.5 } },
    buses:     { program: true, cost: 4, delay: 0, power: -1, fx: { air: 1.6, jobs: 0.4 } },
  },
  laws: {
    insurance: { coins: -1, fx: { jobs: 0.6, skills: 0.3 } },
    land:      { fx: { growth: -1, variety: 0.6 } },
    voice:     { fx: { delivery: 1.5, growth: -1 } },
  },

  // What the game checks for each objective. All of a line's conditions must hold in 2050.
  // built: it runs at full speed in n places. metric, max: a number is high or low enough.
  // law: active. lines: built everywhere it was missing. any: n of these projects in total.
  // share: no partner may have more of a say than this. kinds: n different ones in Ulaanbaatar. grass: healthy in n regions. ready: ready for n events.
  objectives: {
    values: { pride: [['built', 'culture', 2]], nomad: [['grass', 3]], script: [['built', 'script', 1]], study: [['built', 'research', 1]], world: [['built', 'diaspora', 1]] },
    people: { education: [['metric', 'skills', 78]], health: [['built', 'hospital', 1]], family: [['built', 'kinder', 1]], science: [['built', 'techpark', 1]],
      living: [['built', 'farm', 1], ['metric', 'air', 55]], work: [['metric', 'jobs', 67]], genes: [['built', 'hospital', 2]] },
    life: { welfare: [['law', 'insurance']], housing: [['built', 'housing', 1]], business: [['built', 'startup', 1]], middle: [['built', 'loans', 1]], active: [['built', 'sports', 1]], land: [['law', 'land']] },
    economy: { rich: [['metric', 'income', 38359], ['max', 'debt', 2]], sectors: [['metric', 'variety', 65]], finance: [['built', 'exchange', 1]], trade: [['built', 'port', 1], ['share', 40]], brands: [['built', 'brand', 1]], fund: [['built', 'fund', 1]] },
    governance: { smart: [['promise']], structure: [['metric', 'delivery', 80]], digital: [['built', 'emongolia', 1]], service: [['built', 'civil', 1]], rights: [['law', 'voice']], honest: [['law', 'open'], ['built', 'office', 1]] },
    green: { nature: [['built', 'park', 1]], benefit: [['built', 'restore', 1]], water: [['built', 'reservoir', 1], ['lines', 'water', 1]], carbon: [['any', ['wind', 'solar'], 3], ['max', 'stoves', 3]] },
    safety: { army: [['built', 'guard', 1]], border: [['built', 'guard', 2]], public: [['built', 'rescue', 2], ['ready', 2]], justice: [['built', 'justice', 1]], info: [['built', 'cyber', 1]] },
    regions: { infra: [['lines', 'rail', 2], ['lines', 'grid', 3]], travel: [['built', 'tourism', 2]], farming: [['built', 'pasture', 2], ['built', 'meat', 1]] },
    city: { citizens: [['kinds', ['culture', 'schools', 'hospital', 'sports'], 3]], nature2: [['metric', 'air', 65]], planning: [['built', 'buses', 1]], cityrule: [['law', 'coal']], towns: [['built', 'satellite', 1]] },
  },
};
// From Normal up the objectives ask for more, and from Hard up every project costs more. Easy stays as above. (all rule)
// also: next to the building, the result it stands for. The last three numbers are for Normal, for Hard and
// Real life, and for Impossible. more: the objectives that ask for a number ask for a higher one.
const HARDER = {
  also: {
    health:   ['metric', 'air', 70, 75, 78],            housing: ['metric', 'air', 70, 75, 78],
    science:  ['metric', 'skills', 82, 84, 85],         study:   ['metric', 'skills', 82, 84, 85],
    family:   ['metric', 'jobs', 70, 71, 72],
    business: ['metric', 'delivery', 80, 85, 90],       digital: ['metric', 'delivery', 80, 85, 90], service: ['metric', 'delivery', 85, 90, 93],
    middle:   ['metric', 'income', 25000, 28000, 30000], world:  ['metric', 'income', 25000, 28000, 30000],
    brands:   ['metric', 'variety', 72, 74, 76],
    finance:  ['max', 'debt', 6, 4, 3],                 fund:    ['max', 'debt', 4, 2, 1],
    nature:   ['grass', null, 4, 4, 4],                 benefit: ['grass', null, 3, 4, 4],
  },
  more: { education: [82, 84, 85], work: [71, 72, 72], sectors: [72, 75, 77], structure: [85, 90, 93], nature2: [75, 80, 83], nomad: [4, 4, 4] },
  cost: { hard: 1.25, real: 1.25, impossible: 1.25 }, // times the usual, for every project, factories and power plants too
};
function harder(objectives, level) {
  const n = { normal: 0, hard: 1, real: 1, impossible: 2 }[level]; if (n === undefined) return objectives;
  return Object.fromEntries(Object.entries(objectives).map(([goal, list]) => [goal, Object.fromEntries(Object.entries(list).map(([id, conds]) => {
    const x = HARDER.also[id], up = HARDER.more[id];
    if (up) return [id, [[...conds[0].slice(0, -1), up[n]]]];
    return [id, x ? [...conds, x[1] ? [x[0], x[1], x[2 + n]] : [x[0], x[2 + n]]] : conds];
  }))]));
}
const pricier = (projects, times) => (times ? Object.fromEntries(Object.entries(projects).map(([id, p]) => [id, { ...p, cost: p.cost * times }])) : projects);

// The rules of the Vision 2050 mode: the normal rules plus the ones above. Returns [economics, places, factories].
// old: a game that was saved before version 25 keeps the rules it began with.
const visionRules = (eco, regions, fac, level, old) => {
  const { slots, projects, laws, objectives, ...rest } = VISION, times = old ? 0 : HARDER.cost[level];
  return [{ ...eco, ...rest, objectives: old ? objectives : harder(objectives, level), projects: pricier({ ...eco.projects, ...projects }, times), laws: { ...eco.laws, ...laws } },
    Object.fromEntries(Object.entries(regions).map(([k, r]) => [k, { ...r, slots: slots[k] }])), { ...fac, projects: pricier(fac.projects, times) }];
};
