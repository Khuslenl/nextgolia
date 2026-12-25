// MONGOLIA: the world around the country, and the people in it. Looked after by both owners.
// Who buys, who lends, who wants something. Every number here is a game rule. They are set so that
// the start looks like the real situation (sources: trade, fuel, power and debt in sources.js).
// All partners follow the same rules: nobody is a friend or an enemy, everyone has interests.
const WORLD = {
  // pull: how much a partner matters to Mongolia at the start. The more you depend on one, the
  // harder it is to say no to it. home: what the country can already do without anybody.
  partners: { china: 8, russia: 5, third: 3, banks: 2, home: 2 },
  trust: { start: 50, friend: 55, most: 100 },
  // Foreign companies that may offer to pay for a project: [partner, country]. Countries, never real companies.
  companies: [['china', 'china'], ['china', 'china'], ['russia', 'russia'], ['third', 'japan'], ['third', 'korea'], ['third', 'germany'], ['third', 'france'], ['third', 'canada'], ['third', 'india']],
  heavy: 45,          // from this share of the influence, a partner starts making demands
  // What moves the influence. For each running project unless it says otherwise.
  pull: { buyer: 2, investor: 3, debt: 0.3, home: 1.5, russiaFuel: { refinery: -2 }, ownPower: -0.4, mineLeft: 2 },

  // Setting up a factory or a big project: who pays, who buys, who works there.
  deals: {
    pay: {
      own: {},
      loan: { now: 0.4, wait: 1, if: [['m', 'delivery', 46], ['debt', 14]] },         // a development bank: cheap money, slower start
      investor: { now: 0, coins: 0.35, growth: 0.75, ifLaws: ['tax', 'local'], leaves: 38 }, // a foreign company: takes most of the profit
      shares: { less: 2, coins: -0.7, if: [['m', 'delivery', 50]], good: 0.6, slow: -2 },   // people at home buy shares
    },
    buy: {
      china: { coins: 1 },                                              // close, quick, and buys a lot
      russia: { coins: 0.5, variety: 0.4, if: [['line', 'rail']] },     // a long way by train
      third: { coins: 1.5, growth: 1.2, variety: 0.8, if: [['m', 'skills', 65], ['line', 'rail']] }, // pays best, asks for quality
      home: { growth: 0.8, jobs: 0.4, most: 2 },                        // small, but no border can close it
    },
    work: {
      local: { slowStart: 0.5, skills: 0.4, jobs: 0.4 },                // people learn on the job, so the first turn is slow
      abroad: { jobs: 0.45 },                                           // an experienced crew: full speed at once
      grads: { skills: 0.3, jobs: 0.2, if: [['has', 'schools'], ['m', 'skills', 66]] },
    },
  },
  lowInterest: 0.05,  // interest on a development bank's loan each turn, instead of the usual rate
};
