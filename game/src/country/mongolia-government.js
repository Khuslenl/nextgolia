// MONGOLIA: your government. Ministers, budgets, parliament and elections. Looked after by both owners.
// Real: parliament has 126 seats, 64 are a majority, and people vote every four years (sources: seats, votes).
// Everything else is a game rule and made up. The four groups in parliament are the game's own, not real parties,
// and the ministers with a personality are made up too. Today's real parliament and ministers are in mongolia-people.js.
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

  // The state budget, line by line. Each line can be less (-1), as now, or more (1), and what it does then happens every turn.
  // post: the ministry it belongs to. tax: money that comes in. real: its size in the real budget, in percent of the whole
  // economy (sources: budget, education, healthspend). One coin stands for about one percent of the economy. (rule)
  lines: {
    pay: { post: 'money', tax: true, real: 9.5, '-1': { coins: -1, fx: { jobs: 0.4 }, like: { families: 4, young: 4 } }, 1: { coins: 1, fx: { jobs: -0.4 }, like: { families: -5, young: -5 } } },
    vat: { post: 'money', tax: true, real: 6.9, '-1': { coins: -1, like: { families: 3, herders: 4 } }, 1: { coins: 1, like: { families: -4, herders: -4, young: -2 } } },
    firm: { post: 'money', tax: true, real: 6.4, '-1': { coins: -1, fx: { growth: 0.6 }, like: { business: 7 } }, 1: { coins: 1.2, fx: { growth: -0.7 }, like: { business: -8 } } },
    excise: { post: 'money', tax: true, real: 1.1, '-1': { coins: -0.4, fx: { air: -0.2 }, like: { herders: 3, young: 1 } }, 1: { coins: 0.4, fx: { air: 0.3 }, like: { herders: -3 } } },
    schools: { post: 'people', real: 5, '-1': { coins: 0.7, fx: { skills: -0.6 }, like: { young: -5, families: -3 } }, 1: { coins: -1, fx: { skills: 0.7 }, like: { young: 4, families: 3 } } },
    health: { post: 'people', real: 2.7, '-1': { coins: 0.6, fx: { jobs: -0.4 }, like: { families: -5, herders: -3 } }, 1: { coins: -0.9, fx: { jobs: 0.6 }, like: { families: 4, herders: 3 } } },
    family: { post: 'people', real: 7.2, '-1': { coins: 0.8, like: { families: -8, herders: -5 } }, 1: { coins: -1, like: { families: 7, herders: 4 } } },
    repair: { post: 'works', real: 7.9, '-1': { coins: 0.8, fx: { delivery: -0.6, growth: -0.3 }, like: { business: -3 } }, 1: { coins: -1, fx: { delivery: 0.6, growth: 0.5 }, like: { business: 3 } } },
    power: { post: 'works', '-1': { coins: 0.5, power: -1, like: { families: -2 } }, 1: { coins: -0.8, power: 1, like: { families: 2 } } },
    pasture: { post: 'land', '-1': { coins: 0.5, graze: -0.8, like: { herders: -6 } }, 1: { coins: -0.8, graze: 0.8, like: { herders: 5 } } },
    clean: { post: 'land', '-1': { coins: 0.4, fx: { air: -0.6 }, like: { families: -3 } }, 1: { coins: -0.8, fx: { air: 0.6 }, like: { families: 3 } } },
  },
  collect: { from: 0.55, per: 0.006 },                                  // rule: how much of a higher tax really comes in: a government that works well collects more
  taxed: { most: 2, x: { fx: { growth: -0.8 }, like: { business: -4 } } }, // rule: with more higher taxes than this, everybody buys and hires less
  // Report cards, 0 to 100, for made-up ministers only: how things stand in their ministry, and whether they got better.
  grade: { level: 0.6, base: 22, change: 3, good: 64, turns: 3, strength: 1.25, weak: 42, weakTurns: 2, weakMood: { families: -3, business: -3 } },

  // What ministers suggest. do: a line of the budget, a project, a law, the mine's speed, or paying debt back.
  // claim: what they say will get better. The game checks it later. Some of these are good for the minister's friends, not for the country.
  ideasMost: 2, ideasRest: 4, ideaTaken: 6, ideaIgnored: -2, // rule: how many a turn, how long until the same one comes again, and what it does to trust
  ideas: {
    accountant: { repay: { do: ['repay'], claim: 'debt', if: [['owes', 3]] }, vodka: { do: ['line', 'excise', 1], claim: 'coins' }, openbooks: { do: ['law', 'open'], claim: 'delivery' } },
    banker: { lowfirm: { do: ['line', 'firm', -1], claim: 'coins' }, buyers: { do: ['build', 'missions'], claim: 'variety' }, borrow: { do: ['borrow'], claim: 'coins' } },
    trader: { lowvat: { do: ['line', 'vat', -1], claim: 'variety' }, wool: { do: ['build', 'cashmere'], claim: 'jobs' }, small: { do: ['build', 'loans'], claim: 'variety' } },
    teacher: { morebooks: { do: ['line', 'schools', 1], claim: 'skills' }, newschool: { do: ['build', 'schools'], claim: 'skills' }, tots: { do: ['build', 'kinder'], claim: 'jobs' } },
    doctor: { clinics: { do: ['line', 'health', 1], claim: 'jobs' }, warm: { do: ['build', 'insulation'], claim: 'air' }, nocoal: { do: ['law', 'coal'], claim: 'air' } },
    champion: { stadium: { do: ['build', 'sports'], claim: 'jobs' }, gifts: { do: ['line', 'family', 1], claim: 'jobs' }, songs: { do: ['build', 'culture'], claim: 'jobs' } },
    engineer: { pipes: { do: ['line', 'repair', 1], claim: 'delivery' }, wires: { do: ['line', 'power', 1], claim: 'power', if: [['dark', 1]] }, oneoffice: { do: ['build', 'office'], claim: 'delivery' } },
    boss: { digfast: { do: ['speed', 'fast'], claim: 'coins', if: [['mining']] }, smelter: { do: ['build', 'copper'], claim: 'coins' }, lessair: { do: ['line', 'clean', -1], claim: 'coins' } },
    inventor: { sunny: { do: ['build', 'solar'], claim: 'power' }, windy: { do: ['build', 'wind'], claim: 'power' }, lab: { do: ['build', 'techpark'], claim: 'variety' } },
    elder: { wellcare: { do: ['line', 'pasture', 1], claim: 'grass' }, rest: { do: ['build', 'pasture'], claim: 'grass' }, winterhay: { do: ['build', 'rescue'], claim: 'jobs' } },
    scientist: { fewer: { do: ['law', 'herds'], claim: 'grass' }, filters: { do: ['line', 'clean', 1], claim: 'air' }, stoves: { do: ['build', 'heating'], claim: 'air' } },
    ranger: { slowmine: { do: ['speed', 'slow'], claim: 'grass', if: [['mining']] }, bigpark: { do: ['build', 'park'], claim: 'grass' }, guards: { do: ['line', 'pasture', 1], claim: 'grass' } },
  },

  // The first years. The game opens with acting ministers: they bring nothing extra, cost nothing extra, and get no trust,
  // grades, ideas or stories. After the 2028 election the player decides which members of parliament go on. back: what it does when at least this share of the members goes on, fresh: when fewer do.
  today: { share: 0.5, back: { m: { delivery: 2 } }, fresh: { mood: { young: 6 } } },

  // Parliament. Every turn it votes once on the whole plan: the new projects, laws and budget changes together.
  // In each group a share of the members votes yes. How big that share is, from 0 to 1: (all rule)
  //   base, plus mood for every point its people feel better than 50, plus like for every point the plan is good for them (bad: less),
  //   plus team for every loyal minister who is close to the group (friends), plus deal when you agreed something with it,
  //   and tired less by the last turn: the longer somebody governs, the more every group wants to see something for itself.
  // Your own members vote yes too, but some of them have voters in the groups that lose: rebel is the share that votes no for every point.
  // most: how far one plan can push a group. broad: with this many votes, two thirds, officials work faster: one more crew next turn.
  seats: { all: 126, need: 64, own: 44, blocs: { herders: 24, families: 22, young: 15, business: 21 }, first: { own: 56, herders: 20, families: 19, young: 13, business: 18 } }, // first: the guided game
  vote: { base: 0.22, mood: 0.006, like: 0.035, team: 0.14, deal: 0.5, tired: 0.28, rebel: 0.01, most: 24, broad: 84, over: -8 }, // over: a group that likes a plan this little, and got no deal, remembers it
  friends: {
    accountant: 'families', banker: 'business', trader: 'young', teacher: 'young', doctor: 'families', champion: 'herders',
    engineer: 'families', boss: 'business', inventor: 'young', elder: 'herders', scientist: 'young', ranger: 'families',
  },
  // What a law means for a group (views) and how much that counts (weigh). Taking a law back counts the other way, undo as much.
  weigh: { good: 8, bad: -12, undo: 0.5 },
  views: {
    herds: { herders: -1, young: 1 }, coal: { families: -1, young: 1 }, open: { business: -1, families: 1, young: 1 }, local: { business: -1, families: 1, herders: 1 },
    tax: { business: -1, families: 1, herders: 1 }, insurance: { business: -1, families: 1, herders: 1 }, land: { young: 1, herders: 1 }, voice: { business: -1, families: 1, young: 1 },
  },
  deal: { seats: 8, years: 2, kept: 8, broken: -16, brokenWork: -2 }, // one coin for every 8 seats, twice that for a group that loses a lot. With a deal at least half of a group votes yes. A promise must be kept within two turns
  // What a group asks for, in this order. The first thing that isn't true yet is the price.
  wants: {
    herders: [['count', 1, 'pasture', 'rescue', 'park'], ['count', 3, 'pasture', 'rescue', 'park', 'meat'], ['law', 'land'], ['count', 5, 'pasture', 'rescue', 'park', 'meat', 'schools']],
    families: [['count', 1, 'insulation', 'heating', 'hospital', 'housing', 'kinder'], ['m', 'jobs', 58], ['count', 3, 'insulation', 'heating', 'hospital', 'housing', 'kinder', 'schools'], ['m', 'jobs', 66]],
    young: [['count', 1, 'techpark', 'startup', 'sports', 'culture'], ['m', 'skills', 62], ['law', 'voice'], ['m', 'skills', 72]],
    business: [['count', 1, 'rail', 'grid', 'office', 'loans', 'exchange'], ['count', 3, 'rail', 'grid', 'office', 'loans', 'exchange', 'missions'], ['m', 'delivery', 62], ['m', 'delivery', 70]],
  },

  // Who carries out what. Every project is run by one ministry (leads), and the minister in office knows some kinds of project well
  // (knows). work: what a good or a bad ministry changes: price is what the project costs, power how much good it does,
  // and a turn is how much sooner or later it opens. Acting ministers change nothing. All rule.
  leads: {
    money: ['cashmere', 'meat', 'tourism', 'missions', 'brand', 'coldtrain', 'loans', 'startup', 'exchange', 'fund', 'diaspora', 'farm', 'port'],
    people: ['schools', 'culture', 'hospital', 'kinder', 'sports', 'research', 'script', 'justice', 'civil', 'rescue'],
    works: ['grid', 'water', 'rail', 'copper', 'refinery', 'battery', 'wind', 'solar', 'heating', 'greencity', 'techpark', 'office', 'housing', 'buses', 'satellite', 'reservoir', 'cyber', 'emongolia'],
    land: ['pasture', 'park', 'insulation', 'restore', 'guard'],
  },
  knows: {
    accountant: ['missions', 'fund', 'exchange', 'port', 'farm'], banker: ['brand', 'diaspora', 'tourism'], trader: ['cashmere', 'meat', 'loans', 'startup', 'coldtrain'],
    teacher: ['schools', 'kinder', 'script', 'research'], doctor: ['rescue', 'hospital', 'kinder', 'civil'], champion: ['sports', 'culture', 'justice'],
    engineer: ['rail', 'grid', 'water', 'housing', 'reservoir'], boss: ['copper', 'refinery', 'battery'], inventor: ['wind', 'solar', 'techpark', 'emongolia', 'cyber', 'satellite'],
    elder: ['pasture'], scientist: ['insulation', 'restore', 'park'], ranger: ['pasture', 'park', 'guard'],
  },
  work: {
    knows: { price: -0.15, power: 0.15 }, vacant: { price: 0.15, turn: 1 },
    good: { power: 0.05 }, weak: { price: 0.1, power: -0.1 }, old: { turn: -1 }, // good, weak: the last report card. old: experienced, and knows this kind of project
    more: { power: 0.1 }, less: { power: -0.1 },                                  // the budget of the whole ministry
  },
  // Big projects change a whole region, so some groups are strongly for them or against them. The other projects are
  // liked by the groups they help (people.groups.has in mongolia-world.js).
  overruled: -6, // mood of a group that voted against a plan and got nothing for it
  bills: {
    rail: { herders: -1, business: 1 }, copper: { herders: -1, business: 1 }, refinery: { herders: -1, business: 1, families: 1 }, battery: { families: -1, business: 1, young: 1 },
    port: { families: -1, business: 1 }, park: { herders: -1, business: -1, young: 1 }, reservoir: { herders: -1, families: 1 }, greencity: { business: -1, families: 1, young: 1 },
  },

  // Elections. Your seats: base plus what people feel, plus the campaign. The other seats go to the groups that feel worst.
  election: {
    base: 44, feel: 0.6, least: 24, most: 62, quiet: -5, first: -2, // quiet: no time for a campaign. first: the 2028 election, before anybody knows you
    campaign: {
      travel: { now: -1, seats: 5 },               // a visit to all 21 provinces
      record: { by: 'delivery', from: 48, per: 0.5, most: 10 }, // show what works: only good when things work
      promise: { seats: 9, owes: true },           // promise the unhappiest group what it wants. It has to be kept
    },
    weak: 38, // with fewer seats than this, the biggest group asks for a ministry
    asks: { herders: ['land', 'elder'], families: ['people', 'doctor'], young: ['works', 'inventor'], business: ['money', 'banker'] },
  },
};
