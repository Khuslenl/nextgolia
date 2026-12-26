// MONGOLIA: your government. Ministers, budgets, parliament and elections. Looked after by both owners.
// Real: parliament has 126 seats, 64 are a majority, and people vote every four years (sources: seats, votes).
// Everything else is a game rule and made up. The four groups in parliament are the game's own, not real parties,
// and the ministers have no names, only the work they did before.
const GOVERNMENT = {
  // Ministers. brings: what they add every turn while in office (the same words as an answer in mongolia-choices.js).
  // road: the kind of country they believe in. glad and mad: what makes them more or less loyal every turn.
  stories: 10, // rule: how many of the stories can happen in one game, so every country has its own
  // Who is in office at the start of Learn as you play. Other games start with a different government every time.
  start: { money: 'accountant', people: 'teacher', works: 'engineer', land: 'elder' },
  posts: {
    money: {
      accountant: { road: 'fair', brings: { coins: 0.6 }, glad: [['law', 'open']], mad: [['owes', 10]] },
      banker: { road: 'open', brings: { fx: { growth: 0.8 } }, glad: [['dial', 'money', -1]], mad: [['law', 'tax']], risky: 2 },
      trader: { road: 'maker', brings: { fx: { jobs: 0.4, variety: 0.4 } }, glad: [['count', 2, 'tourism', 'cashmere', 'meat', 'loans']], mad: [['dial', 'money', 1]] },
    },
    people: {
      teacher: { road: 'fair', brings: { fx: { skills: 0.6 } }, glad: [['has', 'schools']], mad: [['thin', 'people', 1]] },
      doctor: { road: 'care', brings: { fx: { jobs: 0.3 }, like: { families: 4, herders: 2 } }, glad: [['count', 1, 'hospital', 'heating', 'insulation']], mad: [['thin', 'people', 1], ['low', 'air', 32]] },
      champion: { road: 'nomad', brings: { fx: { delivery: -0.3 }, like: { herders: 5, young: 5, families: 3 } }, glad: [['count', 1, 'sports', 'culture']], mad: [['sad', 'young', 38]], risky: 3 },
    },
    works: {
      engineer: { road: 'maker', brings: { fx: { delivery: 0.5 } }, glad: [['count', 2, 'rail', 'grid', 'water']], mad: [['dark', -1], ['thin', 'works', 1]] },
      boss: { road: 'maker', brings: { coins: 1.1, like: { business: 4, herders: -4 } }, glad: [['count', 1, 'copper', 'refinery', 'battery']], mad: [['law', 'tax'], ['law', 'local']], risky: 2 },
      inventor: { road: 'green', brings: { coins: -0.3, power: 1, fx: { variety: 0.3 } }, glad: [['count', 1, 'wind', 'solar', 'techpark']], mad: [['thin', 'works', 1]] },
    },
    land: {
      elder: { road: 'nomad', brings: { graze: 0.4, like: { herders: 5 } }, glad: [['count', 1, 'pasture', 'rescue']], mad: [['law', 'herds']] },
      scientist: { road: 'green', brings: { graze: 0.5, fx: { skills: 0.2 }, like: { herders: -2 } }, glad: [['law', 'herds']], mad: [['bare']] },
      ranger: { road: 'care', brings: { graze: 0.7, like: { business: -4 } }, glad: [['count', 1, 'park', 'pasture']], mad: [['count', 2, 'copper', 'refinery', 'battery', 'port']] },
    },
  },
  // Loyalty, 0 to 100. A minister whose loyalty falls below quit leaves, and nobody does the job until you pick someone.
  faith: { start: 60, home: 58, back: 0.12, glad: 5, mad: -10, same: 3, against: -3, asked: 6, ignored: -7, worry: 38, quit: 20 },
  // Which kinds of country don't go together: a minister who believes in one dislikes decisions for the other.
  clash: { nomad: 'maker', maker: 'nomad', care: 'open', open: 'care', fair: 'maker', green: 'maker' },
  empty: { fx: { delivery: -0.5 } }, // every turn a ministry has no minister

  // Budgets: what less (-1) and more (1) do every turn. For money, it is the taxes.
  dials: {
    money: { '-1': { coins: -1.4, fx: { growth: 0.7 }, like: { business: 7, families: 2 } }, 1: { coins: 1.6, fx: { growth: -0.8 }, like: { business: -8, families: -4 } } },
    people: { '-1': { coins: 1, fx: { skills: -0.6, jobs: -0.3 }, like: { families: -7 } }, 1: { coins: -1.5, fx: { skills: 0.6, jobs: 0.5 }, like: { families: 6 } } },
    works: { '-1': { coins: 1, fx: { delivery: -0.7, growth: -0.3 } }, 1: { coins: -1.5, fx: { delivery: 0.7, growth: 0.6 }, like: { business: 3 } } },
    land: { '-1': { coins: 0.8, graze: -0.9, like: { herders: -6 } }, 1: { coins: -1.3, graze: 1, fx: { air: 0.4 }, like: { herders: 6 } } },
  },

  // Parliament. Your own people always vote yes. A group votes yes or no by what the law means for it (views: 1 or -1),
  // and otherwise by how its people feel. deal: a no can be turned with coins or with a promise.
  seats: { all: 126, need: 64, own: 50, short: 72, blocs: { herders: 22, families: 20, young: 14, business: 20 } },
  views: {
    herds: { herders: -1, young: 1 }, coal: { families: -1, young: 1 }, open: { business: -1, families: 1, young: 1 }, local: { business: -1, families: 1, herders: 1 },
    tax: { business: -1, families: 1, herders: 1 }, insurance: { business: -1, families: 1, herders: 1 }, land: { young: 1, herders: 1 }, voice: { business: -1, families: 1, young: 1 },
  },
  vote: { angry: 35, content: 52 },
  deal: { seats: 8, years: 2, kept: 8, broken: -16, brokenWork: -2 }, // one coin for every 8 seats; a promise must be kept within two turns
  // What a group asks for, in this order. The first thing that isn't true yet is the price.
  wants: {
    herders: [['count', 1, 'pasture', 'rescue', 'park'], ['count', 3, 'pasture', 'rescue', 'park', 'meat'], ['law', 'land'], ['count', 5, 'pasture', 'rescue', 'park', 'meat', 'schools']],
    families: [['count', 1, 'insulation', 'heating', 'hospital', 'housing', 'kinder'], ['m', 'jobs', 58], ['count', 3, 'insulation', 'heating', 'hospital', 'housing', 'kinder', 'schools'], ['m', 'jobs', 66]],
    young: [['count', 1, 'techpark', 'startup', 'sports', 'culture'], ['m', 'skills', 62], ['law', 'voice'], ['m', 'skills', 72]],
    business: [['count', 1, 'rail', 'grid', 'office', 'loans', 'exchange'], ['count', 3, 'rail', 'grid', 'office', 'loans', 'exchange', 'missions'], ['m', 'delivery', 62], ['m', 'delivery', 70]],
  },

  // Elections. Your seats: base plus what people feel, plus the campaign. The other seats go to the groups that feel worst.
  election: {
    base: 54, feel: 1.1, least: 18, most: 84, quiet: -7, // quiet: no time for a campaign
    campaign: {
      travel: { now: -1, seats: 5 },               // a visit to all 21 provinces
      record: { by: 'delivery', from: 48, per: 0.5, most: 10 }, // show what works: only good when things work
      promise: { seats: 9, owes: true },           // promise the unhappiest group what it wants. It has to be kept
    },
    weak: 45, // with fewer seats than this, the biggest group asks for a ministry
    asks: { herders: ['land', 'elder'], families: ['people', 'doctor'], young: ['works', 'inventor'], business: ['money', 'banker'] },
  },
};
