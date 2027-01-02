# Nextgolia, the simple version

A short strategy game on the full game's 3D map: eight turns, two projects a turn, three numbers to bring to the 2050 goals. It is separate from the full game in `game/` and changes nothing there.

Open `index.html` in a browser. After a change, run `node simple/build.mjs`.

## How it works

- **Three goals**: income, daily life, nature. **Two limits**: money and power.
- A project works every turn until 2050, so early ones give more. Income grows by percent.
- Without enough power, everything that uses power runs at half speed. Some projects also need a partner (meat needs a railway).
- Six moments with three answers each. Three are dangers whose years are shown from the start: dzud 2036, copper crash 2042, drought 2045.
- The last turn is a budget: the money that is left goes to the three goals.
- There is no luck. The same plan always gives the same country.
- The bars show where the country will be in 2050 if nothing more is built, and what the project or answer you are looking at would change.

## Which file to change

| To change | File |
|---|---|
| Prices, effects, moments, goals, sources | `src/mongolia.js` |
| Any word, in English and Mongolian | `src/text.js` |
| The rules | `src/engine.js` |
| What the map shows for our numbers | `src/world.js` |
| Screens and look | `src/ui.js`, `src/style.css` |
| 3D map, effects, sounds | `src/main/`: exact copies from the full game (version 25). Don't edit them here, copy them again |

## Numbers

Real data: income today ($7,101 per person, 2025), the income goal ($38,359, Vision 2050) and every "real fact" (sources in `src/mongolia.js`, links in the game). **Everything else is a game rule**: the points for daily life and nature, prices, power, growth, and the years of the dangers.

## Is it fair?

`node simple/tools/balance.mjs` plays thousands of games. Result for this version:

```
goals reached                 0      1      2      3
clicks anything          40.2%  43.5%  16.1%   0.2%   score 76
follows the forecast      0.0%   1.5%  95.3%   3.3%   score 95
after 12 changes         28.3%  46.7%  23.3%   1.7%   score 82
after 100 changes         3.0%  17.3%  36.7%  43.0%   score 97
after 1,500 changes       0.0%   0.0%   0.0% 100.0%   score 100

Out of 300 different players who won, how many percent used:
  coal 59  wind 31  reservoir 19  cashmere 56  rail 48  meat 47  tourism 55  copper 33  techpark 53  schools 65  hospital 58  housing 60  startup 59  pasture 90  insulation 99  water 73  park 85
  boom: fund 40  spend 38  share 22
  investor: sell 32  teach 33  own 35
  dzud: feed 33  city 23  fewer 44
  youth: wages 56  home 18  leave 26
  crash: cut 51  mine 25  wait 24
  dry: herders 49  plants 21  reuse 30
  borrowed 59  projects built 9.9  nature 61  life 76
  different sets of projects: 296; countries: steppe 52, guestland 55, copperland 89, mixed 19, tech 65, caring 7, green 13
  first turn: insulation+pasture 142, insulation+schools 74, cashmere+insulation 43, pasture 13, coal+pasture 6, cashmere+pasture 6, cashmere 5, schools 3, coal+insulation 2
```
