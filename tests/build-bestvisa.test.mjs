// Checks the bestvisa build in dist/. Run: npm run build:preview:bestvisa && node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync, readdirSync } from 'node:fs';
import { raw, load } from './helpers.mjs';

const PAGES = ['/', '/uslugi/viza-v-yaponiyu/', '/uslugi/zagran-passport-srochno/'];

test('bestvisa canonical and one head', () => {
  for (const p of PAGES) {
    assert.equal((raw(p).match(/<head[\s>]/g) || []).length, 1, p);
    const $ = load(p);
    assert.equal($('link[rel=canonical]').attr('href'), 'https://bestvisa.ru' + p);
    assert.equal($('html').attr('data-site'), 'bestvisa');
  }
});

test('bestvisa deploy files', () => {
  assert.ok(existsSync('dist/yandex_04c278c599b8d464.html'));
  assert.ok(!existsSync('dist/yandex_ea349d79a1c50b42.html'));
});

test('bestvisa htaccess redirects to bestvisa.ru only', () => {
  const h = readFileSync('deploy/bestvisa/.htaccess', 'utf8');
  assert.match(h, /https:\/\/bestvisa\.ru%\{REQUEST_URI\}/);
  assert.doesNotMatch(h, /visabest\.pro/);
});

test('japan page blocks', () => {
  const $ = load('/uslugi/viza-v-yaponiyu/');
  assert.match($('.hero').text(), /5,0 по 132 отзывам на Яндекс Картах · данные на 20\.11\.2026/);
  assert.equal($('.hero form').length, 0);
  const t = $('body').text();
  assert.match(t, /записываем в визовый центр на ближайшую дату/);
  assert.ok($('.refusal li').first().text().includes('Япония'));
  assert.match(t, /Цены действуют на 19\.11\.2026\. Оплата — вперёд, по договору\./);
  assert.match(t, /Вас ведёт менеджер — от заявки до получения визы\./);
});

test('passport page', () => {
  const t = load('/uslugi/zagran-passport-srochno/')('body').text();
  assert.match(t, /Загранпаспорт выдаёт МВД России\. Мы готовим документы и ускоряем его получение\./);
  assert.match(t, /Вас ведёт менеджер — от заявки до получения паспорта\./);
  assert.match(t, /Цены действуют на 19\.11\.2026/);
  assert.doesNotMatch(t, /Запишем на подачу|Что будет, если откажут/);
});

test('home', () => {
  const $ = load('/');
  assert.equal($('h1').text().trim(), 'Помощь в оформлении виз и загранпаспортов в Москве');
  assert.equal($('.refusal li').length, 4);
  assert.doesNotMatch($('script[type="application/ld+json"]').text(), /BreadcrumbList|"Service"/);
  // no service-page steps block on the home («разобрали за вас» — the sheets home's card and the phone's sheet — names its steps by design)
  const b = $('body').clone(); b.find('.shome, [data-msheet]').remove();
  assert.doesNotMatch(b.text(), /Запишем на подачу/);
  assert.equal($('.crumbs').length, 0);
});

test('no unconfirmed claims', () => {
  for (const p of PAGES) {
    const $ = load(p);
    $('.refusal, .mhome__risks, .d-refusal').remove(); // the home refusal table (phone and computer versions) names Japan's 98% by design
    const t = $('body').text();
    assert.doesNotMatch(t, /24\/7|15 минут|гарантией результата/, p);
    if (p !== '/uslugi/viza-v-yaponiyu/') assert.doesNotMatch(t, /98%/, p);
  }
});

test('final form: consent unchecked, callback placeholder', () => {
  const $ = load('/uslugi/viza-v-yaponiyu/');
  assert.equal($('#zayavka input[name=consent]').attr('checked'), undefined);
  assert.match($('#zayavka').text(), /После отправки менеджер перезвонит/);
  assert.equal($('#zayavka .placeholder').text(), 'нужен ответ владельца: время перезвона');
});

test('footer and sticky bar', () => {
  const $ = load('/uslugi/viza-v-yaponiyu/');
  assert.match($('.footer').text(), /BestVisa — частное агентство\. Мы не государственный орган и не консульство\./);
  assert.equal($('.mbar > a').length, 1, 'only the call button sits in the bar itself');
  assert.equal($('.mbar > a').attr('href'), 'tel:+74950859997');
  assert.match($('.mbar details summary').text(), /Написать/);
  assert.match($('.mbar details summary').text(), /Закрыть/);
  assert.match($('.mbar details a[data-goal=click_tg]').text(), /Телеграм.*откроется чат/s);
  assert.match($('.mbar details a[href="#zayavka"]').text(), /Перезвоните мне.*оставить телефон/s);
  assert.equal($('.mbar details a[data-goal=click_max]').length, 1);
  assert.equal($('.mbar details a[href="#zayavka"]').length, 1);
  assert.match($('a[data-goal=click_wa]').first().attr('href'), /\?text=/);
});

test('quoted Yandex Maps reviews', async () => {
  const { reviews } = await import('../src/data/bestvisa/reviews.js');
  assert.ok(reviews.length >= 3 && reviews.length <= 5);
  const $ = load('/uslugi/viza-v-yaponiyu/');
  assert.equal($('.review').length, 2);
  assert.ok(reviews.length >= 3);
  $('.review').each((_, el) => assert.ok($(el).find('.review__text').text().trim().length > 20));
  assert.equal($('a[href="https://yandex.ru/maps/org/42347843733/reviews"]').filter((_, a) => $(a).text().includes('Все отзывы на Яндекс Картах')).length >= 1, true);
});

test('page weight: eager images ≤ 400 KB, every img sized or lazy', () => {
  for (const p of PAGES) {
    const $ = load(p);
    let eager = 0;
    $('img').each((_, el) => {
      const img = $(el);
      const src = img.attr('src') || '';
      const lazy = img.attr('loading') === 'lazy';
      const filled = img.parent().hasClass('hero__photo'); // absolutely positioned, fills its box: no layout shift
      assert.ok(lazy || filled || (img.attr('width') && img.attr('height')) || !src.startsWith('/'), `${p}: ${src} has no size and is not lazy`);
      if (!lazy && src.startsWith('/') && existsSync('dist' + src)) eager += statSync('dist' + src).size;
    });
    assert.ok(eager <= 400 * 1024, `${p}: eager images ${Math.round(eager / 1024)} KB`);
  }
});

test('bestvisa build does not ship the visabest lead forwarder (would overwrite the live handler)', () => {
  assert.ok(!existsSync('dist/shared/send_form.php'));
});

test('404 has no unconfirmed callback promise', () => {
  assert.doesNotMatch(load('/404')('body').text(), /15 минут|24\/7/);
});

test('Japan guarantee item does not repeat its heading', () => {
  assert.doesNotMatch(load('/uslugi/viza-v-yaponiyu/')('body').text(), /Профессиональная подготовка\s*Профессиональная подготовка/i);
});

test('handler README appends the tag instead of replacing existing tags', () => {
  const r = readFileSync('server/bestvisa-shared/README.md', 'utf8');
  assert.match(r, /\['_embedded'\]\['tags'\]\[\] = \['name' => 'сайт-bestvisa'\]/);
  assert.doesNotMatch(r, /\['tags'\] = \[\[/);
});

test('home old-site blocks are rendered with new-site components, not raw markup', () => {
  const $ = load('/');
  assert.equal($('#home-services .service').length, 8);
  assert.equal($('#home-visas .chip').length, 19);
  assert.ok($('#home-passports .chip').length >= 10);
  assert.equal($('#home-why .cols h3').length, 6);
  assert.ok($('#home-about .about__media img').length === 1);
  assert.equal($('.prose').filter((_, el) => $(el).closest('[id^="home-"]').length > 0).length, 0);
});

test('hero call icon has a fixed size', () => {
  const css = readdirSync('dist/_astro').filter((f) => f.endsWith('.css')).map((f) => readFileSync('dist/_astro/' + f, 'utf8')).join('');
  assert.match(css, /\.hero-actions__call svg\{[^}]*width:20px/);
});

test('japan sections in buying order, texts below the form', () => {
  const $ = load('/uslugi/viza-v-yaponiyu/');
  const ids = $('section[id]').map((_, e) => e.attribs.id).get();
  const pos = (id) => ids.indexOf(id);
  const order = ['prices', 'documents', 'steps', 'refusal', 'reviews', 'zayavka', 'more'];
  for (const id of order) assert.ok(pos(id) >= 0, id);
  order.reduce((a, b) => (assert.ok(pos(a) < pos(b), `${a} before ${b}`), b));
});

test('japan keeps all info texts', () => {
  const page = JSON.parse(readFileSync('src/data/pages/uslugi__viza-v-yaponiyu.json', 'utf8'));
  const t = load('/uslugi/viza-v-yaponiyu/')('body').text();
  for (const s of page.sections.filter((s) => s.kind === 'info')) assert.ok(t.includes(s.title), s.title);
});

test('home keeps its order', () => {
  const html = load('/').html();
  assert.ok(html.indexOf('id="home-services"') < html.indexOf('id="refusal"'));
});

test('first screen: clients line, no badge, 4 features, no animations', () => {
  for (const p of PAGES.filter((x) => x !== '/')) {
    const $ = load(p);
    assert.equal($('.hero__badge').length, 0, p);
    assert.match($('.hero__clients, .lean-trust').text(), /21 623 клиента/, p);
    assert.ok($('.strip__list li').length <= 4, p);
    assert.equal($('[data-odometer]').length, 0, p);
    assert.equal($('[data-split]').length, 0, p);
  }
});

test('call buttons use the design accent (no off-design colours)', () => {
  const css = readdirSync('dist/_astro').filter((f) => f.endsWith('.css')).map((f) => readFileSync('dist/_astro/' + f, 'utf8')).join('');
  assert.doesNotMatch(css, /#15803d|rgb\(21,\s*128,\s*61\)/i);
  assert.doesNotMatch(css, /\[data-site=bestvisa\] \.btn--accent:after[^{]*\{[^}]*display:none/);
  const $ = load('/uslugi/viza-v-yaponiyu/');
  assert.ok($('.hero-actions__call').hasClass('btn--accent'));
  assert.ok($('.mbar').hasClass('is-waiting'));
});

test('muted contrast', () => {
  const lum = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const muted = readFileSync('src/styles/global.css', 'utf8').match(/--muted:\s*(#[0-9a-f]{6})/i)[1];
  assert.ok((1.05) / (lum(muted) + 0.05) >= 4.5, muted);
});

test('home about block shows the office photo', () => {
  const img = load('/')('#home-about img');
  assert.match(img.attr('src'), /2026-01-30_00-58-53\.webp$/);
  assert.equal(img.attr('alt'), 'Офис BestVisa на Тверской');
});

test('pages without pricing keep their own order', () => {
  const $ = load('/uslugi/oformlenie-viz/');
  const html = $.html();
  const proof = html.indexOf('class="wrap proof"');
  const firstContent = Math.min(...['class="wrap info"', 'id="countries"'].map((s) => html.indexOf(s)).filter((i) => i >= 0));
  assert.ok(firstContent < proof, 'country list / texts must come before reviews');
});

test('japan sample: short, own copy, no AI picture, old texts collapsed', () => {
  const $ = load('/uslugi/viza-v-yaponiyu/');
  assert.equal($('.hero img').length, 0);
  assert.ok($('main > section, body > section').length <= 9);
  const visible = $('body').clone();
  visible.find('#more').remove();
  assert.doesNotMatch(visible.text(), /Наши гарантии|3 простых шага|Что получаете обратившись|профессионал/i);
  assert.equal($('#more details summary').first().text().trim(), 'Подробнее о визе в Японию');
  assert.match($('#more').text(), /Частые вопросы клиентов/);
  assert.equal($('h1').text().trim(), 'Виза в Японию под ключ');
  assert.match($('title').text(), /^Виза в Японию под ключ в Москве цена/);
});

test('first screen: one call button, form as a secondary link; bottom bar waits for scroll', () => {
  for (const p of PAGES.filter((x) => x !== '/')) {
    const $ = load(p);
    assert.equal($('.hero-actions .btn').length, 2, p);
    assert.match($('.hero-actions a[href^="tel:"].btn').text(), /Позвонить/, p);
    assert.match($('.hero-actions a[href^="tel:"].btn').text(), /ответим на вопросы и назовём цену/, p);
    assert.equal($('.hero-actions a[href="#zayavka"].btn').text().trim(), 'Перезвоните мне', p);
    assert.equal($('.journey li').length, 3, p);
    assert.match($('.journey li').first().text(), /Вы звоните/, p);
    assert.match($('.journey li').last().text(), p.includes('zagran') ? /Получаете паспорт/ : p === '/' ? /Получаете документы/ : /Получаете визу/, p);
    assert.equal($('.mbar').attr('data-after-hero'), '', p);
  }
});

test('passport page: filler blocks and long texts are collapsed, prices are an accordion', () => {
  const $ = load('/uslugi/zagran-passport-srochno/');
  const top = $('body').children('section, main').add($('main > section')).map((_, e) => e.attribs.id || '').get();
  for (const id of ['guarantees', 'comparison', 'help-cases', 'faq']) {
    assert.equal($(`#more #${id}`).length, 1, `${id} inside #more`);
  }
  assert.equal($('#more > .wrap > details > summary').text().trim(), 'Подробнее об услуге');
  assert.ok($('#pricing details.pp').length >= 2);
  assert.equal($('#pricing details.pp[open]').length, 1);
  assert.ok($.html().indexOf('id="zayavka"') < $.html().indexOf('id="more"'));
});

test('japan first screen has no duplicate of the documents list on phones', () => {
  const $ = load('/uslugi/viza-v-yaponiyu/');
  assert.ok($('.lean-card').hasClass('only-desktop'));
  assert.equal($('.lean-facts li span').length, 0);
  assert.equal($('.lean-facts li').length, 3);
});

test('hero is a promise, the call button comes on the next screen', () => {
  for (const p of PAGES.filter((x) => x !== '/')) {
    const $ = load(p);
    assert.equal($('.hero .hero-actions').length, 0, p);
    const want = { '/uslugi/viza-v-yaponiyu/': 'Сделаем визу в Японию за вас', '/uslugi/zagran-passport-srochno/': 'Сделаем загранпаспорт без очередей' }[p];
    assert.equal($('.hero .hero-slogan').text().trim(), want, p);
    assert.equal($('.hero .scroll-cue').length, 1, p);
    assert.equal($('.hero').nextAll('#call').length, 1, p);
    assert.equal($('#call .hero-actions a[href^="tel:"].btn').length, 1, p);
    assert.equal($('h1').length, 1, p);
  }
});

test('map flight lives in the "Где мы" section near the bottom, not behind the first screen', () => {
  for (const p of PAGES) {
    const $ = load(p);
    assert.equal($('.mapzone').length, 0, p);
    const where = $('#where');
    assert.equal(where.length, 1, p);
    assert.equal(where.find('h2').text().trim(), 'Где мы', p);
    assert.equal(where.find('.mapbg').attr('data-lat'), '55.76655', p);
    assert.match(where.find('a[href*="yandex.ru/maps/org/42347843733"]').text(), /Построить маршрут/, p);
    assert.ok($.html().indexOf('id="zayavka"') < $.html().indexOf('id="where"'), p);
  }
});

test('local demo images never reach the build', () => {
  assert.equal(readdirSync('dist/shared/assets/images').filter((f) => f.startsWith('_demo-')).length, 0);
  assert.doesNotMatch(raw('/'), /_demo-/);
});

test('prices are one comparison table: rows are services, columns are packages', () => {
  const $ = load('/uslugi/viza-v-italiyu/');
  assert.equal($('#pricing .ptable').length, 1);
  assert.equal($('#pricing .plans').length, 0);
  assert.equal($('#pricing .ptable thead th.ptable__col').length, 3);
  // packages are picked in the header; one call to action under the table, the fullest package preselected
  assert.equal($('#pricing .ptable [data-pick]').length, 3);
  assert.equal($('#pricing [data-ptable] a.btn').length, 1);
  assert.equal($('#pricing .ptable [data-pick][aria-pressed="true"]').length, 1);
  assert.equal($('#pricing').text().split('Консультации на всех этапах оформления визы').length - 1, 1);
  const row = $('#pricing .ptable tbody tr').filter((_, tr) => $(tr).text().includes('Консульский и сервисный сборы'));
  assert.deepEqual(row.find('td').map((_, td) => $(td).text().trim()).get(), ['отдельно', '✓', '✓']);
  assert.doesNotMatch($('#pricing').text(), /Сборы оплачиваются дополнительно|Оплачиваем все сборы/);
});

test('rating pill always shows the Yandex mark, never a country flag', () => {
  const $ = load('/uslugi/viza-v-italiyu/');
  assert.equal($('.hero .trust .trust__ya').length, 1);
  assert.equal($('.hero .trust .hero__flag').length, 0);
});

test('home first screen on desktop: the regular hero as on visabest.pro (form, photo badge, features strip), the only h1', () => {
  const $ = load('/');
  const h = $('.hero.hero--desktop');
  assert.equal(h.length, 1);
  assert.equal($('h1').length, 1);
  assert.equal(h.find('h1').length, 1);
  assert.equal(h.find('.hero__form form').length, 1);
  assert.equal(h.find('.hero__badge').length, 1);
  assert.ok(h.find('.strip__list li').length >= 4);
  assert.match(h.find('.trust').text(), /5,0 по \d+ отзывам на Яндекс Картах/);
  assert.equal($('.neon').length, 0);
});

test('home first screen on phones: an incoming call with real facts only, a tel: call and a read-on button', () => {
  const $ = load('/');
  const c = $('.callhero');
  assert.equal(c.length, 1);
  assert.equal(c.find('canvas[data-voicewave]').length, 1);
  const lines = c.find('.callhero__line').map((_, el) => $(el).text().replace(/\s+/g, ' ').trim()).get();
  assert.equal(lines.length, 3);
  assert.match(lines[2], /с 2013 года\. 21 623 клиента/);
  assert.equal(c.find('.callhero__line.is-on').length, 1);
  assert.equal(c.find('.callhero__actions a[href="tel:+74950859997"][data-goal="click_phone"]').length, 1);
  assert.equal(c.find('[data-read]').length, 1);
  // no made-up name next to the placeholder photo
  assert.doesNotMatch(c.text(), /Анна/);
});

test('home on phones below the call screen: the services screen, the Yandex reviews link, refusal policy, the regular blocks hidden for search engines', () => {
  const $ = load('/');
  const m = $('.mhome');
  assert.equal(m.length, 1);
  assert.equal($('[data-rscene]').length, 0, 'no rings scene on the phone any more (owner\'s request)');
  // the first card is the services screen (MobileCatalog.astro): categories, rows, the call and the messengers
  const c = m.find('[data-card]').first().find('[data-mcat]');
  assert.equal(c.length, 1);
  assert.deepEqual(c.find('.mcat__chip').map((i, b) => $(b).text().replace(/\d+$/, '').trim()).get(), ['Паспорт', 'Популярное', 'Шенген', 'Страны', 'Услуги']);
  assert.equal(c.find('.mcat__row').length, 30, 'every row of every category is in the HTML');
  const first = c.find('[data-list="1"] .mcat__row').first();
  assert.equal(first.find('b').text(), 'Япония');
  assert.equal(first.find('em').text().trim(), '5 900 ₽');
  assert.ok(c.find('a.mcat__call[href="tel:+74950859997"][data-goal="click_phone"]').length);
  assert.deepEqual(c.find('.mcat__msg').map((i, a) => $(a).attr('data-goal')).get(), ['click_tg', 'click_wa', 'click_max']);
  assert.equal($('[data-msheet] .msheet__go').text().trim(), 'Посмотреть подробнее', 'only the sheet\'s button goes to the page');
  assert.match(m.find('.mhome__card--trust .mhome__title').text(), /доверять/);
  assert.equal(m.find('.mhome__ya').attr('href'), 'https://yandex.ru/maps/org/42347843733/reviews');
  assert.equal(m.find('.mhome__widget iframe').attr('src'), 'https://yandex.ru/maps-reviews-widget/42347843733?comments');
  assert.equal(m.find('.mhome__risk').length, 4);
  assert.equal($('[data-more]').length, 0, 'no «Подробнее» button (owner\'s request)');
  assert.equal($('.home-rest').length, 1, 'the regular blocks stay in the HTML for search engines');
  assert.doesNotMatch(m.find('.mhome__card--trust, .mhome__risks').text(), / — /);
});

test('call screen voice: one clip per subtitle line, all clips are in the build', async () => {
  const { existsSync } = await import('node:fs');
  const $ = load('/');
  const clips = ($('.callhero [data-wave]').attr('data-audio') || '').split(' ').filter(Boolean);
  assert.equal(clips.length, $('.callhero__line').length);
  for (const c of clips) assert.ok(existsSync('dist' + c), c);
});

test('phone home: the dawn card of the earlier design is gone', () => {
  const $ = load('/');
  assert.equal($('.mhome__dawn').length, 0);
});

test('france pilot in the new look: country photo over the rings, stacked cards, solid-colour close', () => {
  const $ = load('/uslugi/viza-vo-francziyu/');
  assert.equal($('h1').length, 1);
  assert.equal($('.chero h1').text().trim(), 'Виза во Францию');
  assert.equal($('.chero img[src="/media/countries/france.jpg"]').length, 1);
  // the swaying palette lines as the whole page's background; the rings stay on the home page only
  assert.equal($('.sitebg [data-sky]').length, 1); // the site's sky (SkyBackground.astro) lies under the page
  assert.equal($('.chero svg[data-rings-anim]').length, 0);
  // price and term as plain text; no buttons on the first screen, the call is in the phone bar
  assert.equal($('.chero__facts').text().trim(), 'от 9 900 ₽ · 4-5 недель');
  assert.equal($('.chero a[href^="tel:"]').length, 0);
  assert.equal($('.mbar a[href^="tel:"]').length, 1);
  assert.equal($('.chero .crumbs li').length, 3);
  assert.equal($('.call-block').length, 0);
  assert.match($('.lit-lead').text(), /Подача документов без личного присутствия\./);
  // every main block is a card; the form comes after the closing colour screen; long texts stay in the HTML
  assert.ok($('.scard').length >= 5);
  assert.equal($('.scard #pricing').length, 1);
  assert.ok($.html().indexOf('class="final-color') < $.html().indexOf('id="zayavka"'));
  assert.equal($('#more summary').first().text().trim(), 'Подробнее о визе во Францию');
  assert.match($('#more').text(), /Частые вопросы клиентов/);
  assert.equal($('title').text().trim().startsWith('Виза во Францию'), true);
});

test('phone home: every service row goes to a page of this site', () => {
  const $ = load('/');
  assert.equal($('[data-pf-tab], [data-pf], [data-pf-open]').length, 0, 'no price folders any more');
  const hrefs = $('.mhome [data-mcat] a.mcat__row').map((i, a) => $(a).attr('href')).get();
  assert.ok(hrefs.length >= 25, `rows: ${hrefs.length}`);
  for (const h of new Set(hrefs)) assert.ok(existsSync(`dist${h}index.html`) || existsSync(`dist${h.replace(/\/$/, '')}.html`), `missing page ${h}`);
  assert.equal($('.mhome [data-mcat] [data-list="4"] .mcat__row').length, 6);
  assert.deepEqual($('.mhome [data-mcat] .mcat__more').map((i, a) => $(a).attr('href')).get().includes('/uslugi/oformit-shengenskuyu-vizu/'), true);
});


test('home on a computer: the sheets home with real contacts, every service as a plain link, the regular blocks hidden', () => {
  const $ = load('/');
  const d = $('.shome[data-shome]');
  assert.equal(d.length, 1);
  assert.equal($('h1').length, 1, 'one h1: the old first screen keeps it for search engines');
  // the scene's place, the column, «разобрали за вас»
  assert.equal(d.find('canvas#sh-scene').length, 1);
  assert.equal(d.find('#sh-done #sh-dGo').text().trim(), 'Посмотреть подробнее', 'only this button goes to the page');
  // every service of the price folders is a link in the HTML (search engines, no script needed)
  const rows = d.find('#sh-list a');
  assert.ok(rows.length >= 25, `${rows.length} service links`);
  rows.each((_, a) => assert.match($(a).attr('href'), /^\/uslugi\/[a-z0-9-]+\/$/));
  const folders = JSON.parse(d.find('script[data-folders]').html());
  assert.equal(folders.length, 5);
  // contacts from site.js, no mockup leftovers
  assert.ok(d.find('a.call[href="tel:+74950859997"][data-goal="click_phone"]').length >= 2);
  assert.deepEqual(d.find('.acts a.msg').map((i, a) => $(a).attr('data-goal')).get(), ['click_tg', 'click_wa', 'click_max']);
  assert.match(d.find('.rate').text(), /5,0 · 132 отзыва/);
  assert.doesNotMatch(d.text(), /Макет|макет/);
  assert.doesNotMatch(d.html(), /_mockups|cdn\.jsdelivr|fonts\.googleapis/);
  assert.equal($('.home-rest').length, 1);
});

test('phone services screen: a photo for every country row (the files exist)', () => {
  const $ = load('/');
  const noPhoto = [];
  $('.mhome [data-mcat] .mcat__row').each((_, r) => {
    const img = $(r).find('img');
    if ($(r).find('.mcat__ico, .mcat__pass').length) return; // passports (a little cover) and other services (line icons)
    if (!img.length) { noPhoto.push($(r).find('b').text()); return; }
    assert.ok(existsSync('dist' + img.attr('src')), img.attr('src'));
  });
  assert.deepEqual(noPhoto, [], 'every country has its photo');
});


test('home: phone or computer by the device, not by the window width', () => {
  const html = raw('/');
  const head = html.slice(0, html.indexOf('</head>'));
  assert.match(head, /classList\.add\(phone \? 'dev-phone' : 'dev-desk'\)/, 'the device check runs in the head, before the page is drawn');
  const css = readFileSync('src/components/SheetsHome.astro', 'utf8');
  assert.match(css, /html\.dev-desk \.shome \{ display:block; \}/, 'a narrow computer window keeps the computer home');
});

test('the «Цены» folder tab never shows on a phone or a screen up to 860 px (owner\'s rule)', () => {
  assert.doesNotMatch(readFileSync('src/components/SheetsHome.astro', 'utf8'), /ftab|data-pf-tab/, 'the sheets home has no prices tab at all');
  assert.match(readFileSync('deploy/bestvisa/_mockups/home-desktop/index.html', 'utf8'), /@media \(max-width:860px\) \{ \.ftab, \.spot \{ display:none !important; \} \}/);
  assert.equal(load('/')('.mhome [data-pf-tab], .mhome .ftab').length, 0);
});

test('the paper corner: three.js from our own server, loaded only when the corner first turns up', () => {
  assert.ok(existsSync('dist/media/js/three-0.170.min.js'));
  const curl = readFileSync('dist/media/js/page-curl.js', 'utf8');
  assert.match(curl, /from '\.\/three-0\.170\.min\.js'/);
  const html = raw('/');
  assert.doesNotMatch(html, /<script[^>]+three/i, 'no three.js on page load');
  // the sheets home: three.js from the same copy, loaded only where that home shows
  assert.match(readFileSync('dist/media/js/sheets-home.js', 'utf8'), /from '\.\/three-0\.170\.min\.js'/);
  assert.match(readFileSync('src/components/SheetsHome.astro', 'utf8'), /import\('\/media\/js\/sheets-home\.js'\)/);
  assert.ok(existsSync('dist/media/passport-cover.png'));
});

test('phone home: one step scroller for the whole page (call screen, rings, every card)', () => {
  const html = raw('/');
  assert.equal((html.match(/__phoneSteps/g) || []).length >= 1, true, 'the page-wide step scroller is there');
  assert.doesNotMatch(html, /Step-by-step scrolling: inside the scene/, 'the old scene-only stepper is gone (two would fight)');
});

test('home: every inline script parses (one syntax error silently kills a whole feature)', () => {
  const $ = load('/');
  const scripts = $('script:not([src]):not([type="application/ld+json"])').map((i, s) => $(s).html()).get();
  assert.ok(scripts.length > 3);
  for (const code of scripts) assert.doesNotThrow(() => new Function(code), code.slice(0, 120));
});
