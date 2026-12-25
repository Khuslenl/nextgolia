# The game: version 4

Open `index.html` in a browser to play. It is one file and works offline. It is built from the files in `src/`, so change those, never `index.html` itself.

| To change… | Edit | Looked after by |
|---|---|---|
| Economy rules, costs, budget | `src/country/mongolia-economics.js` | Economics owner |
| Factory, power, air, grassland rules | `src/country/mongolia-factories.js` | Factories owner |
| The 24 problems, who can help with what, neighbors that help each other | `src/country/mongolia-problems.js` | Both |
| Vision 2050 mode: extra projects, laws and the 47 objectives | `src/country/mongolia-vision.js` | Both |
| Sources for real numbers | `src/country/mongolia-sources.js` | Both |
| Any words, English or Mongolian | `src/text.js` | Both |
| Nomin's story | `src/story.js` | Both |
| How a turn is worked out | `src/engine.js` | Both |
| Regions and starting conditions | `src/country/mongolia-regions.js` | Both |
| 3D map, pictures, screens, colors | `src/scene.js`, `src/art.js`, `src/ui.js`, `src/style.css` | Both |

After a change, Claude runs `node game/build.mjs` to rebuild the page and `node game/tools/balance.mjs` to check the balance.

## Three ways to play

- **Learn as you play:** the normal game, but only a few things are open at first and each turn adds one more. Everything is open from turn 5. The start never has debt, and the hardest problems come later.
- **Free game:** the normal game with everything open.
- **Vision 2050:** 12 turns of two years, 44 projects, eight laws (five at a time), more room and more crews. The goal is to finish all 47 real objectives. The full list, and what each one needs, is in `docs/vision-2050.md`.

In all three, the player picks a project and then taps or drags it to a place on the map, which shows where it fits and why it doesn't.

## The rules in short

This is the normal game.

These are test choices, not final decisions. All of them are game rules unless the game shows a source.

- **8 turns of about 3 years**, 2027 to 2050. The score is the nine goals of Vision 2050, 100 points each, plus up to 100 for predictions and detective work. Each debt coin takes away 8.
- **No random offers.** All 22 projects are open from the start in the free game. Every problem is on the calendar from the first turn, with what you need to be ready for it. Only the starting conditions and which problems come, when and where change between games, and a game code repeats them.
- **Five regions** with their own people, animals, grass, railway, power and water. The same project works differently in each place.
- **Limited work crews**, so you can't do everything. Better delivery gives you more.
- **Other actions:** five laws (two at a time), mine speed, borrowing and paying back.
- **Big projects** need two smaller ones first.
- **Results are told as chains** ("no good grass, so families moved, so more coal stoves"). The numbers are one tap away.

### Problems

Each turn brings one of 24 problems (some are good news). It has three parts, such as food, transport and care. The player sends helpers: people who are there from the start, or anything they have built. A part can also be paid for: 3 coins, then 4, then 5. An open part does its damage.

- A building that helps works at half speed that turn and rests the next one. An upgraded building never rests.
- Help from another region costs 1 coin, unless both regions have a railway.
- Every problem has one **clever idea**: an unexpected helper that solves two parts at once. A riddle hints at it.
- A country that is already strong in the right thing takes half the damage.

### Income

Income grows by a percentage each year: `13 x points / (points + 32)`. Projects, mining and skills add points, so each new one helps less than the last. This is a game rule, set so that growth stays in a range real countries know.

| | Growth a year |
|---|---|
| Mongolia, 2015 to 2025, in US dollars (estimate from World Bank numbers) | about 6.3% |
| Needed to reach the 2050 goal of $38,359 (estimate) | about 7.3% |
| A careful simulated player | about 4.1% |

### Money

Every open building costs a little each turn. Coins can go to projects, upgrades (the price plus 1, half as strong again), extra crews (3 coins, then 5), problems and debt.

## Balance test

Scored out of 900, thinking points left out. 300 games for each strategy, 40 for the two that think.

| Strategy | Average | Income in 2050 |
|---|---|---|
| Plans ahead | 627 | $23,700 |
| City first | 388 | $17,000 |
| Countryside first | 347 | $13,800 |
| Only education | 302 | $17,000 |
| Turn by turn | 256 | $14,200 |
| Random clicking | 248 | $15,200 |
| Borrow and build | 212 | $20,500 |
| Only factories | 199 | $20,500 |
| Copper giant | 164 | $16,200 |
| Only mining | 42 | $14,400 |
| Do nothing | 12 | $8,300 |

- **Planning wins:** the planner beat every other strategy in all 40 games.
- **Best plans differ:** they share about a third of their projects.
- **Weak spots:** the copper plant, battery factory, cashmere factories, fashion house and cold trains are rarely in the best plans. Schools, tourist camps, culture centers, home insulation, the rescue center and the open government office are in all of them.

## Vision 2050 mode test

`node game/tools/balance.mjs vision`

- **All 47 are possible.** A computer search finished all 47 in each of the 4 countries it tried, with income between $38,500 and $40,800. It needed 5,000 to 14,000 tries.
- **It is hard.** A careful simulated player who follows the list finishes about 28. A random one finishes about 20.

The 3D country is based on the factories owner's work in pull request 5. Its colors, shapes and effects come from the logo (`src/logo.svg`, `src/fx.js`): night blue, bright triangles and the rising arrow.

Map outline: Natural Earth (public domain). Fonts and their licenses: `src/fonts/`. 3D library: three.js (`src/vendor/`).
