// MONGOLIA: the five regions. The land is real, the numbers are game rules.
// people: groups of working people. herd: how many animals press on the grass. slots: how many
// projects fit (railways and power lines need no slot). rail, grid, water: what is there in 2027.
const REGIONS = {
  west:   { people: 3, herd: 4, grass: 56, slots: 3, rail: false, grid: false, water: true },
  north:  { people: 4, herd: 3, grass: 64, slots: 3, rail: true, grid: true, water: true },
  center: { people: 8, herd: 0, grass: 58, slots: 6, rail: true, grid: true, water: true, city: true },
  east:   { people: 3, herd: 3, grass: 62, slots: 3, rail: false, grid: false, water: true },
  south:  { people: 2, herd: 2, grass: 50, slots: 4, rail: true, grid: false, water: false },
};
// The starting conditions. Every game gets one good one and one hard one, and the player sees
// both before the first decision. Made up, not a forecast.
// cost: coins added to a project. boost: how much more a project sells. drift: extra change each
// turn. herd: extra animals everywhere. power: units at the start. ore: extra copper.
const WORLDS = {
  good: {
    sunny:     { cost: { solar: -2 } },
    railmoney: { cost: { rail: -2 } },
    fashion:   { boost: { cashmere: 1.5, brand: 1.5 } },
    travelers: { boost: { tourism: 1.5, park: 1.5 } },
    richmine:  { ore: 10, drift: { variety: -1 } },
  },
  hard: {
    herds:     { herd: 1 },
    cold:      { stoves: 2 },
    oldgrid:   { power: -3 },
    young:     { drift: { jobs: -1.2 } },
    olddebt:   { start: { debt: 8 } },
  },
};
