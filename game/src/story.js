// NOMIN'S STORY. Her life follows the player's choices. `abroad` is remembered in the game.
function nominNext(state, report) {
  const m = state.m, abroad = !!state.abroad, goodJobs = m.jobs >= 57;
  const school = state.built.some((b) => b.id === 'schools');
  // The long game has more turns, so her age decides which part of the story comes next.
  const part = { 12: 0, 13: 0, 18: 2, 19: 2, 24: 4, 25: 4, 30: 6, 31: 6, 33: 7 }[report.age];
  switch (part) {
    case 0: return { line: m.air < 45 ? 'n13_smoke' : 'n13_clear', abroad: false };
    case 2: return school ? { line: 'n18_school', abroad: false } : { line: 'n18_away', abroad: true };
    case 4:
      if (abroad) return goodJobs && m.variety >= 45 ? { line: 'n23_back', abroad: false } : { line: 'n23_stay', abroad: true };
      return { line: goodJobs ? 'n23_job' : 'n23_nojob', abroad: false };
    case 6:
      if (abroad) return goodJobs && m.air >= 50 ? { line: 'n28_back', abroad: false } : { line: 'n28_stay', abroad: true };
      return goodJobs ? { line: 'n28_lead', abroad: false } : { line: 'n28_leave', abroad: true };
    case undefined: return { line: null, abroad }; // no news from her this time
    default:
      if (abroad) return { line: 'n33_away', abroad: true };
      if (!goodJobs) return { line: 'n33_hard', abroad: false };
      return { line: m.air >= 50 ? 'n33_home' : 'n33_homeSmog', abroad: false };
  }
}
