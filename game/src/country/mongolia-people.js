// MONGOLIA: the people in parliament and in the government.
//
// TODAY is real. It only holds public facts: name, constituency, the party a member was elected from in 2024, and the posts
// of the ministers, each with a source and a date (sources: members, constituencies, cabinet in mongolia-sources.js).
// RULE: the game never says anything else about a real person. No grades, opinions, votes, quotes or stories.
// It gets old: check it again whenever the cabinet changes, and change asOf.
//
// Everybody else (NAMES, MINISTERS) is made up. A made-up person never has the given name of somebody in TODAY.
const TODAY = {
  asOf: '2026-12-26', until: 2028,
  // Parties, in the order of their seats: how many they won in 2024 is counted from the list below.
  parties: { M: '#e5484d', D: '#3f8fe8', H: '#c98500', N: '#1fa87a', G: '#a06be8' },
  // The 13 constituencies, then the members elected from the party lists.
  members: {
    c1: 'О.Алтангэрэл D,С.Ганбаатар D,Б.Батцэцэг M,П.Мөнхтулга D,Д.Ганбат D,Г.Тэмүүлэн M,Г.Хосбаяр D,Д.Жаргалсайхан D,Д.Цогтбаатар D',
    c2: 'С.Бямбацогт M,О.Цогтгэрэл D,Д.Амарбаясгалан M,Б.Пүрэвдорж D,Б.Чойжилсүрэн M,Б.Түвшин D,О.Амгаланбаатар D,Б.Заяабал M,З.Мэндсайхан M,Э.Болормаа M',
    c3: 'Х.Жангабыл M,Т.Аубакир M,Б.Бейсен D',
    c4: 'Х.Баттулга D,Л.Энх-Амгалан M,Д.Батлут M,Б.Бат-Эрдэнэ M,Д.Үүрийнтуяа M,Л.Мөнхбаатар M,Ж.Бат-Эрдэнэ M,Ц.Даваасүрэн M',
    c5: 'Б.Жавхлан M,Ц.Туваан D,Д.Батбаяр D,Ж.Энхбаяр M,Б.Тулга M,Г.Дамдинням M,С.Эрдэнэболд D,С.Лүндэг M,Ч.Ундрам M,Ж.Батжаргал M',
    c6: 'Л.Оюун-Эрдэнэ M,М.Бадамсүрэн M,Ц.Идэрбат M,У.Отгонбаяр M,Л.Соронзонболд M,Ш.Бямбасүрэн D,М.Ганхүлэг M',
    c7: 'Р.Сэддорж D,Б.Дэлгэрсайхан M,Н.Наранбаатар M,Л.Мөнхбаясгалан D,Ц.Мөнхбат D,Р.Эрдэнэбүрэн D,Г.Ганбаатар D',
    c8: 'Ж.Чинбүрэн M,Б.Энхбаяр M,П.Наранбаяр H,Э.Бат-Амгалан M,Х.Булгантуяа M',
    c9: 'Ж.Золжаргал H,Х.Ганхуяг M,Ж.Ганбаатар M',
    c10: 'Н.Учрал M,О.Батнайрамдал M,Ц.Баатархүү D,Н.Батсүмбэрэл M,Д.Цогтбаатар M,Х.Болормаа D',
    c11: 'Э.Батшугар M,Н.Алтанхуяг D,Н.Алтаншагай M,П.Сайнзориг M,Ч.Номин M',
    c12: 'Т.Мөнхсайхан M,Ч.Лодойсамбуу D,Ж.Алдаржавхлан M',
    c13: 'С.Амарсайхан M,Ц.Сандаг-Очир M',
    list: 'Г.Лувсанжамц M,М.Энхцэцэг M,Ч.Анар M,О.Саранчулуун M,Д.Рэгдэл M,Д.Ганмаа M,С.Эрдэнэбат M,М.Мандхай M,Д.Энхтүвшин M,Б.Уянга M,Ж.Галбадрах M,А.Ариунзаяа M,Б.Баярбаатар M,Б.Хэрлэн M,Д.Бум-Очир M,О.Номинчимэг M,С.Зулпхар M,Х.Баасанжаргал M,'
      + 'Л.Гантөмөр D,С.Одонтуяа D,Ж.Батсуурь D,С.Цэнгүүн D,Ө.Шижир D,Ж.Баярмаа D,Ж.Баясгалан D,Д.Энхтуяа D,Х.Тэмүүжин D,Б.Пунсалмаа D,Э.Одбаяр D,П.Батчимэг D,Г.Очирбат D,Б.Жаргалан D,А.Ганбаатар D,Ц.Мөнхтуяа D,'
      + 'Т.Доржханд H,Л.Энхнасан H,П.Ганзориг H,Г.Уянгахишиг H,Б.Найдалаа H,Б.Мөнхсоёл H,Н.Номтойбаяр N,А.Ундраа N,Д.Пүрэвдаваа N,М.Сарнай N,Б.Батбаатар G,М.Нарантуяа-Нара G,Р.Батболд G,С.Замира G',
  },
  // The cabinet: the post (words in text-state.js) and who holds it. The four with a ministry of the game stand first.
  cabinet: {
    finance: 'З.Мэндсайхан', education: 'Л.Энх-Амгалан', energy: 'Б.Найдалаа', nature: 'Ц.Сандаг-Очир',
    prime: 'Н.Учрал', economy: 'Ж.Энхбаяр', deputy1: 'Т.Доржханд', deputy2: 'Н.Номтойбаяр', chief: 'Б.Бат-Эрдэнэ', foreign: 'Б.Батцэцэг', justice: 'Г.Тэмүүлэн', mining: 'Г.Дамдинням', defense: 'Д.Батлут',
    family: 'Х.Ганхуяг', roads: 'Б.Дэлгэрсайхан', culture: 'Ж.Алдаржавхлан', building: 'Э.Бат-Амгалан', food: 'Ц.Идэрбат', digital: 'Ч.Номин', health: 'Э.Батшугар',
  },
  // Which real minister stands for which ministry of the game.
  posts: { money: 'finance', people: 'education', works: 'energy', land: 'nature' },
};

// Made-up people. Only the first letter of the parent's name is used, like in Mongolian newspapers.
const NAMES = {
  first: 'А Б В Г Д Ж З Л М Н О П Р С Т Х Ц Ч Ш Э'.split(' '),
  given: ('Амартүвшин Анужин Ариунболд Баатарцогт Бадрал Баттөмөр Болдбаатар Болорчимэг Болортуяа Буянхишиг Бямбажав Ганчимэг Гэрэлмаа Даваажаргал Давааням Долгор Дуламсүрэн '
    + 'Дэлгэрмаа Дэмбэрэл Дөлгөөн Жавзмаа Жамбалдорж Золбоо Итгэл Лхагвасүрэн Лхамсүрэн Мандах Маргад Минжин Мягмарсүрэн Мөнгөнцэцэг Мөнхжаргал Мөнхзул Мөнхтөр Мөнх-Эрдэнэ Намуун Наранбат Наранцэцэг Нэргүй '
    + 'Отгонсүрэн Отгонтуяа Өлзийбаяр Өлзийсайхан Пагмадулам Пүрэвжав Пүрэвсүрэн Равжаа Сайханбаяр Санчир Содном Соёлмаа Сэлэнгэ Тамир Туул Түвшинжаргал Түмэнжаргал Тэгшбаяр Тэргэл Төмөрбаатар '
    + 'Уламбаяр Урангоо Ууганбаяр Хатанбаатар Хишигжаргал Хонгорзул Цагаанбаатар Цолмон Цэвэлмаа Цэдэвсүрэн Цэрэндулам Цэцэгмаа Чимэгээ Чулуунбат Шинэбаяр Шүрэнцэцэг Энхжин Энхзул Энэрэл Эрдэнэбилэг Эрдэнэтуяа Эрхэмбаяр Янжмаа').split(' '),
  west: 'Айбек Асылбек Гүлнара Ерлан Кенжебек Марал Мурат Нургүл Самат Серик'.split(' '), // for Bayan-Ölgii
};
const MINISTERS = {
  accountant: 'Г.Туяацэцэг', banker: 'Э.Тэнүүн', trader: 'С.Сувд-Эрдэнэ', teacher: 'Н.Цэрэнханд', doctor: 'О.Ариунтунгалаг', champion: 'Б.Арслан',
  engineer: 'Т.Билгүүн', boss: 'Р.Баянжаргал', inventor: 'А.Мишээл', elder: 'Д.Жамъян', scientist: 'Ш.Номундарь', ranger: 'Ч.Төгөлдөр',
};

// Mongolian names in Latin letters, the way Mongolians write them in English.
const LATIN = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'ye', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', ө: 'ö', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ү: 'ü', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', ъ: '', ы: 'y', ь: 'i', э: 'e', ю: 'yu', я: 'ya' };
const LATIN_OWN = { 'Б.Заяабал': 'B. Zayaabal' }; // written differently in the source
function latinName(name) {
  if (LATIN_OWN[name]) return LATIN_OWN[name];
  return name.replace('.', '. ').replace(/яа/g, 'я').replace(/([бвгджзклмнпрстфхцчш])е/gi, '$1э').replace(/юу/g, 'ю').replace(/юү/g, 'ю').replace(/[а-яёөү]/gi, (c) => { const l = LATIN[c.toLowerCase()]; return c === c.toLowerCase() ? l : l.charAt(0).toUpperCase() + l.slice(1); });
}
const nameIn = (name, lang) => (lang === 'mn' ? name : latinName(name));

// Today's 126 members as a list. The place in the list is the member's id.
const MEMBERS = Object.entries(TODAY.members).flatMap(([at, text]) => text.split(',').map((x) => { const [name, party] = x.split(' '); return { name, party, at }; }));

// The made-up members of a later parliament. The same game always gets the same people. A person stays in parliament while
// the group keeps its seats, but the oldest ones leave at every election. blocs: how many seats each group has.
// kept: real members who stay, so their constituencies are taken.
const TERM_LEAVES = 4;
function madeUp(seed, random, blocs, term, kept = []) {
  const taken = new Set(MEMBERS.map((x) => x.name.split('.')[1])), given = NAMES.given.filter((x) => !taken.has(x)), out = [], pick = (list, r) => list[Math.floor(r() * list.length)];
  Object.keys(blocs).forEach((bloc, b) => {
    const r = random(seed * 97 + b * 1013 + 5), used = new Set();
    for (let i = 0; i < blocs[bloc] + term * TERM_LEAVES; i++) {
      const west = r() < 0.04; let name; do name = `${pick(NAMES.first, r)}.${pick(west ? NAMES.west : given, r)}`; while (used.has(name)); used.add(name);
      if (i >= term * TERM_LEAVES) out.push({ name, bloc, west });
    }
  });
  // Every constituency keeps its real number of seats.
  const r = random(seed * 89 + term), free = MEMBERS.map((m) => m.at); for (const m of kept) free.splice(free.indexOf(m.at), 1);
  const west = free.filter((at) => at === 'c3'), rest = free.filter((at) => at !== 'c3'), order = [...out.filter((x) => x.west), ...out.filter((x) => !x.west)];
  for (const x of order) x.at = west.length ? west.pop() : rest.splice(Math.floor(r() * rest.length), 1)[0];
  return out;
}
