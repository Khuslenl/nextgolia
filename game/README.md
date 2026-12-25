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
- **Money is tight:** 10 coins at the start, then about 7 a turn, falling to 4 as mining shrinks. A project costs 3 to 7.
- **11 projects, but only 6 random ones are offered each turn**, so no two games can follow the same plan.
- **Extras from the plan:** Nomin's story, the promise, predicting and one detective turn.
- **Projects can be built twice.** The second one costs 1 more.
- **Changes to the factories draft** are listed at the top of `mongolia-factories.js`.

## Balance test

1,000 games for each strategy, scored out of 900 (the last 100 points are for predicting and detective work).

| Strategy | Average | Lowest | Highest |
|---|---|---|---|
| Thinks each turn | 544 | 307 | 672 |
| Trade and industry | 484 | 194 | 633 |
| Random | 432 | 175 | 678 |
| Copper, then clean up | 425 | 173 | 657 |
| Balanced | 423 | 199 | 651 |
| Green and tourism | 392 | 187 | 623 |
| Heavy borrowing | 320 | 9 | 577 |
| Only factories | 228 | 123 | 311 |
| Only education | 150 | 93 | 174 |
| Only mining | 145 | 94 | 182 |
| Do nothing | 98 | 94 | 100 |

"Thinks each turn" has no fixed plan. It looks at the weakest numbers and picks what helps them most. The other rows follow a fixed wish list, whatever the news.

- **Thinking beats a fixed plan.** It won 664 of 1,000 sets of events. No strategy always wins.
- **Doing one thing only scores badly.** All four of those stay under 312.
- **No project is a must.** Leaving any one out costs a very good player at most about 29 points. In the first version it was up to 95.
- **Every project appears in some of the best plans.** Copper is the weakest (2 of 12). Home insulation, schools and railways are in all 12.
- **Still weak:** only one strategy averages above 500, and fixed plans do no better than random picks, partly because they often don't get offered what they want.

Map outline: Natural Earth (public domain). Font: Rubik (`src/fonts/LICENSE-Rubik.txt`).
