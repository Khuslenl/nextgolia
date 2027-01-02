// MONGOLIA: the 21 provinces and the capital. All real data.
// people: thousands of people, 2024, table 3.5. life: years a newborn can expect to live, 2024, table 3.30.
// Source for both: National Statistics Office of Mongolia, Mongolian Statistical Yearbook 2024 ('yearbook' in mongolia-sources.js).
const PROVINCES = {
  olgii: { people: 118.3, life: 76.00 }, uvs: { people: 84.9, life: 71.70 }, khovd: { people: 92.4, life: 75.04 }, zavkhan: { people: 70.7, life: 73.07 }, altai: { people: 56.5, life: 73.14 },
  khuvsgul: { people: 136.4, life: 69.70 }, arkhangai: { people: 91.6, life: 73.22 }, bulgan: { people: 60.3, life: 75.01 }, orkhon: { people: 111.9, life: 73.66 }, selenge: { people: 106.0, life: 71.68 }, darkhan: { people: 110.5, life: 68.60 },
  ub: { people: 1768.1, life: 72.45 }, tuv: { people: 91.6, life: 72.97 },
  khentii: { people: 79.2, life: 74.13 }, dornod: { people: 84.6, life: 71.27 }, sukhbaatar: { people: 65.8, life: 75.89 },
  dornogovi: { people: 72.1, life: 73.11 }, govisumber: { people: 18.2, life: 74.11 }, dundgovi: { people: 45.9, life: 75.78 }, umnugovi: { people: 77.4, life: 73.72 }, uvurkhangai: { people: 114.4, life: 72.67 }, bayankhongor: { people: 88.0, life: 72.32 },
};
// The whole country, for the numbers on the "Now" page, the map views and the reports. They only show
// what the game already works out. They never change its rules.
const NATION = {
  // People, in thousands. 2024: real, the same yearbook. 2040 and 2050: a real forecast by the United Nations
  // ('un2024'), not a fact. The years between are an estimate: even growth from one to the next.
  people: [[2024, 3544.8], [2040, 4095.6], [2050, 4501.5]],
  over15: 2352.8 / 3544.8, // estimate: people aged 15+ (1,466.3 thousand in the labor force and 886.5 thousand outside it, end of 2025, 'bulletin') for every person
  herd: 58.1,              // real: millions of animals at the end of 2025, a first count ('herd2025'). Later years follow the herds in the game.
  leave: 0.08,             // rule: when one group of workers leaves a region, its provinces lose 8% of their people to Ulaanbaatar
  unit: 50,                // rule: one unit of power in the game is shown as 50 megawatts
};
