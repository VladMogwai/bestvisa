// The phone prices screen («Цены и услуги»): folders of rows, each row a page of this site.
// Prices and terms are the service pages' own figures (checked 25.11.2026); an empty price means "назовём по телефону".
// A row: [name, term, price, page slug, icon (only for rows without a country photo)].

export const FOLDERS = [
  { name: 'Чаще всего', color: '#dff26a', more: ['Все страны', '/uslugi/oformlenie-viz/'], rows: [
    ['Япония', '5–6 рабочих дней', 'от 5 900 ₽', 'viza-v-yaponiyu'],
    ['Таиланд', 'от 2 дней', 'от 30 000 ₽', 'viza-v-tailand'],
    ['Франция', '4–5 недель', 'от 9 900 ₽', 'viza-vo-francziyu'],
    ['США', 'от 2–4 недель', 'от 10 900 ₽', 'viza-v-ssha'],
    ['Испания', '4–5 недель', 'от 9 900 ₽', 'viza-v-ispaniyu'],
    ['Германия', '3–4 недели', 'от 9 900 ₽', 'viza-v-germaniyu'],
  ] },
  { name: 'Шенген', color: '#9fdc6a', more: ['Все страны Шенгена', '/uslugi/oformit-shengenskuyu-vizu/'], rows: [
    ['Италия', '4–5 недель', 'от 9 900 ₽', 'viza-v-italiyu'],
    ['Венгрия', '2–3 недели', 'от 9 900 ₽', 'viza-v-vengriyu'],
    ['Болгария', '4–6 недель', 'от 9 900 ₽', 'viza-v-bolgariyu'],
    ['Кипр', '2–3 недели', 'от 9 900 ₽', 'viza-na-kipr'],
    ['Греция', '3–4 недели', 'от 9 900 ₽', 'viza-v-greciyu'],
    ['Чехия', '', '', 'viza-v-chehiyu'],
    ['Австрия', '', '', 'viza-v-avstriyu'],
  ] },
  { name: 'Другие страны', color: '#ff8f73', more: ['Все страны', '/uslugi/oformlenie-viz/'], rows: [
    ['Великобритания', 'от 3 недель', 'от 15 900 ₽', 'viza-v-britaniyu'],
    ['Китай', '5–7 рабочих дней', 'от 9 900 ₽', 'viza-v-kitay'],
    ['Южная Корея', '1–2 рабочих дня', 'от 3 900 ₽', 'viza-v-yuzhnuyu-koreyu'],
    ['Канада', '2–4 месяца', 'от 29 000 ₽', 'viza-v-kanadu'],
    ['Индия', '1–2 рабочих дня', 'от 2 000 ₽', 'viza-v-indiyu'],
    ['Австралия', '5–6 недель', '29 000 ₽', 'viza-v-avstraliyu'],
  ] },
  { name: 'Загранпаспорт', color: '#ffc145', more: ['Все сроки и цены', '/uslugi/poluchit-zagranpasport-v-moskve/'], rows: [
    ['Взрослый, 10 лет', 'за 20 дней', '16 000 ₽', 'poluchit-zagranpasport-v-moskve', 'pass'],
    ['Взрослый, 10 лет', 'за 8 дней', '67 000 ₽', 'zagran-passport-srochno', 'pass'],
    ['Детский, 10 лет', 'за 10 дней', '20 000 ₽', 'poluchit-zagranpasport-v-moskve', 'pass'],
    ['Детский, 5 лет', 'за 1 день', '25 000 ₽', 'zagran-passport-srochno', 'pass'],
  ] },
  // every service of the site besides visas and passports is here, so this folder has no «all» link
  { name: 'Другие услуги', color: '#b9b7ff', more: null, rows: [
    ['Карты иностранных банков', 'дистанционно', '', 'karty-inostrannykh-bankov', 'card'],
    ['Страхование', 'полисы РФ', '', 'strakhovanie', 'shield'],
    ['Приглашения в РФ', 'туристические и деловые', '', 'priglasheniya-v-rf', 'mail'],
    ['ВНЖ в Европе', 'Digital Nomad', '', 'vnzh-v-evrope', 'globe'],
    ['Карта АТЭС', 'деловые поездки', '', 'karta-ates', 'id'],
    ['Туры за рубеж', 'подбор по миру', '', 'tury-za-rubezh', 'tour'],
  ] },
];

// a city photo for a country (Unsplash, free licence; deploy/bestvisa/media/cities); no photo → its first letters
export const PHOTO = {
  'Япония': 'tokyo', 'Таиланд': 'bangkok', 'Франция': 'paris', 'США': 'new-york', 'Испания': 'barcelona',
  'Италия': 'rome', 'Греция': 'santorini', 'Великобритания': 'london', 'Австрия': 'alps', 'Германия': 'alps',
};

// line icons for rows without a photo, in a 48-unit box
export const ICONS = {
  card: '<rect x="4" y="11" width="40" height="27" rx="5"/><path d="M4 19h40M10 31h10"/>',
  shield: '<path d="M24 5l16 6v12c0 10-7 17-16 20C15 40 8 33 8 23V11z"/><path d="M17 24l5 5 9-10"/>',
  mail: '<rect x="5" y="10" width="38" height="28" rx="5"/><path d="M7 13l17 13 17-13"/>',
  globe: '<circle cx="24" cy="24" r="18"/><ellipse cx="24" cy="24" rx="8" ry="18"/><path d="M6 24h36"/>',
  id: '<rect x="4" y="10" width="40" height="28" rx="5"/><circle cx="16" cy="22" r="5"/><path d="M28 19h10M28 25h10"/>',
  tour: '<path d="M7 35l11-12 8 8 5-5 10 9"/><circle cx="33" cy="17" r="3.5"/>',
  pass: '<rect x="11" y="5" width="26" height="38" rx="4"/><circle cx="24" cy="20" r="6"/><path d="M17 34h14"/>',
};

// the ring gradients of the home page, in turn
export const RINGS = [['#2ed158', '#00c7be'], ['#0584ff', '#00c7be'], ['#bf59f2', '#5d5bff'], ['#bf59f2', '#ff375e'], ['#fe9f05', '#ff453a'], ['#2ed158', '#fed709']];
