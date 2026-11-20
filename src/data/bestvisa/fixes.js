// bestvisa.ru keeps its old texts, minus facts that are wrong or legally risky.
// Body text only: path, title, description, h1 and data keys stay exactly as on the old site (SEO).
const KEEP = new Set(['path', 'title', 'description', 'h1', 'breadcrumbs', 'href', 'flag', 'image', 'kind', 'id', 'cls', 'date', 'parent', 'more']);

export const isJapan = (path) => path.includes('/viza-v-yaponiyu');

const CALLBACK = '<span class="placeholder">нужен ответ владельца: время перезвона</span>';

function fixText(s, japan) {
  let out = s
    .replace(/<strong>Гарантия результата<\/strong> — профессиональная подготовка документов /g, '<strong>Профессиональная подготовка документов</strong> — ')
    .replace(/<strong>Гарантия результата<\/strong>/g, '<strong>Профессиональная подготовка</strong>')
    .replace(/ с гарантией результата/g, '')
    .replace(/УФМС/g, 'МВД')
    .replace(/27 стран(?=[^<]{0,20}Шенген)/g, '29 стран')
    .replace(/(Шенген[^<.]{0,30})27 стран/g, '$129 стран')
    .replace(/([Вв] течение) 15 минут/g, `$1 ${CALLBACK}`);
  if (!japan) {
    out = out.replace(/обеспечивает одобрение более 98% заявлений/g, 'снижает риск отказа').replace(/98% одобрений/g, 'Высокий процент одобрений');
  }
  return out;
}

function walk(value, key, japan) {
  if (KEEP.has(key)) return value;
  if (typeof value === 'string') return fixText(value, japan);
  if (Array.isArray(value)) return value.map((v) => walk(v, undefined, japan));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v, k, japan)]));
  return value;
}

export function fixPage(page) {
  return walk(page, undefined, isJapan(page.path || ''));
}
