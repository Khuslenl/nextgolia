// MONGOLIA: factories, energy, pollution and grassland. Looked after by the factories owner.
// "real" = real data, "estimate" = worked out from real data, "rule" = game rule.
//
// It started from the draft in content/factories-energy-pollution.md (pull request 2). The big
// version works differently: a turn is three years, every project stands in one of five regions,
// and what it does depends on that place. Costs and power stay close to the draft.
const FACTORIES = {
  start: {
    air: 42,   // rule: our own 0 to 100 scale for Ulaanbaatar. Not a PM2.5 measurement.
    grass: 58, // estimate: 100 minus the 42% of pasture sites badly or severely degraded, 2024
  },

  // Smoke. Every group of homes with a coal stove dirties the air, and wind clears some of it. (rule)
  stoves: 6, smokePerStove: 1.1, airClears: 6,
  smokeSick: { airBelow: 35, skills: -3.5, jobs: -1.5 },

  // Grass. It grows back, and every herd eats some of it. Very bare land stops growing back. (rule)
  regrow: 3, eats: 1.25, bareBelow: 25, bareRegrow: 0.5, healthy: 50, maxHerd: 8,

  sparePower: 2,         // rule: power units free at the start
  shortPowerSpeed: 0.5,  // rule: speed without enough power
  noWorkersSpeed: 0.5,   // rule: speed without enough people
  noRailSpeed: 0.7,      // rule: speed of heavy goods without a railway
  noWaterSpeed: 0.25,    // rule: speed of the copper plant without water
  noOreSpeed: 0.25,      // rule: speed of the copper plant when the mine is empty and it only melts scrap metal
  uglySpeed: 0.35,       // rule: speed of tourist camps on bare land or next to the copper plant

  projects: {
    // deal: before it is built, the player decides who pays, who buys and who works there.
    // power: minus = uses, plus = makes. herd: animals added each turn. graze: extra change to
    // the grass there. covers: groups of homes that stop burning coal. All rule.
    grid:     { line: 'grid', cost: 2, delay: 0, fx: { growth: 0.8, jobs: 0.4 } },
    water:    { line: 'water', cost: 2, delay: 0, graze: 1.5, fx: { jobs: 0.5 } },
    cashmere: { deal: ['pay', 'buy', 'work'], where: ['west', 'north', 'south'], cost: 4, delay: 0, crew: 2, coins: 2, power: -2, factory: true, sells: true, herd: 0.4,
      fx: { growth: 6, jobs: 2.5, variety: 3.5, skills: 0.4 } },
    copper:   { deal: ['pay', 'buy', 'work'], where: ['south', 'north'], cost: 4, delay: 0, crew: 2, coins: 6, orePrice: 1.5, power: -2, factory: true, sells: true, heavy: true, thirsty: true, graze: -2,
      fx: { growth: 16, jobs: 3, skills: 0.8 } },
    meat:     { deal: ['pay', 'buy', 'work'], where: ['west', 'north', 'east'], cost: 3, delay: 0, crew: 1, coins: 1.5, power: -1, factory: true, sells: true, heavy: true, herd: -0.6,
      fx: { growth: 3, jobs: 1.8, variety: 2.3 } },
    wind:     { deal: ['pay', 'work'], where: ['south', 'east'], cost: 4, delay: 1, power: 4, fx: { jobs: 0.3, variety: 0.8, air: 0.8 } },
    // Solar adds no power during a dzud or a power shortage: the days are short and dark.
    solar:    { where: ['south', 'west', 'east'], cost: 3, delay: 0, power: 2, weakInWinter: true, fx: { variety: 0.5, air: 0.5 } },
    heating:  { where: ['center'], cost: 4, delay: 0, power: -2, covers: 5, fx: { growth: -0.5 } },
    insulation: { where: ['center'], cost: 3, delay: 0, power: 1, covers: 3, once: { jobs: 2 }, fx: {} },
    pasture:  { where: ['west', 'north', 'east', 'south'], cost: 3, delay: 0, herd: -0.8, graze: 1.8, fx: { growth: -1 } },
    rescue:   { where: ['west', 'north', 'east', 'south'], cost: 2, delay: 0, fx: { jobs: 0.6 } },
    // opens: the first year it can work. The real refinery is planned for 2028, after several delays (see refinery in the texts).
    refinery: { opens: 2029, deal: ['pay', 'work'], where: ['south', 'east'], cost: 5, delay: 0, crew: 1, coins: 2.4, power: -1, factory: true, heavy: true,
      fx: { growth: 5, jobs: 1.5, skills: 0.5, variety: 1.5 } },
    // Big projects. They need others running first, and can be built once.
    battery:  { big: true, deal: ['pay', 'buy', 'work'], where: ['south', 'center'], cost: 5, delay: 0, crew: 2, coins: 5, power: -1, factory: true, sells: true, heavy: true, needs: ['copper', ['wind', 'solar']],
      fx: { growth: 15, jobs: 2.5, skills: 1, variety: 7 } },
    greencity: { big: true, where: ['center'], cost: 4, delay: 0, crew: 1, covers: 5, needs: ['heating', 'insulation'], fx: { growth: 3, jobs: 2.5, skills: 1 } },
    park:     { big: true, where: ['north', 'west'], cost: 4, delay: 0, crew: 1, stay: true, herd: -0.4, graze: 3, needs: ['pasture', 'tourism'],
      fx: { growth: 2, jobs: 1.5, variety: 2.5 } },
  },

};
