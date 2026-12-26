// MONGOLIA: the economics side. Looked after by the economics owner.
// "real" = real data (source id from SOURCES in sources.js), "estimate" = worked out
// from real data, "rule" = game rule, made up so the game plays well.
const ECONOMICS = {
  // Eight turns of three years, and Nomin's age at the end of each one.
  turns: [
    { from: 2027, to: 2029, age: 12 }, { from: 2030, to: 2032, age: 15 }, { from: 2033, to: 2035, age: 18 }, { from: 2036, to: 2038, age: 21 },
    { from: 2039, to: 2041, age: 24 }, { from: 2042, to: 2044, age: 27 }, { from: 2045, to: 2047, age: 30 }, { from: 2048, to: 2050, age: 33 },
  ],

  start: {
    income: 7101,  // real: GDP per person in US$, 2025
    jobs: 57,      // real: % of people aged 15+ with a job, first quarter of 2026
    skills: 61,    // real: Human Capital Index 0.61, shown out of 100, 2020
    variety: 28,   // estimate: 100 minus the 72.4% of exports that were coal and copper concentrate, 2025
    delivery: 42,  // rule: our own 0 to 100 scale for how well plans get carried out
  },
  incomeGoal: 38359, // real: Vision 2050 target for 2050. A goal, not a prediction.

  // Money is counted in game coins. They are not real prices. (rule)
  startCoins: 7,
  ore: 40,               // rule: all the copper there is to dig. A made-up mine, not a real reserve.
  // The player sets the speed of the mine every turn. One piece of copper sells for one coin,
  // more in a boom and less in a crash. (rule)
  mining: {
    slow:   { dig: 3, fx: { growth: 2, variety: 0.5 } },
    steady: { dig: 6, fx: { growth: 4.5 } },
    fast:   { dig: 9, fx: { growth: 7, variety: -2 }, graze: -4 },
  },
  // Income grows by a percentage each year. Projects, mining and skills add growth points, and the
  // points turn into a speed: most * points / (points + half). So the first good projects matter
  // a lot, and nothing can push the country past the top speed. (rule)
  // Compare: Mongolia grew about 6.3% a year from 2015 to 2025 (estimate from World Bank numbers),
  // and reaching the 2050 goal takes about 7% a year.
  growth: { most: 13, half: 32, shrink: 0.3 },
  // Highest value, and how early the climb slows down. No country has everybody in work. (rule)
  limits: { jobs: [73, 28], variety: [82, 62], skills: [90, 55], air: [100, 50], delivery: [100, 55] },
  // Coins every turn: taxes that grow when income doubles, and upkeep for each open building. (rule)
  taxes: { base: 2, double: 1.5 },
  upkeep: 0.34,
  // The people at the door: how many you have time for each turn, how big their coins are (the short game is smaller),
  // and what it costs to put more money into a decision. (rule)
  asks: { hours: 2, coins: 0.6, grow: { cost: 3, more: 1, strength: 1.6 } },
  hire: { cost: 3, more: 2, most: 2 },   // rule: an extra crew for one turn, and how much more the next one costs
  upgrade: { cost: -1, strength: 1.5, power: 1.5 }, // rule: added to the project's price; how much stronger it gets
  borrowLimit: 6,        // rule: most you can borrow in one turn
  interest: 0.15,        // rule: paid each turn
  tooMuchDebt: 8,        // rule: above this, the budget and growth suffer
  tooMuchDebtCoins: 2,
  tooMuchDebtGrowth: 3,

  // What changes each turn even if you do nothing. (rule)
  drift: { growth: 3, jobs: -1.6, skills: -0.5, variety: 0.5, delivery: -1.5 },

  // Delivery decides how many work crews you have. [from this level, crews] (rule)
  crews: [[0, 2], [50, 3], [70, 4], [88, 5]],

  thinkSolved: 10,       // rule: thinking points for stopping all three dangers of a problem

  brainDrain: { jobsBelow: 55, skills: -3, growth: -1.5 }, // rule
  skillGrowth: 0.2,      // rule: extra growth points for each point of skills above the start

  // Judged at the end of turn 5 (2041). A bold promise pays more and costs more. (rule)
  promiseTurn: 4,
  promise: {
    safe: { reward: 3, extraCost: 1, goals: { air: 55, jobs: 62, variety: 46 } },
    bold: { reward: 7, extraCost: 2, goals: { air: 70, jobs: 66, variety: 57 } },
  },

  // The nine goals of Vision 2050, 100 points each. The goals are real. Only the income target
  // is an official number: the other finish lines are game rules.
  goals: {
    values:  { safe: 45, bold: 70, culture: 15 },          // a kept promise, and each culture center (up to 2)
    people:  { skills: [61, 88] },
    life:    { jobs: [57, 70] },
    economy: { income: 60, variety: [28, 75], varietyPoints: 40 },
    governance: { delivery: [42, 90] },
    green:   { grass: [45, 78] },
    safety:  { ready: 10, rescue: 8, balance: 25, share: [40, 30] }, // each problem solved completely, each rescue center (up to 2), and no partner with too much of a say
    regions: { busy: 10, home: 10 },                       // each region with 2 projects, each that kept its people
    city:    { air: [42, 82] },
  },

  // where: regions where it can be built. cost in coins, delay in turns, coins and fx for each
  // turn it runs. crew: groups of workers it needs. heavy: needs a railway to sell. All rule.
  projects: {
    rail:    { line: 'rail', cost: 4, delay: 1, fx: { growth: 1.5, jobs: 0.8, variety: 0.6 } },
    schools: { where: ['west', 'north', 'center', 'east', 'south'], cost: 4, delay: 1, crew: 1, stay: true, fx: { growth: 1.5, skills: 4.8, variety: 0.5 } },
    tourism: { where: ['west', 'north', 'south'], cost: 3, delay: 0, crew: 1, coins: 1, sells: true, pretty: true, graze: -0.5,
      fx: { growth: 2.2, jobs: 1.3, variety: 2, skills: 0.4 } },
    office:  { where: ['center'], cost: 3, delay: 0, fx: { delivery: 6.5 } },
    missions: { program: true, cost: 2, delay: 0, fx: { growth: 1.2, variety: 1.2 } }, // trade offices in other countries
    culture: { where: ['west', 'north', 'center', 'east', 'south'], cost: 3, delay: 0, stay: true, fx: { jobs: 0.6, skills: 0.5, variety: 0.6 } },
    // Big projects. They need others running first, and can be built once.
    // deal: before it is built, the player decides who pays, who buys and who works there.
    // A list inside needs means either one will do.
    techpark:  { big: true, deal: ['pay', 'work'], where: ['center', 'north'], cost: 5, delay: 0, crew: 2, coins: 2, power: -2, needs: ['schools', ['wind', 'solar']],
      fx: { growth: 8, jobs: 2.5, skills: 2.5, variety: 4.5, delivery: 2 } },
    brand:     { big: true, deal: ['pay', 'buy', 'work'], where: ['west', 'center'], cost: 5, delay: 0, crew: 1, coins: 3, sells: true, needs: ['cashmere', 'tourism'],
      fx: { growth: 7, jobs: 2, variety: 5 } },
    coldtrain: { big: true, deal: ['pay', 'buy', 'work'], where: ['east'], cost: 4, delay: 0, crew: 1, coins: 4, power: -1, sells: true, heavy: true, needs: ['meat', 'rail'],
      fx: { growth: 7, jobs: 3, variety: 5 } },
  },

  // Laws. Each takes one crew to pass or cancel. Two can be active at once. All rule.
  maxLaws: 2,
  laws: {
    herds: { stopHerds: true, fx: {} },
    coal:  { stoves: 0.55, coldSkills: -1.5 },              // without clean heating, homes get cold
    open:  { coins: -1, fx: { delivery: 4.5 } },
    local: { fx: { jobs: 1.8, growth: -2 } },
    tax:   { mineCoins: 3, fx: { growth: -3 } },
  },

};
