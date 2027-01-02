# Vision 2050: the real policy

Vision 2050 is Mongolia's long-term development policy. It has 9 goals and 47 objectives, in three stages: 2021 to 2030, 2031 to 2040, and 2041 to 2050. Overview: [official site](https://vision2050.gov.mn/eng/index.html).

## The 9 goals and what the game does with them

The last column is our proposal, not part of the policy.

| Goal | In the game |
|---|---|
| Shared national values | Vision mode: culture, script, history and Mongolians abroad |
| Human development | Skills |
| Quality of life and middle class | Income per person, jobs |
| Economy | Income per person, mining dependence, savings |
| Governance | "Cutting red tape" project |
| Green development | Clean air, grassland health |
| Safe and secure society | Vision mode: border bases, rescue centers, justice and cyber security |
| Regional and local development | Rail, border logistics, tourism |
| Ulaanbaatar and satellite cities | Clean air, city on the map |

## Targets most useful to the game

These are the government's **targets**, copied from the official site's indicator tables in December 2026. "Start" is the site's "base level". The site doesn't say which year that is, so don't use it as today's value.

| Indicator | Unit | Start | 2025 | 2030 | 2050 | Source |
|---|---|---|---|---|---|---|
| GDP per capita | US$ | 4,009 | 6,520 | 12,054 | 38,359 | [Economy][e] |
| Mining share of GDP | % | 24.3 | 30.6 | 31.4 | 25.3 | [Economy][e] |
| Manufacturing share of GDP | % | 10.9 | 12 | 14.6 | 27.4 | [Economy][e] |
| Exports | million US$ | 7,011.8 | 14,020 | 29,660 | 139,870 | [Economy][e] |
| Foreign tourists | million people | 0.6 | 1 | 2 | 6 | [Economy][e] |
| Poverty | % | 28.4 | 20 | 15 | 5 | [Quality of life][q] |
| Middle class and above | % | 71.6 | 80 | 85 | 95 | [Quality of life][q] |
| Unemployment | % | 8.6 | 7.8 | 7 | 3 | [Quality of life][q] |
| Human development index | index | 0.74 | 0.77 | 0.85 | 0.9 | [Human development][h] |
| Graduates in work | % | 76.5 | 90 | 95 | 100 | [Human development][h] |
| Life expectancy | years | 70.2 | 74 | 78 | 82 | [Human development][h] |
| Fine smoke particles (PM2.5) in Ulaanbaatar, yearly average | μg/m³ | 64 | 40 | 25 | blank | [Ulaanbaatar][u] |
| Greenhouse gas reduction | % | "base scenario" | 12.3 | 22 | blank | [Green development][g] |
| Land degradation | % | 22.9 | 22.9 | 22.9 | blank | [Green development][g] |
| Forest area | % | 7.9 | 8.7 | 9 | 10.5 | [Green development][g] |
| New railway built | km | blank | 1,174 | 1,960 | 4,838 | [Regions][r] |
| People with electricity | % | blank | 95.5 | 100 | 100 | [Regions][r] |

[e]: https://vision2050.gov.mn/eng/vis4.html
[q]: https://vision2050.gov.mn/eng/vis3.html
[h]: https://vision2050.gov.mn/eng/vis2.html
[g]: https://mail.vision2050.gov.mn/eng/vis6.html
[r]: https://vision2050.gov.mn/eng/vis8.html
[u]: https://vision2050.gov.mn/eng/vis9.html

"Blank" means the site gives no number there. Don't fill it in with a guess.

## All 47 objectives in the Vision 2050 mode

This table shows the way to finish each objective by building or with a law. Since version 11, most of them can also be finished by the player's answers to visitors. Which answers do it is in `game/src/country/mongolia-choices.js`. All of it is a game rule.

The game's Vision 2050 mode uses every goal and every objective, with none merged or left out. The names come from the official site, in both languages. **What you need is a game rule**, except the income number, which is the policy's own 2050 target. The rules are in `game/src/country/mongolia-vision.js`.

| Goal | Objective | What you need in the game |
|---|---|---|
| Shared national values | National pride and unity | Culture center × 2 |
| Shared national values | Mongolia as a nomadic civilization | Healthy grass in 3 regions |
| Shared national values | Mongolian language and script | Mongolian script for everyone |
| Shared national values | Academic research and enlightenment of the society | History and culture research |
| Shared national values | World Mongolians | Mongolians around the world |
| Human development | Education | Skills 78 or more |
| Human development | Health | Hospital |
| Human development | Family | Kindergartens for all |
| Human development | Science, technology and innovation | Tech park |
| Human development | Favorable living environment | Greenhouse farms; Clean air 55 or more |
| Human development | Labor market | Jobs 67 or more |
| Human development | Gene pool of Mongolians | Hospital × 2 |
| Quality of life | Social welfare and social insurance reform | Law: fair social insurance |
| Quality of life | Affordable housing | Affordable homes |
| Quality of life | Employment and start-up business | Start-up fund |
| Quality of life | Funding for the middle class | Fair small loans |
| Quality of life | Healthy and active lifestyle | Sports ground |
| Quality of life | Land relations | Law: clear land rights |
| Economy | Affluent Mongolia | Income $38,359 (**policy number**); Debt 2 or less |
| Economy | Priority economic sectors | Industries 65 or more |
| Economy | Smart financial market | Modern stock market |
| Economy | Regional cooperation | Dry port, and no partner has more than 40% of the say |
| Economy | Competitive brand products | Mongolian fashion house |
| Economy | National wealth fund | National wealth fund |
| Governance | Smart governance | Keep your promise for 2040 |
| Governance | Smart structure | Government 80 or more |
| Governance | E-Mongolia | E-Mongolia |
| Governance | Competent and ethical civil service | Civil service school |
| Governance | Society that upholds human rights | Law: people have a say |
| Governance | Corruption-free governance | Law: open contracts; Open government office |
| Green development | Nature as the primary ecosystem | National park |
| Green development | Benefits of natural resources | Heal the old mine land |
| Green development | Water as a priceless wealth | Reservoir; 1 more water pipeline |
| Green development | Low-carbon, efficient, inclusive green development | 3 of: Wind farms, Solar farms; 3 or fewer groups of homes burning coal |
| Safe society | Armed forces | Border and rescue base |
| Safe society | National border | Border and rescue base × 2 |
| Safe society | Safety of people and society | Rescue center × 2; Stop all three dangers of 2 problems |
| Safe society | Development of law enforcement | Police and court training |
| Safe society | Information security | Cyber security center |
| Regions | Infrastructure | 2 more railways; 3 more power lines |
| Regions | Tourism | Tourist camps × 2 |
| Regions | Sustainable agriculture | Pasture care × 2; Meat plants |
| Ulaanbaatar | People-centered city | 3 of these in Ulaanbaatar: Culture center, Engineering schools, Hospital, Sports ground |
| Ulaanbaatar | Environment-focused solutions | Clean air 65 or more |
| Ulaanbaatar | Planning-centered development | Clean buses and new roads |
| Ulaanbaatar | Good governance of the city | Law: raw coal ban |
| Ulaanbaatar | Satellite cities | Satellite city |

### From Normal up, some objectives ask for more

The table above is the Easy level. Since version 25, these objectives ask for more on the other levels. All of it is a game rule.

| Objective | Also needed | Normal | Hard, Real life | Impossible |
|---|---|---|---|---|
| Health; Affordable housing | Clean air | 70 | 75 | 78 |
| Science, technology and innovation; Academic research | Skills | 82 | 84 | 85 |
| Family | Jobs | 70 | 71 | 72 |
| Employment and start-up business; E-Mongolia | Government | 80 | 85 | 90 |
| Competent and ethical civil service | Government | 85 | 90 | 93 |
| Funding for the middle class; World Mongolians | Income | $25,000 | $28,000 | $30,000 |
| Competitive brand products | Industries | 72 | 74 | 76 |
| Smart financial market | Debt at most, in units of $200 million | 6 | 4 | 3 |
| National wealth fund | Debt at most, in units of $200 million | 4 | 2 | 1 |
| Nature as the primary ecosystem | Regions with healthy grass | 4 | 4 | 4 |
| Benefits of natural resources | Regions with healthy grass | 3 | 4 | 4 |

| Objective | Easy | Normal | Hard, Real life | Impossible |
|---|---|---|---|---|
| Education (skills) | 78 | 82 | 84 | 85 |
| Labor market (jobs) | 67 | 71 | 72 | 72 |
| Priority economic sectors (industries) | 65 | 72 | 75 | 77 |
| Smart structure (government) | 80 | 85 | 90 | 93 |
| Environment-focused solutions (clean air) | 65 | 75 | 80 | 83 |
| Mongolia as a nomadic civilization (regions) | 3 | 4 | 4 | 4 |

### Official numbers shown next to each goal

The game shows these as the real plan's targets, with a link. A program read them from the site, so someone should compare them with the pages before launch.

| Goal | Shown in the game | Page |
|---|---|---|
| Shared national values | By 2050 there should be 45 seats in theaters and other culture places for every 1,000 people. | [Goal 1](https://vision2050.gov.mn/eng/vis1.html) |
| Human development | By 2050 people should live to 82 on average, and the country should spend 4% of its economy on research. | [Goal 2](https://vision2050.gov.mn/eng/vis2.html) |
| Quality of life | By 2050 poverty should be 5%, and 95% of people should be middle class or above. | [Goal 3](https://vision2050.gov.mn/eng/vis3.html) |
| Economy | By 2050 income should be 38,359 US dollars per person, with 6 million foreign visitors a year. | [Goal 4](https://vision2050.gov.mn/eng/vis4.html) |
| Governance | By 2050 Mongolia should score 96.5% on the World Bank’s measure of controlling corruption. The plan’s starting level is 39.9%. | [Goal 5](https://vision2050.gov.mn/eng/vis5.html) |
| Green development | By 2050 35% of the land should be under state protection, and forests should cover 10.5%. | [Goal 6](https://vision2050.gov.mn/eng/vis6.html) |
| Safe society | By 2050 Mongolia should score 1 on the world peace index. Lower is more peaceful. The plan’s starting level is 1.79. | [Goal 7](https://vision2050.gov.mn/eng/vis7.html) |
| Regions | By 2050 the plan counts 4,838 km of new railway and electricity for everyone. | [Goal 8](https://vision2050.gov.mn/eng/vis8.html) |
| Ulaanbaatar | Smoke in Ulaanbaatar (PM2.5) should fall to 25 by 2030. The page gives no number for 2050. | [Goal 9](https://vision2050.gov.mn/eng/vis9.html) |

## Things to know

- **Mining:** the policy doesn't aim to end mining. Its target share rises to 31.4% in 2030, then falls to 25.3% in 2050, slightly above the start. Our game treats lower mining dependence as better. That is our own choice, and the "How this works" page should say so.
- **Still missing:** we haven't found a target for renewable energy or pasture health on these pages.
- **Check before launch:** a program read these tables for us. Someone should compare each number we use with the linked page.
- **May be out of date:** targets can be revised, especially the climate ones.
