// MONGOLIA: the long stories. Looked after by both owners. Everything here is made up and a game rule, but each story
// starts from something that really happened or could happen (the real facts are in text-state.js and mongolia-sources.js).
//
// A story starts because of what you did or left undone (start: all must be true, any: one of them). Nothing is random.
// post: the minister it belongs to. If you have no time for a scene, that minister decides: the way with their
// name in by, or else the way called left. from: the first turn, counted in the game of twelve turns.
// A way can have:
//   if     it is only possible when this is true
//   now    coins once. once: numbers that change this turn. mood: how a group feels, it fades again
//   stay   what holds until 2050, the same words as an answer in mongolia-choices.js
//   lean, trust, stoves: as in mongolia-choices.js. faith: how loyal your ministers are. drop: this minister has to go
//   next   [scene, turns] what comes after. Without next, the story ends here
const STORIES = {
  coal: { post: 'money', from: 1, start: [['nolaw', 'open']], scenes: {
    a: { who: 'driver', at: 'south', left: 'quiet', ways: {
      open: { by: ['accountant'], once: { delivery: 2 }, mood: { business: -5, young: 4 }, faith: { works: -6 }, next: ['calm', 1] },
      quiet: { by: ['trader'], next: ['square', 1] },
      fix: { by: ['banker'], now: 3, next: ['square', 1] } } },
    calm: { who: 'student', at: 'city', left: 'pay', ways: {
      judge: { by: ['accountant'], now: -1, once: { delivery: 2 }, next: ['court', 2] },
      law: { if: ['law', 'open'], stay: { coins: 0.7, fx: { delivery: 0.4 } } },
      pay: { by: ['banker', 'trader'], now: 3, once: { delivery: -3 }, mood: { young: -6 } } } },
    square: { who: 'student', at: 'city', left: 'clear', ways: {
      listen: { by: ['trader'], once: { delivery: 1 }, mood: { families: 5, young: 5 }, next: ['court', 2] },
      names: { by: ['accountant'], once: { delivery: 4 }, mood: { business: -8, young: 8 }, faith: { money: -12, works: -8 }, next: ['court', 1] },
      clear: { once: { delivery: -4 }, mood: { young: -14, families: -10 }, next: ['doubt', 1] } } },
    court: { who: 'official', at: 'city', left: 'deal', ways: {
      free: { by: ['accountant'], stay: { coins: 0.5, fx: { delivery: 0.4 } }, mood: { business: -4 } },
      deal: { now: 5, once: { delivery: -3 }, mood: { young: -6 } } } },
    doubt: { who: 'grandma', at: 'city', left: 'wait', ways: {
      fire: { drop: true, once: { delivery: 3 }, mood: { families: 4 } },
      books: { if: ['m', 'delivery', 55], once: { delivery: 2, skills: 1 }, mood: { young: 6 } },
      wait: { once: { delivery: -4 }, mood: { families: -6, young: -6 } } } } } },

  dam: { post: 'works', from: 2, any: [['dark', 1], ['dial', 'works', 1], ['minister', 'engineer', 3]], scenes: {
    a: { who: 'scientist', at: 'north', left: 'save', ways: {
      big: { by: ['engineer', 'boss'], now: -4, mood: { herders: -5 }, next: ['letter', 1] },
      small: { by: ['inventor'], now: -3, stay: { power: 1, like: { herders: 1 } } },
      save: { once: { jobs: -1 }, stay: { power: 1, like: { families: -2 } } } } },
    letter: { who: 'official', at: 'north', left: 'go', ways: {
      share: { by: ['inventor'], now: -1, trust: { russia: 6 }, next: ['water', 1] },
      go: { by: ['boss'], trust: { russia: -14 }, next: ['water', 1] },
      halt: { once: { delivery: -3 }, mood: { herders: 8 } } } },
    water: { who: 'elder', at: 'north', left: 'rush', ways: {
      move: { by: ['engineer'], now: -2, mood: { herders: 5 }, stay: { power: 3 } },
      low: { by: ['inventor'], stay: { power: 2, graze: 0.3 } },
      rush: { by: ['boss'], mood: { herders: -14 }, stay: { power: 3, graze: -0.3 } } } } } },

  sick: { post: 'people', from: 1, any: [['thin', 'people', 1], ['crowded', 2], ['minister', 'champion', 2]], scenes: {
    a: { who: 'doctor', at: 'east', left: 'wait', ways: {
      all: { by: ['doctor'], now: -3, once: { jobs: 1 }, mood: { families: 6, herders: 3 } },
      close: { by: ['teacher'], once: { skills: -2 }, next: ['rumor', 1] },
      wait: { next: ['full', 1] } } },
    rumor: { who: 'grandma', at: 'city', left: 'fine', ways: {
      elders: { by: ['doctor', 'teacher'], now: -1, once: { skills: 1 }, mood: { families: 5 } },
      ride: { if: ['chose', 'doctor', 'a'], mood: { herders: 6 }, stay: { fx: { jobs: 0.3 } } },
      fine: { once: { delivery: -1 }, mood: { herders: -8, families: -3 } } } },
    full: { who: 'doctor', at: 'city', left: 'army', ways: {
      army: { by: ['champion'], now: -2, once: { jobs: -2 }, next: ['rumor', 1] },
      abroad: { by: ['teacher'], now: -1, lean: { third: 1 }, trust: { third: 4 }, once: { jobs: -1 } },
      beds: { by: ['doctor'], now: -4, once: { jobs: -1 }, stay: { fx: { jobs: 0.4 }, like: { families: 4 } } } } } } },

  town: { post: 'works', from: 2, start: [['has', 'copper', 'refinery', 'battery', 'port']], scenes: {
    a: { who: 'worker', at: 'south', left: 'grow', ways: {
      build: { by: ['engineer'], now: -4, mood: { families: 6 }, next: ['ten', 2] },
      camps: { by: ['boss'], now: 1, mood: { business: 4, families: -3 }, next: ['fire', 1] },
      grow: { once: { air: -1 }, next: ['fire', 1] } } },
    fire: { who: 'shop', at: 'south', left: 'sorry', ways: {
      late: { by: ['engineer', 'inventor'], now: -5, mood: { families: 4 }, next: ['ten', 2] },
      send: { once: { jobs: -3 }, mood: { business: -6 } },
      sorry: { by: ['boss'], mood: { families: -10 }, next: ['shift', 2] } } },
    ten: { who: 'teacher', at: 'south', left: 'party', ways: {
      second: { by: ['inventor', 'engineer'], now: -3, stay: { coins: 0.9, fx: { variety: 0.4 } } },
      train: { if: ['has', 'schools'], once: { skills: 3 }, stay: { fx: { jobs: 0.4 } } },
      party: { by: ['boss'], now: 3, next: ['shift', 2] } } },
    shift: { who: 'worker', at: 'south', left: 'leave', ways: {
      bus: { by: ['engineer'], now: -2, once: { jobs: -1 }, mood: { families: 2 } },
      pit: { by: ['inventor'], if: ['m', 'skills', 62], now: -2, stay: { fx: { jobs: 0.4, variety: 0.4 } } },
      leave: { once: { jobs: -4 }, mood: { families: -8 } } } } } },

  move: { post: 'land', from: 2, start: [['crowded', 1]], scenes: {
    a: { who: 'herder', at: 'city', left: 'ban', ways: {
      plots: { by: ['ranger'], now: -3, stay: { covers: 1 }, mood: { herders: 6 }, next: ['three', 1] },
      ban: { by: ['scientist'], once: { air: 1 }, mood: { herders: -10 }, next: ['paper', 1] },
      home: { by: ['elder'], now: -2, stoves: -1, mood: { herders: 6 }, stay: { graze: -0.3 } } } },
    three: { who: 'teacher', at: 'city', left: 'shifts', ways: {
      school: { by: ['ranger', 'elder'], now: -3, stay: { fx: { skills: 0.5 } } },
      online: { if: ['m', 'skills', 60], once: { skills: 2 }, mood: { young: 5 } },
      shifts: { once: { skills: -3 }, mood: { families: -7 } } } },
    paper: { who: 'mother', at: 'city', left: 'fines', ways: {
      sign: { by: ['elder', 'ranger'], once: { delivery: 2 }, mood: { herders: 8, families: 3 }, next: ['three', 1] },
      fines: { by: ['scientist'], now: 2, stoves: 1, once: { delivery: -2 }, mood: { herders: -8 } } } } } },

  bank: { post: 'money', from: 2, any: [['owes', 12], ['minister', 'banker', 2], ['dial', 'money', -1]], scenes: {
    a: { who: 'shop', at: 'city', left: 'fall', ways: {
      safe: { by: ['trader', 'accountant'], now: -3, mood: { families: 5 }, next: ['owes', 1] },
      sell: { by: ['banker'], now: 2, lean: { third: 1 }, stay: { coins: -0.4 } },
      fall: { once: { variety: -2, jobs: -1 }, mood: { families: -12, business: -6 } } } },
    owes: { who: 'boss', at: 'city', left: 'hush', ways: {
      names: { by: ['accountant'], now: 3, once: { delivery: 3 }, mood: { business: -9 } },
      rules: { by: ['trader'], if: ['law', 'open'], stay: { fx: { growth: 0.6, delivery: 0.3 } } },
      hush: { by: ['banker'], once: { delivery: -4 }, mood: { families: -6, business: 5 } } } } } },

  dino: { post: 'land', from: 1, scenes: {
    a: { who: 'scientist', at: 'south', left: 'photo', ways: {
      court: { by: ['scientist'], now: -1, trust: { third: 3 }, next: ['home', 1] },
      buy: { by: ['ranger'], now: -3, next: ['home', 1] },
      photo: { by: ['elder'], once: { variety: 1 }, mood: { young: -5 } } } },
    home: { who: 'child', at: 'south', left: 'capital', ways: {
      gobi: { by: ['elder', 'ranger'], now: -2, stay: { like: { herders: 3 }, boost: { tourism: 1.2 } }, next: ['digger', 1] },
      capital: { by: ['scientist'], now: -1, once: { skills: 2 }, mood: { herders: -3 }, next: ['digger', 1] },
      train: { if: ['count', 1, 'rail'], now: -1, once: { skills: 1, variety: 1 }, mood: { young: 8, families: 4 }, next: ['digger', 1] } } },
    digger: { who: 'driver', at: 'south', left: 'jail', ways: {
      guide: { by: ['elder', 'scientist'], stay: { fx: { variety: 0.4 } } },
      jail: { by: ['ranger'], once: { delivery: 2 } } } } } },

  raise: { post: 'people', from: 2, any: [['thin', 'people', 1], ['sad', 'families', 42], ['low', 'jobs', 46]], scenes: {
    a: { who: 'teacher', at: 'city', left: 'none', ways: {
      full: { by: ['doctor', 'teacher'], now: -4, stay: { coins: -0.3, fx: { skills: 0.5 } }, mood: { families: 5 } },
      half: { by: ['champion'], now: -1, mood: { families: 3 }, next: ['due', 2] },
      none: { once: { skills: -2 }, mood: { families: -5 }, next: ['strike', 1] } } },
    due: { who: 'teacher', at: 'city', left: 'later', ways: {
      keep: { by: ['teacher', 'doctor'], now: -4, once: { skills: 3, delivery: 2 }, mood: { families: 6 } },
      later: { once: { delivery: -3 }, mood: { families: -8, young: -5 }, next: ['strike', 1] } } },
    strike: { who: 'mother', at: 'city', left: 'sit', ways: {
      sit: { by: ['teacher', 'doctor'], now: -3, once: { skills: 1 }, mood: { families: 3 } },
      trade: { once: { delivery: -3 }, stay: { fx: { skills: 0.4 } }, mood: { families: 6 } },
      new: { by: ['champion'], once: { skills: -5, delivery: 1 }, mood: { families: -12 } } } } } },

  cold: { post: 'works', from: 1, any: [['dark', 0], ['thin', 'works', 1], ['minister', 'boss', 2]], scenes: {
    a: { who: 'worker', at: 'city', left: 'turns', ways: {
      turns: { by: ['engineer'], once: { delivery: 1 }, mood: { families: -4 }, next: ['boiler', 1] },
      plants: { by: ['inventor'], now: -2, mood: { business: -8, families: 4 }, next: ['boiler', 1] },
      north: { by: ['boss'], now: -2, lean: { russia: 1 }, trust: { russia: 3 }, next: ['boiler', 1] } } },
    boiler: { who: 'worker', at: 'city', left: 'patch', ways: {
      new: { by: ['engineer', 'inventor'], now: -4, stay: { power: 2 } },
      patch: { now: -1, next: ['again', 2] },
      sell: { by: ['boss'], now: 3, stay: { power: 1, coins: -0.4, like: { families: -4 } } } } },
    again: { who: 'mother', at: 'city', left: 'price', ways: {
      crews: { by: ['engineer'], now: -4, once: { jobs: -2 }, stay: { power: 1 } },
      price: { by: ['boss', 'inventor'], mood: { families: -9 }, stay: { power: 2, coins: 0.3 } } } } } },

  wells: { post: 'land', from: 1, start: [['nolaw', 'voice'], ['mining']], scenes: {
    a: { who: 'herder', at: 'south', left: 'paper', ways: {
      count: { by: ['scientist'], now: -1, once: { delivery: 1 }, mood: { herders: 4 }, next: ['found', 1] },
      tanks: { by: ['elder'], now: -2, mood: { herders: 5 }, next: ['gate', 2] },
      paper: { mood: { herders: -8 }, next: ['gate', 1] } } },
    found: { who: 'scientist', at: 'south', left: 'money', ways: {
      wells: { by: ['scientist', 'elder', 'ranger'], mood: { business: -6 }, stay: { graze: 0.6, like: { herders: 3 } } },
      reuse: { if: ['line', 'water', 'south'], stay: { graze: 0.6, coins: 0.4 } },
      money: { now: 2, mood: { herders: -5 }, next: ['gate', 1] } } },
    gate: { who: 'elder', at: 'south', left: 'guards', ways: {
      sit: { by: ['elder', 'ranger', 'scientist'], now: -3, mood: { herders: 9 }, stay: { graze: 0.4 } },
      slow: { mood: { business: -5, herders: 6 }, stay: { coins: -0.5, graze: 0.9 } },
      guards: { once: { delivery: -3 }, mood: { herders: -14 } } } } } },

  cousin: { post: 'risky', from: 2, start: [['risky'], ['nolaw', 'open']], scenes: {
    a: { who: 'student', at: 'city', left: 'stand', ways: {
      fire: { drop: true, once: { delivery: 3 }, mood: { young: 4 } },
      books: { now: -1, once: { delivery: 3 }, blame: -25, mood: { young: 6, business: -4 } },
      stand: { blame: 10, mood: { young: -7 }, next: ['more', 1] } } },
    more: { who: 'student', at: 'city', left: 'deny', ways: {
      sorry: { drop: true, once: { delivery: -1 }, mood: { families: -2 } },
      deny: { once: { delivery: -6 }, mood: { families: -9, young: -9 } } } } } },

  leave: { post: 'people', from: 3, any: [['sad', 'young', 45], ['low', 'jobs', 50]], scenes: {
    a: { who: 'student', at: 'city', left: 'wave', ways: {
      loans: { by: ['teacher'], now: -3, once: { skills: 2 }, next: ['seoul', 2] },
      work: { if: ['has', 'techpark', 'startup', 'cashmere', 'copper'], stay: { fx: { skills: 0.4, growth: 0.3 }, like: { young: 3 } } },
      wave: { by: ['champion', 'doctor'], once: { skills: -2 }, next: ['seoul', 2] } } },
    seoul: { who: 'couple', at: 'city', left: 'none', ways: {
      tax: { by: ['doctor'], now: -2, once: { skills: 3, variety: 1 }, mood: { young: 5 } },
      desk: { by: ['teacher'], if: ['m', 'delivery', 58], once: { skills: 2 }, stay: { fx: { skills: 0.4 } } },
      none: { once: { skills: -3 }, mood: { young: -5 } } } } } },

  gold: { post: 'land', from: 3, any: [['low', 'jobs', 54], ['minister', 'boss', 1], ['dial', 'money', -1], ['minister', 'elder', 4]], scenes: {
    a: { who: 'elder', at: 'west', left: 'dig', ways: {
      guard: { by: ['elder', 'ranger'], mood: { business: -6, herders: 5 }, stay: { graze: 0.4 }, next: ['night', 1] },
      vote: { by: ['scientist'], once: { delivery: 2 }, mood: { herders: 3 }, next: ['night', 1] },
      dig: { now: 5, mood: { herders: -9 }, next: ['river', 1] } } },
    night: { who: 'father', at: 'west', left: 'police', ways: {
      jobs: { by: ['elder', 'scientist'], now: -2, once: { jobs: 2 } },
      police: { by: ['ranger'], now: -1, once: { delivery: 1 }, mood: { families: -5 } } } },
    river: { who: 'elder', at: 'west', left: 'deny', ways: {
      clean: { by: ['scientist', 'ranger'], now: -4, mood: { herders: 5 } },
      stop: { by: ['elder'], mood: { business: -8, herders: 8 }, stay: { graze: 0.3 } },
      deny: { once: { delivery: -3 }, mood: { herders: -8 }, stay: { graze: -0.6 } } } } } },
};
