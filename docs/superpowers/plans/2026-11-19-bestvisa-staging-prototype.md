# New bestvisa.ru staging prototype — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build three pages of the new bestvisa.ru (`/`, `/uslugi/viza-v-yaponiyu/`, `/uslugi/zagran-passport-srochno/`) from this repo with the new conversion blocks and deploy them to a closed Cloudflare staging URL, without changing visabest.pro or the live bestvisa.ru.

**Architecture:** A build-time switch `PUBLIC_SITE=bestvisa` (default: visabest) selects site values in `src/data/site.js`, skips the visabest text rewrite in favour of a small fact-fix pass, and turns on bestvisa-only blocks inside the existing components. Every new behaviour is gated on `SITE === 'bestvisa'`, so the default build stays identical in visible text. Per-site server files (`.htaccess`, Yandex verification) move out of `public/` into `deploy/<site>/` and are copied by `postbuild`.

**Tech Stack:** Astro 7 (static), plain JS, `node:test` + `cheerio` (already a devDependency) for tests, Wrangler for the Cloudflare staging worker. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-11-19-bestvisa-selling-prototype-design.md`

## Global Constraints

- Nothing in this plan writes to Beget, DNS, amoCRM or the live bestvisa.ru. The lead handler is only prepared in the repo (Task 9).
- No new npm dependencies. No push to GitHub.
- Default build (`npm run build`, no `PUBLIC_SITE`) must produce the same visible text on every page as before (checked by `scripts/snapshot-text.mjs`, Task 1).
- bestvisa.ru URLs, `<title>`, meta description and H1 are never changed. Fact fixes touch body text only.
- No invented facts. Unknown values render as a visible placeholder with class `placeholder` and the text `нужен ответ владельца: <что>`.
- Staging: `SITE_URL` is `https://bestvisa.ru`; preview build has noindex, no Metrika, forms do not send (existing `IS_PREVIEW`).
- Exact copy (Russian), used verbatim:
  - Rating row: `5,0 по 104 отзывам на Яндекс Картах` + ` · данные на 19.11.2026`
  - Price meta: `Цены действуют на 19.11.2026. Оплата — вперёд, по договору.`
  - Slot block title / text: `Запишем на подачу` / `Найдём свободную дату в визовом центре или консульстве и запишем вас на подачу документов. Помогаем с записью по всем странам, с которыми работаем.`
  - Manager line (visa / passport): `Вас ведёт менеджер — от заявки до получения визы.` / `Вас ведёт менеджер — от заявки до получения паспорта.`
  - Passport line: `Загранпаспорт выдаёт МВД России. Мы готовим документы и ускоряем его получение.`
  - Footer line: `BestVisa — частное агентство. Мы не государственный орган и не консульство.`
  - Form note: `После отправки менеджер перезвонит` + callback placeholder `нужен ответ владельца: время перезвона`
  - Consent error: `Отметьте согласие на обработку персональных данных`
  - WhatsApp prefill: `Здравствуйте! Пишу с сайта bestvisa.ru`
  - Refusal rows: see Task 3.

## Review Focus

1. **Unconfirmed claims leaking from shared components onto bestvisa pages** ("24/7", "в течение 15 минут", "Перезвоним за 15 минут", "гарантией результата" in body text, "98%" outside Japan). A reader expects none of them on the three staging pages → Task 5 test `no unconfirmed claims`.
2. **visabest.pro silently changed** by a shared component edit → Task 1 snapshot, re-run in Task 8.
3. **Consent left unchecked** → the form must not send and must show the consent error; the checkbox must not be pre-checked → Task 5 tests + manual check in Task 8.
4. **A country in no refusal group** (China, India, Singapore, Taiwan, South Korea) must get only the agency-mistake row, never "no refusals" or "98%" → Task 3 test.
5. **Home page rendered through the service template** must not emit a self-referencing BreadcrumbList or a `Service` schema, and must not show visa-only blocks (slot) as if it were a country → Task 4 test.

---

### Task 1: Site switch, per-site deploy files, visabest regression snapshot

**Files:**
- Create: `scripts/snapshot-text.mjs`, `deploy/visabest/.htaccess` (moved from `public/.htaccess`), `deploy/visabest/yandex_ea349d79a1c50b42.html` (moved from `public/`), `deploy/bestvisa/.htaccess`, `deploy/bestvisa/yandex_04c278c599b8d464.html`, `tests/build-bestvisa.test.mjs`
- Modify: `src/data/site.js`, `astro.config.mjs`, `scripts/postbuild.mjs`, `src/layouts/Base.astro:57`, `package.json` (scripts)

**Interfaces:**
- Produces (in `src/data/site.js`): `SITE: 'bestvisa' | 'visabest'`; `SITE_URL`; `METRIKA_ID` (bestvisa `105543340`, visabest `null`); `YANDEX_VERIFICATION` (bestvisa `'33eedf293fb9e169'`, visabest `''`); `IS_BESTVISA: boolean`; `messengers` = only entries with `enabled !== false`, bestvisa `wa` href = `https://wa.me/79060122950?text=` + `encodeURIComponent('Здравствуйте! Пишу с сайта bestvisa.ru')`; `company.rating.asOf = '19.11.2026'`; `PRICES_AS_OF = '19.11.2026'`; `CALLBACK_TIME = null`.
- Produces: `<html data-site={SITE}>` in `Base.astro` (theme tokens for the later visual stage hang off `[data-site="bestvisa"]`; no new tokens now).
- Produces: npm scripts `build:bestvisa` (`PUBLIC_SITE=bestvisa npm run build`), `build:preview:bestvisa` (`PUBLIC_SITE=bestvisa npm run build:preview`), `deploy:preview:bestvisa` (`npm run build:preview:bestvisa && wrangler deploy --name bestvisa-new-preview`), `test` (`node --test tests/`), `snapshot` (`node scripts/snapshot-text.mjs`).
- Produces: `tests/helpers.mjs` exporting `load(path: string): CheerioAPI` reading `dist/<path>/index.html` (or `dist/<path>.html`).

- [ ] **Step 1: Snapshot the current visabest build before any change**

Write `scripts/snapshot-text.mjs <out.json>`: for every `dist/**/*.html`, store `{ file: { title, description, canonical, bodyText } }` where `bodyText` is cheerio `$('body').text()` with whitespace collapsed. With a second argument `--compare <old.json>` it prints differing files and exits 1 on any difference.
Run: `npm run build && node scripts/snapshot-text.mjs /private/tmp/claude-501/-Users-vladarefiev-Desktop-work-bestvisa/a1e3d800-bbb0-410f-a94c-425e16e7dd5d/scratchpad/visabest-before.json`
Expected: file written, page count printed (≈139).

- [ ] **Step 2: Write the failing build test**

`tests/build-bestvisa.test.mjs` (runs against a `build:preview:bestvisa` dist):
```js
test('bestvisa canonical and one head', () => {
  for (const p of ['/', '/uslugi/viza-v-yaponiyu/', '/uslugi/zagran-passport-srochno/']) {
    const html = raw(p);
    assert.equal((html.match(/<head[\s>]/g) || []).length, 1);
    assert.equal(load(p)('link[rel=canonical]').attr('href'), 'https://bestvisa.ru' + p);
    assert.equal(load(p)('html').attr('data-site'), 'bestvisa');
  }
});
test('bestvisa deploy files', () => {
  assert.ok(existsSync('dist/yandex_04c278c599b8d464.html'));
  assert.ok(!existsSync('dist/yandex_ea349d79a1c50b42.html'));
});
```
And in `deploy/bestvisa/.htaccess` a check by a separate test reading the file: contains `https://bestvisa.ru%{REQUEST_URI}` and does not contain `visabest.pro`.

- [ ] **Step 3: Run it, expect FAIL** — `npm run build:preview:bestvisa && node --test tests/` → canonical is `https://visabest.pro/…`.

- [ ] **Step 4: Implement**

`SITE` from `import.meta.env.PUBLIC_SITE` in `site.js`; `astro.config.mjs` `site` from `process.env.PUBLIC_SITE`. Move the two files from `public/` to `deploy/visabest/`. `deploy/bestvisa/.htaccess` = copy of the visabest one with the redirect target `https://bestvisa.ru%{REQUEST_URI}` and the header comment saying it is for bestvisa.ru. Yandex file content = the visabest one with `Verification: 04c278c599b8d464`. `postbuild.mjs` copies every file of `deploy/${process.env.PUBLIC_SITE === 'bestvisa' ? 'bestvisa' : 'visabest'}/` into `dist/` before its existing work.

- [ ] **Step 5: Run tests, expect PASS; run the visabest snapshot compare**

Run: `npm run build:preview:bestvisa && node --test tests/` → PASS.
Run: `npm run build && node scripts/snapshot-text.mjs /private/tmp/claude-501/-Users-vladarefiev-Desktop-work-bestvisa/a1e3d800-bbb0-410f-a94c-425e16e7dd5d/scratchpad/visabest-after.json --compare /private/tmp/claude-501/-Users-vladarefiev-Desktop-work-bestvisa/a1e3d800-bbb0-410f-a94c-425e16e7dd5d/scratchpad/visabest-before.json` → no differences; `ls dist/.htaccess dist/yandex_ea349d79a1c50b42.html` both exist.

- [ ] **Step 6: Commit** — `git add -A scripts deploy tests src astro.config.mjs package.json public && git commit -m "Add bestvisa build switch and per-site deploy files"`

---

### Task 2: Fact fixes for bestvisa texts

**Files:**
- Create: `src/data/bestvisa/fixes.js`, `tests/fixes.test.mjs`
- Modify: `src/data/pages.js:8`

**Interfaces:**
- Produces: `fixPage(page: object): object` — deep copy of an original page JSON with body strings fixed; never touches keys `path`, `title`, `description`, `h1`, `breadcrumbs`, or the data keys listed in `src/data/rewrite/apply.js` `DATA_KEYS`.
- Produces: `isJapan(path: string): boolean` (`/viza-v-yaponiyu` in path).
- `pages.js`: when `IS_BESTVISA`, pages = `fixPage(original)` (no `buildPage`, no overrides).

Rules, in order (body strings only):
1. `<strong>Гарантия результата</strong>` → `<strong>Профессиональная подготовка</strong>`
2. ` с гарантией результата` → `` (removed, keeps the sentence)
3. On non-Japan pages: `обеспечивает одобрение более 98% заявлений` → `снижает риск отказа`; `98% одобрений` → `Высокий процент одобрений`. Japan pages keep both.
4. `УФМС` → `МВД`
5. `27 стран` when followed within 20 chars by `Шенген` → `29 стран`
6. `в течение 15 минут` → `в течение <span class="placeholder">нужен ответ владельца: время перезвона</span>`

- [ ] **Step 1: Write the failing tests**
```js
test('removes result guarantee, keeps title/description', () => {
  const p = fixPage({ path: '/uslugi/viza-v-ssha/', title: 'с гарантией результата', description: 'с гарантией результата',
    h1: 'X', sections: [{ kind: 'guarantees', items: ['<strong>Гарантия результата</strong> — профессиональная подготовка документов обеспечивает одобрение более 98% заявлений.'] }] });
  assert.equal(p.title, 'с гарантией результата');
  assert.equal(p.sections[0].items[0], '<strong>Профессиональная подготовка</strong> — профессиональная подготовка документов снижает риск отказа.');
});
test('keeps 98% on Japan', () => {
  const s = '— обеспечивает одобрение более 98% заявлений.';
  assert.equal(fixPage({ path: '/uslugi/viza-v-yaponiyu/', sections: [{ kind: 'info', html: s }] }).sections[0].html, s);
});
test('УФМС, Schengen count, callback', () => {
  const p = fixPage({ path: '/x/', sections: [{ kind: 'info', html: 'Подача в УФМС. 27 стран Шенгена. В течение 15 минут.' }] });
  assert.match(p.sections[0].html, /Подача в МВД\. 29 стран Шенгена\. В течение <span class="placeholder">/);
});
test('does not mutate input', () => {
  const orig = { path: '/x/', sections: [{ kind: 'info', html: 'УФМС' }] };
  fixPage(orig);
  assert.equal(orig.sections[0].html, 'УФМС');
});
```
- [ ] **Step 2: Run** `node --test tests/fixes.test.mjs` → FAIL (module missing).
- [ ] **Step 3: Implement `fixPage` and wire it into `pages.js`.**
- [ ] **Step 4: Run** `node --test tests/fixes.test.mjs` → PASS; `npm run build && node scripts/snapshot-text.mjs <after.json> --compare <before.json>` → no differences.
- [ ] **Step 5: Commit** — `git commit -m "Fix wrong and risky facts in bestvisa texts"`

---

### Task 3: Refusal table and slot block

**Files:**
- Create: `src/data/bestvisa/refusal.js`, `src/components/RefusalTable.astro`, `src/components/SlotBlock.astro`, `tests/refusal.test.mjs`

**Interfaces:**
- Produces: `refusalGroup(path: string): 'thailand' | 'japan' | 'strict' | 'other' | null` (`null` for non-visa pages: anything not under `/uslugi/viza-` and not `/uslugi/shengenskaya-zona/`).
  - `thailand`: `viza-v-tailand`; `japan`: `viza-v-yaponiyu`;
  - `strict` (Schengen + English-speaking): `avstriyu belgiyu bolgariyu chehiyu estoniyu finlyandiyu germaniyu greciyu ispaniyu italiyu khorvatiyu latviyu litvu niderlandy norvegiyu polshe portugaliyu rumyniyu shvetsiyu shveytsariyu slovakiyu sloveniyu vengriyu francziyu ssha britaniyu kanadu avstraliyu novuyu-zelandiyu` and `/uslugi/shengenskaya-zona/`;
  - `other`: any other `/uslugi/viza-*` page (Китай, Индия, Сингапур, Тайвань, Южная Корея).
  - Match on the first path segment after `/uslugi/` so sub-pages (`/uslugi/viza-v-ssha/moskva/`) inherit the country.
- Produces: `refusalRows(group: string | 'all'): { title: string, text: string }[]` — `'all'` returns the three country rows plus the common row; a group returns its own row first, then the common row; `other` returns only the common row.
  - thailand: `Таиланд` / `У наших клиентов не было отказов. Если всё же откажут — вернём деньги полностью.`
  - japan: `Япония` / `Одобряют более 98% заявлений наших клиентов.`
  - strict: `Шенген, США, Великобритания, Канада, Австралия, Новая Зеландия` / `Решение принимает консульство, и отказы бывают. Оплата наших услуг при отказе не возвращается. Чтобы снизить риск, проверяем документы и консультируем до подачи.`
  - common: `Любая страна` / `Если отказ случился из-за нашей ошибки — вернём деньги полностью.`
- Produces: `<RefusalTable group={string | 'all'} />` (section title `Что будет, если откажут`), `<SlotBlock />` (copy from Global Constraints).

- [ ] **Step 1: Write the failing tests**
```js
test('groups', () => {
  assert.equal(refusalGroup('/uslugi/viza-v-yaponiyu/'), 'japan');
  assert.equal(refusalGroup('/uslugi/viza-v-ssha/moskva/'), 'strict');
  assert.equal(refusalGroup('/uslugi/viza-v-kitay/'), 'other');
  assert.equal(refusalGroup('/uslugi/zagran-passport-srochno/'), null);
});
test('other gets only the common row, no claims', () => {
  const rows = refusalRows('other');
  assert.equal(rows.length, 1);
  assert.doesNotMatch(JSON.stringify(rows), /98%|не было отказов/);
});
test('own row first', () => assert.equal(refusalRows('japan')[0].title, 'Япония'));
test('all = 4 rows', () => assert.equal(refusalRows('all').length, 4));
```
- [ ] **Step 2: Run** `node --test tests/refusal.test.mjs` → FAIL.
- [ ] **Step 3: Implement `refusal.js` and the two components** (markup reuses existing section classes `section`, `wrap`, `section-head`; a two-column list, no new CSS beyond a few lines in `global.css` under `.refusal`).
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** — `git commit -m "Add refusal table and appointment slot block"`

---

### Task 4: bestvisa page layout (hero, price meta, manager and passport lines, home)

**Files:**
- Create: `src/components/HeroActions.astro`
- Modify: `src/components/ServicePage.astro`, `src/components/Sections.astro` (cases `pricing`, `passportPricing`, `steps`), `src/pages/index.astro`, `tests/build-bestvisa.test.mjs`

**Interfaces:**
- Consumes: `IS_BESTVISA`, `company.rating.asOf`, `PRICES_AS_OF` (Task 1); `refusalGroup`, `RefusalTable`, `SlotBlock` (Task 3).
- `ServicePage` gets prop `home?: boolean`. When `IS_BESTVISA`:
  - hero: `<HeroActions />` instead of `<LeadForm>`: on mobile (≤768px) a large `Позвонить` button (`company.phoneHref`, `data-goal="click_phone"`) and `Оставить заявку` (`#zayavka`, `data-goal="click_cta"`); on desktop the phone number as a `tel:` link plus `Оставить заявку`.
  - trust row text: `5,0 по 104 отзывам на Яндекс Картах · данные на 19.11.2026` (values from `company.rating`).
  - after the price section: `SlotBlock` when `refusalGroup(page.path)` is not null; then `RefusalTable group={home ? 'all' : refusalGroup(page.path)}` when home or group not null.
  - `pricing` / `passportPricing` sections get the price-meta line.
  - `steps` section gets the manager line (passport wording when the path contains `zagran` or `pasport`).
  - passport pages (`/zagran|pasport/` in path): passport line right under the H1 lead.
  - `home`: no BreadcrumbList, no `Service` schema, no crumbs list.
- `index.astro`: when `IS_BESTVISA`, render `<ServicePage page={byPath['/']} home />`; otherwise the current markup unchanged.

- [ ] **Step 1: Add failing build tests**
```js
test('japan page blocks', () => {
  const $ = load('/uslugi/viza-v-yaponiyu/');
  assert.match($('.hero').text(), /5,0 по 104 отзывам на Яндекс Картах · данные на 19\.11\.2026/);
  assert.equal($('.hero a[href^="tel:"]').length >= 1, true);
  assert.equal($('.hero form').length, 0);
  assert.match($('body').text(), /Запишем на подачу/);
  assert.equal($('.refusal li').first().text().includes('Япония'), true);
  assert.match($('body').text(), /Цены действуют на 19\.11\.2026\. Оплата — вперёд, по договору\./);
  assert.match($('body').text(), /до получения визы\./);
});
test('passport page', () => {
  const t = load('/uslugi/zagran-passport-srochno/')('body').text();
  assert.match(t, /Загранпаспорт выдаёт МВД России/);
  assert.match(t, /до получения паспорта\./);
  assert.doesNotMatch(t, /Запишем на подачу|Что будет, если откажут/);
});
test('home', () => {
  const $ = load('/');
  assert.equal($('h1').text().trim(), 'Помощь в оформлении виз и загранпаспортов в Москве');
  assert.equal($('.refusal li').length, 4);
  assert.doesNotMatch($('script[type="application/ld+json"]').text(), /BreadcrumbList|"Service"/);
  assert.doesNotMatch($('body').text(), /Запишем на подачу/);
});
```
- [ ] **Step 2: Run** `npm run build:preview:bestvisa && node --test tests/` → FAIL.
- [ ] **Step 3: Implement** as in Interfaces.
- [ ] **Step 4: Run** → PASS; visabest snapshot compare → no differences.
- [ ] **Step 5: Commit** — `git commit -m "Add bestvisa hero, price, slot, refusal and manager blocks"`

---

### Task 5: Contacts — final form, lead fields, sticky bar, footer

**Files:**
- Modify: `src/components/FinalCta.astro`, `src/components/LeadForm.astro`, `src/components/Footer.astro`, `src/scripts/lead.js`, `tests/build-bestvisa.test.mjs`
- Create: `tests/lead.test.mjs`

**Interfaces:**
- Consumes: `IS_BESTVISA`, `messengers`, `CALLBACK_TIME` (Task 1).
- `lead.js`: export a pure `attribution(site: string | undefined): object` returning `{ site: 'bestvisa.ru', channel: 'form' }` for `'bestvisa'` and `{}` otherwise; `collect()` merges it using `document.documentElement.dataset.site`. On submit, a form with a `consent` checkbox that is unchecked shows `Отметьте согласие на обработку персональных данных` via `setStatus(form, 'error', …)` and sends nothing (also in preview).
- When `IS_BESTVISA`:
  - `FinalCta`: consent checkbox without `checked`; lead text `После отправки менеджер перезвонит` + callback placeholder (or `CALLBACK_TIME` when set); no "15 минут".
  - `LeadForm` (still used on other page types): no "Перезвоним за 15 минут", no "24/7".
  - `Footer`: no "24/7" (shows `company.hours`), adds the footer line from Global Constraints; sticky bar order: `Позвонить` (text button, widest), `Заявка`, then every enabled messenger from `messengers` (incl. Max).

- [ ] **Step 1: Write failing tests**
```js
// tests/lead.test.mjs — lead.js must be importable in node: keep DOM access inside functions guarded by typeof document.
test('attribution', () => {
  assert.deepEqual(attribution('bestvisa'), { site: 'bestvisa.ru', channel: 'form' });
  assert.deepEqual(attribution('visabest'), {});
});
// tests/build-bestvisa.test.mjs
test('no unconfirmed claims', () => {
  for (const p of ['/', '/uslugi/viza-v-yaponiyu/', '/uslugi/zagran-passport-srochno/']) {
    const t = load(p)('body').text();
    assert.doesNotMatch(t, /24\/7|15 минут|гарантией результата/);
    if (p !== '/uslugi/viza-v-yaponiyu/') assert.doesNotMatch(t, /98%/);
  }
});
test('consent unchecked, footer, sticky bar', () => {
  const $ = load('/uslugi/viza-v-yaponiyu/');
  assert.equal($('#zayavka input[name=consent]').attr('checked'), undefined);
  assert.match($('.footer').text(), /частное агентство/);
  assert.equal($('.mbar a').first().attr('href'), 'tel:+74950859997');
  assert.equal($('.mbar a[data-goal=click_max]').length, 1);
  assert.match($('a[data-goal=click_wa]').first().attr('href'), /\?text=/);
});
```
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npm run build:preview:bestvisa && node --test tests/` → PASS; visabest snapshot compare → no differences.
- [ ] **Step 5: Commit** — `git commit -m "Add bestvisa form attribution, consent and contact bar"`

---

### Task 6: Quoted Yandex Maps reviews

**Files:**
- Create: `src/data/bestvisa/reviews.js`
- Modify: `src/components/SocialProof.astro`, `tests/build-bestvisa.test.mjs`

**Interfaces:**
- Produces: `reviews: { author: string, date: string, text: string }[]` (3–5 items) — copied verbatim from the Yandex Maps card `https://yandex.ru/maps/org/42347843733/reviews`, opened in the user's Chrome (read only). `author` as shown on the card (first name + initial). Texts shortened only with `…`, never reworded.
- `SocialProof`: when `IS_BESTVISA` and `reviews.length`, render the quotes under the rating with a link `Все отзывы на Яндекс Картах`. If the card cannot be read, `reviews = []` and the block stays as it is now; report this to the user.

- [ ] **Step 1: Add test** — on `/uslugi/viza-v-yaponiyu/`, `.review` count equals `reviews.length` and each has a non-empty text.
- [ ] **Step 2: Collect the reviews** (Chrome, read only) and fill `reviews.js`.
- [ ] **Step 3: Implement the render; run** `node --test tests/` → PASS.
- [ ] **Step 4: Commit** — `git commit -m "Show quoted Yandex Maps reviews on bestvisa"`

---

### Task 7: Page weight

**Files:**
- Modify: `tests/build-bestvisa.test.mjs`; images under `public/` only if over budget.

- [ ] **Step 1: Add test** — for each of the three pages, the sum of file sizes of `<img src>` that are not `loading="lazy"` is ≤ 400 KB, and every `<img>` has `width` and `height` or `loading="lazy"`.
- [ ] **Step 2: Run.** If it fails, re-encode only the offending images with the existing `npm run images` pipeline (`migration/images.mjs`) and add missing dimensions in the components.
- [ ] **Step 3: Run** → PASS; visabest snapshot compare → no differences.
- [ ] **Step 4: Commit** — `git commit -m "Keep bestvisa prototype pages light"`

---

### Task 8: Deploy staging and check by hand

- [ ] **Step 1:** `npm test` (unit) and `npm run build:preview:bestvisa && node --test tests/` → all PASS; visabest snapshot compare → no differences.
- [ ] **Step 2:** `npm run deploy:preview:bestvisa` → Wrangler prints the `bestvisa-new-preview` URL. If Wrangler is not logged in, stop and give the user the exact `npx wrangler login` command.
- [ ] **Step 3:** In the built-in browser at mobile (375×812) and desktop width, on all three pages: `X-Robots-Tag: noindex` header present; no Metrika request; hero call button; refusal table; submitting the final form with consent unchecked shows the consent error; with consent checked the preview status shows and the console payload contains `site: "bestvisa.ru"`, `channel: "form"`.
- [ ] **Step 4:** Confirm the old preview worker `bestvisa-preview` (visabest) was not redeployed (Wrangler output names only `bestvisa-new-preview`).
- [ ] **Step 5:** Add the staging URL to `private/SERVICES.md` (Sites table). Commit code changes only.

---

### Task 9: Prepare the lead handler change in the repo (no upload)

**Files:**
- Create: `server/bestvisa-shared/send_form.php`, `server/bestvisa-shared/README.md`

- [ ] **Step 1:** Read the live `~/bestvisa.ru/public_html/shared/send_form.php` through the Beget file manager API (read only; the user's logged-in Beget tab in Chrome) and save it unchanged as the first commit. Before committing, grep it for tokens, passwords, client ids (`token|secret|password|client_id|Bearer`); if any secret value is inline, replace it with a reading from the existing config files and say so to the user. Commit: `Copy live lead handler into the repo`.
- [ ] **Step 2:** Add, backward compatible: when `$_POST['site']` is a non-empty string from the allow-list `['bestvisa.ru']`, prefix the amoCRM deal name with `[Сайт bestvisa.ru] ` and add the tag `сайт-bestvisa`; otherwise the code path is byte-for-byte the current one. Keep the change in one clearly marked block.
- [ ] **Step 3:** `README.md`: what changed, that it is not uploaded, and the upload steps from the spec (backup outside `public_html`, upload, one TEST lead by `curl`, owner deletes the TEST deal) — to be done at the production stage. No PHP on this machine, so no automated test; the diff is reviewed by hand.
- [ ] **Step 4:** Commit: `Prepare site attribution in the lead handler`.
