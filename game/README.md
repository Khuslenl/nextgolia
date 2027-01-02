# The game: version 25

Open `index.html` in a browser to play. It is one file and works offline. It is built from the files in `src/`, so change those, never `index.html` itself.

| To change… | Edit | Looked after by |
|---|---|---|
| What makes turns and games differ: kinds of turns, seven starts and their promises, world prices, inflation, focus | `src/country/mongolia-campaign.js` | Both |
| The words of version 15: forecast, business case, starts, review, summit, guide | `src/text-campaign.js` (wins over the other word files) | Both |
| Economy rules, costs, budget | `src/country/mongolia-economics.js` | Economics owner |
| Factory, power, air, grassland rules | `src/country/mongolia-factories.js` | Factories owner |
| The 24 problems, five ways to answer each, neighbors that help each other | `src/country/mongolia-problems.js` | Both |
| The world: offers, factory deals, influence, demand, the four groups of people | `src/country/mongolia-world.js` | Both |
| Vision 2050 mode: extra projects, laws and the 47 objectives | `src/country/mongolia-vision.js` | Both |
| The people at the door: their questions, what each answer does, the six kinds of country | `src/country/mongolia-choices.js` | Both |
| The words of those questions and answers | `src/text-choices.js` | Both |
| Ministers, budget, parliament, elections, report cards, suggestions | `src/country/mongolia-government.js` | Both |
| Votes on projects and ministries, in words | `src/text-bills.js` | Both |
| The made-up ministers and members of parliament, and the real number of seats | `src/country/mongolia-people.js` | Both |
| The words of the budget, parliament and charts | `src/text-budget.js` | Both |
| The 13 long stories: what starts them, every scene and what each choice leads to | `src/country/mongolia-stories.js` | Both |
| The words of the government and the stories | `src/text-state.js` | Both |
| Difficulty levels, and the real years that Real life replays | `src/country/mongolia-history.js` | Both |
| The moments between turns: red phone, a day as somebody else, questions from the room. Also the animals and the 15 endings | `src/country/mongolia-moments.js` | Both |
| Sources for real numbers | `src/country/mongolia-sources.js` | Both |
| Real projects and companies: status, price, source | `src/country/mongolia-projects.js` | Both |
| Their names and facts in words | `src/text-real.js` | Both |
| Any other words, English or Mongolian | `src/text.js` | Both |
| Nomin's life: rules and 35 endings, steps, screens, words | `src/country/mongolia-nomin.js`, `src/story.js`, `src/nomin.js`, `src/text-nomin.js` | Both |
| How a turn is worked out | `src/engine.js` | Both |
| Regions and starting conditions | `src/country/mongolia-regions.js` | Both |
| Sound effects, and which problem or project gets which sound | `src/sound.js` | Both |
| Start screen, end screens, collection, moments, picture card, result code | `src/extras.js` | Both |
| How the game is laid out on phones (windows up to 639 px wide) | `src/phone.js`, end of `src/style.css` | Both |
| Tapping things on the map, the full-screen map, looking back in time, map buttons, keyboard | `src/hands.js` | Both |
| The door screens, the faces, the list of decisions, every way to finish an objective | `src/door.js` | Both |
| The desk, story scenes, ministers, elections, "How it all happened" | `src/state.js` | Both |
| Forecast, business case, price charts, Economy half, review and summit screens | `src/numbers.js` | Both |
| Who carries a project out, and the vote of parliament on every plan | `src/bills.js` | Both |
| The Real Mongolia page | `src/real.js` | Both |
| The government page: budget, ministers, members, charts | `src/budget.js` | Both |
| 3D map, pictures, the other screens, colors | `src/scene.js`, `src/art.js`, `src/ui.js`, `src/style.css` | Both |

After a change, Claude runs `node game/build.mjs` to rebuild the page and `node game/tools/balance.mjs` to check the balance. After a change to the Vision 2050 rules, `node game/tools/players.mjs` shows how hard they are and `node game/tools/possible.mjs` checks that all 47 objectives can still be finished.

## Numbers you decide with (new in version 15)

- **Money is shown in dollars.** One unit in the code is 200 million US dollars (`CAMPAIGN.unit`). That puts prices in a believable range. It is a game rule, not a price list.
- **Forecast to 2050.** The plan screen always shows where the country ends up with the plan on the table. It works out the rest of the game with nothing added, using only what the player can know: no hidden problems, and prices only as far as they can be seen.
- **Business case.** Every project card, and every place on the map, shows what it brings by 2050 and when it has paid for itself, worked out for this country, this plan and today's prices.
- **World prices.** Copper, clothes, food and trips move in slow waves around 100. Digging costs money too, so profits move more than prices. A buyer can promise a fixed price, a little below today's.
- **Inflation.** Spending more than the country can build with makes everything dearer. Above 8% projects cost more, above 12% people get angry. The interest rate can cool prices or speed up growth.
- **Problems and offers** show what each danger costs and what each offer brings by 2050.

A simulated player who reads the forecast gets about a third more than the same player who doesn't (Normal: 661 against 489 of 900).

## Turns that differ (new in version 15)

| Turn | What happens |
|---|---|
| Building years | Only the plan, with one more work crew |
| People come to you | Questions, stories and ministers: time for four |
| Crisis | A problem with three dangers. There are fewer than before, so each one hits 25% harder |
| Summit | Up to three countries put offers on one table: time for two |
| Review | How far the country is, and a focus for the next ten years. Its projects cost 20% less. The real plan also has stages: to 2030, 2040 and 2050 |

- **Seven starts:** copper pays for everything, a capital under smoke, deep in debt, worn-out grassland, the mine is running out, everybody moves to the city, not enough power. Each one changes the country, brings its own problems and has a promise with three dates (2032, 2040, 2050).
- A kept date brings 800 million dollars and trust, a missed one costs trust.
- **Percent instead of points:** the score is how near the nine goals are, on average. With all 47 objectives it is the number finished.
- **The end** compares the game with the real plan: today's number, the official goal for 2050 and where the source is.
- **Taken out,** because the game should feel more serious: the envelope bet, the statue, the jokes, the prediction and detective questions, flying coins.

## How the screen is built (new in version 14)

Only the look and the order of things changed. No rule, cost or score changed.

- **Top bar:** the score, then the country's numbers. Always there.
- **Country menu:** Now, Government, Laws, World, People, Decisions, Money. On a laptop it stays at the left. On a phone it is behind the Country button next to the main button. The pages open at every step of a turn. Plans, laws and the budget can only be changed while planning, and the page says so.
- **Panel:** one place for the current step, at the right on a laptop and at the bottom on a phone. The strip on top shows the step: Visitors, Problem, Plan, Results. There is one big button, and it always goes on.
- **Timeline:** under the map, with what is coming and what is over.
- **Look:** flat colors and straight edges. Only the most important thing on a screen has a cut corner, and only the button that goes on has the bright triangles. The wide logo letters are only for the headline on the start and end screens and the newspaper.
- Colors and sizes are at the top of `src/style.css`. The layouts for laptops, sideways phones and small phones are near its end.

## Things to touch

Nothing here changes the rules or the score.

- Tap a building, train, animal or person on the map: it jumps and makes its sound. Tap the land to fly down to that region, and tap again to fly back.
- The button with four corners (or the F key) opens the map on the full screen.
- Tap or slide along the past years on the timeline to see the country as it was.
- In the results, tap a line with a pin to fly there.
- Before a project is placed, it floats over the map, and arrows on the top numbers show which ones it pushes up or down, never by how much.
- Keys: 1 to 9 choose, Enter goes on, Esc goes back, arrows turn the map, + and - zoom, 0 whole view, F full-screen map, H help, M sound.

## Nomin's life

Nomin is made up. She writes seven letters while she grows up (five in the guided game) and asks what to do. The player answers, or she decides herself. Some answers open only when the country has what they need: 60% of people with work, an engineering school, or two projects in one countryside region. Her 2050 follows from the answers and the country: 35 endings, and about 960 versions with her family. Nothing is left to chance, and her story never changes the country's numbers. All her rules are game rules. After 2050 the player can change any answer and see her other life in the same country; those endings don't go into the collection.

## Sound

The page makes every sound itself, so there are no recordings and nothing to license. Version 21 replaced the cartoon sounds (goat, coins, whistle, jingles) with a quiet, serious set: felt piano, low strings, wind, engines, paper and a stamp, all in one large room. Sounds are on until the player taps the speaker button. Each sound is one line in `SOUNDS` in `src/sound.js` (seconds, loudness, how much of the room is heard, how it is made), and `play('name')` in `ui.js` decides where it plays. They are made in the background after the page has loaded, so they don't slow the game.

## Writing the Mongolian text

**Mongolian is the main language (since version 21; version 22 rewrote the events, visitors, stories, ministers and laws too).** The game opens in Mongolian for everyone, and one button switches to English. The game remembers English only if the player picked it. Write a new line in Mongolian first, from what the screen means, and the English after it. Check new screens in Mongolian first: its words are longer. The headline letters are `src/fonts/nextgolia-cyrillic.woff2`, drawn from the logo's font. They are wide, so keep headlines short.

- Write whole, plain sentences that end in a verb, the way people talk. Avoid office words such as хэрэгжүүлэх, хүрээнд and зорилготой. Leave out та, таны, байна and нь where the sentence works without them.
- Buttons end in -х (Хаах, Барих). Instructions end in -аарай, -ээрэй. Results end in -лаа, -жээ or -сан.
- Use one word for each game idea: ээлж (turn), зоос (coins), бригад (work crew), арга (plan for a problem), аюул and боломж (danger, chance), бүс (region), зорилго (goal), зорилт (objective), амлалт (promise), гэрээ (deal), санал (offer), сонгууль (vote), нөлөө (say), цахилгааны нөөц (spare power), хүчин чадал (running strength), өргөтгөх (make better). A project card has Сайн тал and Муу тал (good and bad side), and «2050 оны биелэлт» is the forecast in percent.
- Names of the goals and objectives are copied from the official Vision 2050 site. Don't reword them.
- After a number in braces, write any ending, such as `{n}-аас`. The game picks the right one (3-аас, 4-өөс).

## Running the country (version 12)

Each turn now starts at a desk. What can't wait is on top, and the people at the door come below it. There isn't time for everything, and what the player skips goes on without them. Every effect is a game rule. All people are made up.

- **Ministers.** Four ministries: money, people, works, land. Each has three candidates who are good at something, like some things and hate others. A minister who stops trusting the player leaves. Every game starts with acting ministers, who change nothing, and the player can pick their own at no cost.
- **Budgets.** See the next part.
- **13 long stories.** Something the player did or left undone sets a story off: no open contracts law, no spare power, a budget cut for two turns, a crowded capital. Each scene shows how it came to this, and the choice decides the next scene, sometimes years later. The first story of a turn takes no time. If the player skips one, the minister decides. Ten of the 13 can happen in one game. Eleven are close to something real and show the fact with its source.
- **Parliament** votes on every plan. See “Parliament votes on every plan” below.
- **Elections every four years:** 2028, 2032 and so on. Mood and the campaign decide the seats. The player can win 24 to 62 seats, so some votes always have to come from other groups. With fewer than 38 seats, the biggest group asks for a ministry.
- **How it all happened:** a list of everything the player decided, what others decided without them, and what came of it.
- Learn as you play has fewer of these: stories from the third turn, budgets and laws from the fourth, no elections.

## Budget, report cards and members

- **The state budget has 11 lines:** four taxes (income tax with social insurance, VAT, company tax, and the tax on vodka, tobacco and fuel) and seven kinds of spending. Each can go down, stay or go up. Where a real size is known, it is shown as a share of the economy, with its source: IMF for 2025, World Bank for schools (2025) and hospitals (2023). What a change does is a game rule.
- **Every project belongs to a ministry** (version 17). A minister who knows that kind of project makes it 15% cheaper and 15% stronger, and one turn faster once experienced. A weak report card makes projects 10% dearer and 10% weaker. Without a minister they cost 15% more and open a turn later. A bigger or smaller budget for the ministry changes the results by 10%. Acting ministers change nothing. All of this is a game rule (`leads`, `knows`, `work` in `mongolia-government.js`).
- **A government that works badly collects less** of a higher tax, and more than two higher taxes at once hurt business.
- **Report cards:** every turn the player's own ministers get 0 to 100 points from the numbers of their ministry. Good years make a minister experienced. Two weak reports in a row annoy people.
- **Suggestions:** ministers suggest up to two things while planning. Some help the country, some help the minister's friends. If the player follows one, the results compare the same turn with and without it and say if the minister was right.
- **Numbers:** a page with charts and a table of every turn.

### A more real Mongolia (version 20)

- **The map** is built from real data: heights, borders of the 21 provinces, rivers and lakes. Heights are drawn twice as steep, and buildings far bigger than they are (game rule).
- **The "Now" page** shows the country in real units: people, economy, jobs, animals, share of people in Ulaanbaatar, good grassland. It also has every province, with its people in 2024 and life expectancy (real data, National Statistics Office).
- **Map views** color the provinces by people, moves, grassland or power lines (button with three layers).
- **Numbers:** people for later years follow the United Nations forecast (estimate). How choices change them is a game rule. One unit of power is shown as 50 MW (game rule). No cost, power or pollution rule changed.
- Files: `src/nation.js` (page and views), `src/text-nation.js` (words), `src/terrain.js` (builds the land), `src/country/mongolia-land.js` (shape), `src/country/mongolia-provinces.js` (province numbers).
- **Map data credits:** borders from geoBoundaries and OpenStreetMap contributors (ODbL), heights from Terrain Tiles by Mapzen (SRTM, GMTED2010, ETOPO1), rivers and lakes from Natural Earth. The game shows them on its sources page.

### Parliament votes on every plan (version 19)

Once a turn, parliament votes on the whole plan together: new projects, laws and budget changes. This replaces the separate votes of version 17. 64 of 126 votes are needed. Everything here is a game rule (`vote`, `seats`, `friends`, `views`, `bills`, `deal` in `mongolia-government.js`; the counting is `parliament()` in `engine.js`).

- **The number of votes stands next to the money and the crews**, and changes with everything the player adds. Every project, law and budget line shows how many votes it wins or loses. If the plan is short of votes, the big button says how many are missing and opens the vote.
- **How a group votes:** by what the plan does for its voters, by how those people feel, and by which ministers are close to it. The longer the player governs, the more every group expects.
- **The player's own members** can vote no too, when their voters lose from the plan.
- **Three ways to win votes:** add something a group wants, make a deal (money, or a promise that must be kept within two turns), or leave something out. With a deal, at least half of the group votes yes. A group that loses a lot asks for twice as much money.
- **Ministers bring votes.** Each of the twelve is close to one group and brings 14% of its members while loyal. So the best expert isn't always the best choice.
- **84 votes or more** (two thirds) means officials work faster: one more crew next turn.
- **Passing a plan over a group's head** costs 6 points of its mood.
- A plan with nothing new needs no vote, so nobody can get stuck.
- In the guided first game parliament joins in the fourth turn, and the player has more seats. There are no ministries behind projects there.

### Real names (version 18)

Both owners decided in December 2026 to follow the rule in `CLAUDE.md`: no real politicians, parties or companies in the game.

- Projects have plain names, such as “Copper plant, Gobi”. Facts inside the game name no company and no project.
- Real projects, companies, prices and sources are only on the page “Real Mongolia” (`real.js`, `text-real.js`, `mongolia-projects.js`). Every project's page links to the real ones like it.
- All ministers and all 126 members are made up from the first turn. None has the given name of somebody who was in the real parliament or cabinet in December 2026. Only the number of seats in each constituency is real.
- Real politicians aren't shown anywhere, not even on the page “Real Mongolia”.

## The people at the door

Building is now only one part of the game. Each turn starts with a line of people who bring an ordinary question: a mother whose school is a day away, a taxi driver in traffic, a 22-year-old with a suitcase. All of them are made up, and what an answer does is a game rule.

- **54 questions with two or three answers each.** They come in the turns where people come to you. There is time for four things then (two in the guided game), and an election campaign or a new minister also takes one. Other countries come at a summit. A demand can't be skipped.
- **An answer holds until 2050.** It can bring coins or cost some every turn, make groups of people happy or angry, stop a danger in a later problem, come back years later as good or bad news, and open or close other questions.
- **Six kinds of country:** nomads, makers, care, fair state, open country, green country. Every answer belongs to one or two of them. The third and the sixth answer of a kind change the rules.
- **More ways to finish an objective.** Each of the 47 can still be finished by building, but also by an answer. The answer counts only when the country has gone that way (three answers of its color), so answers that fit together are worth more than single ones.
- **Doing more:** while planning, coins can make a decision stronger, once each.
- Tap an objective to see every way to finish it, and the last year to start building. The end screen lists what every unfinished objective was missing.

## Three ways to play

- **Guided first game:** six turns of four years, always on Easy, about ten minutes. Each turn adds one new thing.
- **Standard game:** eight turns with everything open.
- **Vision 2050:** 12 turns of two years, 46 projects, eight laws (five at a time), more room and more crews. The goal is to finish all 47 real objectives. The full list, and what each one needs, is in `docs/vision-2050.md`.

The start screen has one big Start button. The first time it opens the guided game. After that, New game asks where it begins, how long it is and how hard. Two more ways to play use the same rules:

- **Country of the day:** everybody who plays on the same date gets the same country and problems.
- **Class battle:** one player shares a game code, the class plays the same country, and each player's 16-letter result code can be typed in to compare. Nothing is sent anywhere.

In all of them, the player picks a project and then taps or drags it to a place on the map, which shows where it fits and why it doesn't.

## Five difficulty levels

The levels change numbers only. All of them are game rules, except the real years listed below.

| Level | What is different | Careful player, standard game | 47 objectives: knows the game | 47 objectives: first game |
|---|---|---|---|---|
| Easy | Marks what the country has, gives tips, more money, problems hurt 40% less | 76% | 45 | 34 |
| Normal | The player checks for themselves | 71% | 44 | 26 |
| Hard | Less money, problems hurt 40% more, people expect more, partners make demands sooner | 68% | 42 | 18 |
| Real life | Replays 2001 to 2024, see below | 73% | 42 | 18 |
| Impossible | Much less money, problems hurt 70% more, big projects cost a unit more | 65% | 40 | 15 |

All numbers come from simulated players. The percentages are from version 15 (21 games each), the objectives from version 25 (70 games each, `game/tools/players.mjs`). In the standard game, one who picks everything blindly reaches 32% on Easy, 27% on Normal and 20% on Impossible, and one who does nothing 4%. The guided game: 61% for the careful player, 33% blind. The seven starts are not equally hard: on Normal the careful player gets 61% with the smoke and the emptying countryside, and 78% with the copper.

### Harder objectives from Normal up (version 25)

The economics owner chose this on 2027-01-01. It only changes the Vision 2050 mode, and Easy stays as it was. The numbers are in `HARDER` in `src/country/mongolia-vision.js`. All of them are game rules.

- **A building is often not enough.** 15 objectives that needed one building now also ask for the result it stands for: the hospital needs cleaner air, the tech park needs skills, the savings fund needs little debt. Each one says why on its page (`why_...` in `text-campaign.js`).
- **Six objectives ask for a higher number:** education, labor market, priority sectors, smart structure, clean city and nomadic civilization.
- **The numbers rise with the level:** Normal, then Hard and Real life, then Impossible.
- **Every project costs 25% more on Hard, Real life and Impossible**, factories and power plants too.
- An answer at the door that finishes an objective works as before.
- A Vision 2050 game saved before version 25 keeps its old rules (`rulesFor` in `ui.js`).

From Normal up, plans for problems ask for more as the years pass: by 2050 up to 14 more points of Government or Skills, and less for the others. The Vision 2050 mode asks for more still, and from 2039 plans that cost coins cost one more.

### Real life

Each turn from 2027 to 2050 copies the same number of real years from 2001 to 2024.

- **Real data:** the copper price each year (IMF, through FRED), the growth of the economy each year (World Bank, through StatisticsTimes), and which big events happened: the killing winters of 1999 to 2002 and 2009 to 2010, the 2008 crash, measles in 2016, the 2020 border closure, the 2021 dust storm, the 2022 prices and the 2023 flood. Each has a source on screen.
- **Game rules:** how strongly those numbers move the game, 35% less money at the start, 40% less tax, and problems that hurt 60% more.
- **Big projects take a turn longer and cost a coin more.** The amounts are game rules. The idea is real: nine out of ten very big projects cost more than planned (Flyvbjerg, 2014).
- The player can't see what is coming. The results screen shows a headline from the next real years as a clue. The headlines are made up, and the game says so.
- It is not a forecast. Nobody knows what 2027 to 2050 will bring.

## Help for new players

- The first turn of the guided game is shown in six short steps (`TOUR` in `src/ui.js`; on phones `PHONE_TOUR` in `src/phone.js`, seven steps). It can be skipped.
- The Help button explains the screen the player is on, and every word the game uses.
- A strip at the top shows where the player is in the turn: for example Visitors, Plan, Results. The first step depends on the kind of turn.
- Tapping a number on top shows how good it is and what raises it.
- "Delivery" is now called **Government** and "Variety" is called **Industries**. In the code they are still `delivery` and `variety`.

## Moments between turns

At most one moment comes between two turns, and always at the same place in the game, so it isn't luck. All of it is made up. The words are in `src/text.js`, the rules in `src/country/mongolia-moments.js`.

- **Red phone:** a sudden problem and 15 seconds to answer. Both quick answers cost something. The third is better, and only open to a country that built what it needs. When the time runs out, the second answer counts.
- **A day as somebody else:** three scenes show a herder or a city worker living with the player's own choices. Then the player picks one wish. The wish that answers the worst scene helps most.
- **Convince the room:** before some big projects, three people ask a question. The honest answer is the best one, also when the honest answer is "no". Twice a game at most.

## Things that show how the country is doing

- **Fixes:** the plan screen sorts projects by the problem they fix, worst problem first.
- **Animals:** seven animals show up on the map when the grass gets better than it was at the start. Tap one to read a real fact with its source. When they come back is a game rule.
- **15 endings,** picked from how the player played. The first one in the list that fits is used, so the order in the file matters.
- **After the end:** a picture to save, a replay of all the years, and "go back to one turn and choose differently".
- **Collection:** endings, animals and records are kept on the player's own device. If the device doesn't allow saving, the game still works.

## The rules in short

This is the normal game.

These are test choices, not final decisions. All of them are game rules unless the game shows a source.

- **8 turns of about 3 years**, 2027 to 2050. The score is the average of the nine goals of Vision 2050, in percent. Debt takes some away.
- **No random offers.** All 24 projects are open from the start in the free game. Every problem is on the calendar from the first turn, with what you need to be ready for it. Real life hides it. Only the start, the order of the kinds of turns, the prices and which problems come change between games, and a game code repeats them.
- **Five regions** with their own people, animals, grass, railway, power and water. The same project works differently in each place.
- **Limited work crews**, so you can't do everything. A better Government number gives you more.
- **Other actions:** five laws (two at a time), mine speed, borrowing and paying back.
- **Big projects** need two smaller ones first.
- **Results are told as chains** ("no good grass, so families moved, so more coal stoves"). The numbers are one tap away.

### Factories (changed in version 12, agreed with the factories owner)

- The oil refinery can't open before 2029, and lowers Russia's say by 1 point instead of 2.
- The copper plant can also stand in the North.
- Without enough water the copper plant runs at a quarter speed (it was half). Without a railway, heavy goods run at 0.7 speed (it was half). Without power, half speed as before.
- Cashmere factories add fewer goats (0.4 a turn, it was 0.7) and earn 2 coins (it was 1.6).

- **Version 15, for the factories owner to check:** the copper plant costs 7 units (was 4), earns 4 a turn (was 6) and adds 12 to growth (was 16), because it now also earns more when copper is high. Factory profits follow world prices unless the buyer promises a fixed one. Inflation makes projects dearer. A focus makes its projects 20% cheaper. One start has 3 less power, and one has less copper.

### Problems

A crisis turn brings one of 24 problems (some are good news) with three dangers and five plans. The player has time for two plans, and pays for them even if they fail.

- **Nothing is a lucky guess.** Each plan says what it needs, for example a railway in that region, 4 spare power, or Government at 54. If the country has it, the plan works. On Easy the screen marks this. On the other levels the player has to check.
- Some plans ruin each other, and the text gives a hint of why.
- Some plans have results a few turns later, good or bad.
- A country that is already strong in the right thing takes half the damage.
- The calendar shows every problem years ahead (not in Real life), with its plans, so the player can build what they will need.

### Factory deals

Small projects are quick. Big ones need a signature: who pays (own budget, development bank, foreign company, people at home), who buys (China, Russia, third neighbors, people at home) and who works there (new workers, an experienced crew, graduates). Each answer changes the price, the speed, the profit and who has a say. The buyer can be changed later, and a foreign company can be bought out.

### Foreign influence

- Every partner has a share of the say in the country. It comes from who buys, who lends, who owns, and whose fuel and power is used.
- At a summit up to three partners bring offers, 16 in all. The player signs, asks for more, or says no. Asking for more only works when a condition holds, so it has to be prepared.
- Agreements can have duties ("keep the open contracts law"). Breaking one ends it and costs a lot of trust.
- From 43% of the say, a partner stops offering and starts asking: a better price, buying its machines, or a fee at the border. **The same rules hold for every partner.** Nobody is a friend or an enemy.
- Most offers are based on a real agreement or plan, shown with its source after the answer. The amounts in the game are game rules.

### Demand and people

- The world pays more or less for copper, clothes, food and trips. The charts show the past and a band for the future.
- Herders, city families, young people and business owners each have a mood from 0 to 100. Below 35 they slow the country down, above 65 they help. They expect a bit more every turn.

### Income

Income grows by a percentage each year: `13 x points / (points + 32)`. Projects, mining and skills add points, so each new one helps less than the last. This is a game rule, set so that growth stays in a range real countries know.

| | Growth a year |
|---|---|
| Mongolia, 2015 to 2025, in US dollars (estimate from World Bank numbers) | about 6.3% |
| Needed to reach the 2050 goal of $38,359 (estimate) | about 7.3% |
| A careful simulated player (version 15, Normal) | about 6.1% |

### Money

Every open building costs a little each turn. Money can go to projects, upgrades (a coin less than the project, half as strong again), extra crews (3 units, then 5), problems and debt.

## Balance test

**Measured for version 24, in the full mode (8 turns).** The scores are not objectives: for those, see the Vision 2050 mode test below. No fixed plan passes about $17,000 income here, because the game is four turns shorter than the Vision 2050 mode and these players ignore visitors, ministers and upgrades.

These players don't talk to visitors and leave the stories to their ministers, so the table shows what building alone does. On Normal. Add a level's name (`easy`, `hard`, `real`, `impossible`) to test another one. Scored out of 900, thinking points left out. 300 games for each strategy, 40 for the two that think.

| Strategy | Average | Income in 2050 |
|---|---|---|
| Plans ahead | 441 | $16,900 |
| City first | 248 | $12,600 |
| Only education | 220 | $14,000 |
| Balanced | 210 | $14,900 |
| Balanced, signs every offer | 208 | $14,900 |
| Balanced, ignores problems | 187 | $13,700 |
| Balanced, guesses at problems | 186 | $14,000 |
| Countryside first | 183 | $9,900 |
| Only factories | 163 | $16,800 |
| Random clicking | 119 | $11,300 |
| Copper giant | 116 | $12,300 |
| Turn by turn | 104 | $7,800 |
| Only mining | 42 | $11,700 |
| Do nothing | 39 | $7,200 |
| Borrow and build | 12 | $14,200 |

- **Planning wins:** the planner had the best score in 33 of 40 games, and City first in the other 7.
- **Guessing doesn't pay:** a player who guesses at problems does a little worse than one who leaves them alone.
- **Are the choices worth it? (10.2)** A search looked for the best plan in 20 countries, then again with one project forced in or left out. Forcing in a weak project now costs 11 to 39 points of about 600: copper plant 11, fashion house 15, tech park 22, battery factory 32, cold trains 39. Before 10.2 it cost 25 to 82. The measurement can be off by about 20 points.
- **Which plans for problems do strong players pick?** Before 10.2 some plans were picked almost every time, for example lending rates and warmer gers. Now no plan is picked more than about 8 times out of 10. About ten plans are still almost never the best.

## Vision 2050 mode test

**Version 25 (estimate, from simulated players).** `node game/tools/players.mjs` plays 70 games on each level with three kinds of players and counts the finished objectives out of 47 (average, then fewest to most):

| Level | Careful player who knows the game | First game, follows the list but guesses | Never looks at the list |
|---|---|---|---|
| Easy | 45 (42 to 47) | 34 (22 to 41) | 25 (17 to 32) |
| Normal | 44 (40 to 47) | 26 (12 to 41) | 20 (11 to 32) |
| Hard | 42 (39 to 47) | 18 (9 to 28) | 14 (4 to 24) |
| Real life | 42 (38 to 45) | 18 (6 to 29) | 14 (6 to 26) |
| Impossible | 40 (33 to 45) | 15 (8 to 27) | 12 (5 to 20) |

**All 47 can be finished on every level.** `node game/tools/possible.mjs` improves the careful player's best games by small changes. It found all 47 on Normal, on Hard after about 1,100 tries, on Real life after about 2,700, and on Impossible in two of five searches, the quickest after about 1,000. On Easy the careful player gets there alone.

**Version 24 (estimate, from simulated players).** `node game/tools/players.mjs` plays 70 games on each level with three kinds of players and counts the finished objectives out of 47 (average, then fewest to most):

| Level | Careful player who knows the game | First game, follows the list but guesses | Never looks at the list |
|---|---|---|---|
| Easy | 45 (42 to 47) | 34 (22 to 41) | 25 (17 to 32) |
| Normal | 44 (41 to 47) | 30 (19 to 41) | 24 (16 to 32) |
| Hard | 44 (41 to 47) | 27 (13 to 41) | 21 (11 to 32) |
| Real life | 44 (41 to 47) | 26 (15 to 37) | 22 (12 to 31) |
| Impossible | 44 (40 to 47) | 24 (15 to 36) | 20 (11 to 32) |

- **All 47 can be finished on every level.** Every level had at least one game with 47, Easy included. Impossible is the rarest: 46 was the most in the last 70 games and 47 in the 70 before.
- **The levels are close together** for someone who knows the game: 45 on Easy and 44 on Impossible.
- **The end is quiet.** On Normal the careful player has 40 of 47 after turn 8 of 12.
- **What stays hard:** trade (no partner above 40), the satellite town and the income goal. 22 objectives need one building and nothing else, and 4 need one law.
- Real people will do worse than the careful player: it never forgets a rule.

**Version 15.** Searches of about 100 seconds finished all 47 on Normal, Hard, Real life and Impossible, with up to 62 buildings. In countries the search had not seen, the same plan finished 43 to 46 on average. `balance.mjs vision` finished 47 in one of four countries on Normal in under a minute, and 44 to 46 in the others.

**Version 13.** Searches of about 100 seconds finished all 47 on every level, with up to 60 buildings. With 30 buildings the best was 47 on Hard and Real life, with 28 it was 46 on Easy and Normal.

**Version 12.** On every level, a simulated player with a fixed building order finished all 47 at least once. It builds about 52 projects. With fewer buildings it is harder: in searches of about a minute, the best was 47 on Normal with 28 buildings, 44 to 47 on Hard and 46 on Real life with 30, and 44 on Easy with 26.

**Version 11, with the visitors.** A search for good answers and a short building list finished all 47 on every level:

| Level | Most buildings allowed | Best of the 3 countries it practiced on | Average in countries it had not seen |
|---|---|---|---|
| Easy | 26 | 47 | 46.9 |
| Normal | 26 | 47 | 46.0 |
| Hard | 26 | 47 | 46.4 |
| Real life | 30 | 47 | 45.5 |
| Impossible | 60 | 47 | 46.6 |

The same plan without any visitors needs about 52 buildings. With only 18 buildings the search reached 46 on Normal, and with 30 it reached 46 on Impossible. Changing one single answer moves the result by about one objective either way, and no answer was clearly the best in every country (measured before the rule that an answer needs three of its color).

**Older test, version 10.2, without visitors:**

`node game/tools/balance.mjs vision`

- **All 47 are possible.** In version 19, with parliament voting on every plan, a computer search finished all 47 on Normal, Hard and Impossible in about 2,000 tries each.
- **It is hard.** On Normal, a careful simulated player who follows the list finishes about 32. One who clicks without a plan finishes about 20.

The 3D country is based on the factories owner's work in pull request 5. Its colors, shapes and effects come from the logo (`src/logo.svg`, `src/fx.js`): night blue, bright triangles and the rising arrow.

Map: geoBoundaries and OpenStreetMap contributors (ODbL), Terrain Tiles by Mapzen, Natural Earth. Fonts and their licenses: `src/fonts/`. 3D library: three.js (`src/vendor/`).
