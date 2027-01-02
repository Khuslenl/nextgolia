// MONGOLIA: the eight questions, what each answer does, and the two bad years.
// Everything in this file is a game rule, except START.income and GOAL.income (see FACTS).
// inc  = extra growth of income, in percent, during that period
// life = points for everyday life (jobs, schools, hospitals)
// land = points for nature (air, pasture, water)
// gives = what the country has from now on. Later answers look at it.
// when  = [what the country needs, which text line to show, how the effect changes]
//         "!x" means: does NOT have x. The first line that fits is used for the text, and all changes count.
const START = { income: 7101, life: 40, land: 45 };
const GOAL = { income: 38359, life: 75, land: 60 };
const YEARS = [2027, 2030, 2033, 2036, 2039, 2042, 2045, 2048, 2050];
const QUIET_GROWTH = 17; // income grows this much in each period even without a good choice, in percent

const QUESTIONS = [
  { id: 'power', answers: {
    coal: { inc: 13, life: 4, land: -7, gives: ['power'] },
    sun: { inc: 5, life: 3, land: 5, gives: ['power'] },
    warm: { inc: 2, life: 8, land: 9 } } },
  { id: 'boom', answers: {
    cash: { inc: 3, life: 10, land: 0 },
    fund: { inc: 2, life: 0, land: 0, gives: ['fund'] },
    rail: { inc: 10, life: 4, land: 0, gives: ['rail'] } } },
  { id: 'herds', answers: {
    more: { inc: 10, life: 7, land: -7 },
    care: { inc: 1, life: 3, land: 11, gives: ['hay'] },
    mill: { inc: 14, life: 5, land: 0, gives: ['mill'], when: [['!power', 'mill_nopower', { inc: -8, life: -2 }], ['rail', 'mill_rail', { inc: 4 }]] } } },
  { id: 'youth', answers: {
    school: { inc: 4, life: 6, land: 0, gives: ['skill'] },
    care4: { inc: 2, life: 13, land: 0 },
    loans: { inc: 13, life: 5, land: -2, gives: ['shops'] } } },
  { id: 'city', answers: {
    homes: { inc: 5, life: 9, land: 9 },
    metro: { inc: 11, life: 7, land: 4 },
    towns: { inc: 7, life: 7, land: 6, when: [['rail', 'towns_rail', { inc: 8, life: 3 }]] } } },
  { id: 'slump', answers: {
    borrow: { inc: 5, life: 8, land: 0, gives: ['debt'] },
    cut: { inc: 7, life: -3, land: 4 },
    mine: { inc: 17, life: 3, land: -12 } } },
  { id: 'next7', answers: {
    smelter: { inc: 24, life: 5, land: -4, when: [['!power', 'smelter_nopower', { inc: -13, life: -2 }], ['skill', 'smelter_skill', { inc: 7 }]] },
    guests: { inc: 7, life: 4, land: 0, when: [['clean', 'guests_clean', { inc: 15, life: 2 }], ['!clean', 'guests_dirty', {}]] },
    tech: { inc: 8, life: 4, land: 0, when: [['skill', 'tech_skill', { inc: 20, life: 3 }], ['!skill', 'tech_noskill', {}]] } } },
  { id: 'last', answers: {
    health: { inc: 1, life: 13, land: 0 },
    heal: { inc: 2, life: 3, land: 13 },
    roads: { inc: 13, life: 6, land: 0 } } },
];
const CLEAN = 55; // tourists come when nature has at least this many points

// The years that hurt. after = comes after this question. The first case that fits is the one that happens.
const EVENTS = [
  { id: 'dzud', after: 2, year: 2035, cases: [
    ['hay', 'dzud_hay', { inc: -1, life: 0, land: 0 }],
    ['worn', 'dzud_worn', { inc: -9, life: -7, land: -4 }],
    ['', 'dzud_open', { inc: -6, life: -4, land: 0 }]] },
  { id: 'crash', after: 4, year: 2041, cases: [
    ['fund', 'crash_fund', { inc: 0, life: 2, land: 0 }],
    ['mill', 'crash_mill', { inc: -8, life: -3, land: 0 }],
    ['shops', 'crash_shops', { inc: -8, life: -3, land: 0 }],
    ['', 'crash_open', { inc: -14, life: -6, land: 0 }]] },
  { id: 'debt', after: 7, year: 2050, cases: [
    ['debt', 'debt_due', { inc: -9, life: -2, land: 0 }]] },
];
const WORN = 40; // pasture is worn out when nature is below this

// Real facts, one for each question. Words are in text.js as fact_<id>.
// real = published by the source, estimate = worked out from it.
const FACTS = {
  power: { kind: 'real', who: 'Energy Regulatory Commission', url: 'https://fliphtml5.com/seigx/ERC-statistic---2025-eng/' },
  boom: { kind: 'real', who: 'iKon.mn', url: 'https://ikon.mn/n/3kml' },
  herds: { kind: 'real', who: 'UNDP', url: 'https://www.undp.org/sites/g/files/zskgke326/files/2025-06/en_summary_socio-economic_impact_assessment_of_dzud_2023-2024_dzud_resilience_strategy_policy_recommendations.pdf' },
  youth: { kind: 'real', who: 'UN', url: 'https://www.un.org/sites/un2.un.org/files/imrf-mongolia.pdf' },
  city: { kind: 'real', who: 'UNICEF', url: 'https://www.unicef.org/media/178416/file/260116_AirPollution_Mongolia.pdf.pdf' },
  slump: { kind: 'real', who: 'IMF, FRED', url: 'https://fred.stlouisfed.org/data/PCOPPUSDA' },
  next7: { kind: 'real', who: 'IFC', url: 'https://www.ifc.org/content/dam/ifc/doc/2026/mongolia-private-sector-diagnostic-en.pdf' },
  last: { kind: 'real', who: 'World Bank', url: 'https://api.worldbank.org/v2/country/MNG/indicator/SI.POV.NAHC?format=json&per_page=10' },
  income: { kind: 'real', who: 'World Bank', url: 'https://api.worldbank.org/v2/country/MNG/indicator/NY.GDP.PCAP.CD?format=json&per_page=10' },
  goal: { kind: 'goal', who: 'vision2050.gov.mn', url: 'https://vision2050.gov.mn/eng/vis4.html' },
};
