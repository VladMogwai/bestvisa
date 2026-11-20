// First-screen slogans of bestvisa.ru: one per page, about that page's service.
// Formula: the result, done for you. Facts only — no guarantees, no invented numbers
// (terms come from the page's own H1). The SEO H1 stays on the page unchanged, shown small above the slogan.
export const FALLBACK = 'Позвоните — остальное сделаем мы';

const U = '/uslugi/';
const SLOGANS = {
  '/': 'Сделаем визу и загранпаспорт за вас',
  '/o-kompanii-best-visa/': 'С 2013 года делаем документы для поездок',

  // passports
  [U + 'poluchit-zagranpasport-v-moskve/']: 'Сделаем загранпаспорт в Москве за вас',
  [U + 'zagran-passport-srochno/']: 'Сделаем загранпаспорт без очередей',
  [U + 'ekspress-zagranpasport/']: 'Экспресс-загранпаспорт: вы звоните, мы оформляем',
  [U + 'zagran-starogo-obrazca-5-let/']: 'Загранпаспорт на 5 лет — оформим за вас',
  [U + 'zagranpasport-10-lev-novogo-obrazca/']: 'Биометрический загранпаспорт на 10 лет — оформим за вас',
  [U + 'poluchit-zagranpasport-v-moskve/5-dney']: 'Загранпаспорт за 5 дней — подадим документы сразу',
  [U + 'poluchit-zagranpasport-v-moskve/7-dney']: 'Загранпаспорт за 7 дней — вы звоните, мы оформляем',
  [U + 'poluchit-zagranpasport-v-moskve/10-dney']: 'Загранпаспорт за 10 дней — оформление на нас',
  [U + 'poluchit-zagranpasport-v-moskve/14-dney']: 'Загранпаспорт за 14 дней — без вашей беготни',
  [U + 'poluchit-zagranpasport-v-moskve/nedelya']: 'Загранпаспорт за неделю — всё оформление на нас',
  [U + 'poluchit-zagranpasport-v-moskve/2-nedeli']: 'Загранпаспорт за 2 недели — документы подготовим мы',
  [U + 'poluchit-zagranpasport-v-moskve/3-nedeli']: 'Загранпаспорт за 3 недели — спокойно и без очередей',
  [U + 'poluchit-zagranpasport-v-moskve/za-mesyac/']: 'Загранпаспорт за месяц — соберём и подадим документы',

  // visa hubs and Schengen
  [U + 'oformlenie-viz/']: 'Визы в 60+ стран — оформим за вас',
  [U + 'oformlenie-viz/america/']: 'Визы в страны Америки — оформим за вас',
  [U + 'oformlenie-viz/asia/']: 'Визы в страны Азии — оформим за вас',
  [U + 'oformlenie-viz/europe/']: 'Визы в Европу — оформим за вас',
  [U + 'oformlenie-viz/oceania/']: 'Визы в Австралию и Океанию — оформим за вас',
  [U + 'shengenskaya-zona/']: 'Поможем выбрать страну Шенгена и подать документы',
  [U + 'shengenskaya-viza-v-moskve/']: 'Шенгенская виза в Москве — оформим за вас',
  [U + 'shengenskaya-viza-pod-kluch/']: 'Шенген под ключ: от документов до подачи',
  [U + 'shengenskaya-viza-dlya-rossiyan/']: 'Шенген для россиян: подскажем страну и подадим',
  [U + 'oformit-shengenskuyu-vizu/']: 'Оформим шенгенскую визу под ключ',
  [U + 'sdelat-shengenskaya-viza/']: 'Сделаем шенгенскую визу за вас',
  [U + 'poluchit-shengenskaya-viza/']: 'Получите шенген — документы подготовим мы',
  [U + 'podat-shengenskaya-viza/']: 'Подадим на шенген вместе с вами',
  [U + 'otkrit-shengenskaya-viza/']: 'Откроем шенген: от анкеты до подачи',
  [U + 'bistro-shengenskaya-viza/']: 'Шенген быстро: документы и запись берём на себя',
  [U + 'srochno-shengenskaya-viza/']: 'Срочный шенген: найдём ближайшую запись',

  // Japan
  [U + 'viza-v-yaponiyu/']: 'Сделаем визу в Японию за вас',
  [U + 'viza-v-yaponiyu/neobkhodimye-dokumenty/']: 'Соберём документы на визу в Японию за вас',
  [U + 'viza-v-yaponiyu/srochno/']: 'Срочная виза в Японию: подадим в ближайшую дату',
  [U + 'viza-v-yaponiyu/viza-v-tokio/']: 'Летите в Токио? Визу сделаем мы',

  // France
  [U + 'viza-vo-francziyu/delovaya/']: 'Деловая виза во Францию — документы на нас',
  [U + 'viza-vo-francziyu/natsionalnaya/']: 'Национальная виза во Францию: соберём пакет за вас',
  [U + 'viza-vo-francziyu/parizh/']: 'Летите в Париж? Визу сделаем мы',
  [U + 'viza-vo-francziyu/po-priglasheniyu/']: 'Виза во Францию по приглашению — оформим за вас',
  [U + 'viza-vo-francziyu/rabochaya/']: 'Рабочая виза во Францию: подготовим документы',
  [U + 'viza-vo-francziyu/shengen/']: 'Шенген во Францию — от анкеты до подачи',
  [U + 'viza-vo-francziyu/studencheskaya/']: 'Студенческая виза во Францию: соберём документы',
  [U + 'viza-vo-francziyu/turisticheskaya/']: 'Туристическая виза во Францию — оформим за вас',
  [U + 'viza-vo-francziyu/viza-nevesty/']: 'Виза невесты во Францию: поможем с документами',

  // USA
  [U + 'viza-v-ssha/delovaya/']: 'Деловая виза в США (B1): подготовим к подаче',
  [U + 'viza-v-ssha/rabochaya/']: 'Рабочая виза в США: поможем с документами',
  [U + 'viza-v-ssha/studencheskaya/']: 'Студенческая виза в США (F-1): соберём документы',
  [U + 'viza-v-ssha/turisticheskaya/']: 'Туристическая виза в США: анкета, запись, подготовка',
  [U + 'viza-v-ssha/zapis/']: 'Запишем на собеседование на визу в США',
  [U + 'viza-v-ssha/bot/']: 'Найдём запись на визу США за вас',
  [U + 'viza-v-ssha/konsulstvo/']: 'Поможем подать на визу в посольство США',
  [U + 'viza-v-ssha/kazahstan/zapis/']: 'Запишем на собеседование США в Казахстане',
  [U + 'viza-v-ssha/kazahstan/bot/']: 'Найдём запись на визу США в Казахстане',
  [U + 'viza-v-ssha/kazahstan/konsulstvo/']: 'Подача на визу США в Казахстане — поможем',
  [U + 'viza-v-ssha/kazahstan/astana/zapis/']: 'Запишем на собеседование США в Астане',
  [U + 'viza-v-ssha/kazahstan/astana/konsulstvo/']: 'Подача на визу США в посольстве в Астане — поможем',
  [U + 'viza-v-ssha/poland/zapis/']: 'Запишем на собеседование США в Польше',
  [U + 'viza-v-ssha/poland/warsaw/zapis/']: 'Запишем на собеседование США в Варшаве',
  [U + 'viza-v-ssha/poland/warsaw/konsulstvo/']: 'Подача на визу США в посольстве в Варшаве — поможем',

  // other services
  [U + 'karta-ates/']: 'Соберём документы на карту АТЭС за вас',
  [U + 'karty-inostrannykh-bankov/']: 'Откроем карту иностранного банка удалённо',
  [U + 'strakhovanie/']: 'Оформим страховку для визы и поездки',
  [U + 'priglasheniya-v-rf/']: 'Оформим приглашение в Россию для вашего гостя',
  [U + 'tury-za-rubezh/']: 'Подберём тур по всему миру под вас',
  [U + 'vnzh-v-evrope/']: 'Поможем с ВНЖ в Европе: Digital Nomad и другие программы',
};

// US visa obtained in a third country: /uslugi/viza-v-ssha/<country>/[<city>/]
const US_VIA = {
  armenia: 'Армению', belarus: 'Беларусь', georgia: 'Грузию', kazahstan: 'Казахстан', kyrgyzstan: 'Кыргызстан',
  moldova: 'Молдову', poland: 'Польшу', romania: 'Румынию', serbia: 'Сербию', tajikistan: 'Таджикистан',
  turkey: 'Турцию', uzbekistan: 'Узбекистан',
};
const US_CITY = {
  yerevan: 'Ереване', tbilisi: 'Тбилиси', almaty: 'Алматы', astana: 'Астане', bishkek: 'Бишкеке',
  warsaw: 'Варшаве', belgrade: 'Белграде', tashkent: 'Ташкенте',
};

export function sloganFor(page) {
  const path = page.path;
  if (SLOGANS[path]) return SLOGANS[path];
  const us = path.match(/^\/uslugi\/viza-v-ssha\/([a-z]+)\/(?:([a-z]+)\/)?$/);
  if (us && US_CITY[us[2]]) return `Виза США в ${US_CITY[us[2]]}: запишем и подготовим`;
  if (us && US_VIA[us[1]]) return `Виза в США через ${US_VIA[us[1]]}: запись и документы на нас`;
  // plain country pages: "Виза в Италию" → "Сделаем визу в Италию за вас"
  const m = (page.h1 || '').match(/^Виза (в|во|на) ([А-ЯЁ][А-Яа-яёЁ-]*(?: [А-ЯЁ][А-Яа-яёЁ-]*)?)$/);
  if (m) return `Сделаем визу ${m[1]} ${m[2]} за вас`;
  return FALLBACK;
}
