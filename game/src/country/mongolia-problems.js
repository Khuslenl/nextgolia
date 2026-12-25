// MONGOLIA: the problems, and who can help. Looked after by both owners.
// Every number here is a game rule. The real facts shown next to a problem are in sources.js.
//
// A problem has three parts. Each part needs one ability. The player sends helpers who have it:
// people and places Mongolia already has (basics), or anything the player built. A part nobody
// takes care of does its damage (miss). In a happy event, a part taken care of pays off (hit).
const HELP = {
  abilities: ['food', 'shelter', 'transport', 'power', 'water', 'care', 'knowhow', 'trust', 'work', 'buyers'],
  pay: 3,        // coins to solve a part with money. Each further part in the same turn costs 1 more.
  travel: 1,     // coins to send a helper to another region, free if both have a railway
  busySpeed: 0.5, // a building that helps works at half speed that turn, and its team rests the next
  solved: { delivery: 2 }, // when all three parts are taken care of
  ideaPoints: 20,          // thinking points for a clever idea

  // Helpers the country has from the start.
  basics: { herders: ['food', 'shelter'], oldrail: ['transport'], plant: ['power'], uni: ['knowhow'], miners: ['work'] },
  // What each project can do as a helper. "any" takes care of one part, whatever it needs.
  can: {
    rail: ['transport'], schools: ['knowhow'], tourism: ['shelter', 'buyers'], office: ['trust'], culture: ['shelter', 'trust'],
    techpark: ['knowhow', 'buyers'], brand: ['buyers', 'work'], coldtrain: ['transport', 'food'], grid: ['power'], water: ['water'],
    cashmere: ['work', 'shelter'], copper: ['work'], meat: ['food'], wind: ['power'], solar: ['power', 'water'], heating: ['shelter', 'care'],
    insulation: ['shelter', 'work'], pasture: ['food', 'water'], rescue: ['care', 'transport'], battery: ['power', 'buyers'], greencity: ['shelter', 'care'], park: ['water', 'buyers'],
    hospital: ['care'], housing: ['shelter'], sports: ['care', 'trust'], farm: ['food', 'work'], port: ['transport', 'buyers'], guard: ['transport', 'care'],
    reservoir: ['water', 'power'], satellite: ['shelter', 'work'], script: ['trust'], research: ['knowhow'], diaspora: ['knowhow', 'buyers'], kinder: ['care', 'work'],
    startup: ['work', 'knowhow'], loans: ['work'], exchange: ['buyers'], fund: ['any'], emongolia: ['trust', 'knowhow'], civil: ['trust'], justice: ['trust'],
    cyber: ['knowhow'], restore: ['water', 'work'], buses: ['transport'],
  },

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
  // soft: with this number high enough, the damage is halved. good: a happy event.
  // idea: helpers with a clever idea nobody expects, and the two parts it solves.
  // winter: no sun power. power, price, heavy: power units, copper price and speed of heavy goods.
  problems: {
    dzud: { look: 'dzud', view: 'steppe', at: ['west', 'north', 'east'], winter: true, soft: ['grass', 55], idea: [['cashmere'], [0, 2]], late: 2,
      parts: [{ need: 'food', miss: { growth: -4, jobs: -2, herd: -1.2 } }, { need: 'transport', miss: { growth: -4, jobs: -1 } }, { need: 'care', miss: { skills: -2, jobs: -1.5 } }] },
    blackout: { look: 'blackout', view: 'city', at: ['center'], winter: true, power: -2, soft: ['air', 55], idea: [['oldrail', 'rail'], [0, 2]], late: 3,
      parts: [{ need: 'power', miss: { air: -5, growth: -1 } }, { need: 'shelter', miss: { skills: -2.5, jobs: -0.5 } }, { need: 'work', miss: { growth: -5, jobs: -1 } }] },
    drought: { look: 'drought', view: 'drought', soft: ['grass', 55], idea: [['miners', 'copper'], [0, 1]], late: 1,
      parts: [{ need: 'water', miss: { graze: -8 } }, { need: 'food', miss: { growth: -4, herd: -0.6 } }, { need: 'trust', miss: { jobs: -2, delivery: -3 } }] },
    border: { look: 'border', view: 'border', at: ['south', 'east'], soft: ['variety', 45], idea: [['culture'], [1, 2]], late: 1,
      parts: [{ need: 'transport', miss: { price: 0.4, heavy: 0.3, growth: -2 } }, { need: 'buyers', miss: { growth: -4, variety: -1.5 } }, { need: 'shelter', miss: { jobs: -2, delivery: -2 } }] },
    crash: { look: 'crash', view: 'mine', at: ['south'], price: 0.5, soft: ['variety', 45], idea: [['tourism'], [0, 1]], late: 1,
      parts: [{ need: 'buyers', miss: { growth: -7 } }, { need: 'work', miss: { jobs: -4.5 } }, { need: 'trust', miss: { delivery: -4, growth: -1.5 } }] },
    boom: { good: true, look: 'boom', view: 'mine', at: ['south'], price: 1.5, idea: [['insulation'], [1, 2]],
      parts: [{ need: 'transport', hit: { coins: 3, growth: 2 } }, { need: 'work', hit: { jobs: 1.5, growth: 2 }, miss: { variety: -2 } }, { need: 'trust', hit: { delivery: 3, coins: 1 }, miss: { delivery: -3 } }] },
    video: { good: true, look: 'video', view: 'camel', at: ['west', 'north'], idea: [['uni', 'schools'], [1, 2]],
      parts: [{ need: 'shelter', hit: { growth: 4, coins: 2 } }, { need: 'transport', hit: { growth: 2, jobs: 1.5 }, miss: { graze: -4 } }, { need: 'buyers', hit: { variety: 2.5, coins: 1 } }] },
    trend: { good: true, look: 'trend', view: 'trend', at: ['west', 'north'], idea: [['pasture'], [0, 2]],
      parts: [{ need: 'buyers', hit: { growth: 4, coins: 2 } }, { need: 'work', hit: { jobs: 2, growth: 2 }, miss: { herd: 0.6 } }, { need: 'trust', hit: { variety: 2.5 }, miss: { variety: -1 } }] },
    dust: { look: 'dust', view: 'south', at: ['south', 'east'], soft: ['grass', 55], idea: [['oldrail', 'rail'], [0, 1]],
      parts: [{ need: 'care', miss: { skills: -2, jobs: -1 } }, { need: 'transport', miss: { jobs: -2, growth: -2, herd: -0.5 } }, { need: 'power', miss: { growth: -4, coins: -1 } }] },
    flood: { look: 'flood', view: 'city', at: ['center'], idea: [['tourism'], [0, 2]],
      parts: [{ need: 'shelter', miss: { jobs: -2, stoves: 1 } }, { need: 'water', miss: { skills: -2.5 } }, { need: 'work', miss: { growth: -5, delivery: -2 } }] },
    fmd: { look: 'gray', view: 'steppe', at: ['west', 'north', 'east'], idea: [['wind'], [1, 2]],
      parts: [{ need: 'care', miss: { growth: -4, herd: -0.6 } }, { need: 'knowhow', miss: { jobs: -2, growth: -2 } }, { need: 'trust', miss: { variety: -2, growth: -2 } }] },
    strike: { look: 'gray', view: 'city', at: ['center'], soft: ['delivery', 60], idea: [['heating', 'insulation'], [0, 1]],
      parts: [{ need: 'trust', miss: { delivery: -4 } }, { need: 'work', miss: { jobs: -2.5, skills: -1 } }, { need: 'care', miss: { skills: -2.5, jobs: -0.5 } }] },
    measles: { look: 'gray', view: 'city', at: ['center'], soft: ['air', 55], idea: [['meat', 'coldtrain'], [0, 2]],
      parts: [{ need: 'care', miss: { skills: -2.5 } }, { need: 'knowhow', miss: { delivery: -2.5, skills: -1 } }, { need: 'transport', miss: { jobs: -2, growth: -3 } }] },
    youth: { look: 'gray', view: 'city', at: ['center'], soft: ['jobs', 60], idea: [['office'], [1, 2]],
      parts: [{ need: 'work', miss: { skills: -2, growth: -3 } }, { need: 'knowhow', miss: { skills: -2.5 } }, { need: 'trust', miss: { delivery: -3, jobs: -1 } }] },
    fire: { look: 'fire', view: 'east', at: ['east', 'north'], soft: ['delivery', 60], idea: [['herders', 'pasture'], [0, 2]],
      parts: [{ need: 'water', miss: { graze: -14 } }, { need: 'transport', miss: { jobs: -2, growth: -3 } }, { need: 'food', miss: { herd: -0.8, growth: -3 } }] },
    cyber: { look: 'blackout', view: 'city', at: ['center'], soft: ['skills', 70], idea: [['culture', 'script'], [0, 1]],
      parts: [{ need: 'knowhow', miss: { delivery: -4, growth: -1 } }, { need: 'trust', miss: { delivery: -2, growth: -3 } }, { need: 'transport', miss: { growth: -3, jobs: -1.5 } }] },
    fuel: { look: 'border', view: 'city', soft: ['air', 60], idea: [['herders'], [0, 2]],
      parts: [{ need: 'transport', miss: { growth: -5, jobs: -1.5 } }, { need: 'power', miss: { growth: -3, jobs: -1 } }, { need: 'trust', miss: { delivery: -4 } }] },
    scandal: { look: 'gray', view: 'city', at: ['center'], soft: ['delivery', 60], idea: [['uni', 'schools'], [0, 1]],
      parts: [{ need: 'trust', miss: { delivery: -5 } }, { need: 'knowhow', miss: { delivery: -2, growth: -3 } }, { need: 'work', miss: { jobs: -3, coins: -1 } }] },
    river: { look: 'gray', view: 'north', at: ['north'], idea: [['culture'], [1, 2]],
      parts: [{ need: 'water', miss: { skills: -1.5, graze: -6 } }, { need: 'work', miss: { jobs: -2.5, graze: -4 } }, { need: 'knowhow', miss: { growth: -3, delivery: -2 } }] },
    prices: { look: 'crash', view: 'city', soft: ['variety', 50], idea: [['solar', 'wind'], [1, 2]],
      parts: [{ need: 'food', miss: { growth: -4, jobs: -1 } }, { need: 'trust', miss: { delivery: -3, growth: -2 } }, { need: 'work', miss: { jobs: -3, growth: -1 } }] },
    naadam: { good: true, look: 'video', view: 'city', at: ['center'], idea: [['tourism'], [0, 1]],
      parts: [{ need: 'food', hit: { coins: 2, growth: 2 } }, { need: 'transport', hit: { growth: 3, jobs: 1 }, miss: { air: -2 } }, { need: 'care', hit: { delivery: 3, skills: 1 }, miss: { delivery: -2 } }] },
    data: { good: true, look: 'boom', view: 'north', at: ['north', 'center'], idea: [['heating', 'greencity'], [0, 2]],
      parts: [{ need: 'power', hit: { growth: 4, coins: 2 } }, { need: 'knowhow', hit: { jobs: 2, skills: 1 } }, { need: 'trust', hit: { variety: 2.5, delivery: 1 } }] },
    dino: { good: true, look: 'video', view: 'south', at: ['south'], idea: [['miners', 'copper'], [0, 1]],
      parts: [{ need: 'knowhow', hit: { skills: 2.5, variety: 1 } }, { need: 'transport', hit: { growth: 2, coins: 1 } }, { need: 'buyers', hit: { variety: 2, growth: 2, coins: 1 } }] },
    thaw: { look: 'flood', view: 'north', at: ['north', 'west'], idea: [['herders'], [1, 2]],
      parts: [{ need: 'transport', miss: { growth: -4, jobs: -1 } }, { need: 'knowhow', miss: { delivery: -3, coins: -2 } }, { need: 'shelter', miss: { jobs: -2, stoves: 1 } }] },
  },
};
