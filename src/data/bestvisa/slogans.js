// First-screen slogans of bestvisa.ru (formula: the result, done for you). Facts only — nothing invented.
// The SEO H1 stays on the page unchanged, shown small above the slogan.
const SLOGANS = {
  '/': 'Сделаем визу и загранпаспорт за вас',
  '/uslugi/viza-v-yaponiyu/': 'Сделаем визу в Японию за вас',
  '/uslugi/zagran-passport-srochno/': 'Сделаем загранпаспорт без очередей',
};
export const sloganFor = (path) => SLOGANS[path] || 'Позвоните — остальное сделаем мы';
