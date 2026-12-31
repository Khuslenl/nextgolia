// WORDS for the numbers, the forecast, the seven starts, summits, reviews and the first screens.
// key: ['English', 'Mongolian'],   {$n} is money: the game writes it as dollars.
// A row here wins over a row with the same name in the other text files.
Object.assign(TEXT, {
  version: ['Test version 20', 'Туршилтын хувилбар 20'],

  // ---------- First screens ----------
  question: ['Mongolia has a plan for 2050. Can you make it work?', 'Монголд 2050 он хүртэлх төлөвлөгөө бий. Та хэрэгжүүлж чадах уу?'],
  introShort: ['You lead the country from 2027 to 2050. Every plan costs money and time. The forecast shows where your choices lead.', '2027–2050 онд улсаа та удирдана. Юу ч барьсан мөнгө, цаг орно. Сонголт тань юунд хүргэхийг урьдчилсан тооцооноос хараарай.'],
  play: ['Start', 'Эхлэх'], playFirst: ['First game, with a guide. About ten minutes.', 'Заавартай анхны тоглоом. 10 минут орчим.'],
  playAnew: ['New game', 'Шинэ тоглоом'], playNewSub: ['Choose where Mongolia begins', 'Монгол хаанаас эхлэхийг сонгох'],
  skipGuide: ['Skip the guide', 'Зааваргүй тоглох'], daily: ['Today’s country', 'Өнөөдрийн улс'],
  newGame: ['New game', 'Шинэ тоглоом'], startAsk: ['Where does it begin?', 'Хаанаас эхлэх вэ?'], modeAsk: ['How long?', 'Хэр урт?'], levelAsk: ['How hard?', 'Хэр хэцүү?'], beginGame: ['Begin', 'Эхлэх'],
  moreWays: ['Game code and class battle', 'Тоглоомын код, ангийн тэмцээн'],
  mode_learn: ['Guided first game', 'Заавартай анхны тоглоом'], mode_learn_sub: ['6 turns. One new thing at a time, always on Easy.', '6 ээлж. Нэг удаад нэг л шинэ зүйл. Үргэлж хялбар.'],
  mode_full: ['Standard game', 'Үндсэн тоглоом'], mode_full_sub: ['8 turns. How near can you bring Mongolia to its nine goals?', '8 ээлж. Монголыг есөн зорилгод нь хэр ойртуулах вэ?'],
  mode_vision: ['All 47 objectives', '47 зорилт бүгд'], mode_vision_sub: ['12 turns. Every objective of the real plan, one by one.', '12 ээлж. Жинхэнэ төлөвлөгөөний зорилт бүр.'],
  levelTested: ['A careful test player gets about {a}%, or {b} of the 47 objectives.', 'Сайн бодож тоглодог туршилтын тоглогч {a}% орчим, эсвэл 47 зорилтоос {b} орчмыг биелүүлдэг.'],

  // ---------- The seven starts ----------
  briefOver: ['{year}. The situation', '{year} он. Нөхцөл байдал'], toSpend: ['to spend now', 'одоо зарцуулах мөнгө'], noDebt: ['No debt', 'Өргүй'], goalOf: ['Goal for 2050: {n}', '2050 оны зорилго: {n}'],
  yourPromise: ['What you promised the people', 'Ард түмэнд өгсөн амлалт'], promiseRule: ['A kept date brings {$n} and trust. A missed one costs trust. These dates are a game rule.', 'Хугацаандаа биелүүлбэл {$n} доллар, ард түмний итгэл авна. Амжихгүй бол итгэл алдана. Энэ нь тоглоомын дүрэм.'],
  c_spare: ['Spare power: {n} or more', 'Цахилгааны нөөц: {n}-аас багагүй'], c_rural: ['Groups of workers in the countryside: {n} or more', 'Орон нутгийн ажилчдын бүлэг: {n}-аас багагүй'], c_greens: ['Regions with healthy grassland: {n} or more', 'Бэлчээр нь сайн бүс: {n}-аас доошгүй'],
  briefJob: ['No turn is like the last one: some bring a crisis, some bring people with questions, some bring other countries to the table.', 'Ээлж бүр өөр. Нэг удаа хямрал болно, нөгөө удаа иргэд асуулт тавина, эсвэл бусад улс санал ирүүлнэ.'],
  takeOffice: ['Take office', 'Ажлаа хүлээж авах'],
  st_any: ['Surprise me', 'Санамсаргүй'], st_any_s: ['One of the seven, by chance', 'Долоогийн нэг нь таарна'],
  st_open: ['Copper pays for everything', 'Зэсээр амьдардаг улс'], st_open_s: ['Build other industries', 'Өөр салбар босгох'],
  st_open_t: ['Mongolia sells copper and little else. When the price falls, schools and hospitals feel it. Build other ways to earn.', 'Монгол зэсээс өөр зүйл бараг зардаггүй. Үнэ нь унахад сургууль, эмнэлэг хүртэл мэдэрнэ. Орлогын өөр эх үүсвэр босгоорой.'],
  st_smoke: ['A capital under smoke', 'Утаанд дарагдсан нийслэл'], st_smoke_s: ['Clean the winter air', 'Өвлийн агаарыг цэвэрлэх'],
  st_smoke_t: ['More families than ever heat with coal, and winter smoke covers the city. Cleaner heat costs money that you need everywhere.', 'Нүүрс түлдэг айл урьдынхаас олон, өвөл нийслэл утаанд дарагдана. Цэвэр дулаанд зарах мөнгө өөр газар ч хэрэгтэй.'],
  st_debt: ['Deep in debt', 'Өрөнд баригдсан улс'], st_debt_s: ['Pay it back and still grow', 'Өрөө төлөнгөө хөгжих'],
  st_debt_t: ['The last government borrowed heavily. Interest takes part of your money every turn. Pay it back, but don’t stop building.', 'Өмнөх Засгийн газар их зээл авчээ. Ээлж бүр хүүнд мөнгө явна. Өрөө төлөхийн зэрэгцээ бүтээн байгуулалтаа бүү зогсоогоорой.'],
  st_steppe: ['Worn-out grassland', 'Талхлагдсан бэлчээр'], st_steppe_s: ['Bring the steppe back', 'Тал нутгаа сэргээх'],
  st_steppe_t: ['Too many animals eat too little grass, and hard winters are coming. Herders need another way to live well.', 'Мал олон, өвс бага, зуд ч нүүрлэж магадгүй. Малчид өөр аргаар ч сайхан амьдрах боломж хэрэгтэй.'],
  st_copper: ['The mine is running out', 'Уурхай шавхагдаж байна'], st_copper_s: ['Create jobs that last', 'Тогтвортой ажлын байр бий болгох'],
  st_copper_t: ['A good part of the copper is already gone. Every year of digging has to pay for work that lasts longer than the mine.', 'Зэсийн нэлээд хэсгийг аль хэдийн ухчихсан. Үлдсэн жилүүдийн орлогоор уурхай хаагдсан ч үлдэх ажлын байр бий болгоорой.'],
  st_empty: ['Everybody moves to the city', 'Бүгд хот руу нүүж байна'], st_empty_s: ['Give the countryside a future', 'Орон нутагт ирээдүй бий болгох'],
  st_empty_t: ['The countryside is emptying and the capital can’t keep up. People stay where there is work, a school and a road.', 'Орон нутаг эзгүйрч, нийслэл даахаа больжээ. Ажил, сургууль, замтай газарт хүмүүс үлддэг.'],
  st_dark: ['Not enough power', 'Цахилгаан хүрэлцэхгүй'], st_dark_s: ['Make your own electricity', 'Цахилгаанаа өөрсдөө үйлдвэрлэх'],
  st_dark_t: ['The grid is already short of power, and every factory needs more. Build the power first, or nothing runs well.', 'Цахилгаан аль хэдийн дутаж байна, үйлдвэр нэмэгдэх тусам улам дутна. Эхлээд цахилгаанаа шийдэхгүй бол юу ч хүчин чадлаараа ажиллахгүй.'],

  // ---------- Kinds of turns ----------
  kind_build: ['Building years', 'Бүтээн байгуулалтын жилүүд'], kind_build_t: ['Nothing urgent. You have one more work crew.', 'Яаралтай юм алга. Нэг бригад нэмж ажиллана.'],
  kind_people: ['People come to you', 'Иргэдтэй уулзах'], kind_people_t: ['Questions and stories from the country. Your answers hold until 2050.', 'Орон даяараас ирсэн асуулт, түүх. Өгсөн хариулт тань 2050 он хүртэл нөлөөлнө.'],
  kind_crisis: ['A crisis', 'Хямрал'], kind_crisis_t: ['Something goes wrong, and you answer before you plan.', 'Гэнэтийн асуудал гарна. Төлөвлөхөөсөө өмнө шийдэх хэрэгтэй.'],
  kind_summit: ['Summit', 'Дээд хэмжээний уулзалт'], kind_summit_t: ['Other countries put their offers on one table.', 'Хэд хэдэн улс зэрэг санал тавина.'],
  kind_review: ['Review of Vision 2050', '«Алсын хараа-2050»-ийн дүгнэлт'], kind_review_t: ['See where the country stands, and choose what the next ten years are about.', 'Улс хаана явааг хараад, дараагийн арван жилийн гол чиглэлээ сонгоно.'],
  step_summit: ['Summit', 'Уулзалт'], step_review: ['Review', 'Дүгнэлт'], toSummit: ['To the summit', 'Уулзалт руу'], toReview: ['To the review', 'Дүгнэлт рүү'], deskOnly: ['One thing can’t wait', 'Хойшлуулж болохгүй асуудал гарлаа'],
  nextTurn: ['{year}: {what}', '{year} он: {what}'],

  // ---------- The forecast ----------
  aheadTitle: ['Forecast to 2050', '2050 он хүртэлх тооцоо'], endsAt: ['2050 with this plan', '2050 онд хүрнэ'], forecastWord: ['Forecast', 'Тооцоо'], nowWord: ['Now', 'Одоо'], promiseBy: ['Promise for {year}:', '{year} оны амлалт:'], promiseWord: ['What you promised', 'Таны амлалт'],
  soFar: ['So far', 'Өнөөг хүртэл'], withPlan: ['With this plan', 'Энэ төлөвлөгөөгөөр'], nothingMore: ['If you add nothing', 'Юу ч нэмэхгүй бол'], realGoalLine: ['Vision 2050 goal', '«Алсын хараа-2050»-ийн зорилго'],
  aheadText: ['The forecast counts everything you have and plan, with prices as far as anyone can see them. It doesn’t know future crises, offers or what you will build later.', 'Одоо байгаа болон төлөвлөсөн бүхэн, харагдаж буй үнийг тооцсон. Ирээдүйн хямрал, санал, дараа барих зүйлийг тань мэдэхгүй.'],
  chartSays: ['Now {a}. In 2050 with this plan: {b}.', 'Одоо {a}. Энэ төлөвлөгөөгөөр 2050 онд {b}.'], overBudget: ['This plan costs more than you have.', 'Энэ төлөвлөгөөнд мөнгө хүрэлцэхгүй.'], worthWord: ['Money', 'Мөнгө'],
  forecastSaid: ['Before these years it was {n}. New events and prices changed it.', 'Энэ жилүүдийн өмнө {n} байсан. Шинэ үйл явдал, үнэ үүнийг өөрчиллөө.'], nowHeads: ['Forecast for 2050', '2050 оны урьдчилсан тооцоо'], by2050: ['by 2050', '2050 он гэхэд'], byComparison: ['compared with now', 'одоогийн сонголтоос'],
  climb: ['Vision 2050', 'Алсын хараа'], climbTitle: ['of the way to Vision 2050', '«Алсын хараа» биелсэн хувь'], climbTitleV: ['objectives finished', 'зорилт биелсэн'], points: ['% of the way', '% биеллээ'],
  half_build: ['Projects', 'Төслүүд'], half_eco: ['Economy', 'Эдийн засаг'],

  // ---------- The business case ----------
  caseTitle: ['Is it worth it?', 'Үр ашигтай юу?'], caseCost: ['Costs now', 'Одоо төлөх'], caseEach: ['Brings each turn', 'Ээлж бүр өгөх'], caseBack: ['Has paid for itself by', 'Зардлаа нөхөх он'], caseNever: ['Not before 2050', '2050 оноос өмнө нөхөхгүй'],
  caseShare: ['Closer to Vision 2050', '«Алсын хараа-2050»-д ойртуулах'], caseShare9: ['Closer to all 47 objectives', '47 зорилтод ойртуулах'], caseIn2050: ['In 2050:', '2050 онд:'], caseNote: ['Worked out by the game for this place, this deal and today’s prices.', 'Энэ газар, энэ гэрээ, өнөөдрийн үнээр тоглоом тооцож гаргасан.'],
  backIn: ['Paid back by {year}', '{year} он гэхэд нөхнө'], backShort: ['paid back {year}', '{year} онд нөхнө'], neverBack: ['{n} by 2050', '2050 он гэхэд {n}'], change: ['Change', 'Солих'], allNumbers: ['All numbers', 'Бүх тоо'],
  dealText: ['This is the usual deal. Open a row to compare.', 'Энэ бол ердийн гэрээ. Мөрөн дээр дарж, харьцуулаарай.'], sumLoan: ['Cheap loan, to pay back later', 'Дараа төлөх хөнгөлөлттэй зээл'],
  priceAsk: ['How do you sell?', 'Яаж зарах вэ?'], priceMarket: ['Market price', 'Зах зээлийн үнэ'], priceFixed: ['Fixed price', 'Тогтмол үнэ'], priceMarket_t: ['You earn more when prices rise and less when they fall.', 'Үнэ өсвөл их, унавал бага орлого олно.'], priceFixed_t: ['The buyer pays this price for good, a little less than today’s.', 'Худалдан авагч үргэлж энэ үнээр авна. Өнөөдрийнхөөс арай бага.'],

  // ---------- The economy ----------
  leverMine: ['The copper mine', 'Зэсийн уурхай'], leverPrices: ['Prices at home', 'Дотоодын үнэ'], leverDebt: ['Loans', 'Зээл'], leverWorld: ['What the world pays', 'Дэлхийн зах зээлийн үнэ'],
  priceNow: ['Price', 'Үнэ'], goesUp: ['likely {n} next ↑', 'дараа нь {n} орчим ↑'], goesDown: ['likely {n} next ↓', 'дараа нь {n} орчим ↓'], staysSame: ['likely {n} next', 'дараа нь {n} орчим'],
  priceHint: ['100 is a usual year. The band shows where the price will probably go. Dig more when it is high.', '100 бол ердийн жил. Өнгөтэй зурвас нь үнэ хаашаа явахыг харуулна. Өндөр үед нь илүү ухаарай.'], priceBlind: ['In Real life nobody knows the next price.', 'Бодит амьдралд дараагийн үнийг хэн ч мэдэхгүй.'],
  oreYears: ['{n}% of the copper is left. At this speed it lasts until {year}.', 'Зэсийн {n}% үлдсэн. Энэ хурдаар {year} он хүртэл хүрнэ.'], inflation: ['Inflation', 'Инфляц'], thenWill: ['next {n}%', 'дараа нь {n}%'],
  spendRoom: ['You spend {a}. The country can take {b} before prices rise.', 'Та {a} доллар зарцуулна. {b} доллароос давбал үнэ өснө.'], inflationText: ['Above {dear}% everything you build costs more. Above {angry}% people get angry.', '{dear}%-аас давбал барих бүхэн үнэтэй болно. {angry}%-аас давбал ард түмэн бухимдана.'],
  interestRate: ['Interest rate', 'Бодлогын хүү'], bank_cheap: ['Low', 'Бага'], bank_normal: ['Normal', 'Дунд'], bank_tight: ['High', 'Өндөр'], bank_cheap_t: ['Businesses borrow and grow faster, but prices rise too.', 'Бизнес зээл аваад хурдан өснө. Гэхдээ үнэ ч өснө.'], bank_normal_t: ['Growth and prices in balance.', 'Өсөлт, үнэ тэнцвэртэй.'], bank_tight_t: ['Prices calm down, but the economy grows slower.', 'Үнэ намдана. Гэхдээ эдийн засаг удаан өснө.'],
  worldPrices: ['Your factories sell at these prices.', 'Танай үйлдвэрүүд энэ үнээр зарна.'], priceRule: ['Prices are a game rule. Real ones move too:', 'Үнэ бол тоглоомын дүрэм. Бодит үнэ ч хөдөлдөг:'], marketTitle: ['World prices', 'Дэлхийн үнэ'],
  borrow: ['Borrow', 'Зээлэх'], repay: ['Pay back', 'Төлөх'], moneyCame: ['Money that came in', 'Орж ирсэн мөнгө'],

  // ---------- Summit and review ----------
  summitTitle: ['Offers on the table', 'Ирсэн саналууд'], summitText: ['You have time for {n} of them. Compare what each one brings by 2050.', 'Танд {n}-ыг нь ярих цаг бий. 2050 он гэхэд юу өгөхийг харьцуулаарай.'], summitText1: ['You have time for one more. Compare what each one brings by 2050.', 'Танд ганцыг нь ярих цаг бий. 2050 он гэхэд юу өгөхийг харьцуулаарай.'],
  summitNone: ['Nothing is left on the table.', 'Өөр санал алга.'], summitNote: ['The numbers leave out how much say a country gets in Mongolia. Watch the bar.', 'Тухайн улсын Монголд үзүүлэх нөлөө энэ тоонд ороогүй. Дээрх зурвасыг ажиглаарай.'], nextOffer: ['Back to the table', 'Ширээндээ буцах'],
  reviewTitle: ['Stage {n} of the plan begins', 'Төлөвлөгөөний {n}-р үе шат эхэллээ'], reviewText: ['The real plan has three stages: to 2030, to 2040 and to 2050. This is how far your Mongolia is.', 'Жинхэнэ төлөвлөгөө гурван үе шаттай: 2030, 2040, 2050 он хүртэл. Таны Монгол энд явна.'], reviewTick: ['where the forecast ends in 2050', '2050 онд хүрэх төлөв'],
  focusAsk: ['What are the next ten years about?', 'Дараагийн арван жил юунд төвлөрөх вэ?'], focusPick: ['Choose a focus', 'Чиглэлээ сонгох'], focusCheaper: ['{n}% cheaper: {list}', '{n}% хямд: {list}'], focusAlone: ['by 2050, before you build anything', 'юу ч бариагүй байхад, 2050 он гэхэд'],
  focus_industry: ['Industry', 'Үйлдвэрлэл'], focus_industry_t: ['Sell finished goods, not only raw ones.', 'Түүхий эд биш, бэлэн бүтээгдэхүүн зарна.'], focus_people: ['People and knowledge', 'Хүн ба мэдлэг'], focus_people_t: ['Teachers, doctors and research first.', 'Багш, эмч, судалгааг тэргүүнд тавина.'],
  focus_land: ['Land and water', 'Газар ба ус'], focus_land_t: ['Let the grassland recover and use clean energy.', 'Бэлчээрээ сэргээж, цэвэр эрчим хүч ашиглана.'], focus_city: ['A livable capital', 'Амьдрахад таатай нийслэл'], focus_city_t: ['Warm homes, clean air, good buses.', 'Дулаан байр, цэвэр агаар, сайн автобус.'],
  focus_regions: ['Strong regions', 'Хүчирхэг бүсүүд'], focus_regions_t: ['Roads, power and work outside the capital.', 'Нийслэлээс гадна зам, цахилгаан, ажлын байр.'], focus_state: ['A state that works', 'Ажил хэрэгч төр'], focus_state_t: ['Plans that get done, on time and honestly.', 'Ажлаа цагт нь, шударгаар хийдэг төр.'],
  lreview: ['Pick one direction. Its projects cost less from the next turn on. The percent shows what it brings on its own.', 'Нэг чиглэл сонгоорой. Түүний төслүүд дараагийн ээлжээс хямдарна. Хувь нь дангаараа юу өгөхийг харуулна.'],

  // ---------- Results ----------
  whatChanged: ['What changed', 'Юу өөрчлөгдсөн бэ'], whyTitle: ['How one thing led to another', 'Юу юунд хүргэсэн бэ'],
  promiseKept: ['You kept your promise for {year}. People trust you, and more money comes in.', '{year} оны амлалтаа биелүүллээ. Ард түмэн танд итгэж, орлого нэмэгдлээ.'], promiseBroken: ['You missed your promise for {year}. People trust you less, and plans move slower.', '{year} оны амлалтаа биелүүлж чадсангүй. Итгэл буурч, ажил удааширлаа.'], datesKept: ['Promises kept on time: {n} of 3', 'Хугацаандаа биелүүлсэн амлалт: 3-аас {n}'],
  best: ['Your best decision: {what} in {year}. It brought you {n} closer to Vision 2050.', 'Хамгийн зөв шийдвэр: {year} онд {what}. «Алсын хараа-2050»-д {n} ойртууллаа.'], regret: ['One change would have helped a lot, in {year}: {what}. It would have brought you {n} closer.', 'Ганц юм өөрчилсөн бол {year} онд: {what}. {n} илүү ойртох байлаа.'],
  computer: ['A computer tried {tries} plans for this same Mongolia. Its best reached {n}. You reached {you}.', 'Компьютер яг энэ Монголд {tries} төлөвлөгөө туршлаа. Хамгийн сайн нь {n} хүрсэн. Та {you} хүрлээ.'],
  computerWait: ['A computer is trying many plans for this same Mongolia…', 'Компьютер яг энэ Монголд олон төлөвлөгөө туршиж байна…'],
  ghostText: ['The same Mongolia with nothing but mining: {n}. Yours: {you}.', 'Яг энэ Монгол зөвхөн уурхайгаар: {n}. Таных: {you}.'],
  compareWin: ['You are ahead by {n}', 'Та {n}-аар илүү байна'],

  // ---------- The real plan ----------
  realTitle: ['The real plan and today', 'Жинхэнэ төлөвлөгөө ба өнөөдөр'], realToday: ['Mongolia today', 'Өнөөдрийн Монгол'], realPlan50: ['Goal for 2050', '2050 оны зорилго'], realYours: ['In your game now', 'Таны тоглоомд одоо'], realSources: ['Sources', 'Эх сурвалж'],
  rl_income: ['Income per person', 'Нэг хүнд ногдох ДНБ'], rl_lifetime: ['Life expectancy, years', 'Дундаж наслалт, жил'], rl_poverty: ['People in poverty', 'Ядуурлын түвшин'], rl_science: ['Research, share of the economy', 'Судалгааны зардал, ДНБ-д'], rl_tourists: ['Foreign visitors a year', 'Жилд ирэх гадаад жуулчин'], rl_protect: ['Protected land', 'Тусгай хамгаалалттай газар'],
  realEnd: ['Your game is over, but the real plan runs until 2050. Which of these would you start with?', 'Тоглоом дууслаа. Жинхэнэ төлөвлөгөө харин 2050 он хүртэл үргэлжилнэ. Та эдгээрээс алинаас нь эхлэх вэ?'],
  src_lifetime: ['Life expectancy: 72.4 years', 'Дундаж наслалт: 72.4 жил'], src_poverty: ['People below the national poverty line: 27.1%', 'Ядуурлын түвшин: 27.1%'], src_science: ['Spending on research: 0.08% of the economy', 'Судалгааны зардал: ДНБ-ий 0.08%'], src_protect: ['Protected land: 19.8%', 'Тусгай хамгаалалттай газар: 19.8%'],
  band_top: ['Mongolia had a plan. You made it happen.', 'Монголд төлөвлөгөө байсан. Та түүнийг хэрэгжүүллээ.'], band_high: ['Most of the plan stands. The last goals are the hardest ones.', 'Төлөвлөгөөний ихэнх нь биеллээ. Үлдсэн зорилгууд нь хамгийн хэцүү нь.'],
  band_low: ['Most of the plan is still on paper. Now you know where it gets stuck.', 'Төлөвлөгөөний ихэнх нь цаасан дээрээ үлдлээ. Хаана гацдагийг нь та одоо мэднэ.'],
  tab_score: ['The plan', 'Төлөвлөгөө'], tab_paper: ['2050', '2050 он'],
  howNear: ['How near is Mongolia?', 'Монгол зорилгодоо хэр ойртсон бэ?'],
  goalsText: ['Your score is the average of these nine goals, minus debt. The finish lines are game rules, except the income goal.', 'Таны оноо бол энэ есөн зорилгын дундаж, өрийг хассан дүн. Орлогынхоос бусад барианы шугам нь тоглоомын дүрэм.'],

  // ---------- The guide ----------
  tour_a: ['This is the number to watch: how much of Vision 2050 your Mongolia reaches by 2050 with the plan on the table.', 'Энэ тоог л ажиглаарай: одоогийн төлөвлөгөөгөөр таны Монгол 2050 он гэхэд «Алсын хараа-2050»-ийн хэдэн хувьд хүрэхийг харуулна.'],
  tour_b: ['These projects raise it. The percent shows by how much. Tap one.', 'Эдгээр төсөл түүнийг өсгөнө. Хувь нь хэдээр өсгөхийг заана. Нэгийг нь дараарай.'],
  tour_c: ['The same project does more in some places than in others. Pick a place.', 'Нэг төсөл өөр өөр газарт өөр үр дүнтэй. Газраа сонгоорой.'],
  tour_d: ['Everything costs money and a work crew. Go on until one of them runs out.', 'Бүх зүйлд мөнгө, бригад хэрэгтэй. Аль нэг нь дуустал үргэлжлүүлээрэй.'],
  tour_e: ['Happy with the forecast? Let four years go by.', 'Тооцоо таалагдаж байна уу? Дөрвөн жилийг урагшлуулаарай.'],
  tour_f: ['This is what came true. Below you see why. Good luck!', 'Бодит байдал дээр ийм боллоо. Яагаад гэдгийг доороос хараарай. Амжилт хүсье!'],
  l1: ['New: factories and the mine. Open Economy to see the copper price before you choose how fast to dig.', 'Шинэ: үйлдвэр ба уурхай. «Эдийн засаг» хэсгээс зэсийн үнийг хараад, хэр хурдан ухахаа шийдээрэй.'],
  l2: ['New: four groups of people feel your plans differently. Press Country, then People, to see who is unhappy.', 'Шинэ: төлөвлөгөөг тань дөрвөн бүлэг хүн өөр өөрөөр хүлээж авна. «Улс орон», дараа нь «Ард түмэн» дээр дарж, хэн сэтгэл дундуур байгааг хараарай.'],
  l3: ['New: parliament votes on your plan, and it needs 64 votes. The number stands next to your money. Tap it to see who is for it and who isn’t.', 'Шинэ: төлөвлөгөөг тань Их хурал хэлэлцэнэ. 64 санал хэрэгтэй. Саналын тоо мөнгөний тань хажууд бий. Дээр нь дарж, хэн дэмжиж, хэн эсэргүүцэж байгааг хараарай.'],
  l4: ['New: world prices and the budget. A factory can sell at the market price or at a fixed one.', 'Шинэ: дэлхийн үнэ ба төсөв. Үйлдвэр зах зээлийн үнээр ч, тогтмол үнээр ч зарж болно.'],
  l5: ['The last years. Only what opens before 2050 still counts.', 'Сүүлийн жилүүд. 2050 оноос өмнө ашиглалтад орсон нь л тооцогдоно.'],
  lnews: ['Each danger shows what it costs by 2050. Stop the most expensive ones. You get two plans and no second try.', 'Аюул бүр 2050 он гэхэд ямар хохиролтойг харуулна. Хамгийн их хохиролтойг нь зогсоогоорой. Хоёр л арга сонгоно, дахиж оролдож болохгүй.'],
  loffer: ['Each offer shows what it brings by 2050. Read what they want back, and keep an eye on who gets a say.', 'Санал бүр 2050 он гэхэд юу өгөхийг харуулна. Хариуд нь юу хүсэхийг уншаад, хэн нөлөөтэй болохыг ажиглаарай.'],

  // ---------- Help ----------
  how_start_a: ['Press Start. The first game shows you around in about ten minutes.', '«Эхлэх» дээр дараарай. Анхны тоглоом 10 минут орчимд бүгдийг зааж өгнө.'],
  how_brief_a: ['This is where your Mongolia begins, and what you promised for three dates.', 'Таны Монгол эндээс эхэлнэ. Гурван хугацаанд юу амласан нь ч энд бий.'],
  how_plan_a: ['Watch the forecast: how near Mongolia gets to its goals by 2050.', 'Урьдчилсан тооцоог ажиглаарай: 2050 он гэхэд Монгол зорилгодоо хэр ойртох вэ.'], how_plan_b: ['Tap a project, compare the places, and pick one. It costs money and a crew.', 'Төслөө дараад газруудыг харьцуулж, нэгийг сонгоорой. Мөнгө, нэг бригад орно.'], how_plan_c: ['Under Economy you set the mine, the interest rate and loans.', '«Эдийн засаг» дотор уурхай, хүү, зээлээ тохируулна.'], how_plan_d: ['When the forecast looks good, let the years go by.', 'Тооцоо таалагдвал жилүүдийг урагшлуулаарай.'],
  how_summit_a: ['Compare the offers. Read what you get and what they want back.', 'Саналуудыг харьцуулаарай. Юу авах, юу өгөхөө уншаарай.'], how_summit_b: ['You can refuse, but some guests don’t leave without an answer.', 'Татгалзаж болно. Гэхдээ зарим нь хариу авалгүй явахгүй.'],
  how_review_a: ['See which goal is furthest behind.', 'Аль зорилго хамгийн хоцорсныг хараарай.'], how_review_b: ['Pick a focus. Its projects cost less from the next turn on.', 'Чиглэлээ сонгоорой. Төслүүд нь дараагийн ээлжээс хямдарна.'],
  how_results_a: ['See how near the country is now, and where it is heading.', 'Улс зорилгодоо хэр ойртсон, цаашид хаана хүрэхийг хараарай.'], how_results_b: ['Below each number you see its main reason.', 'Тоо бүрийн доор гол шалтгаан нь бий.'],
  word_forecast: ['Forecast', 'Урьдчилсан тооцоо'], gloss_forecast: ['Where the country ends up in 2050 with the plan on the table, if nothing unexpected happens.', 'Санаанд оромгүй юм болохгүй бол энэ төлөвлөгөөгөөр улс 2050 онд хаана хүрэхийг харуулна.'],
  word_back: ['Paid back', 'Зардлаа нөхөх'], gloss_back: ['The year in which a project has brought in as much money as it cost.', 'Төслийн орлого зардалтайгаа тэнцэх он.'],
  word_prices: ['Market price', 'Зах зээлийн үнэ'], gloss_prices: ['What the world pays. 100 is a usual year. It moves slowly up and down.', 'Дэлхий хэдээр авахыг заана. 100 бол ердийн жил. Аажуухан өсөж буурна.'],
  word_inflation: ['Inflation', 'Инфляц'], gloss_inflation: ['How much dearer life gets in a year. Spending too much at once pushes it up.', 'Бараа, үйлчилгээ нэг жилд хэр үнэтэй болохыг харуулна. Нэг дор их зарцуулбал өснө.'],
  word_calendar: ['The years at the top', 'Дээд талын жилүүд'], gloss_calendar: ['One part for each turn. The sign shows what the turn is about, and a green dot means you are ready for its problem.', 'Хэсэг бүр нэг ээлж. Зургаас нь юу болохыг мэднэ. Ногоон цэг гарвал та бэлэн гэсэн үг.'],
});
