// MONGOLIA: the people in parliament and in the government. Everybody here is made up.
// RULE (both owners decided it in December 2026): no real politicians and no real parties. A made-up person also never
// gets the given name of somebody who was in the real parliament or cabinet in December 2026: those were taken out of NAMES.
const PARLIAMENT = {
  until: 2028, // the year of the first election in the game
  // real: how many members each constituency has, and how many come from the party lists (source: constituencies)
  seats: { c1: 9, c2: 10, c3: 3, c4: 8, c5: 10, c6: 7, c7: 7, c8: 5, c9: 3, c10: 6, c11: 5, c12: 3, c13: 2, list: 48 },
};
// The acting ministers who keep the ministries running until the player picks somebody.
const ACTING = { money: 'Р.Соёлмаа', people: 'П.Цэдэвсүрэн', works: 'В.Тэгшбаяр', land: 'П.Урангоо' };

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
function latinName(name) {
  return name.replace('.', '. ').replace(/яа/g, 'я').replace(/([бвгджзклмнпрстфхцчш])е/gi, '$1э').replace(/юу/g, 'ю').replace(/юү/g, 'ю').replace(/[а-яёөү]/gi, (c) => { const l = LATIN[c.toLowerCase()]; return c === c.toLowerCase() ? l : l.charAt(0).toUpperCase() + l.slice(1); });
}
const nameIn = (name, lang) => (lang === 'mn' ? name : latinName(name));

// The members of a parliament. The same game always gets the same people. blocs: how many seats each group has.
// A person stays in parliament while the group keeps its seats, but the oldest ones leave at every election.
// kept: members of the first parliament who go on. avoid: names that may not come back.
const TERM_LEAVES = 4, SEATS_AT = Object.entries(PARLIAMENT.seats).flatMap(([at, n]) => Array(n).fill(at));
function madeUp(seed, random, blocs, term, kept = [], avoid = []) {
  const out = [], gone = new Set(avoid), pick = (list, r) => list[Math.floor(r() * list.length)];
  Object.keys(blocs).forEach((bloc, b) => {
    const r = random(seed * 97 + b * 1013 + 5), used = new Set(gone);
    for (let i = 0; i < blocs[bloc] + term * TERM_LEAVES; i++) {
      const west = r() < 0.04; let name; do name = `${pick(NAMES.first, r)}.${pick(west ? NAMES.west : NAMES.given, r)}`; while (used.has(name)); used.add(name);
      if (i >= term * TERM_LEAVES) out.push({ name, bloc, west });
    }
  });
  // Every constituency keeps its real number of seats.
  const r = random(seed * 89 + term), free = SEATS_AT.slice(); for (const m of kept) free.splice(free.indexOf(m.at), 1);
  const west = free.filter((at) => at === 'c3'), rest = free.filter((at) => at !== 'c3'), order = [...out.filter((x) => x.west), ...out.filter((x) => !x.west)];
  for (const x of order) x.at = west.length ? west.pop() : rest.splice(Math.floor(r() * rest.length), 1)[0];
  return out;
}
