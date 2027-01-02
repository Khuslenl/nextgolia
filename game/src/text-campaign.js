// WORDS for the numbers, the forecast, the seven starts, summits, reviews and the first screens.
// key: ['English', 'Mongolian'],   {$n} is money: the game writes it as dollars.
// A row here wins over a row with the same name in the other text files.
Object.assign(TEXT, {
  version: ['Test version 24', 'Туршилтын хувилбар 24'],

  // ---------- First screens ----------
  question: ['What will Mongolia be like in 2050?', '2050 онд Монгол ямар болох вэ?'],
  introShort: ['Mongolia has a plan called Vision 2050. From 2027 you lead the country and decide what to build and where the money goes. Whether the plan works is up to you.', 'Монголд «Алсын хараа-2050» гэдэг төлөвлөгөө бий. 2027 оноос улсаа та удирдаж, юу барих, мөнгөө юунд зарахаа шийднэ. Төлөвлөгөө биелэх эсэх нь танаас шалтгаална.'],
  play: ['Start', 'Тоглох'], playFirst: ['First game, with a guide. About ten minutes.', 'Эхний удаад яаж тоглохыг нь зааж өгнө. 10 минут орчим.'],
  playAnew: ['New game', 'Шинээр тоглох'], playNewSub: ['Choose where Mongolia begins', 'Ямар Монголоос эхлэхээ сонгоно'],
  skipGuide: ['Skip the guide', 'Зааваргүй тоглох'], daily: ['Today’s country', 'Өдрийн тоглоом'],
  newGame: ['New game', 'Шинэ тоглоом'], startAsk: ['Where does it begin?', 'Ямар Монголоос эхлэх вэ?'], modeAsk: ['How long?', 'Хэр удаан тоглох вэ?'], levelAsk: ['How hard?', 'Хэр хэцүү байх вэ?'], beginGame: ['Begin', 'Эхлэх'],
  moreWays: ['Game code and class battle', 'Тоглоомын код, ангийн тэмцээн'],
  mode_learn: ['Guided game', 'Заавартай тоглоом'], mode_learn_sub: ['6 turns. One new thing at a time, always on Easy.', '6 ээлж, хялбар түвшин. Ээлж бүрд нэг шинэ зүйл зааж өгнө.'],
  mode_full: ['Standard game', 'Үндсэн тоглоом'], mode_full_sub: ['8 turns. How near can you bring Mongolia to its nine goals?', '8 ээлж. Есөн зорилгодоо хэр ойртох вэ?'],
  mode_vision: ['All 47 objectives', '47 зорилт'], mode_vision_sub: ['12 turns. Every objective of the real plan, one by one.', '12 ээлж. Жинхэнэ төлөвлөгөөний зорилтуудыг нэг бүрчлэн биелүүлнэ.'],
  levelTested: ['A careful test player gets about {a}%, or {b} of the 47 objectives.', 'Сайн бодож тоглодог туршилтын тоглогч {a}% орчимд хүрч, 47 зорилтоос {b} орчмыг биелүүлдэг.'],

  // ---------- The seven starts ----------
  briefOver: ['{year}. The situation', '{year} он. Өнөөдрийн байдал'], toSpend: ['to spend now', 'гарт байгаа мөнгө'], noDebt: ['No debt', 'Өргүй'], goalOf: ['Goal for 2050: {n}', '2050 оны зорилго: {n}'],
  yourPromise: ['What you promised the people', 'Та ард түмэнд юу амласан бэ'], promiseRule: ['A kept date brings {$n} and trust. A missed one costs trust. These dates are a game rule.', 'Хугацаанд нь биелүүлбэл {$n} доллар орж ирнэ, ард түмэн танд илүү итгэнэ. Биелүүлж чадахгүй бол итгэл нь буурна. Хугацаа нь тоглоомын дүрэм.'],
  c_spare: ['Spare power: {n} or more', 'Цахилгааны нөөц: дор хаяж {n}'], c_rural: ['Groups of workers in the countryside: {n} or more', 'Орон нутгийн ажилчид: дор хаяж {n} баг'], c_greens: ['Regions with healthy grassland: {n} or more', 'Бэлчээр нь сайн бүс: дор хаяж {n}'],
  briefJob: ['No turn is like the last one: some bring a crisis, some bring people with questions, some bring other countries to the table.', 'Ээлж бүр өөр. Заримд нь хямрал болно, заримд нь иргэд асуудлаа ярихаар ирнэ, бусад улс санал тавих нь ч бий.'],
  takeOffice: ['Take office', 'Ажлаа хүлээж авах'],
  st_any: ['Surprise me', 'Санамсаргүй сонгох'], st_any_s: ['One of the seven, by chance', 'Долоон эхлэлийн аль нэг нь таарна'],
  st_open: ['Copper pays for everything', 'Зэсээр амьдардаг улс'], st_open_s: ['Build other industries', 'Уурхайгаас өөр орлоготой болох'],
  st_open_t: ['Mongolia sells copper and little else. When the price falls, schools and hospitals feel it. Build other ways to earn.', 'Монгол зэсээс өөр зүйл бараг зардаггүй. Зэсийн үнэ унахаар сургууль, эмнэлэг хүртэл мөнгөгүй болно. Өөр орлоготой болох хэрэгтэй.'],
  st_smoke: ['A capital under smoke', 'Утаанд дарагдсан нийслэл'], st_smoke_s: ['Clean the winter air', 'Өвлийн агаараа цэвэрлэх'],
  st_smoke_t: ['More families than ever heat with coal, and winter smoke covers the city. Cleaner heat costs money that you need everywhere.', 'Нүүрс түлдэг айл урьдынхаас олон болж, өвөлдөө нийслэл утаанд дарагддаг. Цэвэр халаалтад мөнгө хэрэгтэй. Гэхдээ тэр мөнгө өөр олон газар ч хэрэгтэй.'],
  st_debt: ['Deep in debt', 'Өрөнд орсон улс'], st_debt_s: ['Pay it back and still grow', 'Өрөө төлөнгөө хөгжих'],
  st_debt_t: ['The last government borrowed heavily. Interest takes part of your money every turn. Pay it back, but don’t stop building.', 'Өмнөх Засгийн газар их зээл авчээ. Ээлж бүр мөнгөний тань нэг хэсэг хүүнд явна. Өрөө төлнө, гэхдээ улсаа ч хөгжүүлэх хэрэгтэй.'],
  st_steppe: ['Worn-out grassland', 'Талхлагдсан бэлчээр'], st_steppe_s: ['Bring the steppe back', 'Бэлчээрээ сэргээх'],
  st_steppe_t: ['Too many animals eat too little grass, and hard winters are coming. Herders need another way to live well.', 'Мал олон, өвс бага, удахгүй хүнд өвөл болох шинжтэй. Малчдад малаа олшруулахгүйгээр орлогоо нэмэх арга хэрэгтэй.'],
  st_copper: ['The mine is running out', 'Зэсийн нөөц дуусаж байна'], st_copper_s: ['Create jobs that last', 'Уурхайгүй ч ажилтай байх'],
  st_copper_t: ['A good part of the copper is already gone. Every year of digging has to pay for work that lasts longer than the mine.', 'Зэсийн нэлээд хэсгийг аль хэдийн ухчихсан. Үлдсэн жилүүдийн орлогоороо уурхай хаагдсаны дараа ч байх ажлын байр бий болгох хэрэгтэй.'],
  st_empty: ['Everybody moves to the city', 'Бүгд хот руу нүүж байна'], st_empty_s: ['Give the countryside a future', 'Хөдөөд ажил, сургуультай болгох'],
  st_empty_t: ['The countryside is emptying and the capital can’t keep up. People stay where there is work, a school and a road.', 'Хөдөө эзгүйрч, нийслэл ачааллаа дийлэхээ больжээ. Ажил, сургууль, зам байвал хүмүүс нутагтаа үлдэнэ.'],
  st_dark: ['Not enough power', 'Цахилгаан хүрэлцэхгүй байна'], st_dark_s: ['Make your own electricity', 'Цахилгаанаа өөрсдөө үйлдвэрлэх'],
  st_dark_t: ['The grid is already short of power, and every factory needs more. Build the power first, or nothing runs well.', 'Цахилгаан одоо ч дутаж байна, үйлдвэр нэмэгдэх тусам улам дутна. Эхлээд үүнийгээ шийдэхгүй бол үйлдвэрүүд бүрэн ажиллаж чадахгүй.'],

  // ---------- Kinds of turns ----------
  kind_build: ['Building years', 'Бүтээн байгуулалтын жилүүд'], kind_build_t: ['Nothing urgent. You have one more work crew.', 'Яаралтай асуудал алга. Нэг бригад нэмж ажиллана.'],
  kind_people: ['People come to you', 'Иргэдтэй уулзах'], kind_people_t: ['Questions and stories from the country. Your answers hold until 2050.', 'Орон даяараас хүмүүс асуудлаа ярихаар ирнэ. Таны шийдвэр 2050 он хүртэл нөлөөлнө.'],
  kind_crisis: ['A crisis', 'Хямрал'], kind_crisis_t: ['Something goes wrong, and you answer before you plan.', 'Гэнэтийн асуудал гарна. Төлөвлөгөөгөө гаргахаас өмнө үүнийг шийднэ.'],
  kind_summit: ['Summit', 'Дээд хэмжээний уулзалт'], kind_summit_t: ['Other countries put their offers on one table.', 'Хэд хэдэн улс зэрэг санал тавина.'],
  kind_review: ['Review of Vision 2050', 'Явцаа дүгнэх'], kind_review_t: ['See where the country stands, and choose what the next ten years are about.', 'Улс хаана явааг хараад, дараагийн арван жилийн чиглэлээ сонгоно.'],
  step_summit: ['Summit', 'Уулзалт'], step_review: ['Review', 'Дүгнэлт'], toSummit: ['To the summit', 'Уулзалт руу'], toReview: ['To the review', 'Дүгнэлт рүү'], deskOnly: ['One thing can’t wait', 'Хойшлуулж болохгүй асуудал гарлаа'],
  nextTurn: ['{year}: {what}', '{year} он: {what}'],

  // ---------- The forecast ----------
  aheadTitle: ['Forecast to 2050', '2050 он хүртэлх тооцоо'], endsAt: ['2050 with this plan', '2050 оны биелэлт'], forecastWord: ['Forecast', 'Тооцоо'], nowWord: ['Now', 'Одоо'], promiseBy: ['Promise for {year}:', '{year} оны амлалт:'], promiseWord: ['What you promised', 'Таны амлалт'],
  soFar: ['So far', 'Өнөөг хүртэл'], withPlan: ['With this plan', 'Энэ төлөвлөгөөгөөр'], nothingMore: ['If you add nothing', 'Өөр юу ч нэмэхгүй бол'], realGoalLine: ['Vision 2050 goal', '«Алсын хараа-2050»-ийн зорилго'],
  aheadText: ['The forecast counts everything you have and plan, with prices as far as anyone can see them. It doesn’t know future crises, offers or what you will build later.', 'Одоо байгаа, төлөвлөсөн бүхнийг мэдэгдэж байгаа үнээр тооцсон. Ирээдүйн хямрал, санал, дараа барих төслийг тань тооцоогүй.'],
  chartSays: ['Now {a}. In 2050 with this plan: {b}.', 'Одоо {a}. Энэ төлөвлөгөөгөөр 2050 онд {b} болно.'], overBudget: ['This plan costs more than you have.', 'Энэ төлөвлөгөөнд мөнгө хүрэлцэхгүй байна.'], worthWord: ['Money', 'Мөнгө'],
  forecastSaid: ['Before these years it was {n}. New events and prices changed it.', 'Өмнөх тооцоо {n} байсан. Шинэ үйл явдал, үнийн өөрчлөлтөөс болж өөрчлөгдлөө.'], nowHeads: ['Forecast for 2050', '2050 оны урьдчилсан тооцоо'], by2050: ['by 2050', '2050 он гэхэд'], byComparison: ['compared with now', 'одоогийн сонголтоос'],
  climb: ['Vision 2050', 'Алсын хараа'], climbTitle: ['of the way to Vision 2050', '«Алсын хараа-2050»-ийн биелэлт'], climbTitleV: ['objectives finished', 'зорилт биелсэн'], points: ['% of the way', '% биеллээ'],
  half_build: ['Projects', 'Төслүүд'], half_eco: ['Economy', 'Эдийн засаг'],

  // ---------- The business case ----------
  caseTitle: ['Is it worth it?', 'Ашигтай юу?'], caseCost: ['Costs now', 'Одоо гарах зардал'], caseEach: ['Brings each turn', 'Ээлж бүрийн орлого'], caseBack: ['Has paid for itself by', 'Зардлаа нөхөх он'], caseNever: ['Not before 2050', '2050 он гэхэд амжихгүй'],
  caseShare: ['Closer to Vision 2050', 'Биелэлтэд нэмэх'], caseShare9: ['Closer to all 47 objectives', '47 зорилтод нэмэх'], caseIn2050: ['In 2050:', '2050 онд:'], caseNote: ['Worked out by the game for this place, this deal and today’s prices.', 'Энэ газар, энэ гэрээ, одоогийн үнээр тоглоом өөрөө тооцсон.'],
  backIn: ['Paid back by {year}', '{year} он гэхэд нөхнө'], backShort: ['paid back {year}', '{year} онд зардлаа нөхнө'], neverBack: ['{n} by 2050', '2050 он гэхэд {n}'], change: ['Change', 'Солих'], allNumbers: ['All numbers', 'Бүх тоо'],
  dealText: ['This is the usual deal. Open a row to compare.', 'Ихэвчлэн ийм гэрээ хийдэг. Мөр бүр дээр дарж харьцуулаарай.'], sumLoan: ['Cheap loan, to pay back later', 'Бага хүүтэй зээл, дараа төлнө'],
  priceAsk: ['How do you sell?', 'Яаж зарах вэ?'], priceMarket: ['Market price', 'Зах зээлийн үнэ'], priceFixed: ['Fixed price', 'Тогтмол үнэ'], priceMarket_t: ['You earn more when prices rise and less when they fall.', 'Үнэ өсвөл илүү их, унавал илүү бага орлого олно.'], priceFixed_t: ['The buyer pays this price for good, a little less than today’s.', 'Худалдан авагч үргэлж энэ үнээр авна. Өнөөдрийн үнээс жаахан бага.'],

  // ---------- The economy ----------
  leverMine: ['The copper mine', 'Зэсийн уурхай'], leverPrices: ['Prices at home', 'Дотоодын үнийн өсөлт'], leverDebt: ['Loans', 'Зээл'], leverWorld: ['What the world pays', 'Дэлхийн зах зээлийн үнэ'],
  priceNow: ['Price', 'Үнэ'], goesUp: ['likely {n} next ↑', 'удахгүй {n} орчим ↑'], goesDown: ['likely {n} next ↓', 'удахгүй {n} орчим ↓'], staysSame: ['likely {n} next', 'дараа нь {n} орчим'],
  priceHint: ['100 is a usual year. The band shows where the price will probably go. Dig more when it is high.', '100 бол ердийн үнэ. Өнгөт зурвас нь цаашид хэд болохыг харуулна. Үнэ өндөр үед илүү ухаарай.'], priceBlind: ['In Real life nobody knows the next price.', 'Бодит амьдрал дээр ирэх үнийг хэн ч мэддэггүй.'],
  oreYears: ['{n}% of the copper is left. At this speed it lasts until {year}.', 'Зэсийн {n}% үлдсэн. Энэ хурдаар ухвал {year} онд дуусна.'], inflation: ['Inflation', 'Инфляц'], thenWill: ['next {n}%', 'дараа нь {n}%'],
  spendRoom: ['You spend {a}. The country can take {b} before prices rise.', 'Таны зарцуулах мөнгө: {a}. {b} хүртэл бол үнэ өсөхгүй.'], inflationText: ['Above {dear}% everything you build costs more. Above {angry}% people get angry.', '{dear}%-аас давбал юм барихад үнэтэй болно. {angry}%-аас давбал ард түмэн бухимдана.'],
  interestRate: ['Interest rate', 'Бодлогын хүү'], bank_cheap: ['Low', 'Бага'], bank_normal: ['Normal', 'Дунд'], bank_tight: ['High', 'Өндөр'], bank_cheap_t: ['Businesses borrow and grow faster, but prices rise too.', 'Бизнес зээл авахад амар болж, эдийн засаг хурдан өснө. Гэхдээ үнэ ч өснө.'], bank_normal_t: ['Growth and prices in balance.', 'Өсөлт, үнэ хоёр тэнцвэртэй.'], bank_tight_t: ['Prices calm down, but the economy grows slower.', 'Үнийн өсөлт саарна. Гэхдээ эдийн засаг удаан өснө.'],
  worldPrices: ['Your factories sell at these prices.', 'Танай үйлдвэрүүд бараагаа энэ үнээр зарна.'], priceRule: ['Prices are a game rule. Real ones move too:', 'Энэ үнэ бол тоглоомын дүрэм. Бодит амьдрал дээр ч үнэ савладаг:'], marketTitle: ['World prices', 'Дэлхийн үнэ'],
  borrow: ['Borrow', 'Зээлэх'], repay: ['Pay back', 'Төлөх'], moneyCame: ['Money that came in', 'Орж ирсэн мөнгө'],

  // ---------- Summit and review ----------
  summitTitle: ['Offers on the table', 'Ирсэн саналууд'], summitText: ['You have time for {n} of them. Compare what each one brings by 2050.', '{n} саналыг нь ярих цаг байна. 2050 он гэхэд юу өгөхийг харьцуулаарай.'], summitText1: ['You have time for one more. Compare what each one brings by 2050.', 'Ганц саналыг нь ярих цаг байна. 2050 он гэхэд юу өгөхийг харьцуулаарай.'],
  summitNone: ['Nothing is left on the table.', 'Өөр санал алга.'], summitNote: ['The numbers leave out how much say a country gets in Mongolia. Watch the bar.', 'Тэр улс Монголд хэр нөлөөтэй болох нь энэ тоонд ороогүй. Дээрх зурвасаас хараарай.'], nextOffer: ['Back to the table', 'Ширээндээ буцах'],
  reviewTitle: ['Stage {n} of the plan begins', 'Төлөвлөгөөний {n}-р үе шат эхэллээ'], reviewText: ['The real plan has three stages: to 2030, to 2040 and to 2050. This is how far your Mongolia is.', 'Албан ёсны төлөвлөгөө гурван үе шаттай: 2030, 2040, 2050 он хүртэл. Таны Монгол одоо энд явна.'], reviewTick: ['where the forecast ends in 2050', '2050 он гэхэд хүрэх төлөв'],
  focusAsk: ['What are the next ten years about?', 'Дараагийн арван жилд юуг хамгийн түрүүнд хөгжүүлэх вэ?'], focusPick: ['Choose a focus', 'Чиглэлээ сонгох'], focusCheaper: ['{n}% cheaper: {list}', '{n}% хямд: {list}'], focusAlone: ['by 2050, before you build anything', 'юу ч бариагүй байхад 2050 он гэхэд'],
  focus_industry: ['Industry', 'Үйлдвэрлэл'], focus_industry_t: ['Sell finished goods, not only raw ones.', 'Түүхий эд биш, бэлэн бүтээгдэхүүн зарна.'], focus_people: ['People and knowledge', 'Хүн ба мэдлэг'], focus_people_t: ['Teachers, doctors and research first.', 'Багш, эмч, судалгаанд илүү анхаарна.'],
  focus_land: ['Land and water', 'Газар ба ус'], focus_land_t: ['Let the grassland recover and use clean energy.', 'Бэлчээрээ сэргээж, цэвэр эрчим хүч ашиглана.'], focus_city: ['A livable capital', 'Амьдрахад таатай нийслэл'], focus_city_t: ['Warm homes, clean air, good buses.', 'Дулаан орон сууц, цэвэр агаар, сайн автобус.'],
  focus_regions: ['Strong regions', 'Хүчирхэг бүсүүд'], focus_regions_t: ['Roads, power and work outside the capital.', 'Орон нутагт зам, цахилгаан, ажлын байр.'], focus_state: ['A state that works', 'Ажил хэрэгч төр'], focus_state_t: ['Plans that get done, on time and honestly.', 'Ажлаа цагт нь, шударгаар хийдэг төр.'],
  lreview: ['Pick one direction. Its projects cost less from the next turn on. The percent shows what it brings on its own.', 'Нэг чиглэл сонгоорой. Энэ чиглэлийн төслүүд дараагийн ээлжээс хямдарна. Хувь нь зөвхөн энэ сонголтоос гарах нөлөөг харуулна.'],

  // ---------- Results ----------
  whatChanged: ['What changed', 'Юу өөрчлөгдсөн бэ'], whyTitle: ['How one thing led to another', 'Ямар шийдвэрээс юу болсон бэ'],
  promiseKept: ['You kept your promise for {year}. People trust you, and more money comes in.', 'Та {year} оны амлалтаа биелүүллээ. Ард түмэн танд илүү итгэж, орлого ч нэмэгдлээ.'], promiseBroken: ['You missed your promise for {year}. People trust you less, and plans move slower.', 'Та {year} оны амлалтаа биелүүлж чадсангүй. Итгэл буурч, ажил удааширлаа.'], datesKept: ['Promises kept on time: {n} of 3', 'Хугацаандаа биелүүлсэн амлалт: 3-аас {n}'],
  best: ['Your best decision: {what} in {year}. It brought you {n} closer to Vision 2050.', 'Хамгийн сайн шийдвэр: {year} онд {what}. «Алсын хараа-2050»-д {n} ойртууллаа.'], regret: ['One change would have helped a lot, in {year}: {what}. It would have brought you {n} closer.', '{year} онд ганц юмыг өөр хийсэн бол: {what}. {n} илүү ойртох байсан.'],
  computer: ['A computer tried {tries} plans for this same Mongolia. Its best reached {n}. You reached {you}.', 'Компьютер яг энэ Монголд {tries} төлөвлөгөө туршиж үзлээ. Хамгийн сайн нь {n}, таных {you}.'],
  computerWait: ['A computer is trying many plans for this same Mongolia…', 'Компьютер яг энэ Монголд олон төлөвлөгөө туршиж байна…'],
  ghostText: ['The same Mongolia with nothing but mining: {n}. Yours: {you}.', 'Яг энэ Монгол зөвхөн уурхайтай байсан бол {n}, таных {you}.'],
  compareWin: ['You are ahead by {n}', 'Та {n}-аар илүү байна'],

  // ---------- The real plan ----------
  realTitle: ['The real plan and today', 'Бодит төлөвлөгөө, өнөөгийн байдал'], realToday: ['Mongolia today', 'Өнөөдрийн Монгол'], realPlan50: ['Goal for 2050', '2050 оны зорилго'], realYours: ['In your game now', 'Таны тоглоомд'], realSources: ['Sources', 'Эх сурвалж'],
  rl_income: ['Income per person', 'Нэг хүнд ногдох ДНБ'], rl_lifetime: ['Life expectancy, years', 'Дундаж наслалт, жил'], rl_poverty: ['People in poverty', 'Ядуурлын түвшин'], rl_science: ['Research, share of the economy', 'Судалгааны зардал, ДНБ-д'], rl_tourists: ['Foreign visitors a year', 'Жилд ирэх гадаад жуулчин'], rl_protect: ['Protected land', 'Тусгай хамгаалалттай газар'],
  realEnd: ['Your game is over, but the real plan runs until 2050. Which of these would you start with?', 'Тоглоом дууслаа. Харин жинхэнэ төлөвлөгөө 2050 он хүртэл үргэлжилнэ. Та эдгээрийн алинаас нь эхлэх вэ?'],
  src_lifetime: ['Life expectancy: 72.4 years', 'Дундаж наслалт: 72.4 жил'], src_poverty: ['People below the national poverty line: 27.1%', 'Ядуурлын түвшин: 27.1%'], src_science: ['Spending on research: 0.08% of the economy', 'Судалгааны зардал: ДНБ-ий 0.08%'], src_protect: ['Protected land: 19.8%', 'Тусгай хамгаалалттай газар: 19.8%'],
  band_top: ['Mongolia had a plan. You made it happen.', 'Монголд төлөвлөгөө байсан. Та түүнийг хэрэгжүүллээ.'], band_high: ['Most of the plan stands. The last goals are the hardest ones.', 'Төлөвлөгөөний ихэнх нь биеллээ. Хамгийн хэцүү зорилгууд л үлдсэн байна.'],
  band_low: ['Most of the plan is still on paper. Now you know where it gets stuck.', 'Төлөвлөгөөний ихэнх нь биелсэнгүй. Гэхдээ хаана хэцүү байдгийг та одоо мэднэ. Дахиад оролдоод үзээрэй.'],
  tab_score: ['The plan', 'Төлөвлөгөө'], tab_paper: ['2050', '2050 он'],
  howNear: ['How near is Mongolia?', 'Монгол зорилгодоо хэр ойртсон бэ?'],
  goalsText: ['Your score is the average of these nine goals, minus debt. The finish lines are game rules, except the income goal.', 'Таны оноо бол энэ есөн зорилгын дундаж. Өртэй бол оноо хасагдана. Орлогынхоос бусад зорилгод яаж хүрэхийг бид тоглоомд зориулж тогтоосон.'],

  // ---------- The guide ----------
  tour_a: ['This is the number to watch: how much of Vision 2050 your Mongolia reaches by 2050 with the plan on the table.', 'Энэ тоог ажиглаарай. Одоогийн төлөвлөгөөгөөр «Алсын хараа-2050»-ийн хэдэн хувь нь 2050 он гэхэд биелэхийг харуулна.'],
  tour_b: ['These projects raise it. The percent shows by how much. Tap one.', 'Эдгээр төсөл тэр тоог өсгөнө. Хажуугийн хувь нь хэдээр өсгөхийг хэлнэ. Нэгийг нь сонгоорой.'],
  tour_c: ['The same project does more in some places than in others. Pick a place.', 'Нэг төслийг өөр өөр газар барихад өөр өөр үр дүн гарна. Хаана барихаа сонгоорой.'],
  tour_d: ['Everything costs money and a work crew. Go on until one of them runs out.', 'Юу ч барьсан мөнгө, бригад хэрэгтэй. Аль нэг нь дуустал төлөвлөөрэй.'],
  tour_e: ['Happy with the forecast? Let four years go by.', 'Тооцоо таалагдаж байна уу? Тэгвэл дөрвөн жилийн дараа руу шилжээрэй.'],
  tour_f: ['This is what came true. Below you see why. Good luck!', 'Дөрвөн жил ингэж өнгөрлөө. Яагаад ийм болсныг доороос уншаарай. Амжилт хүсье!'],
  l1: ['New: factories and the mine. Open Economy to see the copper price before you choose how fast to dig.', 'Одооноос үйлдвэр барьж, уурхайгаа удирдаж болно. Хэр хурдан ухахаа шийдэхийн өмнө «Эдийн засаг» дотроос зэсийн үнийг хараарай.'],
  l2: ['New: four groups of people feel your plans differently. Press Country, then People, to see who is unhappy.', 'Ард түмэн дөрвөн бүлэгтэй, төлөвлөгөөг тань өөр өөрөөр хүлээж авна. «Улс орон» доторх «Ард түмэн» хэсгээс хэн дургүй байгааг хараарай.'],
  l3: ['New: parliament votes on your plan, and it needs 64 votes. The number stands next to your money. Tap it to see who is for it and who isn’t.', 'Одооноос төлөвлөгөөг тань Их хурал батална. 64 санал хэрэгтэй. Мөнгөний хажуугийн саналын тоон дээр дарвал хэн дэмжиж, хэн эсэргүүцэж байгааг харуулна.'],
  l4: ['New: world prices and the budget. A factory can sell at the market price or at a fixed one.', 'Дэлхийн үнэ, улсын төсөв нэмэгдлээ. Үйлдвэрийн бараагаа зах зээлийн үнээр, эсвэл тогтсон үнээр зарж болно.'],
  l5: ['The last years. Only what opens before 2050 still counts.', 'Сүүлийн жилүүд ирлээ. 2050 оноос өмнө ашиглалтад орсон төсөл л тооцогдоно.'],
  lnews: ['Each danger shows what it costs by 2050. Stop the most expensive ones. You get two plans and no second try.', 'Аюул бүрийн 2050 он хүртэлх хохирлыг бичсэн байгаа. Хамгийн их хохиролтойг нь түрүүлж зогсоогоорой. Хоёрхон арга сонгоно, дараа нь буцаах боломжгүй.'],
  loffer: ['Each offer shows what it brings by 2050. Read what they want back, and keep an eye on who gets a say.', 'Санал бүр 2050 он гэхэд юу өгөхийг бичсэн байгаа. Оронд нь юу нэхэж байгааг уншаад, хэн манайд нөлөөтэй болохыг бодоорой.'],

  // ---------- Help ----------
  how_start_a: ['Press Start. The first game shows you around in about ten minutes.', '«Тоглох» дээр дараарай. Эхний тоглоом 10 минут орчим, яаж тоглохыг нь зааж өгнө.'],
  how_brief_a: ['This is where your Mongolia begins, and what you promised for three dates.', 'Таны Монгол эндээс эхэлнэ. Гурван хугацаанд юу амласнаа ч эндээс хараарай.'],
  how_plan_a: ['Watch the forecast: how near Mongolia gets to its goals by 2050.', 'Урьдчилсан тооцоог ажиглаарай. Монгол 2050 он гэхэд зорилгодоо хэр ойртохыг харуулна.'], how_plan_b: ['Tap a project, compare the places, and pick one. It costs money and a crew.', 'Төсөл дээр дараад, газруудаа харьцуулж сонгоорой. Мөнгө, нэг бригад хэрэгтэй.'], how_plan_c: ['Under Economy you set the mine, the interest rate and loans.', '«Эдийн засаг» дотор уурхай, хүү, зээлээ шийднэ.'], how_plan_d: ['When the forecast looks good, let the years go by.', 'Тооцоо таалагдвал дараагийн жилүүд рүү шилжээрэй.'],
  how_summit_a: ['Compare the offers. Read what you get and what they want back.', 'Саналуудыг харьцуулаарай. Юу авч, юу өгөхөө уншаарай.'], how_summit_b: ['You can refuse, but some guests don’t leave without an answer.', 'Татгалзаж болно. Гэхдээ зарим нь хариу авч байж явна.'],
  how_review_a: ['See which goal is furthest behind.', 'Аль зорилго хамгийн их хоцорч байгааг хараарай.'], how_review_b: ['Pick a focus. Its projects cost less from the next turn on.', 'Чиглэлээ сонгоорой. Энэ чиглэлийн төслүүд дараагийн ээлжээс хямдарна.'],
  how_results_a: ['See how near the country is now, and where it is heading.', 'Улс зорилгодоо хэр ойртсоныг, цаашид хаана хүрэхийг хараарай.'], how_results_b: ['Below each number you see its main reason.', 'Тоо бүрийн доор гол шалтгааныг нь бичсэн.'],
  word_forecast: ['Forecast', 'Урьдчилсан тооцоо'], gloss_forecast: ['Where the country ends up in 2050 with the plan on the table, if nothing unexpected happens.', 'Гэнэтийн юм болохгүй бол энэ төлөвлөгөөгөөр 2050 онд хаана хүрэхийг харуулна.'],
  word_back: ['Paid back', 'Зардлаа нөхөх'], gloss_back: ['The year in which a project has brought in as much money as it cost.', 'Төсөл зарцуулсан мөнгөө буцааж олох он.'],
  word_prices: ['Market price', 'Зах зээлийн үнэ'], gloss_prices: ['What the world pays. 100 is a usual year. It moves slowly up and down.', 'Дэлхий хэдээр авч байгааг харуулна. 100 бол ердийн үнэ. Аажмаар өсөж, буурна.'],
  word_inflation: ['Inflation', 'Инфляц'], gloss_inflation: ['How much dearer life gets in a year. Spending too much at once pushes it up.', 'Бараа, үйлчилгээ нэг жилд хэдэн хувиар үнэтэй болохыг харуулна. Нэг дор их мөнгө зарцуулбал өснө.'],
  word_calendar: ['The years at the top', 'Дээд талын жилүүд'], gloss_calendar: ['One part for each turn. The sign shows what the turn is about, and a green dot means you are ready for its problem.', 'Нэг хэсэг нь нэг ээлж. Зургаас нь тэр ээлжид юу болохыг мэднэ. Ногоон цэг гарвал та бэлэн байна.'],
});
