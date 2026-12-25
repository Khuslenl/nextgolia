# The game: version 1 (Stage 1)

Open `index.html` in a browser to play. It is one file and works offline. It is built from the files in `src/`, so change those, never `index.html` itself.

| To change… | Edit | Looked after by |
|---|---|---|
| Economy rules, costs, budget | `src/country/mongolia-economics.js` | Economics owner |
| Factory, power, air, grassland rules | `src/country/mongolia-factories.js` | Factories owner |
| Sources for real numbers | `src/country/mongolia-sources.js` | Both |
| Any words, English or Mongolian | `src/text.js` | Both |
| Nomin's story | `src/story.js` | Both |
| How a turn is worked out | `src/engine.js` | Both |
| Map, pictures, screens, colors | `src/map.js`, `src/art.js`, `src/ui.js`, `src/style.css` | Both |

After a change, Claude runs `node game/build.mjs` to rebuild the page and `node game/tools/balance.mjs` to check the balance.

## What we picked for version 1

These are test choices, not final decisions.

- **5 turns** that end in 2030, 2035, 2040, 2045 and 2050.
- **"Variety"** (higher is better) instead of "mining dependence".
- **The player gets about 10 coins a turn**, less as mining shrinks. Average costs are about 5.
- **Extras from the plan:** Nomin's story, the promise, predicting and one detective turn.
- **Projects can be built twice**, because there are only 8.
- **Changes to the factories draft** are listed at the top of `mongolia-factories.js`.

## Balance test

1,000 games for each strategy, scored out of 900 (the last 100 points are for predicting and detective work).

| Strategy | Average | Lowest | Highest |
|---|---|---|---|
| Balanced | 654 | 498 | 757 |
| Green and tourism | 584 | 506 | 649 |
| Heavy borrowing | 559 | 446 | 647 |
| Trade and industry | 518 | 464 | 609 |
| Random | 463 | 180 | 748 |
| Copper, then clean up | 417 | 335 | 514 |
| Only factories | 319 | 291 | 340 |
| Only education | 206 | 201 | 207 |
| Only mining | 183 | 168 | 186 |
| Do nothing | 123 | 117 | 125 |

- **No strategy always wins.** Balanced won 755 of 1,000 sets of events.
- **Different strategies can do well.** Four averaged above 500.
- **Bad luck doesn't ruin a good game.** The worst Balanced game still scored 498.
- **Every project appears in some of the best plans.** Copper is the weakest (3 of 12), then cashmere (8 of 12). Meat plants, wind, heating and schools are in all 12, which is a bit too predictable.

Map outline: Natural Earth (public domain). Font: Rubik (`src/fonts/LICENSE-Rubik.txt`).
