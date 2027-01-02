// MONGOLIA: everything the country has. The projects, the moments, the goals and the facts.
// Every number here is a GAME RULE, made up so the game plays well, except START.income and GOAL.income (see FACTS).
// Factories, power and nature numbers belong to the Factories owner, money and growth to the Economics owner.
const START = { income: 7101, life: 38, land: 46, money: 9 };
const GOAL = { income: 38359, life: 75, land: 60 };
const YEARS = [2027, 2030, 2033, 2036, 2039, 2042, 2045, 2048, 2050]; // the turns begin in these years. The last turn is the last budget.
const RULES = {
  budget: 5,      // money the country gets every turn
  power: 1,       // spare power at the start
  crews: 2,       // projects you can start in one turn
  each: { inc: 15, life: -2, land: -2 }, // what happens every turn on its own: income grows a little, smoke and herds wear nature down
  loan: { get: 5, pay: 3, turns: 3, last: 4 }, // borrow 5 now, pay 3 in each of the next 3 turns. Not after turn 5 (2039)
  clean: 55,      // tourists come when nature has at least this much
  worn: 40,       // below this the pasture is worn out
  last: { income: 1.3, life: 1.1, land: 1.1 }, // the last budget: what one unit of money adds (income in percent)
};

// THE PROJECTS. Each one works every turn after it is built, so an early one gives more than a late one.
// at = region on the map, from = the turn it opens, cost = money once
// money, inc (growth of income, percent), life, land = every turn. power = makes (+) or uses (-) power
// needs = without it the project works at half speed: another project, or 'clean' (nature is clean enough)
const KINDS = ['power', 'work', 'people', 'nature'];
const PROJECTS = {
  coal:       { kind: 'power', at: 'center', from: 0, cost: 3, power: 4, land: -2, model: 'refinery' },
  wind:       { kind: 'power', at: 'south', from: 0, cost: 6, power: 3 },
  reservoir:  { kind: 'power', at: 'west', from: 3, cost: 8, power: 5, life: 1, land: -1 },

  cashmere:   { kind: 'work', at: 'west', from: 0, cost: 5, money: 2, inc: 3, life: 1, land: -1, power: -1, needs: 'pasture' },
  rail:       { kind: 'work', at: 'east', from: 1, cost: 6, inc: 2, life: 1 },
  meat:       { kind: 'work', at: 'east', from: 1, cost: 5, money: 2, inc: 4, power: -1, needs: 'rail' },
  tourism:    { kind: 'work', at: 'north', from: 1, cost: 5, money: 1, inc: 3, life: 1, needs: 'clean' },
  copper:     { kind: 'work', at: 'south', from: 1, cost: 8, money: 5, inc: 13, land: -2, power: -2, needs: 'water' },
  techpark:   { kind: 'work', at: 'center', from: 3, cost: 7, money: 2, inc: 8, power: -2, needs: 'schools' },

  schools:    { kind: 'people', at: 'center', from: 0, cost: 5, inc: 1, life: 2 },
  hospital:   { kind: 'people', at: 'center', from: 1, cost: 5, life: 3, power: -1 },
  housing:    { kind: 'people', at: 'center', from: 2, cost: 6, inc: 1, life: 2, land: 1, power: -1 },
  startup:    { kind: 'people', at: 'center', from: 3, cost: 5, inc: 3, life: 1 },

  pasture:    { kind: 'nature', at: 'east', from: 0, cost: 5, land: 2 },
  insulation: { kind: 'nature', at: 'center', from: 0, cost: 4, life: 1, land: 2 },
  water:      { kind: 'nature', at: 'south', from: 1, cost: 5, life: 1 },
  park:       { kind: 'nature', at: 'north', from: 2, cost: 5, land: 3 },
};

// THE MOMENTS. One comes at the start of every turn after the first. The same years in every game, so there is no luck.
// look = weather and light on the map, view = where the camera goes, sound = name in sound.js
// hit  = what happens before you answer. The first case that fits: [what the country has, which line to show, what changes]
// answers: need = only open if the country has this. Changes: money, inc (percent, once), life, land (points, once), each = every turn from now on, gives = the country has this from now on
// when = the first line that fits is shown and its changes are added
const MOMENTS = [
  null,
  { id: 'boom', look: 'boom', view: 'mine', sound: 'news_good', answers: {
    fund: { gives: ['fund'] },
    spend: { money: 6 },
    share: { life: 14 } } },
  { id: 'investor', look: 'gray', view: 'mine', sound: 'news_crowd', answers: {
    sell: { money: 9, each: { money: -1, land: -1 } },
    teach: { money: 3, gives: ['schools'] },
    own: { life: 5, each: { inc: 1 } } } },
  { id: 'dzud', danger: true, look: 'dzud', view: 'west', sound: 'news_wind', hit: [
      ['pasture', 'dzud_ok', { life: -1 }],
      ['worn', 'dzud_worn', { life: -9, land: -4, inc: -5 }],
      ['', 'dzud_open', { life: -6, inc: -3 }]],
    answers: {
      feed: { money: -2, life: 9 },
      city: { inc: 11, life: 3, land: -5 },
      fewer: { land: 6, inc: -6, when: [['cashmere', 'fewer_mill', { inc: 3 }]] } } },
  { id: 'youth', look: 'clean', view: 'city', sound: 'news_crowd', answers: {
    wages: { life: 11, each: { money: -1 } },
    home: { need: 'techpark|startup', inc: 9, life: 4 },
    leave: { money: 6, inc: -3, life: -4 } } },
  { id: 'crash', danger: true, look: 'crash', view: 'mine', sound: 'news_fall', hit: [
      ['fund', 'crash_fund', {}],
      ['many', 'crash_many', { money: -4, inc: -4, life: -4 }],
      ['', 'crash_open', { money: -7, inc: -10, life: -8 }]],
    answers: {
      cut: { money: 4, life: -5 },
      mine: { money: 6, inc: 5, land: -9 },
      wait: { inc: -2, when: [['loan', 'wait_loan', { inc: -5, life: -4 }]] } } },
  { id: 'dry', danger: true, look: 'drought', view: 'south', sound: 'news_water', hit: [
      ['water', 'dry_ok', { land: -2 }],
      ['', 'dry_open', { life: -4, land: -6 }]],
    answers: {
      herders: { land: 3, life: 3, inc: -4 },
      plants: { inc: 14, land: -3, when: [['!copper', 'plants_few', { inc: -5 }]] },
      reuse: { money: -4, land: 4, inc: 3 } } },
  null,
];
const MANY = ['cashmere', 'meat', 'tourism', 'techpark', 'startup']; // work that does not depend on mines. 'many' = three or more of these

// The kinds of country you can end up with. The first one that fits. ids = projects that must stand.
const COUNTRIES = [
  ['tech', ['techpark', 'startup', 'schools']],
  ['green', ['wind', 'tourism', 'park'], ['coal', 'copper']],
  ['copperland', ['copper', 'water']],
  ['steppe', ['cashmere', 'meat', 'pasture']],
  ['guestland', ['tourism', 'insulation']],
  ['caring', ['hospital', 'housing', 'schools']],
  ['mixed', []],
];

// Real facts shown after each turn. Words are in text.js as fact_<id>.
const FACTS = [
  { id: 'power', who: 'Energy Regulatory Commission', url: 'https://fliphtml5.com/seigx/ERC-statistic---2025-eng/' },
  { id: 'boom', who: 'iKon.mn', url: 'https://ikon.mn/n/3kml' },
  { id: 'next7', who: 'IFC', url: 'https://www.ifc.org/content/dam/ifc/doc/2026/mongolia-private-sector-diagnostic-en.pdf' },
  { id: 'herds', who: 'UNDP', url: 'https://www.undp.org/sites/g/files/zskgke326/files/2025-06/en_summary_socio-economic_impact_assessment_of_dzud_2023-2024_dzud_resilience_strategy_policy_recommendations.pdf' },
  { id: 'youth', who: 'UN', url: 'https://www.un.org/sites/un2.un.org/files/imrf-mongolia.pdf' },
  { id: 'slump', who: 'IMF, FRED', url: 'https://fred.stlouisfed.org/data/PCOPPUSDA' },
  { id: 'city', who: 'UNICEF', url: 'https://www.unicef.org/media/178416/file/260116_AirPollution_Mongolia.pdf.pdf' },
  { id: 'last', who: 'World Bank', url: 'https://api.worldbank.org/v2/country/MNG/indicator/SI.POV.NAHC?format=json&per_page=10' },
];
