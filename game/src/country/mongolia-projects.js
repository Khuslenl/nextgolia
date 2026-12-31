// MONGOLIA: the real projects and companies behind the things you can build. Only the page "Real Mongolia" shows them.
// Everything here is a published fact, checked in December 2026. The words are in text-real.js:
// rp_<project>_<region> is the name, _w who is behind it, _n what is known about it. A project
// without a region in its name has the same words everywhere.
// is: "now" = it works today, "build" = being built, "plan" = planned or offered to builders,
// "idea" = we found no real project like it there, so the game's is made up and says so.
// usd: the published price in millions of US dollars. For an "idea" it is the price of a real one elsewhere.
// Never write anything about a real company here that its source doesn't say.
const REAL_SITES = {
  grid:     { west: { is: 'plan', usd: 78, src: ['r_wbgrid'] }, south: { is: 'plan', src: ['r_choir', 'r_zesoyu'] }, east: { is: 'idea', src: ['r_plants'] } },
  water:    { south: { is: 'plan', src: ['r_kherlen', 'r_orkhon'] } },
  rail:     { west: { is: 'plan', usd: 5500, src: ['r_rail'] }, east: { is: 'plan', usd: 1900, src: ['r_rail'] } },
  cashmere: { west: { is: 'idea', src: ['r_gobi', 'r_khanbogd'] }, north: { is: 'idea', src: ['r_gobi', 'r_khanbogd'] }, south: { is: 'idea', src: ['r_gobi', 'r_khanbogd'] } },
  copper:   { north: { is: 'plan', usd: 772, src: ['r_smelter'] }, south: { is: 'idea', usd: 772, src: ['r_ot', 'r_smelter'] } },
  meat:     { west: { is: 'now', src: ['r_meatplants', 'r_makh'] }, north: { is: 'now', src: ['r_meatplants', 'r_makh'] }, east: { is: 'now', src: ['r_meatplants', 'r_makh'] } },
  wind:     { south: { is: 'plan', usd: 295, src: ['r_bilgekh', 'r_bilgekh2'] }, east: { is: 'idea', usd: 122, src: ['r_salkhit'] } },
  solar:    { south: { is: 'now', usd: 47.5, src: ['r_gobisolar'] }, west: { is: 'plan', src: ['r_solartender', 'r_altai', 'r_uliastai'] }, east: { is: 'plan', src: ['r_solartender'] } },
  heating:  { center: { is: 'build', src: ['r_gas', 'r_gasplan'] } },
  insulation: { center: { is: 'now', src: ['r_unicef'] } },
  pasture:  { all: { is: 'now', src: ['r_greengold'] } },
  rescue:   { all: { is: 'now', src: ['r_nema'] } },
  refinery: { south: { is: 'build', usd: 1700, src: ['r_refinery', 'r_refinery2'] }, east: { is: 'idea', usd: 1700, src: ['r_oil', 'r_refinery'] } },
  battery:  { all: { is: 'idea', src: ['r_catl', 'r_songino'] } },
  greencity: { center: { is: 'build', src: ['r_selbe', 'r_selbe2'] } },
  park:     { north: { is: 'now', src: ['r_parks', 'r_eternal'] }, west: { is: 'now', src: ['r_parks2', 'r_eternal'] } },
  schools:  { center: { is: 'now', src: ['r_must'] }, north: { is: 'now', src: ['r_must'] }, west: { is: 'now', src: ['r_khovd'] }, south: { is: 'now', src: ['r_dalan'] }, east: { is: 'now', src: ['r_dornod'] } },
  tourism:  { south: { is: 'now', src: ['r_camel', 'r_camps'] }, west: { is: 'now', src: ['r_camps'] }, north: { is: 'now', src: ['r_camps'] } },
  office:   { center: { is: 'now', src: ['r_emongolia', 'r_unrank'] } },
  missions: { all: { is: 'now', src: ['r_deals'] } },
  culture:  { center: { is: 'now', src: ['r_museum'] }, all: { is: 'idea', src: ['r_kharakhorum'] } },
  techpark: { center: { is: 'plan', src: ['r_virtual', 'r_and'] }, north: { is: 'plan', src: ['r_darkhan'] } },
  brand:    { all: { is: 'idea', src: ['r_gobi2', 'r_khanbogd'] } },
  coldtrain: { east: { is: 'idea', src: ['r_meatout'] } },
};

// Real projects behind the offers from abroad. The words are ro_<id>.
const REAL_OFFERS = { coalrail: ['coalrail', 'r_coalrail'], hydro: ['hydro', 'r_hydro'], uranium: ['uranium'] };

// Real companies. of: the kind of work. on: the thing in the game that is most like it.
// The words are co_<id> (name), co_<id>_o (whose it is), co_<id>_b (what the number counts), co_<id>_n (one more fact).
const FIRMS = {
  ot:       { of: 'mining', on: ['mine'], big: '345,199 t', src: 'r_ot' },
  erdenet:  { of: 'mining', on: ['mine', 'copper'], big: '574,000 t', src: 'r_erdenet' },
  ett:      { of: 'mining', on: [], big: '28.7m t', src: 'r_ett' },
  mmc:      { of: 'mining', on: [], big: '$823.4m', src: 'r_mmc' },
  mak:      { of: 'mining', on: [], big: '1m t', src: 'r_mak' },
  oilref:   { of: 'energy', on: ['refinery'], big: '1.5m t', src: 'r_refinery' },
  clean:    { of: 'energy', on: ['wind'], big: '50 MW', src: 'r_salkhit' },
  nze:      { of: 'energy', on: ['wind'], big: '150 MW', src: 'r_bilgekh' },
  gobi:     { of: 'goods', on: ['cashmere', 'brand'], big: '1,200 t', src: 'r_gobi' },
  khanbogd: { of: 'goods', on: ['cashmere', 'brand'], big: '1,500 t', src: 'r_khanbogd' },
  makh:     { of: 'goods', on: ['meat'], big: '1946', src: 'r_makh' },
  suu:      { of: 'goods', on: [], big: '31.2m l', src: 'r_suu' },
  teso:     { of: 'goods', on: [], big: '2,500+', src: 'r_teso' },
  ubtz:     { of: 'services', on: ['rail'], big: '16,000', src: 'r_ubtz' },
  khan:     { of: 'services', on: [], big: '29.5%', src: 'r_khan' },
  andg:     { of: 'services', on: ['techpark'], big: '$21.4m', src: 'r_and' },
};

// Mongolia in numbers. The words are nb_<id>.
const NUMBERS = [
  ['coal', '78.4m t', 'r_oil'], ['conc', '2.28m t', 'exports'], ['oil', '3.76m', 'r_oil'], ['meat', '85,400 t', 'r_meatout'], ['freight', '49.9m t', 'r_freight'],
  ['import', '21.4%', 'power'], ['clean', '8.3%', 'power'], ['animals', '58.1m', 'herd'], ['guests', '847,170', 'tourists'], ['top100', '73%', 'r_top100'],
];

// Where these facts come from. "plan" = a published plan, which can still change.
Object.assign(SOURCES, {
  r_wbgrid: { kind: 'plan', year: '2025', who: 'World Bank', url: 'https://www.worldbank.org/en/news/press-release/2025/10/22/world-bank-supports-improved-reliability-and-security-of-electricity-services-in-mongolia-with-new-transmission-project' },
  r_choir: { kind: 'plan', year: '2024', who: 'T&D World', url: 'https://www.tdworld.com/overhead-transmission/news/55236318/companies-sign-additional-grant-agreement-of-872-million-for-choir-sainshand-transmission-line-project' },
  r_zesoyu: { kind: 'real', year: '2026', who: 'iKon.mn', url: 'https://ikon.mn/n/3pcz' },
  r_plants: { kind: 'real', year: '2026', who: 'Wikiwand', url: 'https://wikiwand.com/en/articles/List_of_power_stations_in_Mongolia' },
  r_kherlen: { kind: 'plan', year: '2026', who: 'IntechOpen', url: 'https://www.intechopen.com/online-first/1242230' },
  r_orkhon: { kind: 'real', year: '2020', who: 'Dialogue Earth', url: 'https://dialogue.earth/en/water/mongolia-plans-river-diversion-as-mining-boom-runs-gobi-dry/' },
  r_rail: { kind: 'plan', year: '2026', who: 'CAREC', url: 'https://carecprogram.org/uploads/Session-2-Mongolia-Railway.pdf' },
  r_gobi: { kind: 'real', year: '2025', who: 'Mongolian Stock Exchange', url: 'https://www.mse.mn/issuers/activityreport/354_20250818084123report.pdf' },
  r_gobi2: { kind: 'real', year: '2026', who: 'Mongolian Stock Exchange', url: 'https://issuers.mse.mn/uploads/activityreport/354_20260723140952report.pdf' },
  r_khanbogd: { kind: 'real', year: '2025', who: 'iKon.mn', url: 'https://ikon.mn/n/3kdq' },
  r_smelter: { kind: 'plan', year: '2026', who: 'Shanghai Metals Market', url: 'https://news.metal.com/newscontent/104162182-mongolia-sets-november-deadline-for-erdenet-smelter-talks-planned-cathode-capacity-at-124000-tonnes-a-year' },
  r_ot: { kind: 'real', year: '2025', who: 'Oyu Tolgoi', url: 'https://admin.ot.mn/wp-content/uploads/Oyu-Tolgoi-Year-in-review-2025.pdf' },
  r_erdenet: { kind: 'real', year: '2025', who: 'Mongolian Mining Journal', url: 'https://www.mongolianminingjournal.com/a/74826' },
  r_ett: { kind: 'real', year: '2025', who: 'Mongolian Mining Journal', url: 'https://www.mongolianminingjournal.com/a/74878' },
  r_mmc: { kind: 'real', year: '2025', who: 'Mongolian Mining Corporation', url: 'https://finance.yahoo.com/news/mongolian-mining-corporation-announces-2025-085100088.html' },
  r_mak: { kind: 'real', year: '2025', who: 'iKon.mn', url: 'https://ikon.mn/n/3kgl' },
  r_meatplants: { kind: 'real', year: '2026', who: 'investOffice', url: 'https://www.inspiration.mn/invest/wp-content/uploads/2026/04/branch-meat.pdf' },
  r_makh: { kind: 'real', year: '2025', who: 'iKon.mn', url: 'https://ikon.mn/n/3f7y' },
  r_meatout: { kind: 'real', year: '2025', who: 'News.az', url: 'https://news.az/news/mongolia-exports-over-85-000-tonnes-of-meat-meat-products-in-2025' },
  r_bilgekh: { kind: 'plan', year: '2026', who: 'IFC, World Bank Group', url: 'https://disclosures.ifc.org/project-detail/SII/50842/mongolia-nze-re' },
  r_bilgekh2: { kind: 'plan', year: '2026', who: 'Allens', url: 'https://www.allens.com.au/insights-news/news/2026/08/allens-advises-oyu-tolgoi-on-bilgekh-wind-farm-power-purchase-agreement/' },
  r_salkhit: { kind: 'real', year: '2013', who: 'Eco-Business', url: 'https://www.eco-business.com/ms/news/mongolia-opens-122-million-wind-farm-cut-pollution/' },
  r_gobisolar: { kind: 'real', year: '2019', who: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Gobi_Solar_Power_Plant' },
  r_solartender: { kind: 'plan', year: '2026', who: 'TaiyangNews', url: 'https://taiyangnews.info/tenders/mongolia-launches-110-mw-solar-188-mwh-bess-auction' },
  r_altai: { kind: 'real', year: '2023', who: 'Asian Development Bank', url: 'https://www.adb.org/mn/news/adb-launches-grid-connected-solar-photovoltaic-power-plant-altai-city-mongolia' },
  r_uliastai: { kind: 'real', year: '2022', who: 'Asian Development Bank', url: 'https://www.adb.org/mn/news/adb-launches-grid-connected-solar-and-battery-energy-system-uliastai-mongolia' },
  r_gas: { kind: 'real', year: '2026', who: 'Asia News Network', url: 'https://asianews.network/5000-households-in-ulaanbaatar-switch-to-gas-heating/' },
  r_gasplan: { kind: 'plan', year: '2026', who: 'Asia News Network', url: 'https://asianews.network/?p=257336' },
  r_unicef: { kind: 'real', year: '2025', who: 'UNICEF', url: 'https://www.unicef.org/mongolia/press-releases/unicef-and-bayangol-district-partner-improve-air-quality-and-warmth-ger-families' },
  r_greengold: { kind: 'real', year: '2020', who: 'Swiss foreign ministry', url: 'https://www.fdfa.admin.ch/dam/countries/countries-content/mongolia/en/GG_AH_factsheet_EN.pdf' },
  r_nema: { kind: 'real', year: '2010', who: 'Asian Disaster Reduction Center', url: 'https://www.adrc.asia/countryreport/MNG/2010/MONGOLIA_CR2010B.pdf' },
  r_refinery: { kind: 'plan', year: '2026', who: 'Interfax', url: 'https://interfax.com/newsroom/top-stories/118989/' },
  r_refinery2: { kind: 'plan', year: '2025', who: 'Government of Mongolia', url: 'https://cabinet.gov.mn/en/10860.html' },
  r_oil: { kind: 'real', year: '2025', who: 'Mineral Resources and Petroleum Authority', url: 'https://invest.mrpam.gov.mn/public/pages/715/2025.12.stat.report.eng.pdf' },
  r_catl: { kind: 'real', year: '2026', who: 'Government of Mongolia', url: 'https://cabinet.gov.mn/en/?p=11040' },
  r_songino: { kind: 'real', year: '2023', who: 'Mongolian Mining Journal', url: 'https://www.mongolianminingjournal.com/a/73573' },
  r_selbe: { kind: 'real', year: '2026', who: 'iKon.mn', url: 'https://ikon.mn/n/3s2t' },
  r_selbe2: { kind: 'plan', year: '2026', who: 'News.mn', url: 'https://news.mn/en/801666/' },
  r_parks: { kind: 'real', year: '2026', who: 'Protected Planet (UN)', url: 'https://protectedplanet.net/93579' },
  r_eternal: { kind: 'plan', year: '2024', who: 'The Nature Conservancy', url: 'https://www.nature.org/en-us/newsroom/eternal-mongolia-pfp-announcement/' },
  r_parks2: { kind: 'real', year: '2026', who: 'Protected Planet (UN)', url: 'https://protectedplanet.net/99844' },
  r_must: { kind: 'real', year: '2026', who: 'MUST', url: 'https://must.edu.mn/en/page/948' },
  r_khovd: { kind: 'real', year: '2026', who: 'EduRank', url: 'https://edurank.org/uni/khovd-university/' },
  r_dalan: { kind: 'real', year: 'noDate', who: 'Oyu Tolgoi', url: 'https://admin.ot.mn/en/dalanzadgad-polytechnical-college-extension-commissioned' },
  r_dornod: { kind: 'real', year: '2026', who: 'EduRank', url: 'https://edurank.org/geo/choibalsan/' },
  r_camel: { kind: 'real', year: '2026', who: 'Nomadic Expeditions', url: 'https://www.nomadicexpeditions.com/three-camel-lodge/' },
  r_camps: { kind: 'real', year: '2024', who: 'Inside Mongolia', url: 'https://insidemongolia.mn/post/vhYx29UwMAq' },
  r_emongolia: { kind: 'real', year: '2025', who: 'E-Mongolia Academy', url: 'https://ema.gov.mn/eng/archives/6303' },
  r_unrank: { kind: 'real', year: '2025', who: 'Government of Mongolia', url: 'https://cabinet.gov.mn/en/10835.html' },
  r_deals: { kind: 'real', year: '2026', who: 'Invest Mongolia', url: 'https://investmongolia.gov.mn/markets/' },
  r_museum: { kind: 'real', year: '2022', who: 'Chinggis Khaan National Museum', url: 'https://chinggismuseum.com/en/about/history' },
  r_kharakhorum: { kind: 'real', year: '2011', who: 'News.mn', url: 'https://news.mn/en/?p=70171' },
  r_virtual: { kind: 'real', year: '2026', who: 'PwC Mongolia', url: 'https://www.pwc.com/mn/en/tax_alerts/legal_alert_03_2026.html' },
  r_and: { kind: 'real', year: '2025', who: 'FF News', url: 'https://ffnews.com/news/and-global-raises-21-4-million-to-power-financial-inclusion' },
  r_darkhan: { kind: 'plan', year: '2026', who: 'Mongolia360', url: 'https://mongolia360.vercel.app/news/darkhan-tech-park' },
  r_suu: { kind: 'real', year: '2025', who: 'iKon.mn', url: 'https://ikon.mn/n/3mcr' },
  r_teso: { kind: 'real', year: '2026', who: 'iKon.mn', url: 'https://ikon.mn/n/3nz2' },
  r_ubtz: { kind: 'real', year: '2026', who: 'iKon.mn', url: 'https://ikon.mn/n/3sdy' },
  // How parliament really decides (shown above the vote on a project and on the budget).
  billrule: { kind: 'real', year: '2025', who: 'iKon.mn', url: 'https://ikon.mn/n/3dfb' },
  budgetvote: { kind: 'real', year: '2025', who: 'Mongolia Weekly', url: 'https://www.mongoliaweekly.org/post/mongolian-parliament-passes-the-2026-budget-amid-promises-of-restraint' },
  r_khan: { kind: 'real', year: '2025', who: 'Mongolian Stock Exchange', url: 'https://members.mse.mn/en/news/13701' },
  r_hydro: { kind: 'real', year: '2026', who: 'iKon.mn', url: 'https://ikon.mn/n/3q9q' },
  r_coalrail: { kind: 'real', year: '2026', who: 'The Star', url: 'https://www.thestar.com.my/aseanplus/aseanplus-news/2026/12/08/track-laying-completed-on-second-china-mongolia-cross-border-railway' },
  r_freight: { kind: 'real', year: '2025', who: 'CAREC', url: 'https://carecprogram.org/uploads/Session-2-Mongolia-Railway.pdf' },
  r_top100: { kind: 'real', year: '2025', who: 'National Chamber of Commerce', url: 'https://www.mongolchamber.mn/a/2684' },
});
