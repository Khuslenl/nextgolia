// MONGOLIA: the economics side. Looked after by the economics owner.
// "real" = real data (source id from SOURCES in sources.js), "estimate" = worked out
// from real data, "rule" = game rule, made up so the game plays well.
const ECONOMICS = {
  // Five turns. The last year of each turn, and Nomin's age in that year.
  turns: [
    { from: 2027, to: 2030, age: 13 },
    { from: 2031, to: 2035, age: 18 },
    { from: 2036, to: 2040, age: 23 },
    { from: 2041, to: 2045, age: 28 },
    { from: 2046, to: 2050, age: 33 },
  ],

  start: {
    income: 7101,  // real: GDP per person in US$, 2025
    jobs: 57,      // real: % of people aged 15+ with a job, first quarter of 2026
    skills: 61,    // real: Human Capital Index 0.61, shown out of 100, 2020
    variety: 28,   // estimate: 100 minus the 72.4% of exports that were coal and copper concentrate, 2025
  },
  incomeGoal: 38359, // real: Vision 2050 target for 2050. A goal, not a prediction.

  // Money is counted in game coins. They are not real prices. (rule)
  startCoins: 10,
  miningCoins: [7, 7, 6, 5, 4],   // rule: what mining pays each turn. It shrinks.
  offered: 6,            // rule: how many random projects you can choose from each turn
  miningGrowth: [12, 10, 8, 6, 4], // rule: % income growth per turn with no building at all
  borrowLimit: 6,        // rule: most you can borrow in one turn
  interest: 0.2,         // rule: paid each turn
  tooMuchDebt: 8,        // rule: above this, the budget and growth suffer
  tooMuchDebtCoins: 2,
  tooMuchDebtGrowth: 5,

  // What changes each turn even if you do nothing. (rule)
  drift: { jobs: -3, skills: -1, variety: 1 },

  // What counts as 0% and 100% for each number in the score. (rule)
  scale: { jobs: [45, 78], air: [15, 92], skills: [45, 92], grass: [20, 88], variety: [15, 95] },

  brainDrain: { jobsBelow: 57, skills: -5, growth: -2 }, // rule
  boomPenalty: 0.5,      // rule: other exports sell half as much during a rushed mining boom
  railBoost: 0.4,        // rule: +40% for every export project, per level of rail
  skillGrowth: 0.22,     // rule: extra growth for each point of skills above the start

  promise: { reward: 3, extraCost: 1 }, // rule: judged at the end of turn 3 (2040)

  projects: {
    // cost in coins, delay in turns, effects per turn and per level. All rule.
    schools: { cost: 4, delay: 1, coins: 0, power: 0, fx: { growth: 4, jobs: 1, skills: 10, variety: 2 } },
    rail:    { cost: 5, delay: 1, coins: 1, power: 0, fx: { growth: 5, jobs: 1.5, variety: 2, skills: 1.5, grass: -1 } },
    tourism: { cost: 3, delay: 0, coins: 1, power: 0, sells: true, fx: { growth: 4, jobs: 2.5, variety: 4, skills: 1, grass: -1 } },
  },
  tourismAir: { bad: 45, factor: 0.4 }, // rule: below 45 clean air, tourism earns 40%

  events: {
    crash: { growth: -9, coins: -3, softVariety: 42, softCoins: 4,
      options: [{ jobs: -7, growth: -3 }, { debt: 3 }] },
    boom: { growth: 5, coins: 0,
      options: [{ cash: 6, growth: 6, variety: -8, air: -3, boom: true }, { cash: 3 }] },
    video: { growth: 2, needAir: 45,
      options: [{ growth: 4, jobs: 3, variety: 4, grass: -5 }, { growth: 2, jobs: 1, variety: 2 }] },
  },
};
