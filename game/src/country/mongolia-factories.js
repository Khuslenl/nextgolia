// MONGOLIA: factories, energy, pollution and grassland. Looked after by the factories owner.
// "real" = real data, "estimate" = worked out from real data, "rule" = game rule.
//
// Costs, power and the two events follow the factories owner's draft in
// content/factories-energy-pollution.md (pull request 2). What had to change for version 1:
//  - A turn here is about 5 years, not 2, so delays of 1, 2 and 3 turns became 0, 1 and 1.
//  - Each project can be built twice, because version 1 has only 8 of them.
//  - Meat plants help the grassland (smaller herds). Nothing else in version 1 could.
//  - Emergency hay costs 2, not 3, and saves more. In our tests, letting herds shrink
//    was better 83 to 98% of the time for three of four strategies.
//  - Wind works fully, because the power grid project isn't in version 1.
const FACTORIES = {
  start: {
    air: 42,   // rule: our own 0 to 100 scale. Not a PM2.5 measurement.
    grass: 58, // estimate: 100 minus the 42% of pasture sites badly or severely degraded, 2024
  },

  // What changes each turn even if you do nothing. (rule)
  drift: { air: -5, grass: -2 },

  sparePower: 2,         // rule: power units free at the start
  shortPowerSpeed: 0.5,  // rule: factories run at half speed when power runs short
  coldHomesAir: 0.4,     // rule: with short power, cleaner heating does only 40% of its job

  projects: {
    // cost in coins, delay in turns, effects per turn and per level.
    // power: minus = uses, plus = makes. All rule.
    cashmere: { cost: 4, delay: 0, coins: 1, power: -2, factory: true, sells: true,
      fx: { growth: 10, jobs: 4, variety: 5.5, grass: -4, air: -0.5 } },
    copper:   { cost: 8, delay: 1, coins: 5, power: -4, factory: true, sells: true,
      fx: { growth: 32, jobs: 4, variety: -1, grass: -1, air: -4 } },
    meat:     { cost: 3, delay: 0, coins: 0, power: -1, factory: true, sells: true,
      fx: { growth: 4, jobs: 2.5, variety: 3.5, grass: 4, air: -0.5 } },
    wind:     { cost: 5, delay: 1, coins: 0, power: 3,
      fx: { growth: 1, jobs: 1, variety: 1.5, air: 5 } },
    heating:  { cost: 5, delay: 0, coins: 0, power: -2,
      fx: { growth: -1, jobs: 0, air: 13 } },
  },

  events: {
    // Healthy grass softens a dzud, goats make it worse, and meat plants stop for the turn.
    dzud: { jobs: -3.5, growth: -9, goodGrass: 50, softFactor: 0.5, goatFactor: 1.4,
      options: [{ cash: -2, factor: 0.2, grass: -1.5 }, { grass: 2.5, jobs: -1.5, factor: 1 }] },
    // Nothing happens if there is still enough power. If not: warm homes or running factories.
    blackout: { power: -2,
      options: [{}, { factoriesFirst: true, shortAir: -9 }] },
  },
};
