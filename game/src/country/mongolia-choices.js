// MONGOLIA: the people at the door. Looked after by both owners.
// Every turn, people come with an ordinary question about life in Mongolia. The player has time for a few of
// them. One answer to each question, and it holds until 2050. This is the heart of the game: building is one
// way to reach the 47 objectives, and these decisions are the other. Everything here is a game rule and made up.
// The words are in text-choices.js.
//
// A question: who (the picture), at (where the map flies to), from (the first turn it can come, counted in the long
// game of twelve turns), when (what must be true first: all of the list, or just one with any: true).
// An answer can have:
//   road     which of the six kinds of country it leads to (or a list, or nothing)
//   now      coins once. coins: coins every turn. fx: what it changes every turn
//   like     how a group of people feels about it, for good
//   later    [turns, changes], what comes back years after. ok: only if this is true, otherwise the changes in no
//   holds    dangers of a problem that this answer takes care of by itself: { problem: [0, 1 or 2] }
//   does     objectives this answer can finish without building: { objective: what else must be true in 2050 }
//   graze (all grassland), covers (homes that stop burning coal), stoves (once), power, crew, hours, lean,
//   cheap { project: coins less }, boost { project: times }, stay (nobody has to leave the countryside),
//   calm (unhappy people don't slow the country down), rest (numbers that stop falling by themselves),
//   talk (asking for better terms always works), sells (the world always buys as usual or more)
const CHOICES = {
  shown: 5, // rule: how many people can wait at the door at the same time

  // The six kinds of country. Three answers of one kind change the rules, six change them again.
  steps: [3, 6],
  roads: {
    nomad: [{ stay: true, graze: 1 }, { coins: 1, graze: 0.5, boost: { tourism: 1.3, meat: 1.3, cashmere: 1.3, pasture: 1.3, brand: 1.2 }, does: { nomad: [['grass', 2]] } }],
    maker: [{ fx: { growth: 1.2, variety: 0.6 } }, { crew: 1, coins: 1.5 }],
    care:  [{ calm: true }, { rest: ['jobs', 'skills'], like: { families: 5, young: 4 } }],
    fair:  [{ crew: 1 }, { hours: 1, fx: { delivery: 1 } }],
    open:  [{ talk: true, fx: { growth: 0.8 } }, { sells: true, coins: 1.5, fx: { variety: 0.6 } }],
    green: [{ covers: 2, graze: 0.8 }, { power: 3, fx: { air: 1 }, does: { nature2: [['metric', 'air', 58]] } }],
  },

  asks: {
    // ---------- Children and schools ----------
    dorm: { who: 'mother', at: 'west', from: 0, ways: {
      a: { road: 'care', coins: -0.7, fx: { skills: 0.8 }, like: { herders: 3, families: 2 }, later: [3, { skills: 3 }], does: { education: [['metric', 'skills', 70]] } },
      b: { road: 'nomad', coins: -0.4, fx: { skills: 0.5, jobs: 0.3 }, like: { herders: 8 }, does: { nomad: [['road', 'nomad', 3]] } },
      c: { road: 'maker', fx: { skills: 0.6 }, like: { young: 3 }, later: [2, { skills: 2 }], ok: ['line', 'grid', 'west'], no: { skills: -2 }, does: { digital: [['metric', 'skills', 66]] } } } },
    bichig: { who: 'grandma', at: 'center', from: 0, ways: {
      a: { road: 'nomad', fx: { skills: -0.2 }, like: { herders: 3, families: 2 }, later: [3, { skills: 3, variety: 1 }], does: { script: [] } },
      b: { road: 'maker', fx: { variety: 0.4 }, like: { young: 4 }, does: { script: [['metric', 'skills', 68]] } },
      c: { road: 'open', fx: { skills: 0.6, growth: 0.4 }, like: { young: 3, herders: -3 }, later: [4, { skills: -2 }], does: { world: [['metric', 'skills', 70]] } } } },
    teacher: { who: 'teacher', at: 'north', from: 1, ways: {
      a: { road: 'care', coins: -1, fx: { skills: 1.1 }, like: { families: 4 }, holds: { strike: [1] }, does: { education: [['metric', 'skills', 70]] } },
      b: { road: 'maker', coins: -0.5, fx: { skills: 1 }, like: { families: -3, young: 2 }, later: [3, { skills: -2 }], does: { science: [['metric', 'skills', 74]] } },
      c: { road: 'fair', fx: { delivery: 0.6, skills: 0.4 }, like: { families: 3 }, does: { rights: [['metric', 'delivery', 60]] } } } },
    baby: { who: 'couple', at: 'city', from: 0, ways: {
      a: { road: 'care', coins: -1, fx: { jobs: 0.9 }, like: { families: 6 }, does: { family: [] } },
      b: { road: 'nomad', coins: -0.5, fx: { jobs: 0.4 }, like: { herders: 3, families: 3 }, does: { family: [['metric', 'jobs', 58]] } },
      c: { road: 'maker', fx: { jobs: 0.6, growth: 0.5 }, like: { business: -4, young: 3 }, does: { family: [['metric', 'jobs', 62]] } } } },
    jockey: { who: 'father', at: 'center', from: 1, ways: {
      a: { road: 'care', fx: { delivery: 0.2 }, like: { herders: -4, families: 5 }, does: { rights: [] } },
      b: { road: 'nomad', coins: -0.2, fx: { variety: 0.3 }, like: { herders: 5 }, does: { pride: [] } },
      c: { road: 'open', coins: 0.7, like: { young: 3, herders: -3 }, does: { travel: [['metric', 'variety', 50]] } } } },
    ramp: { who: 'father', at: 'city', from: 2, ways: {
      a: { road: 'care', coins: -0.5, like: { families: 4 }, does: { citizens: [] } },
      b: { road: 'fair', fx: { delivery: 0.4 }, like: { business: -4, families: 2 }, does: { rights: [] } },
      c: { road: 'maker', fx: { variety: 0.3 }, like: { young: 2 }, does: { citizens: [['metric', 'skills', 66]] } } } },
    khoomii: { who: 'artist', at: 'west', from: 2, ways: {
      a: { road: 'nomad', coins: -0.6, fx: { jobs: 0.3 }, like: { herders: 4 }, does: { pride: [] } },
      b: { road: 'open', coins: 0.6, fx: { variety: 0.4 }, like: { young: 2 }, does: { travel: [['metric', 'variety', 46]] } },
      c: { road: 'care', coins: -0.4, fx: { skills: 0.6 }, like: { families: 3 }, does: { study: [['metric', 'skills', 68]] } } } },

    // ---------- Health and home ----------
    doctor: { who: 'doctor', at: 'east', from: 0, ways: {
      a: { road: 'nomad', coins: -0.6, fx: { jobs: 0.3, skills: 0.2 }, like: { herders: 7 }, holds: { measles: [2] }, does: { health: [] } },
      b: { road: 'care', now: -3, fx: { skills: 0.4 }, like: { families: 6, herders: -4 }, holds: { measles: [0] }, does: { genes: [] } },
      c: { road: 'open', coins: -0.4, fx: { skills: 0.4 }, lean: { third: 0.5 }, later: [3, { skills: 3 }], ok: ['m', 'skills', 65], no: { coins: -2 }, does: { health: [['metric', 'skills', 68]] } } } },
    birth: { who: 'mother', at: 'south', from: 3, ways: {
      a: { road: 'care', coins: -0.4, like: { herders: 4 }, does: { genes: [] } },
      b: { road: 'open', coins: -0.5, fx: { skills: 0.4 }, lean: { third: 0.5 }, does: { genes: [] } },
      c: { road: 'nomad', fx: { jobs: 0.3 }, like: { herders: 6 }, does: { genes: [['metric', 'skills', 66]] } } } },
    payday: { who: 'shop', at: 'north', from: 2, ways: {
      a: { road: 'nomad', fx: { delivery: 0.4 }, like: { herders: 3, business: -2 }, does: { active: [['metric', 'jobs', 60]] } },
      b: { road: 'care', coins: -0.7, fx: { skills: 0.3, jobs: 0.3 }, like: { young: 6 }, does: { active: [] } },
      c: { road: 'fair', coins: 0.8, like: { business: -5, families: 2 }, does: { health: [['metric', 'delivery', 55]] } } } },
    stove: { who: 'father', at: 'city', from: 0, ways: {
      a: { road: 'care', coins: -0.6, covers: 2, like: { families: 5 }, does: { cityrule: [] } },
      b: { road: 'maker', now: -2, covers: 2, fx: { growth: 0.8 }, like: { young: 3 }, does: { housing: [] } },
      c: { road: 'green', coins: -0.4, covers: 3, power: -1, like: { families: 6 }, does: { cityrule: [['max', 'stoves', 5]], nature2: [['metric', 'air', 60]] } } } },
    flat: { who: 'couple', at: 'city', from: 2, ways: {
      a: { road: 'care', coins: -0.9, covers: 1, like: { young: 6 }, does: { housing: [] } },
      b: { road: 'maker', fx: { growth: 0.8 }, like: { young: 4, business: 3 }, later: [3, { coins: -3 }], does: { housing: [['metric', 'jobs', 60]] } },
      c: { road: 'nomad', coins: -0.4, covers: 1, like: { families: 4 }, does: { housing: [['max', 'stoves', 7]] } } } },
    pension: { who: 'elder', at: 'city', from: 3, ways: {
      a: { road: 'care', coins: -1, fx: { jobs: 0.3 }, like: { families: 5 }, does: { welfare: [] } },
      b: { road: 'maker', fx: { growth: 0.8 }, like: { young: 3, families: -3 }, does: { middle: [] } },
      c: { road: 'fair', coins: -0.6, like: { families: 4 }, later: [4, { skills: 2, growth: 1.5 }], does: { fund: [['max', 'debt', 4]] } } } },
    tomato: { who: 'mother', at: 'city', from: 1, ways: {
      a: { road: 'care', coins: -0.4, fx: { jobs: 0.5 }, like: { families: 4 }, holds: { prices: [0] }, does: { living: [] } },
      b: { road: 'maker', fx: { growth: 0.6, variety: 0.5 }, graze: -0.3, holds: { prices: [0] }, does: { farming: [] } },
      c: { road: 'nomad', fx: { variety: 0.4 }, like: { herders: 5 }, does: { living: [['metric', 'air', 48]] } } } },

    // ---------- The countryside ----------
    goats: { who: 'elder', at: 'south', from: 0, ways: {
      a: { road: 'nomad', graze: 1.2, like: { herders: 4 }, holds: { drought: [2] }, does: { farming: [['grass', 2]] } },
      b: { road: 'green', graze: 2, coins: 0.8, like: { herders: -8 }, does: { nature: [['grass', 3]] } },
      c: { road: 'maker', graze: 0.8, fx: { variety: 0.6, growth: 0.5 }, like: { business: 3 }, does: { brands: [['metric', 'variety', 60]] } } } },
    winter: { who: 'herder', at: 'west', from: 2, ways: {
      a: { road: 'nomad', coins: -0.4, like: { herders: 5 }, holds: { dzud: [0], drought: [1] }, does: { farming: [['metric', 'grass', 56]] } },
      b: { road: 'care', coins: -0.8, like: { herders: 4 }, holds: { fmd: [0], dzud: [0] }, does: { welfare: [['metric', 'jobs', 60]] } },
      c: { road: 'maker', fx: { growth: 0.6, jobs: 0.5 }, stoves: 1, like: { herders: -4 }, later: [2, { jobs: 2, growth: 1.5 }], ok: ['m', 'jobs', 58], no: { stoves: 2, jobs: -1 }, does: { work: [['metric', 'jobs', 63]] } } } },
    spring: { who: 'herder', at: 'east', from: 3, ways: {
      a: { road: 'nomad', graze: 0.5, like: { herders: 6, business: -5 }, does: { land: [] } },
      b: { road: 'maker', fx: { growth: 1 }, like: { business: 6, herders: -6 }, later: [3, { graze: -4 }], does: { land: [] } },
      c: { road: 'fair', coins: -0.4, fx: { delivery: 0.5 }, does: { land: [['metric', 'delivery', 52]] } } } },
    trucks: { who: 'herder', at: 'south', from: 1, ways: {
      a: { road: 'green', fx: { growth: -0.6, air: 0.3 }, graze: 0.6, cheap: { rail: 1 }, like: { herders: 6, business: -4 }, does: { infra: [['lines', 'rail', 1], ['lines', 'grid', 2]] } },
      b: { road: 'fair', coins: -0.8, like: { herders: 7 }, does: { benefit: [] } },
      c: { road: 'maker', coins: 1.4, fx: { growth: 1 }, graze: -1, like: { business: 5, herders: -8 } } } },
    goldriver: { who: 'child', at: 'north', from: 2, ways: {
      a: { road: 'green', coins: -0.6, like: { herders: 4, business: -3 }, holds: { river: [0] }, does: { water: [] } },
      b: { road: 'fair', fx: { delivery: 0.4 }, holds: { river: [2] }, does: { benefit: [] } },
      c: { road: 'care', fx: { jobs: 0.7 }, graze: -0.4, like: { families: 3 }, holds: { river: [1] }, does: { work: [['metric', 'jobs', 63]] } } } },
    leopard: { who: 'herder', at: 'west', from: 3, ways: {
      a: { road: 'green', coins: -0.4, like: { herders: 4 }, does: { nature: [] } },
      b: { road: 'nomad', coins: -0.5, fx: { jobs: 0.3 }, like: { herders: 6 }, does: { nature: [['grass', 2]] } },
      c: { road: 'maker', coins: 0.7, fx: { variety: 0.5 }, does: { travel: [['metric', 'variety', 48]] } } } },
    trees: { who: 'child', at: 'center', from: 1, ways: {
      a: { road: 'green', coins: -0.3, graze: 0.5, holds: { dust: [0] }, later: [3, { air: 3 }], does: { benefit: [['grass', 2]] } },
      b: { road: 'care', fx: { skills: 0.4 }, like: { young: 3 }, does: { living: [['metric', 'air', 48]] } },
      c: { road: 'open', coins: 0.8, lean: { third: 1 }, does: { carbon: [['max', 'stoves', 5]] } } } },
    kids11: { who: 'official', at: 'east', from: 5, ways: {
      a: { road: 'nomad', coins: -0.5, stay: true, like: { herders: 6 }, does: { nomad: [['grass', 2]] } },
      b: { road: 'fair', fx: { delivery: 0.4, growth: 0.5 }, like: { herders: -4 }, does: { towns: [] } },
      c: { road: 'maker', fx: { skills: 0.4 }, does: { education: [['metric', 'skills', 74]] } } } },
    snowroad: { who: 'driver', at: 'west', from: 2, ways: {
      a: { road: 'nomad', coins: -0.7, like: { herders: 5 }, holds: { dzud: [1] }, does: { infra: [['lines', 'rail', 1]] } },
      b: { road: 'open', coins: -0.5, fx: { variety: 0.4 }, holds: { thaw: [0] }, does: { infra: [['lines', 'grid', 2]] } },
      c: { road: 'maker', cheap: { rail: 1, grid: 1 }, like: { business: 4, herders: -2 }, does: { infra: [['lines', 'rail', 2]] } } } },

    // ---------- The city ----------
    traffic: { who: 'driver', at: 'city', from: 0, ways: {
      a: { road: 'green', fx: { air: 0.6 }, like: { business: -4, families: 3 }, does: { planning: [] } },
      b: { road: 'maker', coins: 1, fx: { air: 0.5 }, like: { families: -4 }, does: { planning: [['metric', 'air', 50]] } },
      c: { road: 'fair', coins: -0.8, fx: { jobs: 0.4 }, cheap: { satellite: 2 }, later: [2, { air: 3 }] } } },
    playground: { who: 'child', at: 'city', from: 1, ways: {
      a: { road: 'care', like: { families: 4, business: -4 }, does: { citizens: [] } },
      b: { road: 'maker', now: 5, fx: { growth: 0.5 }, like: { families: -6 }, later: [2, { delivery: -2, jobs: -1 }] },
      c: { road: 'fair', fx: { delivery: 0.5 }, like: { families: 3 }, does: { rights: [] } } } },
    newtown: { who: 'official', at: 'north', from: 0, when: [['chose', 'traffic', 'c', 2]], ways: {
      a: { road: 'maker', covers: 1, fx: { skills: 0.6, growth: 0.6 }, like: { young: 5 }, does: { towns: [], science: [['metric', 'skills', 70]] } },
      b: { road: 'care', coins: -0.4, covers: 2, like: { families: 5 }, does: { towns: [], housing: [] } },
      c: { road: 'green', covers: 1, fx: { air: 0.6 }, does: { towns: [], nature2: [['metric', 'air', 58]] } } } },

    // ---------- Work and money ----------
    kiosk: { who: 'shop', at: 'center', from: 1, ways: {
      a: { road: 'maker', coins: -0.7, fx: { jobs: 0.7, growth: 0.7 }, like: { business: 5, young: 3 }, does: { business: [] } },
      b: { road: 'fair', fx: { delivery: 0.8 }, like: { business: 4 }, does: { service: [['metric', 'delivery', 58]] } },
      c: { road: 'care', fx: { jobs: 0.4, growth: 0.4 }, like: { families: 3 }, does: { middle: [] } } } },
    copperyears: { who: 'boss', at: 'south', from: 3, ways: {
      a: { road: 'fair', coins: -1, holds: { crash: [0], boom: [2] }, later: [4, { coins: 7 }], does: { fund: [['max', 'debt', 3]] } },
      b: { road: 'care', coins: -0.8, like: { families: 8, young: 3 }, holds: { boom: [2] }, later: [2, { growth: -1.5 }] },
      c: { road: 'maker', fx: { growth: 1 }, cheap: { cashmere: 1, meat: 1, copper: 1, battery: 1, brand: 1, techpark: 1, coldtrain: 1 }, does: { finance: [['metric', 'variety', 50]] } } } },
    taxes: { who: 'student', at: 'city', from: 4, ways: {
      a: { road: 'care', coins: 1.6, like: { business: -8, families: 4 }, does: { middle: [['metric', 'jobs', 62]] } },
      b: { road: 'maker', coins: -0.6, fx: { growth: 1.5 }, like: { business: 8, families: -3 }, does: { business: [] } },
      c: { road: 'fair', coins: 1, fx: { delivery: 0.4 }, like: { business: -3 }, does: { honest: [['metric', 'delivery', 60]] } } } },
    label: { who: 'artist', at: 'north', from: 0, when: [['chose', 'goats', 'c', 2]], ways: {
      a: { road: 'nomad', coins: 0.5, fx: { variety: 0.9 }, like: { herders: 5 }, does: { brands: [] } },
      b: { road: 'maker', power: -1, fx: { growth: 1, jobs: 0.6, variety: 0.6 }, does: { brands: [['metric', 'variety', 55]] } },
      c: { road: 'open', coins: 1.5, lean: { third: 1 }, like: { business: 4 }, does: { trade: [['share', 42]] } } } },
    lorry: { who: 'driver', at: 'south', from: 2, ways: {
      a: { road: 'open', fx: { growth: 1, variety: 0.3 }, lean: { china: 0.5 }, holds: { border: [2] }, does: { trade: [] } },
      b: { road: 'maker', fx: { variety: 0.8, growth: -0.3 }, like: { business: 2 }, does: { sectors: [['metric', 'variety', 58]] } },
      c: { road: 'nomad', fx: { variety: 0.4, growth: -0.3 }, like: { herders: 4, families: 2 }, holds: { fuel: [0] }, does: { living: [['metric', 'variety', 45]] } } } },
    solarman: { who: 'worker', at: 'south', from: 3, ways: {
      a: { road: 'green', power: 2, fx: { growth: 0.3 }, holds: { blackout: [0] }, does: { carbon: [['max', 'stoves', 5]] } },
      b: { road: 'care', power: 1, coins: 0.3, like: { herders: 4 }, holds: { fuel: [1] }, does: { carbon: [['max', 'stoves', 4]] } },
      c: { road: 'maker', coins: 1.2, graze: -0.3, lean: { china: 1 }, does: { sectors: [['metric', 'variety', 60]] } } } },

    // ---------- Trust ----------
    teamoney: { who: 'driver', at: 'city', from: 1, ways: {
      a: { road: 'fair', coins: -0.8, fx: { delivery: 0.9 }, holds: { scandal: [0] }, does: { honest: [] } },
      b: { road: 'maker', fx: { delivery: 0.6 }, like: { business: 3 }, does: { digital: [] } },
      c: { road: 'open', fx: { delivery: 0.4 }, like: { families: 4 }, holds: { scandal: [1] }, later: [2, { delivery: 4 }], does: { honest: [['metric', 'delivery', 58]] } } } },
    judge: { who: 'official', at: 'city', from: 3, ways: {
      a: { road: 'fair', fx: { delivery: 0.8 }, does: { justice: [] } },
      b: { road: 'care', fx: { delivery: 0.4 }, like: { families: 4 }, does: { justice: [['metric', 'skills', 64]] } },
      c: { road: 'open', fx: { growth: 1 }, lean: { third: 1 }, like: { business: 6, families: -4 }, does: { trade: [['share', 42]] } } } },
    article: { who: 'student', at: 'city', from: 4, ways: {
      a: { road: 'fair', fx: { delivery: 0.5 }, like: { young: 5 }, holds: { scandal: [0] }, does: { rights: [] } },
      b: { road: 'open', fx: { delivery: 0.4 }, like: { families: 4 }, holds: { youth: [2] }, does: { structure: [['metric', 'delivery', 70]] } },
      c: { fx: { growth: 0.4 }, like: { business: 3, young: -6 }, later: [1, { delivery: -2 }] } } },
    square: { who: 'student', at: 'city', from: 0, when: [['chose', 'article', 'c', 1]], ways: {
      a: { road: 'fair', fx: { delivery: 0.7 }, like: { young: 6 }, does: { rights: [] } },
      b: { like: { young: -5 }, later: [1, { delivery: -5, skills: -2 }] } } },
    clerks: { who: 'official', at: 'east', from: 4, ways: {
      a: { road: 'fair', fx: { delivery: 1, jobs: -0.4 }, does: { structure: [['metric', 'delivery', 68]] } },
      b: { road: 'nomad', coins: -0.4, fx: { delivery: 0.4 }, like: { herders: 6 }, does: { service: [] } },
      c: { road: 'maker', fx: { delivery: 0.7, jobs: -0.2 }, like: { herders: -2, young: 2 }, does: { digital: [] } } } },
    hacker: { who: 'student', at: 'city', from: 5, ways: {
      a: { road: 'maker', fx: { skills: 0.4 }, like: { young: 3 }, holds: { cyber: [0] }, does: { info: [] } },
      b: { road: 'fair', fx: { delivery: 0.4, growth: -0.3 }, holds: { cyber: [1] }, does: { info: [] } },
      c: { road: 'nomad', like: { herders: 3 }, holds: { cyber: [2] }, does: { service: [['metric', 'delivery', 60]] } } } },

    // ---------- Young people and the world ----------
    suitcase: { who: 'student', at: 'city', from: 0, ways: {
      a: { road: 'open', coins: -0.7, like: { young: 6 }, later: [3, { skills: 4, growth: 3 }], ok: ['m', 'jobs', 58], no: { skills: -3 }, does: { world: [] } },
      b: { road: 'care', coins: -1, fx: { jobs: 0.9 }, like: { young: 4 }, holds: { youth: [0] }, does: { work: [['metric', 'jobs', 62]] } },
      c: { road: 'maker', coins: -0.5, fx: { growth: 0.8, variety: 0.6 }, like: { young: 5 }, does: { business: [] } } } },
    returned: { who: 'worker', at: 'city', from: 0, when: [['chose', 'suitcase', 'a', 3]], ways: {
      a: { road: 'care', fx: { skills: 1 }, does: { science: [['metric', 'skills', 70]] } },
      b: { road: 'maker', coins: -0.6, fx: { growth: 1, variety: 0.5 }, does: { science: [] } },
      c: { road: 'fair', fx: { delivery: 1 }, like: { business: 3 }, does: { structure: [['metric', 'delivery', 70]] } } } },
    failed: { who: 'student', at: 'city', from: 0, when: [['chose', 'suitcase', 'c', 2]], ways: {
      a: { road: 'care', fx: { growth: 0.8 }, like: { young: 5 }, does: { finance: [['metric', 'jobs', 60]] } },
      b: { road: 'maker', fx: { growth: 1 }, like: { business: 3 }, does: { finance: [] } },
      c: { road: 'fair', fx: { delivery: 0.5 }, does: { middle: [] } } } },
    film: { who: 'artist', at: 'center', from: 1, ways: {
      a: { road: 'nomad', coins: -0.6, fx: { variety: 0.4 }, like: { herders: 2, young: 2 }, does: { pride: [] } },
      b: { road: 'open', coins: 1, fx: { variety: 0.4 }, like: { herders: -3 }, does: { travel: [['metric', 'variety', 46]] } },
      c: { road: 'maker', coins: -0.5, fx: { variety: 0.7, jobs: 0.3 }, like: { young: 6 }, does: { pride: [['metric', 'skills', 66]] } } } },
    gamehit: { who: 'student', at: 'city', from: 0, any: true, when: [['chose', 'bichig', 'b', 2], ['chose', 'film', 'c', 2]], ways: {
      a: { road: 'maker', fx: { variety: 1, growth: 0.6 }, like: { young: 4 }, does: { brands: [] } },
      b: { road: 'open', now: 7, lean: { third: 0.5 }, like: { young: -3 } },
      c: { road: 'nomad', fx: { variety: 0.6 }, like: { herders: 3, young: 2 }, does: { pride: [], script: [] } } } },
    lab: { who: 'scientist', at: 'center', from: 3, ways: {
      a: { road: 'care', coins: -1, later: [4, { skills: 5, growth: 4, variety: 4 }], does: { study: [] } },
      b: { road: 'open', coins: -0.4, fx: { skills: 0.6 }, lean: { third: 1 }, does: { study: [] } },
      c: { road: 'maker', fx: { growth: 0.6, variety: 0.4 }, does: { science: [['metric', 'skills', 68]] } } } },
    soldier: { who: 'soldier', at: 'east', from: 4, ways: {
      a: { road: 'care', fx: { skills: 0.4, jobs: 0.3 }, like: { young: -4 }, does: { army: [] } },
      b: { road: 'maker', coins: -0.8, fx: { variety: 0.3 }, does: { army: [], info: [['metric', 'skills', 72]] } },
      c: { road: 'open', coins: 0.3, lean: { third: 0.8 }, like: { young: 3 }, does: { army: [] } } } },
    post: { who: 'mother', at: 'west', from: 5, ways: {
      a: { road: 'nomad', coins: -0.5, like: { herders: 5 }, does: { border: [] } },
      b: { road: 'maker', coins: -0.6, fx: { variety: 0.4 }, does: { border: [['metric', 'skills', 68]] } },
      c: { road: 'open', coins: 0.2, lean: { china: 0.5, russia: 0.5 }, does: { border: [['share', 42]] } } } },
    volunteer: { who: 'worker', at: 'north', from: 2, ways: {
      a: { road: 'nomad', coins: -0.3, like: { herders: 4 }, holds: { fire: [0], flood: [0] }, does: { public: [['ready', 2]] } },
      b: { road: 'maker', fx: { delivery: 0.3 }, holds: { dust: [1], fire: [1] }, does: { public: [['ready', 3]] } },
      c: { road: 'care', fx: { skills: 0.4 }, holds: { naadam: [2], flood: [1] }, does: { public: [['ready', 3]] } } } },

    // ---------- When two of your own decisions meet ----------
    quarrel: { who: 'herder', at: 'south', from: 0, when: [['chose', 'trucks', 'c', 2]], ways: {
      a: { road: 'green', coins: -1.2, graze: 1.5, like: { herders: 10, business: -5 }, does: { nature: [] } },
      b: { road: 'fair', coins: -0.8, fx: { delivery: 0.6 }, like: { herders: 6 }, does: { benefit: [] } },
      c: { road: 'care', now: -3, stoves: 1, fx: { jobs: 0.4 }, like: { herders: -3, families: 2 } } } },
    fatherson: { who: 'herder', at: 'east', from: 0, when: [['road', 'nomad', 3], ['road', 'maker', 3]], ways: {
      a: { road: ['nomad', 'maker'], coins: -0.6, graze: 0.8, fx: { variety: 0.8, growth: 0.8 }, does: { farming: [] } },
      b: { road: 'nomad', graze: 1.5, like: { herders: 6, young: -4 }, does: { nomad: [['grass', 2]] } },
      c: { road: 'maker', fx: { growth: 1.2 }, like: { young: 5, herders: -5 }, does: { sectors: [['metric', 'variety', 58]] } } } },
    secret: { who: 'boss', at: 'south', from: 0, when: [['road', 'fair', 3], ['road', 'open', 3]], ways: {
      a: { road: 'fair', coins: -0.5, fx: { delivery: 0.8 }, like: { families: 4 }, does: { honest: [], benefit: [] } },
      b: { road: 'open', coins: 2, like: { families: -5 }, later: [2, { delivery: -5 }], does: { trade: [['share', 42]] } },
      c: { road: ['fair', 'open'], coins: 0.8, fx: { delivery: 0.2 }, does: { benefit: [['metric', 'delivery', 60]] } } } },
    bill: { who: 'boss', at: 'city', from: 0, when: [['road', 'care', 4]], ways: {
      a: { road: 'care', coins: 1.8, like: { business: -7 }, does: { welfare: [] } },
      b: { road: 'maker', coins: 1.5, fx: { growth: 0.4 }, like: { families: -5 } },
      c: { road: 'fair', coins: 1, fx: { delivery: 0.5 }, like: { families: -2 }, does: { welfare: [] } } } },
    sacred: { who: 'elder', at: 'center', from: 0, when: [['road', 'green', 3], ['road', 'maker', 3]], ways: {
      a: { road: 'green', coins: -0.5, like: { herders: 6 }, does: { water: [], nature: [] } },
      b: { road: ['green', 'maker'], coins: 1, fx: { growth: 0.6 }, like: { herders: -3 }, does: { benefit: [] } },
      c: { road: 'nomad', graze: 0.5, like: { herders: 8 }, does: { rights: [], water: [] } } } },
    back: { who: 'couple', at: 'west', from: 0, when: [['road', 'nomad', 3], ['road', 'care', 3]], ways: {
      a: { road: 'nomad', now: -2, stoves: -1, like: { herders: 5 }, does: { nomad: [['grass', 2]] } },
      b: { road: 'care', stoves: -1, fx: { jobs: 0.4 }, like: { families: 4 }, does: { citizens: [] } },
      c: { road: 'green', coins: -0.6, graze: 1.5, stoves: -1, does: { benefit: [] } } } },
    never: { who: 'nomin', at: 'center', from: 9, ways: {
      a: { road: 'fair', fx: { delivery: 1.5 }, does: { smart: [['metric', 'delivery', 60]] } },
      b: { road: 'care', fx: { skills: 1, jobs: 1 }, like: { young: 5, families: 5 }, does: { smart: [['metric', 'skills', 72]] } },
      c: { road: 'green', graze: 2, like: { herders: 6 }, does: { smart: [['grass', 3]] } } } },
  },
};
