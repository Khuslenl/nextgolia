# The game: version 3

Open `index.html` in a browser to play. It is one file and works offline. It is built from the files in `src/`, so change those, never `index.html` itself.

| To change… | Edit | Looked after by |
|---|---|---|
| Economy rules, costs, budget | `src/country/mongolia-economics.js` | Economics owner |
| Factory, power, air, grassland rules | `src/country/mongolia-factories.js` | Factories owner |
| Vision 2050 mode: extra projects, laws and the 47 objectives | `src/country/mongolia-vision.js` | Both |
| Sources for real numbers | `src/country/mongolia-sources.js` | Both |
| Any words, English or Mongolian | `src/text.js` | Both |
| Nomin's story | `src/story.js` | Both |
| How a turn is worked out | `src/engine.js` | Both |
| Regions and starting conditions | `src/country/mongolia-regions.js` | Both |
| 3D map, pictures, screens, colors | `src/scene.js`, `src/art.js`, `src/ui.js`, `src/style.css` | Both |

After a change, Claude runs `node game/build.mjs` to rebuild the page and `node game/tools/balance.mjs` to check the balance.

## Three ways to play

- **Learn as you play:** the normal game, but only a few things are open at first and each turn adds one more. Everything is open from turn 5. The start never has debt, and the hardest events come later.
- **Free game:** the normal game with everything open.
- **Vision 2050:** 12 turns of two years, 44 projects, eight laws (five at a time), more room and more crews. The goal is to finish all 47 real objectives. The full list, and what each one needs, is in `docs/vision-2050.md`.

In all three, the player picks a project and then taps or drags it to a place on the map, which shows where it fits and why it doesn't.

## The rules in short

This is the normal game.

These are test choices, not final decisions. All of them are game rules unless the game shows a source.

- **8 turns of about 3 years**, 2027 to 2050. The score is the nine goals of Vision 2050, 100 points each, plus up to 100 for predictions and detective work. Each debt coin takes away 8.
- **No random offers.** All 22 projects are open from the start in the free game. Every event is on the calendar from the first turn, with what you need to be ready for it. Only the starting conditions and the order of events change between games, and a game code repeats them.
- **Five regions** with their own people, animals, grass, railway, power and water. The same project works differently in each place.
- **Limited work crews**, so you can't do everything. Better delivery gives you more.
- **Other actions:** five laws (two at a time), mine speed, borrowing and paying back.
- **Big projects** need two smaller ones first.
- **Results are told as chains** ("no good grass, so families moved, so more coal stoves"). The numbers are one tap away.

## Balance test

Scored out of 900, thinking points left out. 300 games for each strategy, 40 for the two that think.

| Strategy | Average |
|---|---|
| Plans ahead | 618 |
| City first | 300 |
| Countryside first | 288 |
| Turn by turn | 235 |
| Only education | 232 |
| Random clicking | 205 |
| Borrow and build | 163 |
| Only factories | 162 |
| Copper giant | 115 |
| Only mining | 40 |
| Do nothing | 29 |

- **Planning wins:** the planner beat every other strategy in all 40 games.
- **Best plans differ:** they share about a third of their projects.
- **Weak spots:** the copper plant and battery factory hardly appear in the best plans. Schools, tourist camps and the open government office are in all of them. Green development and the Ulaanbaatar goal are seldom reached. The two copper projects were made cheaper or stronger after the last full test, and only the quick test was run again.

## Vision 2050 mode test

- **All 47 are possible.** A computer search finished all 47 in 2 of the 4 countries it tried, with 40 seconds each. The other two ran out of time, so they are not proven.
- **It is hard.** A careful simulated player who follows the list finishes about 34. A careless one finishes about 29.

The 3D country is based on the factories owner's work in pull request 5. Its colors, shapes and effects come from the logo (`src/logo.svg`, `src/fx.js`): night blue, bright triangles and the rising arrow.

Map outline: Natural Earth (public domain). Fonts and their licenses: `src/fonts/`. 3D library: three.js (`src/vendor/`).
