# France pilot page (stryds manner) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/uslugi/viza-vo-francziyu/` on bestvisa gets the new look: country photo over light rings, a lit lead line, stacked cards, a solid-colour closing screen; everything else stays.

**Architecture:** a page flag (`STRYDS_PAGES` in `src/data/bestvisa/stryds.js`) switches `ServicePage.astro` to new components for that path only; existing section renderers (`Sections.astro`) are reused inside the new cards. The rings renderer moves out of `RingsScene.astro` into `Rings.astro` (dark/light, with/without photos), used by both the home scene and the country hero.

**Tech Stack:** Astro, plain CSS/JS (inline scripts), node:test + cheerio build tests.

**Spec:** `docs/superpowers/specs/2026-11-24-france-page-stryds-design.md`

## Global Constraints

- bestvisa only; visabest.pro build text snapshot must say "no differences".
- Texts, prices, tariffs, items: only from page data (`src/data/pages/uslugi__viza-vo-francziyu.json`); H1 «Виза во Францию», title, description, breadcrumbs kept; exactly one `h1`.
- Paper `#f5f2ea`, ink `#121216`, plane `#3a36e0`, sky `#7b78ff`, fold `#ff7a55`, sun `#ffc145`, call `#10b981`; Roboto Flex, headings `font-stretch: 151%` on phones.
- No long dashes in new phone copy, no emoji icons.
- Other service pages unchanged (the three PAGES tests keep passing).

## Review Focus

- Long cards (prices ~1500 px tall) must scroll fully before sticking — no cut-off rows on 320–430 px phones.
- The rings behind the photo must not cover text; the photo stays the main thing (rings muted).
- Taps on price-table radios and «Выбрать» inside cards still work (sticky/transform must not break hit areas).
- Desktop 1280: hero is photo + text side by side, cards centred, no horizontal scroll.
- SEO blocks (documents, Schengen, France, FAQ, help cases, comparison) remain in the HTML inside «Подробнее о визе во Францию».

---

### Task 1: Shared rings component

**Files:** Create `src/components/Rings.astro`; Modify `src/components/RingsScene.astro`.

**Interfaces:** Produces `<Rings tone="dark|light" photos={boolean} />` — an `svg[data-rings-anim]` (viewBox `-625 -833.5 1250 1667` for dark/scene, square `-700 -700 1400 1400` for light/hero) animated by time only (same Lottie numbers as now). RingsScene keeps its scroll/zoom/text logic and renders `<Rings tone="dark" photos />` inside its stage box.

- [ ] Move unit/gradient/photo rendering + time loop into Rings.astro; light tone: track `#efeadf→#e4ded1`, seams `#ddd6c8`, no photo badges when `photos=false`.
- [ ] Home phone scene looks and behaves as before (visual check 375); tests pass.

### Task 2: Page flag + country hero + lit lead

**Files:** Create `src/data/bestvisa/stryds.js` (`export const STRYDS_PAGES = new Set(['/uslugi/viza-vo-francziyu/'])`), `src/components/CountryHero.astro`, `deploy/bestvisa/media/countries/france.jpg`; Modify `src/components/ServicePage.astro`; Test `tests/build-bestvisa.test.mjs`.

- [ ] Test `france pilot: country hero and stacked cards`: `$('.chero h1').text()==='Виза во Францию'`, one `h1`, `.chero img[src="/media/countries/france.jpg"]`, `.chero__stage svg[data-rings-anim]`, price pill text `от 9 900 ₽`, term pill `4-5 недель`, `a[href^="tel:"]` with «Позвонить», `.chero .crumbs` present, no `.call-block`, `.lit-lead` text equals data `hero.lead`.
- [ ] CountryHero: square stage (rings light, muted) with a round country photo in the middle; under it rating pill, H1, two pills, green «Позвонить» (`data-goal="click_phone"`) and «Написать в Телеграм» (`data-goal="click_tg"`). Lit lead: words light up on scroll.
- [ ] Desktop ≥861: stage and text in two columns.

### Task 3: Stacked cards + closing screen

**Files:** Create `src/components/CardStack.astro` (the sticky/scale script, now shared with `MobileHome.astro`), `src/components/FinalColor.astro`; Modify `ServicePage.astro`, `MobileHome.astro`, `src/styles/global.css`.

- [ ] Test (same test): `.scard` count = main sections except finalCta; `#pricing` inside a `.scard`; `.final-color` before `#zayavka`; `#more` contains FAQ.
- [ ] Each main section rendered inside `<div class="scard" data-card>`; cards white, radius 34px, sticky with the negative-top rule for tall cards; inner `.section` paddings and tints reset.
- [ ] FinalColor: sun background, big phrase «Париж ближе, чем кажется.» (pending owner's approval), green call.
- [ ] Check 320/375/430/1280, tests, visabest snapshot.
