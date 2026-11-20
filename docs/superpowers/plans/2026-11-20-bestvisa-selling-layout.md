# bestvisa selling layout pass — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Re-lay out the three bestvisa staging pages so a phone visitor sees offer, price and the call button first and the selling blocks come in buying order, without changing texts or visabest.pro.

**Architecture:** A pure ordering function decides section order on bestvisa service pages; hero markup and CSS get bestvisa-only rules under `[data-site="bestvisa"]` and `IS_BESTVISA` branches. Old texts move below the form, never off the page.

**Tech Stack:** Astro 7, plain JS/CSS, `node:test` + cheerio.

**Spec:** `docs/superpowers/specs/2026-11-20-bestvisa-selling-layout-design.md`

## Global Constraints

- Branch `bestvisa-staging`. No push. visabest text snapshot (`scripts/snapshot-text.mjs --compare`) must show no differences after every task.
- Text wording never changes; only position.
- All new behaviour gated by `IS_BESTVISA` or CSS under `[data-site="bestvisa"]`.
- Test command: `npm run build:preview:bestvisa >/dev/null 2>&1 && npm test`.

## Review Focus

1. A page whose JSON has no pricing section (home, articles) must keep its own order — Task 1 test `home keeps its order`.
2. A section kind the order table does not know must not vanish — Task 1 test `unknown kinds kept`.
3. Text of every section still present on the page after reordering (SEO) — Task 1 build test `japan keeps all info texts`.
4. Desktop hero must still show the photo — Task 2 browser check at 1280 width.
5. Readability: body text ≥ 16px and muted colour contrast ≥ 4.5:1 on white — Task 2 test `muted contrast`.

---

### Task 1: Buying order of sections

**Files:**
- Create: `src/data/bestvisa/order.js`, `tests/order.test.mjs`
- Modify: `src/components/ServicePage.astro` (where `sections` is built), `tests/build-bestvisa.test.mjs`

**Interfaces:**
- Produces: `orderSections(sections: {kind: string}[]): {kind: string}[]` — stable sort by rank:
  `pricing|passportPricing|pricingTable|visaTypes` 1, `slot` 2, `refusal` 3, `steps` 4, `socialProof` 5,
  `guarantees|comparison|helpCases|discount` 6, `finalCta` 7, `questionsCta` 8, `info|countries|raw` 9, `faq` 10,
  `related` 11, unknown kinds 9. Returns a new array.
- `ServicePage`: when `IS_BESTVISA && !home`, `sections = orderSections([...baseSections, ...extra])` (replaces the
  "insert after pricing" logic); home keeps the current insertion.

- [ ] **Step 1: Failing unit tests** — `buying order` (input `[faq, info, finalCta, steps, guarantees, pricing, socialProof, slot, refusal]` → kinds `[pricing, slot, refusal, steps, socialProof, guarantees, finalCta, info, faq]`), `stable within a rank` (two `info` keep their order), `unknown kinds kept` (`{kind:'x'}` present in output), `does not mutate input`.
- [ ] **Step 2: Failing build tests** — on `/uslugi/viza-v-yaponiyu/` the ids `pricing, slot, refusal, steps` appear in this order and `#zayavka` comes before the first `.info`; `japan keeps all info texts`: every `info` section title from `src/data/pages/uslugi__viza-v-yaponiyu.json` is in the page text; `home keeps its order`: on `/`, `#home-services` comes before `#refusal`.
- [ ] **Step 3: Run** → FAIL. **Step 4: Implement.** **Step 5: Run** → PASS; visabest snapshot → no differences.
- [ ] **Step 6: Commit** `Order bestvisa sections by buying logic`.

### Task 2: First screen and noise

**Files:**
- Modify: `src/components/ServicePage.astro`, `src/components/SocialProof.astro`, `src/components/Sections.astro`, `src/styles/global.css`, `tests/build-bestvisa.test.mjs`

**Interfaces:** consumes `IS_BESTVISA`, `company.clients`.

- Hero (bestvisa): no `.hero__badge` on the photo; a line `.hero__clients` with `21 623 клиента с 2013 года` after the buttons; feature strip shows the first 4 features; on ≤960px the text column comes first (`order: 0` for the photo) and the photo is 200px high.
- No `data-odometer` and no `data-split` attributes on bestvisa pages (static numbers and headings).
- CTA buttons on bestvisa: `[data-site="bestvisa"] .btn--accent::before, ::after { display: none }`, flat background `var(--cta-base)`.

- [ ] **Step 1: Failing build tests** — on the three pages: `.hero__badge` absent, `.hero__clients` text matches `/21 623 клиента с 2013 года/`, `.strip__list li` ≤ 4, no `[data-odometer]`, no `[data-split]`; CSS bundle contains `[data-site=bestvisa] .btn--accent:after` (minified form) with `display:none`; `muted contrast`: contrast of `--muted` (`#5f6368`) on `#fff` ≥ 4.5 (compute in the test).
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS; visabest snapshot → no differences.
- [ ] **Step 5: Commit** `Bestvisa first screen: offer first, less noise`.

### Task 3: Photos

**Files:**
- Modify: `src/components/HomeBlocks.astro`, `tests/build-bestvisa.test.mjs`

- Home "О компании" (bestvisa): office photo `/shared/assets/images/2026-01-30_00-58-53.webp` with alt `Офис BestVisa на Тверской`.
- Reviews: the 5 quotes already come before the messenger screenshots in reading order on phones; keep.
- Home first-screen photo: keep `about-bestvisa.webp`; it is listed as an open question to the owner (it shows a passport in a hand, which may not be the team photo the owner confirmed).

- [ ] **Step 1: Failing build test** — `#home-about img` src ends with `2026-01-30_00-58-53.webp`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `Show the office photo in the bestvisa about block`.

### Task 4: Deploy and check on a phone

- [ ] **Step 1:** `npm run deploy:preview:bestvisa` → exit 0.
- [ ] **Step 2:** Built-in browser at 375×812 on the three pages: H1, price (service pages) and the «Позвонить» button inside the first 812px (`getBoundingClientRect().bottom < 812`); at 1280 width the hero photo is visible.
- [ ] **Step 3:** Save one phone screenshot per page and send them to the owner.
