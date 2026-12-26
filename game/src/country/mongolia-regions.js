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
