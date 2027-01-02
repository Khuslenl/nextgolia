# Nextgolia, the simple version

A separate, much smaller game than the one in `game/`. Nothing here changes that game.

**How it works:** eight questions from 2027 to 2048, three answers each. Three numbers: income, daily life, nature. Bring all three to their goal by 2050. There is no luck, so the same answers always give the same country.

| To change | Open |
|---|---|
| Any word, in English or Mongolian | `src/text.js` |
| What an answer does, the goals, the bad years, the sources | `src/mongolia.js` |
| The rules that work for any country | `src/engine.js` |
| The picture | `src/art.js` |
| The screens and the look | `src/ui.js`, `src/style.css` |

After a change, run `node simple/build.mjs`. It makes `simple/index.html`, the one file players open.

## Which numbers are real

- **Real data:** income today ($7,101, World Bank, 2025) and the fact after each question. The links are in `src/mongolia.js`.
- **Policy target:** the income goal of $38,359 (Vision 2050).
- **Estimate:** "about 7% a year" is the yearly growth from 7,101 to 38,359 over 25 years. "About 45%" is the fall in the copper price from $8,823 (2011) to $4,868 (2016) a ton.
- **Game rule:** everything else, including the points for daily life and nature and what each answer changes. Income grows 17% in each period by itself.

## How answers connect

- Without enough electricity, factories run at half speed.
- The railway helps factories and smaller cities.
- Engineers help the copper factory and technology companies.
- Tourists come only if nature has 55 points or more.
- Stored hay saves the herds in the dzud of 2035. The savings fund softens the copper crash of 2041.
- A loan in 2042 has to be paid back in 2050.

## Balance

`node simple/tools/balance.mjs` plays all 6,561 possible games. Now 161 of them (2.5%) reach all three goals, 43% reach two, 50% one and 5% none. Every answer is part of at least one winning game.
