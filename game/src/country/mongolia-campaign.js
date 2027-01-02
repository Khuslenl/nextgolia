// MONGOLIA: what makes every game and every turn different. Looked after by both owners.
// Kinds of turns, market prices, inflation, the focus of a decade, and the seven starting situations.
// Everything here is a game rule and made up, unless a line says "real". The words are in text-campaign.js.
const CAMPAIGN = {
  // rule: one unit of money in the engine is shown as this many million US dollars. It puts the prices of
  // projects in a believable range (a refinery costs about a billion dollars). It isn't a real price list.
  unit: 200,

  // What a turn is about. Every kind has its own steps, so turns don't repeat each other.
  // build: only the plan, with one more work crew. people: questions, stories and ministers, no problem.
  // crisis: a problem first. summit: other countries put their offers on one table.
  // review: the check of Vision 2050. Real: the plan has three stages, 2021-2030, 2031-2040 and 2041-2050
  // (source: goal), so the reviews come when a new stage begins.
  kinds: {
    learn:  { fixed: ['build', 'crisis', 'people', 'review', 'summit', 'crisis'] },
    full:   { review: [3], bag: ['crisis', 'crisis', 'crisis', 'people', 'people', 'summit', 'build'] },
    vision: { review: [2, 7], bag: ['crisis', 'crisis', 'crisis', 'crisis', 'people', 'people', 'people', 'summit', 'summit', 'build'] },
  },
  hours: { people: 4, summit: 2 }, // rule: how many people, or countries, you have time for
  crew: { build: 1 },              // rule: more work crews when nothing else asks for them
  table: 3,                        // rule: offers on the table of a summit
  hit: 1.25,                       // rule: there are fewer problems than turns, so each one hits harder

  // Market prices. 100 is a usual year. They move in slow waves, so the past and the forecast say something
  // about the future. (rule, but copper really does move like this. Source: copperprice)
  prices: { low: 55, high: 150, wave: [28, 42], period: [4.5, 7], noise: 5, error: 8, fixed: 0.92, digs: 45, makes: 15 }, // digs, makes: what digging one unit, or making it, costs, so profits move more than prices. fixed: a buyer who promises a price for good pays a little less than today's

  // Inflation: how much dearer life gets, percent a year. (rule)
  // Spending more than the country can build with pushes it up. Above dear, everything costs more. Above angry, people feel it.
  inflation: {
    start: 7, base: 4, push: 1.3, move: 0.6, low: 2, high: 32, dear: 8, more: 0.025, angry: 12, mood: { families: -0.9, young: -0.6, business: -0.5 }, slows: 0.25,
    room: { learn: 7, full: 5, vision: 8 }, grows: 0.8, // how much can be spent in a turn before prices rise, and how much more each turn
    bank: { cheap: { goal: 5, growth: 2.5 }, normal: { goal: 0, growth: 0 }, tight: { goal: -5, growth: -2.5 } }, // the interest rate
  },

  // The focus of the next ten years, picked at a review. Its projects cost less, and it brings a little every turn.
  focus: {
    industry: { less: 0.2, goal: 'economy', projects: ['cashmere', 'meat', 'copper', 'refinery', 'battery', 'brand', 'coldtrain', 'techpark', 'farm', 'startup', 'exchange'], fx: { growth: 3, variety: 0.8 } },
    people:   { less: 0.2, goal: 'people', projects: ['schools', 'hospital', 'kinder', 'culture', 'sports', 'script', 'research', 'diaspora', 'techpark'], fx: { skills: 0.9, jobs: 0.4 } },
    land:     { less: 0.2, goal: 'green', projects: ['pasture', 'park', 'reservoir', 'restore', 'wind', 'solar', 'water', 'rescue'], fx: {}, graze: 1.2 },
    city:     { less: 0.2, goal: 'city', projects: ['insulation', 'heating', 'greencity', 'housing', 'buses', 'satellite'], fx: { air: 1.1 } },
    regions:  { less: 0.2, goal: 'regions', projects: ['rail', 'grid', 'water', 'port', 'tourism', 'guard', 'rescue', 'farm', 'meat'], fx: { jobs: 0.5, variety: 0.4 } },
    state:    { less: 0.2, goal: 'governance', projects: ['office', 'emongolia', 'civil', 'justice', 'cyber', 'missions', 'loans', 'fund'], fx: { delivery: 1.4 } },
  },

  // Where a game begins, and what you promise. Every start changes the country and brings its own problems.
  // The fields are like the ones in WORLDS. problems: some of the ones this country gets. m: numbers at the start.
  // The promise has three dates. pay: money for a kept date, miss: what a broken one costs. (all rule)
  promise: { pay: 4, mood: 5, miss: { delivery: -4, mood: -6 }, years: [2032, 2040, 2050] },
  starts: {
    open:   { problems: ['boom', 'crash', 'trend', 'video'], promise: [['m', 'variety', 36], ['m', 'variety', 46], ['m', 'variety', 60]] },
    smoke:  { stoves: 2, m: { air: 36 }, problems: ['fuel', 'blackout', 'measles'], promise: [['m', 'air', 42], ['m', 'air', 52], ['m', 'air', 65]] },
    debt:   { start: { debt: 9 }, problems: ['crash', 'strike', 'prices'], promise: [['debt', 9], ['debt', 5], ['debt', 1]] },
    steppe: { herd: 1, land: -9, problems: ['dzud', 'drought', 'dust', 'fmd'], promise: [['greens', 1], ['greens', 3], ['greens', 4]] },
    copper: { ore: -14, m: { variety: 24 }, problems: ['crash', 'border', 'strike'], promise: [['m', 'jobs', 58], ['m', 'jobs', 61], ['m', 'jobs', 66]] },
    empty:  { move: 1, problems: ['dzud', 'youth', 'flood', 'thaw'], promise: [['rural', 6], ['rural', 7], ['rural', 9]] },
    dark:   { power: -3, problems: ['blackout', 'fuel', 'dust', 'border'], promise: [['spare', 0], ['spare', 3], ['spare', 6]] },
  },
};
// The guided first game: six turns of four years, so it takes about ten minutes. Always on Easy. (rule)
const LEARN = {
  turns: Array.from({ length: 6 }, (_, i) => ({ from: 2027 + i * 4, to: 2030 + i * 4, age: 13 + i * 4 })),
  startCoins: 10, taxes: { base: 1, double: 2 }, crews: [[0, 3], [50, 4], [70, 5], [88, 6]],
  quiet: true, // no ministries behind projects: that comes in the full game
  votesFrom: 3, // parliament starts to vote on the plan in this turn (0 is the first)
};
// The rules of a mode, from the usual ones.
const campaignRules = (eco, mode) => ({ ...eco, ...(mode === 'learn' ? LEARN : {}), campaign: { ...CAMPAIGN, kinds: CAMPAIGN.kinds[mode], hours: mode === 'learn' ? { ...CAMPAIGN.hours, people: 2, summit: 1 } : CAMPAIGN.hours, room: CAMPAIGN.inflation.room[mode] } });
// Everything makeEngine needs for one mode and one level.
function rulesOf(mode, level, old) {
  const [base, places, factories] = mode === 'vision' ? visionRules(ECONOMICS, REGIONS, FACTORIES, level, old) : [ECONOMICS, REGIONS, FACTORIES], [eco, ties] = levelRules(campaignRules(base, mode), WORLD, level);
  return [eco, factories, places, HELP, ties, CHOICES, GOVERNMENT, STORIES];
}
