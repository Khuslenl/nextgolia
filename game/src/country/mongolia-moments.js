// MONGOLIA: the short moments between turns, the endings and the animals. Looked after by both owners.
// Everything here is a game rule and made up, except the animal facts (sources in mongolia-sources.js).
// The words are in text.js. A condition is written like the ones in mongolia-problems.js.
const MOMENTS = {
  // Which moment comes before which turn (0 is the first turn). One at a time, so the game stays easy.
  // phone: an urgent call. seat: a day as somebody else. The guided game has none.
  when: {
    learn: {},
    full: { 2: 'phone', 5: 'seat' },
    vision: { 3: 'phone', 6: 'seat', 9: 'phone' },
  },
  seconds: 15,

  // words: another line for the same scene, when something about the country makes the usual one untrue.
  // The urgent call. a and b both cost something. c is only there if the country is ready for it: that is
  // the reward for building ahead. later: [turns, what changes].
  calls: {
    storm:  { look: 'dzud', view: 'west', c: ['has', 'rescue'],
      ways: { a: { mood: { families: 6, herders: -6 } }, b: { mood: { herders: 6, families: -6 } }, c: { mood: { families: 6, herders: 6 } } } },
    boiler: { look: 'blackout', view: 'city', c: ['power', 3],
      ways: { a: { coins: -2, mood: { families: 5, business: -8 } }, b: { mood: { business: 4, families: -12 } }, c: { mood: { families: 5, business: 4 } } }, words: { b: [[['has', 'heating'], 'heat']] } },
    leak:   { look: 'flood', view: 'north', c: ['m', 'delivery', 55],
      ways: { a: { coins: -1, mood: { families: -3 } }, b: { later: [1, { delivery: -5, jobs: -1 }] }, c: { mood: { families: 6 }, m: { delivery: 1 } } } },
    hack:   { look: 'gray', view: 'city', c: ['has', 'schools', 'cyber'],
      ways: { a: { coins: -2, later: [1, { coins: -3 }] }, b: { mood: { families: -9 }, later: [1, { delivery: 3 }] }, c: { mood: { young: 7, families: 3 } } }, words: { c: [[['nohas', 'schools'], 'team']] } },
    studio: { look: 'boom', view: 'city', c: ['has', 'techpark', 'startup', 'office'],
      ways: { a: { coins: 5, mood: { young: -9 } }, b: { coins: -1, mood: { young: 5 }, later: [2, { variety: 3, growth: 2 }] }, c: { coins: 2, mood: { young: 5 }, later: [2, { variety: 3 }] } } },
    tomb:   { look: 'dust', view: 'south', c: ['has', 'culture'],
      ways: { a: { coins: -2, mood: { young: 5 }, later: [1, { variety: 2, growth: 1.5 }] }, b: { coins: 1, mood: { young: -7, families: -5 } }, c: { mood: { young: 6, families: 4 }, later: [1, { variety: 2, growth: 1.5 }] } } },
    well:   { look: 'drought', view: 'south', c: ['line', 'water', 'south'],
      ways: { a: { coins: -2, mood: { herders: 6 } }, b: { mood: { herders: -9 }, later: [1, { grazeSouth: 3 }] }, c: { mood: { herders: 8 } } } },
  },

  // Convince the room: before a big project starts, three people ask a question. The honest answer is the
  // best one. truth: what is really so, from the project, its place, its deal and the engine.
  room: {
    most: 1, right: 6, honest: 2, lie: -9, shy: -3,
    asks: {
      grass: { who: 'herders', truth: (p) => !(p.graze < 0 || p.herd > 0 || p.thirsty) },
      skills: { who: 'young', truth: (p) => (p.fx.skills || 0) >= 0.8 },
      jobs: { who: 'families', truth: (p, b) => p.fx.jobs >= 2 && !(b.who && b.who.work === 'abroad') },
      air: { who: 'families', truth: (p) => p.fx.air > 0 || p.covers > 0 },
      stay: { who: 'business', truth: (p, b) => !(b.who && b.who.pay === 'investor') },
      power: { who: 'business', truth: (p, b, spare) => spare >= 0 },
    },
  },

  // A day as somebody else. Three scenes that show what the player's own choices did, then one wish.
  // ok: when the scene is a good one. The best wish answers a scene that went badly.
  seats: {
    herder: { who: 'herders', view: 'worst', scenes: { grass: [['green']], winter: [['has', 'rescue', 'pasture', 'restore']], child: [['has', 'schools']] },
      words: { winter: [[['nohas', 'rescue'], 'grass'], [['nohas', 'pasture'], 'team']] } },
    worker: { who: 'families', view: 'city', scenes: { smoke: [['m', 'air', 50]], pay: [['m', 'jobs', 60]], home: [['has', 'heating', 'insulation', 'housing', 'greencity']] },
      words: { home: [[['nohas', 'heating', 'housing', 'greencity'], 'walls']] } },
  },
  wish: { needed: 9, nice: 3 },

  // Animals show up where the grass is better than at the start (every number is above the start). at: the spot on the map. if: when it shows up.
  animals: {
    leopard: { at: [112, 214], if: [['grassIn', 'west', 60]] },
    saiga:   { at: [206, 176], if: [['grassIn', 'west', 64]] },
    taimen:  { at: [330, 100], if: [['grassIn', 'north', 68]] },
    takhi:   { at: [436, 178], if: [['m', 'grass', 62]] },
    gazelle: { at: [706, 206], if: [['grassIn', 'east', 66]] },
    camel:   { at: [298, 346], if: [['grassIn', 'south', 54]] },
    bear:    { at: [252, 326], if: [['grassIn', 'south', 60]] },
  },

  // The endings. The first one that fits is the player's. x: part (0 to 1, how much of the goals), low, m,
  // built(ids) how many of these stand, left (how many regions lost people), herd, debt, share (biggest).
  endings: {
    vision:   (x) => x.part >= 0.7,
    trap:     (x) => x.debt >= 20,
    digging:  (x) => x.m.variety < 45 && x.fast >= 0.5,
    goats:    (x) => x.m.grass < 43 && x.herd > 1.1,
    fashion:  (x) => x.built(['cashmere']) >= 1 && x.built(['brand']) >= 1,
    battery:  (x) => x.built(['battery']) >= 1,
    wind:     (x) => x.built(['wind', 'solar']) >= 3 || x.built(['wind']) >= 2,
    sky:      (x) => x.m.air >= 66,
    green:    (x) => x.m.grass >= 60,
    travel:   (x) => x.built(['tourism', 'park']) >= 3 && x.part >= 0.3,
    brains:   (x) => x.m.skills >= 82 && x.m.jobs >= 67,
    friend:   (x) => x.share <= 30 && x.part >= 0.4,
    empty:    (x) => x.left >= 3 && x.part < 0.4,
    steady:   (x) => x.part >= 0.33,
    unfinished: () => true,
  },
};
