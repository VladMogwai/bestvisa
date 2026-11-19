# New bestvisa.ru: selling prototype — design

Date: 2026-11-19. Status: draft for approval (builder check done).

## Intent

bestvisa.ru (visa and passport agency, Moscow) runs on MODX. The owner wants:

1. **No CMS at all** (no MODX, no WordPress): bestvisa.ru becomes a static site built from this repo, like visabest.pro.
2. **A site that sells more** and looks modern.
3. **Leads from the site clearly attributed to the site** in amoCRM, so the site's contribution is visible
   ("видно, что это моя работа") and separate from Yandex Business / Maps leads, calls and other channels.

First step is a **prototype for approval**: homepage + two service pages of the new bestvisa.ru on a closed preview URL.
After approval the same blocks roll out to all 138 pages and the site goes to production on Beget.

visabest.pro stays a separate site for extra clients (Yandex Direct); it is out of scope now and must not change.

## Goals

- Prototype pages: `/` (home), `/uslugi/viza-v-yaponiyu/` (visa, high-value), `/uslugi/zagran-passport-srochno/` (passport, high-volume).
- New conversion blocks on these pages (see "Blocks").
- Lead attribution: every lead from the site arrives in amoCRM tagged with the site and channel.
- Viewable on phone and desktop at the preview URL; nothing sent to amoCRM from the preview unless explicitly testing.
- Same codebase serves both sites: bestvisa.ru with the original texts, visabest.pro with its rewritten texts.

## Non-goals

- Migrating all 138 pages in this step (only after approval).
- Production launch, DNS or Beget changes.
- visabest.pro changes (it keeps its current build and texts until we deal with it separately).
- An editing UI (git-based CMS can be added later if non-developers must edit).
- Call tracking (paid); calls stay unattributed for now.

## Anti-goals

- Losing SEO: URLs, titles, descriptions, H1 and main texts of bestvisa.ru must stay as on the old site.
  Conversion blocks are added around the existing content, not replacing it.
- Duplicating visabest.pro texts on bestvisa.ru (Yandex would treat the sites as duplicates).
- Invented facts: prices, terms, guarantees, counts, addresses come only from existing site data or from the owner.
- Breaking the lead path: forms keep posting to `/shared/send_form.php` with the same fields.

## Constraints

- Production hosting: Beget (Russia). Cloudflare is used only for the noindex preview (Russian ISPs throttle Cloudflare since June 2025; 152-ФЗ data localization for form data).
- Stack: Astro 7, static output, `scripts/postbuild.mjs`, `public/.htaccess`; existing components in `src/components`.
- Content: original bestvisa.ru texts in `src/data/pages/*.json`; visabest.pro rewrites applied by `src/data/rewrite/apply.js`.
- Lead handler (`bestvisa.ru/public_html/shared/send_form.php`) is PHP on Beget, owned by us now; it writes to amoCRM (long-lived token of company user 12865618) and `form_submissions.log`. Google Sheets writes are disabled.
- Budget zero: only free tools.

## Approaches considered

- **A. Working prototype in code (picked).** Branch, build the three pages with the new blocks on the real codebase, deploy to the preview URL. No double work; design feedback goes through code. Optionally two variants of the first screen.
- B. Static mockups first, then code. Faster to compare looks, but everything gets built twice.
- C. Whole site at once. First feedback only after 1–2 weeks; design changes must be spread over all pages.

Owner picked A.

## Decisions (owner)

- New bestvisa.ru first; visabest.pro later, separately, stays a separate site.
- No CMS.
- Approach A.
- Visual identity ("a look that sells") is a separate later stage. This prototype is about structure, conversion blocks
  and attribution; the look is not judged now.
- Company figures (since 2013, 21 623 clients) are current. Team photos exist on the site.

## Design

### Two sites from one repo (builder's call, stated to owner)

- A build-time switch `SITE` = `bestvisa` | `visabest` (env var, default `visabest` so current visabest.pro builds stay unchanged).
- `src/data/site.js` exports per-site values: `SITE_URL`, `METRIKA_ID` (bestvisa: 105543340), `YANDEX_VERIFICATION` (bestvisa: `33eedf293fb9e169`, visabest: empty), company contacts.
- `src/data/pages.js`: for `bestvisa`, pages are the original JSON without `rewrite` (no `rewriteDeep`, no overrides).
- `astro.config.mjs` `site` follows `SITE_URL`.
- npm scripts: `build:bestvisa`, `build:preview:bestvisa`, `deploy:preview:bestvisa` (separate Cloudflare worker name, e.g. `bestvisa-new-preview`, so the existing preview URL is not overwritten).

### Blocks (prototype pages)

All blocks are components reused later on every service page. Content comes from page JSON or `site.js`; anything missing is a marked placeholder listed in "Open facts".

**Existing sections vs new blocks (builder's call):** service pages already have `socialProof`, `guarantees`, `steps`,
`comparison`, `helpCases`, `finalCta`, `questionsCta`, `faq`. These are upgraded in place (new look, extra elements such
as price/rating rows, buttons, the quiz entry point), not duplicated. Their existing wording is kept verbatim; adding a
sentence or an item is allowed, removing or rewording is not. New components are added only where nothing exists:
first-screen offer row, refusal block (where the page has no `guarantees`/`helpCases` covering it), quiz, mobile sticky bar.
The 3 existing steps stay 3 where a page has them.

1. **First screen (offer):** H1 (unchanged), one-line promise, price "от N ₽" and term from `hero.price` / `hero.term`, primary CTA (opens quiz), secondary "Позвонить". Trust row under it: rating 5,0 · 104 отзыва (link to Yandex Maps), years since 2013, clients count.
2. **Why us / trust:** office address with map, legal entity line, real photos where available.
3. **What happens if refused** (risk reversal): owner's actual policy.
4. **How we work:** 4 steps (заявка → документы → подача → виза/паспорт) with terms.
5. **Reviews:** Yandex Maps reviews widget or 3–5 quoted reviews with link to the card.
6. **Existing page content** (the old texts, unchanged) between the blocks.
7. **FAQ** (existing FAQ data where present).
8. **Quiz:** 3–4 steps (страна/услуга → цель → сроки → был ли отказ) → name + phone. Sends through the same handler; answers go into `comment`.
9. **Final CTA** with short form (name, phone).
10. **Mobile sticky bar:** call, Telegram, WhatsApp, Max, "Заявка".

### Lead attribution

- **Form and quiz leads:** add fields `site` (`bestvisa.ru`) and `channel` (`form` | `quiz`); keep existing UTM / first-touch fields.
  Handler change (builder's call): backward compatible — only when `site` is present it adds the deal name prefix
  `[Сайт bestvisa.ru]` and tag `сайт-bestvisa`; leads without `site` (old MODX forms, visabest.pro) behave exactly as now.
  Because it is backward compatible it may be applied on Beget during the prototype. Steps: copy the current handler
  into the repo first (`server/bestvisa-shared/`, without config/token files), edit there, back up the live file outside
  `public_html`, upload via the Beget file manager, verify with one TEST lead sent by `curl` from the builder's machine,
  owner deletes the TEST deal. No CORS, no sending from the Cloudflare preview.
- **WhatsApp:** `https://wa.me/79060122950?text=<prefilled text with "с сайта bestvisa.ru">` (safe, no bot involved).
- **Telegram and Max (builder's call):** plain links in the prototype. Start parameters
  (`?start=site_bestvisa`) are added later, after checking with the owner's access how the bot and Wazzup pass them to amoCRM.
- **Metrika goals** stay (`lead_submit`, `click_tg`, `click_wa`, `click_max`, `click_phone`, …), plus `quiz_start`, `quiz_step`, `quiz_submit`.
- **Yandex Business leads:** rename the amoCRM robot title from «новая заявка с вашего сайта» to «Заявка из Яндекс Бизнеса» (owner does it in amoCRM or gives access).

### Preview

- noindex (`X-Robots-Tag`), no Metrika, forms do not send (existing `IS_PREVIEW` behavior); the form shows the
  payload it would send, so the owner can see the attribution fields.

## Open facts (owner)

Not answered yet; shown in the prototype as visible placeholders until the owner fills them:

- Exact approval rate for Japan, if "одобрение более 98%" is to stay.

Answered: refusal policy — for some countries clients have had no refusals; otherwise there is no refund, because
BestVisa is an intermediary and the consulate decides. Builder's call: block 3 becomes "How we reduce the risk of refusal"
(document check, consultation before applying) plus an honest line that the decision is the consulate's and fees are
not refunded; no "guaranteed visa" wording (advertising law). "No refusals" is shown only on pages of countries the
owner confirms.
Confirmed by the owner: Thailand — no refusals among clients, and a full refund if refused (shown on the Thailand pages
as a real guarantee of money back, not of the visa).
Japan — refusals are rare (owner, no exact number): say "отказы по Японии у наших клиентов — редкость" without a
percentage; the existing "одобрение более 98%" stays only if the owner confirms the figure.
Schengen countries and English-speaking countries (USA, UK, Canada, Australia, New Zealand) — refusals do happen:
these pages get the "how we reduce the risk of refusal" block and the honest no-refund line, no approval claims.

Answered: the office address is correct both ways — the building stands on the corner of ул. Тверская, 20/1 and
Настасьинский пер., 1 (keep `site.js` as is; the Yandex card uses the other street). Figures since 2013 / 21 623 clients are current; team photo: `public/shared/assets/images/about-bestvisa.webp`
(the only photo on the About page; confirm with owner it is the team photo).

## Left to the builder

- Visual details of blocks: temporary look based on the repo's current components. Builder's call: all colours,
  fonts and radii go through per-site theme tokens (CSS custom properties selected by `SITE`), so the later visual
  stage can give bestvisa.ru its own look without touching block markup or the 138 pages. No two first-screen
  variants now (the look is decided later).
- Quiz implementation (plain JS, no new dependencies).
- Exact component names and file layout.
