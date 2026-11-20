// What happens if the consulate refuses: the owner's policy by country group (2026-11-19).
const STRICT = [
  'avstriyu', 'belgiyu', 'bolgariyu', 'chehiyu', 'estoniyu', 'finlyandiyu', 'germaniyu', 'greciyu', 'ispaniyu', 'italiyu',
  'khorvatiyu', 'latviyu', 'litvu', 'niderlandy', 'norvegiyu', 'polshe', 'portugaliyu', 'rumyniyu', 'shvetsiyu',
  'shveytsariyu', 'slovakiyu', 'sloveniyu', 'vengriyu', 'francziyu',
  'ssha', 'britaniyu', 'kanadu', 'avstraliyu', 'novuyu-zelandiyu',
];

const ROWS = {
  thailand: { title: 'Таиланд', text: 'У наших клиентов не было отказов. Если всё же откажут — вернём деньги полностью.' },
  japan: { title: 'Япония', text: 'Одобряют более 98% заявлений наших клиентов.' },
  strict: {
    title: 'Шенген, США, Великобритания, Канада, Австралия, Новая Зеландия',
    text: 'Решение принимает консульство, и отказы бывают. Оплата наших услуг при отказе не возвращается. Чтобы снизить риск, проверяем документы и консультируем до подачи.',
  },
};
const COMMON = { title: 'Любая страна', text: 'Если отказ случился из-за нашей ошибки — вернём деньги полностью.' };

// null for pages that are not about a visa (passports, home, blog).
export function refusalGroup(path) {
  const seg = path.split('/')[2] || '';
  if (seg === 'shengenskaya-zona') return 'strict';
  const m = seg.match(/^viza-vo?-(.+)$/);
  if (!m) return null;
  if (m[1] === 'tailand') return 'thailand';
  if (m[1] === 'yaponiyu') return 'japan';
  return STRICT.includes(m[1]) ? 'strict' : 'other';
}

export function refusalRows(group) {
  if (group === 'all') return [ROWS.thailand, ROWS.japan, ROWS.strict, COMMON];
  return ROWS[group] ? [ROWS[group], COMMON] : [COMMON];
}
