// MONGOLIA: the problems, and the ways to answer them. Looked after by both owners.
// Every number here is a game rule. The real facts shown next to a problem are in sources.js.
//
// A problem has three dangers. In a happy event they are three chances. The player picks two ways to
// answer before knowing the result, pays for both, and can't take them back.
//   parts: each danger does its damage (miss) unless a way stops it. A chance pays off (hit).
//   ways: stops: which dangers it takes care of (0, 1, 2), if it works.
//         if: what must be true in the country for it to work. All of a way's conditions must hold.
//         cost: coins, paid even if it fails. crew: work crews it keeps busy this turn.
//         side: what it changes at once. later: [turns, changes] that come back some years after.
//   clash: ways that ruin each other when they are picked together.
//
// Conditions: ['line', id, place?] a railway, power line or water supply there. ['has', ids...] one of
// them runs anywhere. ['here', ids...] one runs in this region. ['m', number, at least].
// ['law', id]. ['power', units to spare]. ['grass'] good grass in another region. ['green'] good
// grass here. ['debt', at most]. ['friend', partner] the partner trusts you.
const HELP = {
  // Later in the game a plan that needs a number needs more of it, times rise of the level (mongolia-history.js).
  // Jobs move less than the other numbers, so they rise less.
  rises: { delivery: 1, skills: 1, variety: 0.8, jobs: 0.4 },
  picks: 2,                // how many ways the player can choose
  solved: { delivery: 2 }, // when all three dangers are stopped

  // Neighbors that help each other when both run in the same region.
  pairs: [
    { a: 'tourism', b: 'culture', coins: 1, fx: { growth: 1.5 } },
    { a: 'tourism', b: 'park', coins: 1, fx: { growth: 2 } },
    { a: 'schools', b: 'techpark', fx: { growth: 3, skills: 1 } },
    { a: 'schools', b: 'cashmere', fx: { growth: 2, variety: 1 } },
    { a: 'pasture', b: 'meat', coins: 1, graze: 1 },
    { a: 'solar', b: 'cashmere', fx: { growth: 1.5, air: 0.5 } },
    { a: 'heating', b: 'insulation', covers: 1 },
    { a: 'wind', b: 'battery', coins: 1, fx: { growth: 2 } },
    { a: 'brand', b: 'culture', fx: { growth: 2, variety: 1 } },
    { a: 'reservoir', b: 'farm', coins: 1, fx: { growth: 1.5 } },
    { a: 'hospital', b: 'sports', fx: { skills: 0.8, jobs: 0.4 } },
    { a: 'port', b: 'coldtrain', coins: 1, fx: { growth: 2 } },
  ],

  // look: the sky and scenery. view: where the camera goes. at: regions where it can happen.
  // soft: with this number high enough, or with one of these projects running (has), the damage is halved.
  // mine: only while there is copper left. power, in a way: buys what the grid is short of this turn. good: a happy event. late: not in the
  // first turns. winter: no sun power. power, price, heavy: power units, copper price and speed of heavy goods.
  problems: {
    // A turn without a problem.
    calm: { look: 'gray', view: 'city', parts: [], ways: {}, clash: [] },
    dzud: { look: 'dzud', view: 'steppe', at: ['west', 'north', 'east'], winter: true, soft: ['grass', 55], late: 2, clash: [['train', 'move']],
      parts: [{ icon: 'food', miss: { growth: -4, jobs: -2, herd: -1.2 } }, { icon: 'transport', miss: { growth: -4, jobs: -1 } }, { icon: 'care', miss: { skills: -2, jobs: -1.5 } }],
      ways: {
        train: { cost: 3, stops: [0, 1], if: [['line', 'rail']] },
        buy: { cost: 2, stops: [0], if: [['has', 'meat', 'coldtrain']], side: { herd: -0.8 } },
        move: { cost: 0, stops: [0], if: [['grass']], side: { grazeAway: -5 } },
        plows: { cost: 1, crew: 1, stops: [1, 2], if: [['m', 'delivery', 48]] },
        sleds: { cost: 0, stops: [2], if: [['here', 'rescue', 'hospital', 'guard']] },
      } },
    blackout: { look: 'blackout', view: 'city', at: ['center'], winter: true, power: -2, soft: ['has', 'insulation', 'greencity'], late: 3, clash: [['turns', 'night']],
      parts: [{ icon: 'power', miss: { air: -5, growth: -1 } }, { icon: 'shelter', miss: { skills: -2.5, jobs: -0.5 } }, { icon: 'work', miss: { growth: -5, jobs: -1 } }],
      ways: {
        import: { cost: 3, stops: [0, 1], power: true, lean: { russia: 1 }, later: [1, { coins: -3 }] },
        turns: { cost: 0, stops: [0], if: [['m', 'delivery', 46]] },
        school: { cost: 1, stops: [1], side: { delivery: 1 } },
        spare: { cost: 1, stops: [0, 2], if: [['power', 1]] },
        night: { cost: 0, stops: [2], side: { jobs: -1.2 } },
      } },
    drought: { look: 'drought', view: 'drought', soft: ['grass', 55], late: 1, clash: [['import', 'sell']],
      parts: [{ icon: 'water', miss: { graze: -8 } }, { icon: 'food', miss: { growth: -4, herd: -0.6 } }, { icon: 'trust', miss: { jobs: -2, delivery: -3 } }],
      ways: {
        wells: { cost: 3, stops: [0, 2], later: [2, { graze: -7 }] },
        store: { cost: 0, stops: [1], if: [['has', 'pasture', 'farm']] },
        import: { cost: 2, stops: [1] },
        rules: { cost: 0, stops: [2], if: [['m', 'delivery', 52]] },
        sell: { cost: 0, stops: [0, 1], if: [['has', 'meat', 'coldtrain']], side: { herd: -0.8, growth: -1 } },
      } },
    border: { look: 'border', view: 'border', at: ['south', 'east'], soft: ['variety', 45], late: 1, clash: [['north', 'hold']],
      parts: [{ icon: 'transport', miss: { price: 0.4, heavy: 0.3, growth: -2 } }, { icon: 'buyers', miss: { growth: -4, variety: -1.5 } }, { icon: 'shelter', miss: { jobs: -2, delivery: -2 } }],
      ways: {
        north: { cost: 3, stops: [0, 1], if: [['line', 'rail']], lean: { russia: 1 } },
        talk: { cost: 1, stops: [0, 2], if: [['friend', 'china']] },
        camp: { cost: 2, stops: [2] },
        fly: { cost: 0, stops: [1], if: [['has', 'cashmere', 'brand']] },
        hold: { cost: 3, stops: [0], later: [1, { coins: 5 }] },
      } },
    crash: { mine: true, look: 'crash', view: 'mine', at: ['south'], price: 0.5, soft: ['variety', 45], late: 1, clash: [['roads', 'cut']],
      parts: [{ icon: 'buyers', miss: { growth: -7 } }, { icon: 'work', miss: { jobs: -4.5 } }, { icon: 'trust', miss: { delivery: -4, growth: -1.5 } }],
      ways: {
        teach: { cost: 2, stops: [1], if: [['has', 'schools']], side: { skills: 1, variety: 1 } },
        other: { cost: 1, stops: [0], if: [['m', 'variety', 40]] },
        safe: { cost: 0, stops: [2], if: [['debt', 4]] },
        roads: { cost: 1, crew: 1, stops: [0, 1], later: [1, { coins: -3 }] },
        cut: { cost: -1, stops: [2], side: { jobs: -2, skills: -1.5 }, mood: { families: -10 } },
      } },
    boom: { good: true, mine: true, look: 'boom', view: 'mine', at: ['south'], price: 1.5, clash: [['night', 'train']],
      parts: [{ icon: 'transport', hit: { coins: 3, growth: 2 } }, { icon: 'work', hit: { jobs: 1.5, growth: 2 }, miss: { variety: -2 } }, { icon: 'trust', hit: { delivery: 3, coins: 1 }, miss: { delivery: -3 } }],
      ways: {
        trains: { cost: 2, stops: [0] },
        night: { cost: 0, stops: [0], side: { ore: -4, grazeSouth: -3 } },
        save: { cost: 2, stops: [2], if: [['m', 'delivery', 50]], later: [2, { coins: 5 }] },
        train: { cost: 1, stops: [1], if: [['has', 'schools']], side: { skills: 0.5 } },
        list: { cost: 0, stops: [2], if: [['law', 'open']] },
      } },
    video: { good: true, look: 'video', view: 'camel', at: ['west', 'north'], clash: [['drive', 'gers']],
      parts: [{ icon: 'shelter', hit: { growth: 4, coins: 2 } }, { icon: 'transport', hit: { growth: 2, jobs: 1.5 }, miss: { graze: -4 } }, { icon: 'buyers', hit: { variety: 2.5, coins: 1 } }],
      ways: {
        gers: { cost: 0, stops: [0], if: [['green']] },
        camp: { cost: 1, stops: [0, 1], if: [['here', 'tourism', 'park']] },
        train: { cost: 1, stops: [1], if: [['line', 'rail']] },
        craft: { cost: 1, stops: [2], if: [['has', 'cashmere', 'brand', 'culture']] },
        drive: { cost: 0, stops: [1], side: { graze: -8 } },
      } },
    trend: { good: true, look: 'trend', view: 'trend', at: ['west', 'north'], clash: [['raw', 'mark']],
      parts: [{ icon: 'buyers', hit: { growth: 4, coins: 2 } }, { icon: 'work', hit: { jobs: 2, growth: 2 }, miss: { herd: 0.6 } }, { icon: 'trust', hit: { variety: 2.5 }, miss: { variety: -1 } }],
      ways: {
        shifts: { cost: 0, stops: [0, 1], if: [['has', 'cashmere']] },
        raw: { cost: 0, stops: [0], side: { herd: 0.9, variety: -2 } },
        mark: { cost: 0, stops: [2], if: [['m', 'delivery', 48]] },
        home: { cost: 2, stops: [1] },
        few: { cost: 1, stops: [0, 2], if: [['has', 'brand', 'culture']] },
      } },
    dust: { look: 'dust', view: 'south', at: ['south', 'east'], soft: ['grass', 55], clash: [],
      parts: [{ icon: 'care', miss: { skills: -2, jobs: -1 } }, { icon: 'transport', miss: { jobs: -2, growth: -2, herd: -0.5 } }, { icon: 'power', miss: { growth: -4, coins: -1 } }],
      ways: {
        alarm: { cost: 1, stops: [0, 1], if: [['line', 'grid']] },
        masks: { cost: 2, stops: [0] },
        search: { cost: 0, stops: [1], if: [['here', 'rescue', 'guard']] },
        local: { cost: 0, stops: [2], if: [['here', 'solar', 'wind']] },
        fix: { cost: 0, crew: 1, stops: [2] },
      } },
    flood: { look: 'flood', view: 'city', at: ['center'], clash: [['same', 'meadow']],
      parts: [{ icon: 'shelter', miss: { jobs: -2, stoves: 1 } }, { icon: 'water', miss: { skills: -2.5 } }, { icon: 'work', miss: { growth: -5, delivery: -2 } }],
      ways: {
        gers: { cost: 0, stops: [0], side: { stoves: 0.7 } },
        tanks: { cost: 2, stops: [1] },
        bridge: { cost: 0, crew: 1, stops: [2] },
        same: { cost: 2, stops: [0, 2], later: [2, { growth: -7, jobs: -3 }] },
        meadow: { cost: 2, stops: [1, 2], if: [['m', 'delivery', 48]] },
      } },
    fmd: { look: 'gray', view: 'steppe', at: ['west', 'north', 'east'], clash: [['stop', 'flee']],
      parts: [{ icon: 'care', miss: { growth: -4, herd: -0.6 } }, { icon: 'knowhow', miss: { jobs: -2, growth: -2 } }, { icon: 'trust', miss: { variety: -2, growth: -2 } }],
      ways: {
        stop: { cost: 0, stops: [1], if: [['m', 'delivery', 48]], side: { growth: -0.5 } },
        shots: { cost: 1, crew: 1, stops: [0, 1], if: [['m', 'skills', 63]] },
        flee: { cost: 0, stops: [0], later: [1, { growth: -4, herd: -0.6, jobs: -1 }] },
        cook: { cost: 0, stops: [2], if: [['has', 'meat', 'coldtrain']] },
        lab: { cost: 2, stops: [1, 2], if: [['has', 'schools', 'techpark', 'research']] },
      } },
    strike: { look: 'gray', view: 'city', at: ['center'], soft: ['delivery', 60], clash: [['order', 'plan'], ['order', 'budget']],
      parts: [{ icon: 'trust', miss: { delivery: -4 } }, { icon: 'work', miss: { jobs: -2.5, skills: -1 } }, { icon: 'care', miss: { skills: -2.5, jobs: -0.5 } }],
      ways: {
        raise: { cost: 2, stops: [0, 1], later: [1, { coins: -3 }] },
        budget: { cost: 0, stops: [0], if: [['law', 'open']] },
        plan: { cost: 1, stops: [0, 1], if: [['m', 'delivery', 52]] },
        army: { cost: 2, stops: [2] },
        order: { cost: 0, stops: [2], side: { skills: -1, delivery: -2 }, mood: { families: -12 } },
      } },
    measles: { look: 'gray', view: 'city', at: ['center'], soft: ['air', 55], clash: [['gyms', 'close']],
      parts: [{ icon: 'care', miss: { skills: -2.5 } }, { icon: 'knowhow', miss: { delivery: -2.5, skills: -1 } }, { icon: 'transport', miss: { jobs: -2, growth: -3 } }],
      ways: {
        gyms: { cost: 2, stops: [0] },
        elders: { cost: 0, stops: [1], if: [['has', 'culture', 'script', 'sports']] },
        fridge: { cost: 0, stops: [2], if: [['has', 'meat', 'coldtrain']] },
        doors: { cost: 0, crew: 1, stops: [1, 2], if: [['m', 'skills', 63]] },
        close: { cost: 0, stops: [0], side: { skills: -1.5 }, mood: { families: -8 } },
      } },
    youth: { look: 'gray', view: 'city', at: ['center'], soft: ['jobs', 60], clash: [['seat', 'lock']],
      parts: [{ icon: 'work', miss: { skills: -2, growth: -3 } }, { icon: 'knowhow', miss: { skills: -2.5 } }, { icon: 'trust', miss: { delivery: -3, jobs: -1 } }],
      ways: {
        back: { cost: 2, stops: [0], if: [['m', 'jobs', 59]], side: { skills: 1.5 } },
        course: { cost: 1, stops: [1], if: [['has', 'schools', 'techpark']] },
        seat: { cost: 0, stops: [2], if: [['m', 'delivery', 50]], mood: { young: 12 } },
        first: { cost: 1, stops: [0, 1], if: [['has', 'cashmere', 'copper', 'battery', 'meat']] },
        lock: { cost: 0, stops: [0], mood: { young: -20 }, later: [1, { skills: -2.5, delivery: -1.5 }] },
      } },
    fire: { look: 'fire', view: 'east', at: ['east', 'north'], soft: ['delivery', 60], clash: [['move', 'hay']],
      parts: [{ icon: 'water', miss: { graze: -14 } }, { icon: 'transport', miss: { jobs: -2, growth: -3 } }, { icon: 'food', miss: { herd: -0.8, growth: -3 } }],
      ways: {
        strip: { cost: 0, crew: 1, stops: [0], side: { graze: -2 } },
        planes: { cost: 4, stops: [0, 1] },
        burn: { cost: 0, stops: [0], if: [['here', 'rescue', 'guard']], side: { growth: 0.5 }, fail: { graze: -5 } },
        move: { cost: 1, stops: [1, 2], if: [['grass']], side: { grazeAway: -7 } },
        hay: { cost: 1, stops: [2], if: [['line', 'rail']] },
      } },
    cyber: { look: 'blackout', view: 'city', at: ['center'], soft: ['skills', 70], clash: [['pay', 'tell']],
      parts: [{ icon: 'knowhow', miss: { delivery: -4, growth: -1 } }, { icon: 'trust', miss: { delivery: -2, growth: -3 } }, { icon: 'transport', miss: { growth: -3, jobs: -1.5 } }],
      ways: {
        pay: { cost: 2, stops: [0, 2], later: [1, { delivery: -3, coins: -2 }] },
        paper: { cost: 0, crew: 1, stops: [0], side: { growth: -1 } },
        tell: { cost: 0, stops: [1], if: [['m', 'delivery', 46]] },
        vans: { cost: 3, stops: [2] },
        rebuild: { cost: 1, stops: [0, 1], if: [['m', 'skills', 65]] },
      } },
    fuel: { look: 'border', view: 'city', soft: ['has', 'refinery'], clash: [['far', 'cap']],
      parts: [{ icon: 'transport', miss: { growth: -5, jobs: -1.5 } }, { icon: 'power', miss: { growth: -3, jobs: -1 } }, { icon: 'trust', miss: { delivery: -4 } }],
      ways: {
        first: { cost: 0, stops: [0], side: { growth: -2 } },
        far: { cost: 4, stops: [0, 2], lean: { third: 1 } },
        sun: { cost: 0, stops: [1], if: [['has', 'solar', 'wind']] },
        app: { cost: 0, stops: [2], if: [['m', 'delivery', 50]] },
        cap: { cost: 0, stops: [2], later: [1, { growth: -5, jobs: -1 }] },
      } },
    scandal: { look: 'gray', view: 'city', at: ['center'], soft: ['delivery', 60], clash: [['quiet', 'court'], ['quiet', 'pages']],
      parts: [{ icon: 'trust', miss: { delivery: -5 } }, { icon: 'knowhow', miss: { delivery: -2, growth: -3 } }, { icon: 'work', miss: { jobs: -3, coins: -1 } }],
      ways: {
        court: { cost: 0, stops: [0], if: [['m', 'delivery', 48]] },
        pages: { cost: 0, stops: [0, 1], if: [['law', 'open']] },
        class: { cost: 1, stops: [1], if: [['has', 'schools', 'research']], side: { skills: 0.5 } },
        wages: { cost: 2, stops: [2] },
        quiet: { cost: 1, stops: [0, 2], later: [1, { delivery: -6 }] },
      } },
    river: { look: 'gray', view: 'north', at: ['north'], clash: [['chase', 'legal'], ['chase', 'hire']],
      parts: [{ icon: 'water', miss: { skills: -1.5, graze: -6 } }, { icon: 'work', miss: { jobs: -2.5, graze: -4 } }, { icon: 'knowhow', miss: { growth: -3, delivery: -2 } }],
      ways: {
        chase: { cost: 0, stops: [0], later: [1, { graze: -4, jobs: -1 }] },
        hire: { cost: 4, stops: [0, 1] },
        legal: { cost: 0, stops: [1], if: [['m', 'delivery', 48]], side: { coins: 1 } },
        test: { cost: 0, stops: [2], if: [['has', 'schools', 'research']], side: { skills: 0.5 } },
        truck: { cost: 0, stops: [0] },
      } },
    prices: { look: 'crash', view: 'city', soft: ['variety', 50], clash: [['rate', 'print']],
      parts: [{ icon: 'food', miss: { growth: -4, jobs: -1 } }, { icon: 'trust', miss: { delivery: -3, growth: -2 } }, { icon: 'work', miss: { jobs: -3, growth: -1 } }],
      ways: {
        freeze: { cost: 0, stops: [0], later: [1, { growth: -6, jobs: -2 }] },
        local: { cost: 0, stops: [0], if: [['has', 'meat', 'farm']] },
        rate: { cost: 1, stops: [1, 2], side: { growth: -6 }, mood: { business: -12 } },
        print: { cost: 0, stops: [2], later: [1, { growth: -3, delivery: -1.5 }] },
        card: { cost: 2, stops: [0, 2], if: [['m', 'delivery', 50]] },
      } },
    naadam: { good: true, look: 'video', view: 'city', at: ['center'], clash: [['fields', 'buses']],
      parts: [{ icon: 'food', hit: { coins: 2, growth: 2 } }, { icon: 'transport', hit: { growth: 3, jobs: 1 }, miss: { air: -2 } }, { icon: 'care', hit: { delivery: 3, skills: 1 }, miss: { delivery: -2 } }],
      ways: {
        fields: { cost: 2, crew: 1, stops: [1, 2] },
        buses: { cost: 0, stops: [1], if: [['m', 'delivery', 50]] },
        khuushuur: { cost: 0, stops: [0], if: [['has', 'meat', 'farm']], side: { jobs: 0.5 } },
        tents: { cost: 1, stops: [2], if: [['has', 'schools', 'rescue', 'hospital']] },
        sponsor: { cost: -1, stops: [0], side: { delivery: -4 }, mood: { families: -8 } },
      } },
    data: { good: true, look: 'boom', view: 'north', at: ['north', 'center'], clash: [['same', 'gift']],
      parts: [{ icon: 'power', hit: { growth: 4, coins: 2 } }, { icon: 'knowhow', hit: { jobs: 2, skills: 1 } }, { icon: 'trust', hit: { variety: 2.5, delivery: 1 } }],
      ways: {
        power: { cost: 0, stops: [0], if: [['power', 2]] },
        heat: { cost: 1, stops: [0, 2], if: [['has', 'heating', 'greencity']], side: { stoves: -0.7 } },
        engineers: { cost: 2, stops: [1], if: [['m', 'skills', 65]] },
        same: { cost: 0, stops: [2], if: [['m', 'delivery', 55]] },
        gift: { cost: 0, stops: [2], later: [1, { coins: -4 }] },
      } },
    dino: { good: true, look: 'video', view: 'south', at: ['south'], clash: [['sell', 'lend'], ['sell', 'museum']],
      parts: [{ icon: 'knowhow', hit: { skills: 2.5, variety: 1 } }, { icon: 'transport', hit: { growth: 2, coins: 1 } }, { icon: 'buyers', hit: { variety: 2, growth: 2, coins: 1 } }],
      ways: {
        experts: { cost: 2, stops: [0], lean: { third: 1 } },
        train: { cost: 1, stops: [1], if: [['line', 'rail']] },
        museum: { cost: 2, stops: [1, 2], if: [['here', 'tourism']] },
        lend: { cost: 0, stops: [2], if: [['m', 'delivery', 50]] },
        sell: { cost: -3, stops: [], side: { delivery: -5, skills: -1 }, mood: { families: -10, young: -10 } },
      } },
    thaw: { look: 'flood', view: 'north', at: ['north', 'west'], clash: [['gravel', 'map']],
      parts: [{ icon: 'transport', miss: { growth: -4, jobs: -1 } }, { icon: 'knowhow', miss: { delivery: -3, coins: -2 } }, { icon: 'shelter', miss: { jobs: -2, stoves: 1 } }],
      ways: {
        gravel: { cost: 1, stops: [0], later: [1, { growth: -4, coins: -1 }] },
        stones: { cost: 1, crew: 1, stops: [0, 1], if: [['m', 'skills', 64]] },
        map: { cost: 1, stops: [1], if: [['has', 'schools', 'research']] },
        gers: { cost: 1, stops: [2], side: { stoves: 1 } },
        ice: { cost: 0, stops: [0], later: [1, { jobs: -1, growth: -1.5 }] },
      } },
  },
};
