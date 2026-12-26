// MONGOLIA: the world around the country, and the people in it. Looked after by both owners.
// Who buys, who lends, who wants something. Every number here is a game rule. They are set so that
// the start looks like the real situation (sources: trade, fuel, power and debt in sources.js).
// All partners follow the same rules: nobody is a friend or an enemy, everyone has interests.
const WORLD = {
  // pull: how much a partner matters to Mongolia at the start. The more you depend on one, the
  // harder it is to say no to it. home: what the country can already do without anybody.
  partners: { china: 8, russia: 5, third: 3, banks: 2, home: 2 },
  trust: { start: 50, friend: 55, most: 100, closed: 25, sign: 5, talk: 2, no: -3, failed: -6, kept: 5, broken: -15 }, // closed: below this they make no offers
  // Foreign companies that may offer to pay for a project: [partner, country]. Countries, never real companies.
  companies: [['china', 'china'], ['china', 'china'], ['russia', 'russia'], ['third', 'japan'], ['third', 'korea'], ['third', 'germany'], ['third', 'france'], ['third', 'canada'], ['third', 'india']],
  heavy: 43,          // from this share of the influence, a partner starts making demands
  // What moves the influence. For each running project unless it says otherwise.
  pull: { buyer: 2.5, investor: 3, debt: 0.3, home: 1.5, russiaFuel: { refinery: -2 }, ownPower: -0.4, mineLeft: 2, abroad: { missions: 2 } },
  mineBuyer: 'china',  // real: China buys almost all of Mongolia's exports (source: say)

  // Setting up a factory or a big project: who pays, who buys, who works there.
  deals: {
    pay: {
      own: {},
      loan: { now: 0.25, wait: 1, if: [['m', 'delivery', 46], ['debt', 14]] },         // a development bank: cheap money, slower start
      investor: { now: 0, coins: 0.35, growth: 0.75, ifLaws: ['tax', 'local'], leaves: 38 }, // a foreign company: takes most of the profit
      shares: { less: 2, coins: -0.7, if: [['m', 'delivery', 50]], good: 0.6, slow: -2 },   // people at home buy shares
    },
    buy: {
      china: { coins: 1.2 },                                            // close, quick, and buys a lot
      russia: { coins: 0.5, variety: 0.4, if: [['line', 'rail']] },     // a long way by train
      third: { coins: 1.5, growth: 1.2, variety: 0.8, if: [['m', 'skills', 63], ['line', 'rail']] }, // pays best, asks for quality
      home: { growth: 0.7, jobs: 0.4, most: 2 },                        // small, but no border can close it
    },
    work: {
      local: { slowStart: 0.5, skills: 0.4, jobs: 0.4 },                // people learn on the job, so the first turn is slow
      abroad: { jobs: 0.7 },                                           // an experienced crew: full speed at once
      grads: { skills: 0.3, jobs: 0.2, if: [['has', 'schools'], ['m', 'skills', 66]] },
    },
  },

  // Offers. One partner comes to the table each turn. sign: take it as it is. talk: ask for better
  // terms, which only works when the condition holds. Saying no is always possible.
  // coins and soft (a cheap loan) come at once. pact: what goes on for some turns, and keep: what you
  // must not break. once, later: single changes. lean: how much more of a say they get. mood: how people take it.
  // The real story behind each one is in text.js (o_..._fact) and sources.js.
  offers: {
    coalrail:   { who: 'china', early: 3, sign: { soft: 3, pact: { turns: 5, coins: 1.5, fx: { growth: 2 } }, lean: { china: 2 } },
      talk: { if: [['buyers', 2]], pact: { turns: 5, coins: 1.2, fx: { growth: 2 } }, lean: { china: 1 } } },
    hydro:      { who: 'china', early: 4, sign: { coins: 3, soft: 5, pact: { after: 2, turns: 99, power: 4 }, later: [2, { graze: -6 }], at: 'west', lean: { china: 1 }, mood: { herders: -10 } },
      talk: { if: [['has', 'wind', 'solar']], coins: 1, soft: 2, pact: { after: 2, turns: 99, power: 2 }, lean: { china: 0.5 } } },
    autotrucks: { who: 'china', early: 3, sign: { coins: -2, pact: { turns: 99, coins: 1.2, heavy: 0.9 }, once: { jobs: -2.5 }, lean: { china: 1.5 }, mood: { families: -10 } },
      talk: { if: [['m', 'skills', 66]], coins: -2, pact: { turns: 99, coins: 1.2, heavy: 0.9 }, once: { jobs: -0.5 }, lean: { china: 1 } } },
    cheapfuel:  { who: 'russia', sign: { pact: { turns: 3, coins: 1.2, fx: { growth: 1 }, keep: [['nohas', 'refinery']] }, lean: { russia: 3 } },
      talk: { if: [['has', 'refinery']], pact: { turns: 3, coins: 1, fx: { growth: 1 } }, lean: { russia: 0.5 } } },
    powerlink:  { who: 'russia', sign: { pact: { turns: 5, power: 3, coins: -0.7 }, lean: { russia: 2.5 } },
      talk: { if: [['count', 2, 'wind', 'solar']], pact: { turns: 5, power: 3, coins: 0.4 }, lean: { russia: 1 } } },
    eaeu:       { who: 'russia', from: 1, sign: { pact: { turns: 3, coins: 0.8, fx: { variety: 1.2, jobs: -1.2 } }, lean: { russia: 1.5 }, mood: { business: -10 } },
      talk: { if: [['m', 'delivery', 55]], pact: { turns: 3, coins: 0.8, fx: { variety: 1.2 } }, lean: { russia: 1.5 } } },
    gas:        { who: 'russia', early: 4, sign: { pact: { after: 2, turns: 99, coins: 1.4 }, later: [1, { graze: -4 }], at: 'east', lean: { russia: 2, china: 1 }, mood: { herders: -8 } },
      talk: { if: [['share', 'russia', 22]], pact: { after: 2, turns: 99, coins: 1 }, later: [2, { stoves: -2 }], lean: { russia: 1.5, china: 0.5 } } },
    prepaid:    { who: 'third', sign: { coins: 6, once: { ore: -11 }, lean: { third: 1 } }, talk: { if: [['debt', 3]], coins: 6, once: { ore: -8 }, lean: { third: 1 } } },
    engineers:  { who: 'third', early: 3, sign: { coins: -2, once: { skills: -1.5 }, later: [2, { skills: 6, growth: 3, delivery: 1 }], back: ['m', 'jobs', 59], lean: { third: 1 }, mood: { young: 10 } },
      talk: { if: [['has', 'schools']], coins: -2, pact: { turns: 3, fx: { skills: 1.6 } }, lean: { third: 1 }, mood: { young: 4 } } },
    uranium:    { who: 'third', early: 3, sign: { pact: { turns: 99, coins: 1.3, fx: { growth: 2 }, keep: [['m', 'delivery', 40]] }, later: [1, { grazeSouth: -5 }], at: 'south', lean: { third: 2.5 }, mood: { herders: -14 } },
      talk: { if: [['law', 'open']], pact: { turns: 99, coins: 1.8, fx: { growth: 2 }, keep: [['law', 'open']] }, later: [1, { grazeSouth: -3 }], at: 'south', lean: { third: 2 }, mood: { herders: -8 } } },
    clothes:    { who: 'third', sign: { pact: { turns: 4, coins: 1.5, fx: { growth: 1, variety: 0.8 }, keep: [['law', 'open']] }, lean: { third: 2 } },
      talk: { if: [['m', 'delivery', 58]], pact: { turns: 4, coins: 1.5, fx: { growth: 1, variety: 0.8 } }, lean: { third: 2 } } },
    cleanwater: { who: 'third', sign: { coins: -2, pact: { turns: 4, fx: { growth: 1.2, skills: 0.8, jobs: 0.5 }, keep: [['m', 'delivery', 44]] }, lean: { third: 2 }, mood: { families: 10 } },
      talk: { if: [['law', 'open']], coins: -1, pact: { turns: 4, fx: { growth: 1.2, skills: 0.8, jobs: 0.5 }, keep: [['m', 'delivery', 44]] }, lean: { third: 2 }, mood: { families: 10 } } },
    datacenter: { who: 'third', sign: { pact: { turns: 99, coins: 1.7, power: -3, keep: [['power', 0]] }, lean: { third: 2 } },
      talk: { if: [['has', 'schools']], pact: { turns: 99, coins: 1.7, power: -3, fx: { skills: 0.8, jobs: 0.6 }, keep: [['power', 0]] }, lean: { third: 1.5 }, mood: { young: 8 } } },
    skies:      { who: 'third', sign: { pact: { turns: 99, per: { tourism: { coins: 0.6, growth: 0.8 } }, fx: { jobs: -0.5 } }, lean: { third: 1.5 }, mood: { business: -8 } },
      talk: { if: [['count', 2, 'tourism']], pact: { turns: 99, per: { tourism: { coins: 0.6, growth: 0.8 } } }, lean: { third: 1.5 } } },
    reformloan: { who: 'banks', sign: { coins: 8, soft: 8, pact: { turns: 3, fx: { delivery: 2.5, jobs: -0.8 }, keep: [['debt', 16]] }, mood: { families: -14 } },
      talk: { if: [['m', 'delivery', 52]], coins: 8, soft: 8, pact: { turns: 3, fx: { delivery: 2 }, keep: [['debt', 16]] }, mood: { families: -3 } } },
    greenloan:  { who: 'banks', early: 4, sign: { coins: 5, soft: 5, pact: { turns: 3, task: { ids: ['wind', 'solar'], more: 2, win: 6, lose: -3 } } },
      talk: { if: [['has', 'wind', 'solar']], coins: 5, soft: 5, pact: { turns: 3, task: { ids: ['wind', 'solar'], more: 1, win: 4, lose: -3 } } } },
  },
  // From this share of the say, a partner stops offering and starts asking. The same for everybody.
  // They take turns, with at least three turns between two of them. no is the same for all three.
  // from: nobody makes demands before the fourth turn.
  demand: { from: 3, wait: 0.5, pause: 3, no: { trust: -8, squeeze: true } },
  demands: {
    price:    { sign: { coins: -3, trust: 6 }, talk: { if: [['buyers', 2]], trust: 0 } },
    machines: { sign: { once: { jobs: -2, variety: -2 }, trust: 6 }, talk: { if: [['m', 'skills', 68]], trust: 0 } },
    fee:      { sign: { pact: { turns: 3, coins: -1.2 }, trust: 6 }, talk: { if: [['has', 'missions', 'port']], trust: 0 } },
  },

  // What the world buys. Some years it wants more of something, some years less. You can see two turns
  // ahead. swing: how much more or less a business earns. price: the same for copper.
  // (rule, but copper really does move like this: 4,868 dollars a tonne in 2016, 9,947 in 2025. Source: copperprice)
  markets: { swing: 0.35, price: 0.25, list: { metal: ['mine', 'copper', 'battery'], clothes: ['cashmere', 'brand'], food: ['meat', 'coldtrain', 'farm'], trips: ['tourism'] } },

  // Four groups of people. Everybody starts at 50. hope: how much more they
  // expect every turn. m: how much a number matters to them.
  // Below low they slow the country down, above high they help.
  people: {
    low: 35, high: 65, forget: 0.55,
    groups: {
      herders:  { hope: 1, m: { grass: 1.1 }, laws: { herds: -10, land: 4 }, has: { pasture: 5, meat: 4, restore: 5, copper: -6, rescue: 3 }, low: { delivery: -2 }, high: { graze: 1.5 } },
      families: { hope: 2.5, m: { air: 0.35, jobs: 0.8 }, laws: { coal: -14, insurance: 5 }, has: { heating: 5, insulation: 4, hospital: 5, housing: 5, kinder: 6, buses: 4 }, low: { delivery: -1.5, jobs: -0.5 }, high: { delivery: 2 } },
      young:    { hope: 3.4, m: { skills: 0.35, jobs: 0.8 }, laws: { voice: 5 }, has: { techpark: 7, schools: 3, culture: 3, sports: 4, startup: 6, tourism: 3 }, low: { skills: -1.5, growth: -1 }, high: { skills: 1, growth: 1.5 } },
      business: { hope: 2.8, m: { delivery: 0.5, variety: 0.25 }, laws: { tax: -10, local: -7, open: 4 }, has: { rail: 4, exchange: 5, loans: 5, office: 3, port: 4 }, low: { growth: -3 }, high: { growth: 2, coins: 1 } },
    },
  },
  lowInterest: 0.05,  // interest on a development bank's loan each turn, instead of the usual rate
};
