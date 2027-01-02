// MONGOLIA: Nomin's life. Looked after by both owners. Nomin, her mother and Temuulen are made up.
// Everything here is a game rule. Her story never changes the country's numbers: the country changes her story.
// The words are in text-nomin.js, the steps in story.js, the screens in nomin.js.
const NOMIN = {
  // Where she grows up depends on how the game starts. at: her home region.
  homes: {
    ger:    { starts: ['smoke', 'debt', 'dark'], at: 'center', dream: 'heal' },
    steppe: { starts: ['steppe', 'empty'], at: 'west', dream: 'land' },
    gobi:   { starts: ['open', 'copper'], at: 'south', dream: 'build' },
  },
  // What has to be true in the country before something goes well for her. All rule.
  needs: { jobs: 60, air: 50, fair: 50, near: 2, town: 3 }, // near: projects in one countryside region before she can work there. town: before her town grows
  // At least one of these must be open before her kind of work has a place in Mongolia.
  field: {
    build: ['grid', 'heating', 'rail', 'wind', 'solar', 'refinery', 'battery', 'techpark'],
    heal:  ['schools', 'rescue', 'hospital'],
    land:  ['pasture', 'water', 'park', 'cashmere', 'brand', 'meat', 'farm'],
    art:   ['culture', 'tourism', 'script', 'exchange'],
  },
  // Her letters, in order. from: her age. long: left out of the short guided game.
  letters: [
    { id: 'dream', from: 11, ways: ['build', 'heal', 'land', 'art'] },
    { id: 'mom',   from: 15, ways: ['go', 'stay', 'work'], long: true },
    { id: 'study', from: 17, ways: ['home', 'abroad', 'trade'] },
    { id: 'way',   from: 21, ways: ['start', 'safe', 'help'] },
    { id: 'place', from: 24, ways: ['ub', 'land', 'away'] },
    { id: 'love',  from: 27, ways: ['yes', 'wait', 'no'], long: true },
    { id: 'test',  from: 29, ways: ['wait', 'tell', 'pay'], away: ['back', 'afar', 'stay'] }, // away: the question when she lives abroad
    { id: 'end',   from: 33 },
  ],
  // Her 2050. The first one that fits is hers. x: her answers, and ok (work in her field), jobs, fair, skills, village.
  // hint: the answers that lead there, shown in the collection.
  endings: {
    court:      { look: 'office', hint: ['test_pay'], if: (x) => x.test === 'pay' && x.fair },
    uneasy:     { look: 'office', hint: ['test_pay'], if: (x) => x.test === 'pay' },
    member:     { look: 'office', hint: ['way_help', 'test_tell'], if: (x) => x.test === 'tell' && x.fair && x.way === 'help' },
    brave:      { look: 'office', hint: ['test_tell'], if: (x) => x.test === 'tell' && x.fair },
    alone:      { look: 'plain', hint: ['test_tell'], if: (x) => x.test === 'tell' },
    bridge:     { look: 'away', hint: ['place_away', 'test_afar'], if: (x) => x.place === 'away' && x.test === 'afar' },
    twenty:     { look: 'office', hint: ['place_away', 'test_back'], if: (x) => x.back && x.jobs },
    abroadshop: { look: 'work', hint: ['study_trade', 'place_away', 'test_stay'], if: (x) => x.place === 'away' && x.study === 'trade' && x.dream !== 'art' },
    awaybuild:  { look: 'build', hint: ['dream_build', 'place_away', 'test_stay'], if: (x) => x.place === 'away' && x.dream === 'build' },
    awayheal:   { look: 'heal', hint: ['dream_heal', 'place_away', 'test_stay'], if: (x) => x.place === 'away' && x.dream === 'heal' },
    awayland:   { look: 'science', hint: ['dream_land', 'place_away', 'test_stay'], if: (x) => x.place === 'away' && x.dream === 'land' },
    awayart:    { look: 'art', hint: ['dream_art', 'place_away', 'test_stay'], if: (x) => x.place === 'away' },
    teacher:    { look: 'teach', hint: ['way_help', 'place_land'], if: (x) => x.way === 'help' && x.place === 'land' },
    khoroo:     { look: 'office', hint: ['way_help', 'place_ub'], if: (x) => x.way === 'help' && !x.back },
    space:      { look: 'science', hint: ['dream_build', 'study_home', 'way_start'], if: (x) => x.way === 'start' && x.ok && x.dream === 'build' && x.study === 'home' && x.skills },
    village:    { look: 'office', hint: ['way_start', 'place_land'], if: (x) => x.way === 'start' && x.ok && x.place === 'land' },
    cobuild:    { look: 'build', hint: ['dream_build', 'way_start'], if: (x) => x.way === 'start' && x.ok && x.dream === 'build' },
    coheal:     { look: 'heal', hint: ['dream_heal', 'way_start'], if: (x) => x.way === 'start' && x.ok && x.dream === 'heal' },
    coland:     { look: 'land', hint: ['dream_land', 'way_start'], if: (x) => x.way === 'start' && x.ok && x.dream === 'land' },
    coart:      { look: 'art', hint: ['dream_art', 'way_start'], if: (x) => x.way === 'start' && x.ok },
    again:      { look: 'plain', hint: ['way_start'], if: (x) => x.way === 'start' },
    taxi:       { look: 'taxi', hint: ['way_safe'], if: (x) => !x.ok && x.study !== 'trade' },
    twojobs:    { look: 'work', hint: ['study_trade', 'way_safe'], if: (x) => !x.ok },
    master:     { look: 'build', hint: ['dream_build', 'study_trade', 'place_ub'], if: (x) => x.study === 'trade' && x.dream === 'build' && x.place === 'ub' },
    ambulance:  { look: 'heal', hint: ['dream_heal', 'study_trade'], if: (x) => x.study === 'trade' && x.dream === 'heal' },
    drone:      { look: 'land', hint: ['dream_land', 'study_trade', 'place_land'], if: (x) => x.study === 'trade' && x.dream === 'land' && x.place === 'land' },
    garden:     { look: 'land', hint: ['dream_land', 'study_trade', 'place_ub'], if: (x) => x.study === 'trade' && x.dream === 'land' },
    landbuild:  { look: 'build', hint: ['dream_build', 'place_land'], if: (x) => x.place === 'land' && x.dream === 'build' },
    landheal:   { look: 'heal', hint: ['dream_heal', 'place_land'], if: (x) => x.place === 'land' && x.dream === 'heal' },
    landland:   { look: 'land', hint: ['dream_land', 'place_land'], if: (x) => x.place === 'land' && x.dream === 'land' },
    landart:    { look: 'art', hint: ['dream_art', 'place_land'], if: (x) => x.place === 'land' },
    ubbuild:    { look: 'build', hint: ['dream_build', 'study_home', 'place_ub'], if: (x) => x.dream === 'build' },
    ubheal:     { look: 'heal', hint: ['dream_heal', 'study_home', 'place_ub'], if: (x) => x.dream === 'heal' },
    ubland:     { look: 'science', hint: ['dream_land', 'study_home', 'place_ub'], if: (x) => x.dream === 'land' },
    ubart:      { look: 'art', hint: ['dream_art', 'place_ub'], if: () => true },
  },
  space: 75, // skills before a team in Mongolia can build a satellite
};
