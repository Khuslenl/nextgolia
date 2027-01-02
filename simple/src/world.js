// THE BRIDGE to the full game's 3D country, sounds and effects. The files in src/main/ are exact copies from the full
// game (game/src on its own branch), so they can be copied again when that one gets better. Nothing in them is changed here.
// This part turns our simple game into the kind of country that scene.js knows how to draw.
const HERDS = { west: 4, north: 3, center: 0, east: 3, south: 2 }, FOLK = { west: 3, north: 4, center: 8, east: 3, south: 2 }, GRASS = { west: -3, north: 9, center: 0, east: 5, south: -9 };
const modelOf = (id) => PROJECTS[id].model || id;
const inWorld = { eco: { ore: 100 }, regions: Object.fromEntries(Object.keys(FOLK).map((r) => [r, { people: FOLK[r] }])), free: () => false };
// done: false while the years have not passed yet, so new projects still stand in scaffolding.
function mapState(s) {
  const has_ = (id) => s.built.some((b) => b.id === id), mined = s.built.filter((b) => b.id === 'copper').reduce((n, b) => n + (s.turn - b.turn) * 7, 0) + (s.said.some(([, a]) => a === 'mine' || a === 'sell') ? 25 : 0);
  const land = Object.fromEntries(Object.keys(FOLK).map((r) => [r, { grass: 15 + Math.max(4, Math.min(62, s.land * 0.82 - 6 + GRASS[r] + (has_('pasture') && r !== 'south' ? 6 : 0))), herd: HERDS[r] * (s.said.some(([, a]) => a === 'fewer') ? 0.6 : 1) * (has_('cashmere') && r === 'west' ? 1.4 : 1), people: FOLK[r] + (r !== 'center' && has_('rail') ? 1 : 0) }]));
  return { land, turn: s.turn, ore: Math.max(10, 95 - mined), m: { income: s.income, air: Math.max(8, Math.min(80, s.land + 2 - (has_('coal') ? 14 : 0) + (has_('insulation') ? 8 : 0) + (has_('housing') ? 8 : 0))) },
    built: s.built.map((b) => ({ id: modelOf(b.id), at: PROJECTS[b.id].at, from: b.turn, isNew: b.turn === s.turn })) };
}
const WILD_AT = { taimen: 52, saiga: 55, gazelle: 58, takhi: 61, leopard: 64, camel: 50, bear: 68 }; // wild animals come back when nature has this many points
const wildNow = (s) => Object.keys(WILD_AT).filter((k) => s.land >= WILD_AT[k]);
