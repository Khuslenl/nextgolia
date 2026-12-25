# Factories, energy and pollution

**Looked after by the factories owner.** This covers factories, power, heating, clean air and grassland health.

## How to fill this in

- Replace `TODO` with your answer. Leave it if you don't know yet.
- Costs, delays and effects can be a **game rule** (made up for play) or an **estimate** (worked out from real data). Write which one.
- A real fact needs the year and a link you have opened. Never guess one.

## Real numbers to find

| Number | Value | Year | Source link |
|---|---|---|---|
| Yearly average PM2.5 (fine smoke particles) in Ulaanbaatar | about 29 μg/m³ (estimate, note 1) | Oct 2025 to Sep 2026 | [Government weather agency, via Data.mn](https://data.mn/en/data/pm25-monthly-ulaanbaatar-aimags) |
| Share of electricity from coal | 91.1% of power made in Mongolia (real data, note 2) | 2025 | [Energy Regulatory Commission](https://fliphtml5.com/seigx/ERC-statistic---2025-eng/) |
| Share of electricity from wind and solar | 8.3% of power made in Mongolia (real data) | 2025 | [Energy Regulatory Commission](https://fliphtml5.com/seigx/ERC-statistic---2025-eng/) |
| Electricity imported | 2,700.5 million kWh, 21.4% of all supply (real data) | 2025 | [Energy Regulatory Commission](https://fliphtml5.com/seigx/ERC-statistic---2025-eng/) |
| Households heating with raw coal or briquettes | TODO (note 3) | TODO | TODO |
| Number of livestock | 58.1 million (real data, note 6) | end of 2025 | [National Statistics Office, via Data.mn](https://data.mn/en/insights/livestock-after-2024-dzud) |
| Number of goats | 23.2 million (real data, note 6) | end of 2025 | [National Statistics Office, via Data.mn](https://data.mn/en/insights/livestock-after-2024-dzud) |
| Raw cashmere produced per year | 9,672 tonnes (real data, note 4) | 2022 | [National Statistics Office, in an EU study](https://capacity4dev.europa.eu/media/271919/download/acb8215e-b6dc-4b79-a9dd-f1d02b03ecf3_en) |
| Share of cashmere processed in Mongolia | about one-fifth (real data) | 2024 | [World Bank Group (IFC) report](https://www.ifc.org/content/dam/ifc/doc/2026/mongolia-private-sector-diagnostic-en.pdf) |
| Share of pasture that is degraded | 76% of monitoring sites (estimate, note 5) | 2024 | [National rangeland report 2026, in Mongolian](https://irimhe.namem.gov.mn/uploads/Rangeland_Health_Report_2026_46943cca7b.pdf) |

Notes:

1. We averaged the 12 monthly figures (25.7, 46.8, 70.4, 66.9, 47.1, 21.3, 12.9, 12.7, 11.1, 10.7, 8.6, 14.8). They add up to 349.0, and 349.0 / 12 = 29.1.
   - **Don't compare it directly with the Vision 2050 numbers** (start 64, target 40 for 2025, target 25 for 2030). Vision 2050 doesn't say how or where it measured, and Data.mn doesn't list its stations. So we can't say the 2025 target was met.
   - Older figure (real data): [60 in 2019, from the WHO, in a UNDP report](https://www.undp.org/sites/g/files/zskgke326/files/2024-09/investment_case_of_air_pollution_reduction_in_mongolia_full_report_en.pdf). That is close to the Vision 2050 start.
   - IQAir, a private company, gives [25.7 for 2024 and 17.9 for 2025](https://www.iqair.com/sg/newsroom/top-5-asian-cities-with-most-improved-air-quality-in-2025). We don't know why it is lower.
2. The source calls this "combined heat and power plants". It lists their coal use separately, so we count them as coal. They also burn a little heavy fuel oil.
3. We found no source good enough. A [news report](https://ikon.mn/n/3nrc) says about 175,000 homes in Ulaanbaatar got coal briquettes in winter 2025 to 2026, but it doesn't say where the number comes from. Don't use it until an official source confirms it.
4. The newest year we found with a clear date. A 2025 [industry presentation](https://www.mongolbank.mn/file/1406d6884e256e3eedfbb7a905898ad1/files/Presentation%203.pdf) says 10,200 tonnes but gives no year.
5. We added four levels: slightly 18%, moderately 16%, badly 29% and severely 13% degraded. The other 24% was not degraded. This is a share of 1,515 monitoring sites, not of land area. Counting only the worst two levels gives 42%.
6. Count for the end of 2025. A [news report from December 2025](https://ikon.mn/n/3ke9) called it preliminary, so check for a final count.

Both owners accept two more government sources: Mongolia's Energy Regulatory Commission (electricity) and its weather agency (smoke and pasture).

A program read these pages for us. Before launch, someone should compare each number with its link.

Government targets for some of these are in [vision-2050.md](../docs/vision-2050.md). Targets are goals, not today's values.

## Rules to decide

- How much power each factory needs: first suggestion under each project below (game rule)
- How much power each energy project adds: first suggestion under each project below (game rule)
- What happens when power runs short: see "Power" below
- How much each factory and power source dirties the air: see "Clean air" below
- How fast air recovers: see "Clean air" below
- How goats damage grassland, and how fast it recovers: see "Grassland" below

The rules below are all **game rules**: first suggestions that you can change. They use the effect sizes explained in the next section. "Halfway" means 50 on a scale of 0 to 100.

**Power**

- Power runs short when projects use more than there is. It doesn't matter by how much.
- While it is short, all factories run at half speed. They bring half the income, half the jobs and half the change in mining dependence, but still do all their damage to air and grassland.
- Cleaner heating gives clean air +1 instead of +3, because people burn coal again.
- It ends as soon as there is enough power.
- In a Power shortage event, the player chooses instead: slow the factories, or let the air get worse.

**Clean air**

- If you do nothing, clean air falls by 1 each turn, because the city grows and more homes burn coal.
- Copper processing: -2 each turn.
- Cashmere, Leather, Wool insulation and Meat processing are too small to matter alone. If 3 or more of them are built, clean air falls by 1 each turn in total.
- Wind, Solar and Power grid don't dirty the air. The coal power Mongolia already has is part of the -1 above.
- Air has no recovery of its own. It gets better only when projects add more than the city takes away.
- Above halfway, each gain gets smaller the closer you are to 100. Going from bad to good is easier than going from good to perfect.

**Grassland**

- If you do nothing, grassland health falls by 1 every second turn, because herds are already big.
- Cashmere brings more goats: -2 each turn. Leather: -1 each turn.
- Pasture care repairs land: +2 each turn. So it cancels the goats, but you need more than that to improve.
- Letting herds shrink in a dzud gives +1 once.
- Very damaged land heals slowly. Below 25, every gain counts half.
- Above halfway, gains get smaller, as with clean air.

## How to read the project drafts

Every cost, delay, power number and effect below is a **game rule**: a first suggestion, made up so the game plays well. Change anything you like.

- **Cost** is in budget points. We assumed the player gets about 10 points a turn. The economics side has since suggested 6 or 7 for the full game. The economics owner decides.
- **Delay** is how many turns pass before the project starts working. One turn is about 2 years. Version 1 has longer turns, so its delays are shorter.
- **Power** is in power points. "Uses" takes power away and "adds" gives more. We assumed 2 spare points at the start.
- **Effects:** +1 is small, +2 is medium, +3 is big. A minus means the number goes down. Mining dependence is better when it goes down.
- Effects repeat **every turn** once a project is working, unless it says otherwise. Event effects happen once.
- On a scale of 0 to 100, an effect of 1 is worth about 2 in the full 10-turn game. In the 5-turn version 1 it is worth about 4, because each turn covers more years.
- Each project can be built once.

If everything is built, projects use 11 points. Energy projects add 8, which makes 10 with the 2 spare. So the player has to choose.

## Projects: Industry

### Cashmere spinning and clothing

- Cost: 4
- Delay (turns): 1
- Power used or added: uses 2
- Benefits: Income +2, jobs +2, mining dependence -1
- Downside: grassland health -2, because herders keep more goats
- Real fact and source: only about one-fifth of cashmere was processed in Mongolia in 2024 (real data, [World Bank Group (IFC)](https://www.ifc.org/content/dam/ifc/doc/2026/mongolia-private-sector-diagnostic-en.pdf))

### Leather

- Cost: 3
- Delay (turns): 1
- Power used or added: uses 1
- Benefits: Income +1, jobs +2, mining dependence -1
- Downside: grassland health -1, because dirty water from tanning harms land by the river
- Real fact and source: TODO

### Wool insulation

- Cost: 2
- Delay (turns): 1
- Power used or added: uses 1
- Benefits: Jobs +1. Home insulation costs 1 point less
- Downside: few buyers: income stays at 0 until Home insulation is built, then +1
- Real fact and source: TODO

### Meat processing

- Cost: 3
- Delay (turns): 1
- Power used or added: uses 1
- Benefits: Income +1, jobs +1, mining dependence -1
- Downside: risky: in a dzud or border closure, its income and jobs stop for that turn
- Real fact and source: TODO

### Copper processing

- Cost: 8
- Delay (turns): 3
- Power used or added: uses 4
- Benefits: Income +3, jobs +1
- Downside: clean air -2 and mining dependence +1. It needs the most power, and a copper price crash hurts more
- Real fact and source: TODO

## Projects: Energy

### Wind

- Cost: 5
- Delay (turns): 2
- Power used or added: adds 3
- Benefits: Clean air +1
- Downside: adds only 1 until Power grid is built, and creates almost no lasting jobs
- Real fact and source: wind made 532.6 of 9,911.9 million kWh in 2025, or 5.4% (estimate from [Energy Regulatory Commission](https://fliphtml5.com/seigx/ERC-statistic---2025-eng/) data)

### Solar

- Cost: 4
- Delay (turns): 1
- Power used or added: adds 2
- Benefits: Clean air +1
- Downside: weak on winter evenings: adds 0 during a dzud or power shortage event
- Real fact and source: solar made 288.7 of 9,911.9 million kWh in 2025, or 2.9% (estimate from [Energy Regulatory Commission](https://fliphtml5.com/seigx/ERC-statistic---2025-eng/) data)

### Power grid

- Cost: 5
- Delay (turns): 2
- Power used or added: adds 2, because less power is lost
- Benefits: Wind works fully. Power shortage events hurt half as much
- Downside: income -1 for one turn, because electricity prices go up to pay for it
- Real fact and source: 21.4% of electricity supply was imported in 2025 (real data, [Energy Regulatory Commission](https://fliphtml5.com/seigx/ERC-statistic---2025-eng/))

### Home insulation

- Cost: 3
- Delay (turns): 1
- Power used or added: adds 1, because warm homes need less power
- Benefits: Clean air +1, jobs +1
- Downside: the jobs last only 1 turn, and it does little for income
- Real fact and source: a full package of insulation, electric heating and cooking equipment cost US$900 per home (real data, reported in 2026, [UNICEF](https://www.unicef.org/media/178416/file/260116_AirPollution_Mongolia.pdf.pdf))

### Cleaner heating

- Cost: 5
- Delay (turns): 2
- Power used or added: uses 2
- Benefits: Clean air +3
- Downside: income -1, because heating bills go up. If power runs short, people burn coal again and clean air falls back by 2
- Real fact and source: coal stoves in ger districts caused 55.6% of air pollution, from a 2024 government inventory (real data, [UNICEF](https://www.unicef.org/media/178416/file/260116_AirPollution_Mongolia.pdf.pdf))

## Projects: Land

### Pasture care

Herders rest and rotate their pasture, and keep fewer animals on tired land.

- Cost: 3
- Delay (turns): 1
- Power used or added: none
- Benefits: grassland health +2
- Downside: income -1, because herders sell fewer animals and less cashmere
- Real fact and source: 42% of pasture monitoring sites were badly or severely degraded in 2024 (estimate, added up from the [National rangeland report 2026, in Mongolian](https://irimhe.namem.gov.mn/uploads/Rangeland_Health_Report_2026_46943cca7b.pdf))

## Events

These are **game rules** too: first suggestions that you can change. Each event happens once and lasts one turn. "Healthy grassland" means grassland health is above halfway.

| Event | What it does | Which past choices soften it | Hard choice, if any |
|---|---|---|---|
| Dzud (harsh winter) | Many animals die. Income -2, jobs -1. Meat processing stops and Solar adds no power this turn | Healthy grassland: income -1 instead of -2, because animals start winter stronger. If Cashmere is built, income falls 1 more, because more goats are at risk | **Buy emergency hay** (cost 2): income falls 1 less and no jobs are lost, but herds stay big, so grassland health -1. **Let herds shrink** (free): you take the full loss, but grassland health +1 |
| Drought | Little grass grows. Grassland health -2. If a dzud comes next turn, its income loss is 1 bigger | Healthy grassland: -1 instead of -2. If Cashmere is built, grassland health falls 1 more, because of the extra goats | **Ask herders to sell animals early:** grassland health falls 1 less, but income -1. **Let them graze as usual:** income is safe, but grassland health falls 1 more |
| Power shortage | You lose 2 power points this turn, and Solar adds none. If you still have enough power, nothing else happens. If not, make the hard choice | Power grid: lose 1 point instead of 2. Wind, Home insulation and any spare power also help | **Keep homes warm:** all factories run at half speed this turn. **Keep factories running:** homes burn more coal, so clean air -2 (this replaces the drop listed under Cleaner heating) |
| Cashmere trend | The world wants cashmere and prices jump. Income +1 | Good news, so nothing to soften. If Cashmere is built, income +1 more, because you sell clothes and not only raw cashmere | **Let herds grow:** income +1 more, but grassland health -2. **Limit the herds:** no extra income, but the grassland is safe |
| Smog emergency | Only happens if clean air is below halfway. Thick smoke covers the city and people get sick. Income -1 | Clean air above halfway: nothing happens. Cleaner heating: no income is lost. If Copper processing is built, clean air also falls 1 | **Stop the factories for a while:** income -1 and jobs -1, but clean air +1. **Keep everything open:** no more money is lost, but clean air -1 and skills -1, because sick children miss school |
| Animal disease | Other countries stop buying Mongolian meat. Income -1 and Meat processing stops this turn | Pasture care: no income is lost, because smaller herds are easier to keep healthy | **Vaccinate the herds** (cost 2): Meat processing runs at half speed instead of stopping. **Ban moving animals** (free): jobs -1 and grassland health -1, because herds stay on the same land |

Together the two files now list 12 events. The plan needs at least 15, so add ideas here: TODO
