// MONGOLIA: where every real number in the game comes from.
// kind: "real" = published by the source, "estimate" = worked out from it,
// "goal" = a target from the official policy. A goal is not a fact about today.
// A program read these pages on 2026-12-25. A person should compare each one before launch.
const SOURCES = {
  gdp: { kind: 'real', year: '2025', who: 'World Bank', url: 'https://api.worldbank.org/v2/country/MNG/indicator/NY.GDP.PCAP.CD?format=json&per_page=10' },
  population: { kind: 'real', year: '2025', who: 'World Bank', url: 'https://api.worldbank.org/v2/country/MNG/indicator/SP.POP.TOTL?format=json&per_page=10' },
  jobs: { kind: 'real', year: '2026', who: 'National Statistics Office', url: 'https://www.nso.mn/uploads/1779155696490-Bulletin%202026%20I-IV%20eng.pdf' },
  hci: { kind: 'real', year: '2020', who: 'World Bank', url: 'https://api.worldbank.org/v2/country/MNG/indicator/HD.HCI.OVRL?format=json&per_page=20' },
  exports: { kind: 'real', year: '2025', who: 'General Customs, reported by iKon.mn', url: 'https://ikon.mn/n/3kml' },
  pasture: { kind: 'estimate', year: '2024', who: 'National weather agency (IRIMHE)', url: 'https://irimhe.namem.gov.mn/uploads/Rangeland_Health_Report_2026_46943cca7b.pdf' },
  goal: { kind: 'goal', year: '2050', who: 'Vision 2050, official site', url: 'https://vision2050.gov.mn/eng/vis4.html' },
  railgoal: { kind: 'goal', year: '2030', who: 'Vision 2050, official site', url: 'https://vision2050.gov.mn/eng/vis8.html' },
  tourists: { kind: 'real', year: '2025', who: 'National Statistics Office', url: 'https://www.nso.mn/uploads/1779155696490-Bulletin%202026%20I-IV%20eng.pdf' },
  cashmere: { kind: 'real', year: '2024', who: 'IFC, World Bank Group', url: 'https://www.ifc.org/content/dam/ifc/doc/2026/mongolia-private-sector-diagnostic-en.pdf' },
  engineers: { kind: 'real', year: '2026', who: 'IFC, World Bank Group', url: 'https://www.ifc.org/content/dam/ifc/doc/2026/mongolia-private-sector-diagnostic-en.pdf' },
  power: { kind: 'real', year: '2025', who: 'Energy Regulatory Commission', url: 'https://fliphtml5.com/seigx/ERC-statistic---2025-eng/' },
  solar: { kind: 'estimate', year: '2025', who: 'Energy Regulatory Commission', url: 'https://fliphtml5.com/seigx/ERC-statistic---2025-eng/' },
  herd: { kind: 'real', year: '2025', who: 'National Statistics Office, via Data.mn', url: 'https://data.mn/en/insights/livestock-after-2024-dzud' },
  smoke: { kind: 'real', year: '2024', who: 'Ministry of Environment, in a UNICEF report', url: 'https://www.unicef.org/media/178416/file/260116_AirPollution_Mongolia.pdf.pdf' },
  package: { kind: 'real', year: '2025', who: 'UNICEF', url: 'https://www.unicef.org/media/178416/file/260116_AirPollution_Mongolia.pdf.pdf' },
  bti: { kind: 'real', year: '2026', who: 'BTI country report, Bertelsmann Stiftung', url: 'https://bti-project.org/en/reports/country-report/MNG' },
  dzud: { kind: 'real', year: '2023–24', who: 'UNDP', url: 'https://www.undp.org/sites/g/files/zskgke326/files/2025-06/en_summary_socio-economic_impact_assessment_of_dzud_2023-2024_dzud_resilience_strategy_policy_recommendations.pdf' },
  // The page of each of the nine goals.
  goal_values: { kind: 'goal', year: '2050', who: 'Vision 2050, official site', url: 'https://vision2050.gov.mn/eng/vis1.html' },
  goal_people: { kind: 'goal', year: '2050', who: 'Vision 2050, official site', url: 'https://vision2050.gov.mn/eng/vis2.html' },
  goal_life: { kind: 'goal', year: '2050', who: 'Vision 2050, official site', url: 'https://vision2050.gov.mn/eng/vis3.html' },
  goal_economy: { kind: 'goal', year: '2050', who: 'Vision 2050, official site', url: 'https://vision2050.gov.mn/eng/vis4.html' },
  goal_governance: { kind: 'goal', year: '2050', who: 'Vision 2050, official site', url: 'https://vision2050.gov.mn/eng/vis5.html' },
  goal_green: { kind: 'goal', year: '2050', who: 'Vision 2050, official site', url: 'https://vision2050.gov.mn/eng/vis6.html' },
  goal_safety: { kind: 'goal', year: '2050', who: 'Vision 2050, official site', url: 'https://vision2050.gov.mn/eng/vis7.html' },
  goal_regions: { kind: 'goal', year: '2050', who: 'Vision 2050, official site', url: 'https://vision2050.gov.mn/eng/vis8.html' },
  goal_city: { kind: 'goal', year: '2050', who: 'Vision 2050, official site', url: 'https://vision2050.gov.mn/eng/vis9.html' },
};
