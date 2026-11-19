# New bestvisa.ru: selling prototype — design

Date: 2026-11-19. Status: draft v3.1 for approval (owner's answers of 2026-11-19 included). v2 folds in two research reports and the SEO audit
(`private/research/2026-11-19-selling-visa-sites.md`, `…-selling-visa-sites-fable.md`, `…-seo-audit-bestvisa.md`).

## Intent

bestvisa.ru (visa and passport agency, Moscow) runs on MODX. The owner wants:

1. **No CMS at all** (no MODX, no WordPress): bestvisa.ru becomes a static site built from this repo, like visabest.pro.
2. **A site that sells more** and looks modern.
3. **Leads from the site clearly attributed to the site** in amoCRM, so the site's contribution is visible
   ("видно, что это моя работа") and separate from Yandex Business / Maps leads and other channels.

First step is a **prototype for approval**: homepage + two service pages of the new bestvisa.ru on a closed preview URL.
After approval the same blocks roll out to all 138 pages and the site goes to production on Beget.

visabest.pro stays a separate site for extra clients (Yandex Direct); it is out of scope now and must not change.

## What the research changed (v1 → v2)

- **The phone call is the main lead channel** (61–76% of leads in services, 60–66% from mobile). The call button
  is the primary action on mobile; messengers are secondary. v1 had the quiz as the primary action.
- **Quiz removed from the prototype.** Its benefit is backed only by quiz vendors. It may come back later as a
  measured experiment.
- **WhatsApp is unreliable in Russia in 2026:** every messenger is switchable in `site.js`, none is the only way to reach us.
- **Clients' fears, in order:** not getting an appointment slot; losing money on refusal; the manager disappearing
  after payment. Each gets its own block.
- **Free niches no competitor of ten uses:** a refusal table by country group, a rating with the review count,
  a price with "included / paid separately" and a date.
- **Texts are not kept verbatim any more.** They move as they are, except facts that are wrong or legally risky,
  which are fixed at the move. Real rewriting is a separate stage after the move.
- **The urgent passport page is an advertising risk** (MVD warning, 2026-03-11). Owner's decision: the agency
  speeds up obtaining the passport and the terms stay as on the current site; the grounds are not discussed on the site.

## Goals

- Prototype pages: `/` (home), `/uslugi/viza-v-yaponiyu/` (visa, high-value), `/uslugi/zagran-passport-srochno/` (passport, high-volume).
- Conversion blocks on these pages (see "Blocks").
- Lead attribution: every form lead from the site arrives in amoCRM tagged with the site; phone and messenger clicks are Metrika goals.
- Viewable on phone and desktop at the preview URL; nothing sent to amoCRM from the preview.
- Same codebase serves both sites: bestvisa.ru with its own texts, visabest.pro with its rewritten texts.
- Technical SEO faults found by the audit do not carry over to the new pages (see "Technical SEO").

## Non-goals

- Migrating all 138 pages in this step (only after approval).
- Production launch, DNS or any Beget change, including the lead handler. The prototype is a staging only.
- visabest.pro changes.
- Rewriting texts for quality, merging duplicate pages (separate stages, see "After approval").
- Quiz. Online payment. An editing UI.
- Call tracking (paid). Calls are counted only as clicks on the number.

## Anti-goals

- Losing SEO: URLs, titles, descriptions and H1 of bestvisa.ru stay as on the old site. Main texts stay too,
  except the fact fixes listed in "Texts".
- Duplicating visabest.pro texts on bestvisa.ru.
- Invented facts: prices, terms, guarantees, counts, addresses come only from existing site data or from the owner.
- Promises the law or the owner's policy does not back: "гарантия визы", "гарантия результата", approval
  percentages the owner has not confirmed (confirmed: Japan, 98%).
- Breaking the lead path: forms keep posting to `/shared/send_form.php` with the same fields.
- Shipping visabest.pro's `.htaccess` (it redirects to https://visabest.pro) to bestvisa.ru.

## Constraints

- Production hosting: Beget (Russia). Cloudflare only for the noindex preview (throttled by Russian ISPs; 152-ФЗ data localization).
- Stack: Astro 7, static output, `scripts/postbuild.mjs`; existing components in `src/components`.
- Content: original bestvisa.ru texts in `src/data/pages/*.json`; visabest.pro rewrites applied by `src/data/rewrite/apply.js`.
- Lead handler (`bestvisa.ru/public_html/shared/send_form.php`) is PHP on Beget; it writes to amoCRM and
  `form_submissions.log`. Google Sheets writes are disabled.
- Budget zero: only free tools.

## Approaches considered

- **A. Working prototype in code (picked by the owner).** Three pages with the new blocks on the real codebase, on the preview URL.
- B. Static mockups first, then code: everything gets built twice.
- C. Whole site at once: first feedback after 1–2 weeks.

## Decisions (owner)

- New bestvisa.ru first; visabest.pro later, separately.
- No CMS. Approach A.
- Visual identity is a separate later stage; the prototype is judged on structure, blocks and attribution.
- Company figures (since 2013, 21 623 clients) are current.
- Old texts are low quality and will be rewritten, carefully, so that search traffic does not drop.
- Refusal policy by country group (see block 4).
- Office address is correct both ways: ул. Тверская, 20/1 = Настасьинский пер., 1 (corner building).

## Design

### Two sites from one repo

- Build-time switch `SITE` = `bestvisa` | `visabest` (env var, default `visabest`, so current visabest.pro builds stay unchanged).
- `src/data/site.js` exports per-site values: `SITE_URL`, `METRIKA_ID` (bestvisa: 105543340), Yandex verification,
  contacts, legal details, and a list of enabled messengers.
- `src/data/pages.js`: for `bestvisa`, pages are the original JSON without the visabest rewrite, plus the fact fixes.
- `astro.config.mjs` `site` follows `SITE_URL`.
- `.htaccess` is per-site: the build takes it from a per-site source, so the visabest.pro redirect cannot reach bestvisa.ru.
- npm scripts: `build:bestvisa`, `build:preview:bestvisa`, `deploy:preview:bestvisa` (separate Cloudflare worker name).

### Blocks (prototype pages)

All blocks are components reused later on every service page. Content comes from page JSON or `site.js`.
Anything the owner has not confirmed is a visible placeholder marked "нужен ответ владельца" and listed in "Open facts".
Existing sections (`socialProof`, `guarantees`, `steps`, `comparison`, `helpCases`, `finalCta`, `questionsCta`, `faq`)
are upgraded in place, not duplicated.

1. **First screen.** H1 (unchanged), term and price "от N ₽" from `hero`, one primary button. On mobile the primary
   button is "Позвонить" (`tel:`), next to it "Оставить заявку". On desktop: the phone number as text plus "Оставить заявку".
   Trust row: "5,0 по 104 отзывам на Яндекс Картах" (link to the card, with the date the figure was taken),
   since 2013, clients count.
2. **Price.** One figure per service, "входит в стоимость" / "оплачивается отдельно" (consular fee, visa centre fee,
   insurance…), date of the price, and the line that payment is made in advance. Data from the page's existing content
   (owner: it is all on the site). A page whose data has no breakdown shows the price without the split; nothing is invented.
3. **Appointment slot.** We arrange the appointment for submission — confirmed by the owner for every country on
   the site. Shown on all visa pages; not on passport pages.
4. **If refused** — a table by country group, the owner's actual policy:
   - Thailand: no refusals among our clients; full refund if refused.
   - Japan: approval rate 98% (owner's figure).
   - Schengen and English-speaking countries (USA, UK, Canada, Australia, New Zealand): refusals happen; the consulate
     decides; our fee is not refunded; what we do to lower the risk (document check, consultation before applying).
   - Any country: full refund if the refusal is caused by the agency's mistake.
   The home page shows the whole table; a service page shows its own row first.
5. **How we work and who stays with you.** Steps with terms; who answers the client after payment and how the client
   learns the status. The 3 existing steps stay 3 where a page has them. Manager details from the owner.
6. **Reviews.** 3–5 quoted Yandex Maps reviews with a link to the card.
7. **Existing page content** between the blocks.
8. **FAQ** (existing data).
9. **Final form.** Name, phone; optional comment. A separate unchecked consent checkbox with a link to the
   personal-data policy as its own document. One line under the button: what happens after sending and when we call back
   (time from the owner).
10. **Mobile sticky bar.** "Позвонить" (largest), "Заявка", then the enabled messengers.
11. **Footer on every page.** ИП name, ИНН, ОГРНИП, address, working hours, the line that BestVisa is a private
    agency and not a state body or a consulate. Requisites as on the current site: ИП Ковалевич В.Н.,
    ИНН 741514422991, ОГРНИП 319745600207562.

**Urgent passport page.** URL, title, H1, terms and prices stay as on the current site (owner's decision). The service
is worded as speeding up obtaining the passport. Builder's call: one factual line that the passport itself is issued
by МВД.

### Texts

- The three prototype pages keep their texts, with these fixes at the move (builder's call): remove "гарантия результата" /
  "гарантия визы"; "98%" stays on the Japan page (owner's figure) and is removed from other countries' pages at the
  rollout unless the owner confirms it for them; "УФМС" → "МВД"; number of Schengen countries corrected.
- The Japan page text is good and stays as is, apart from those fixes.
- Everything else about text quality is a later stage (see "After approval").

### Technical SEO (prototype pages)

- One `<head>` per page (14 old pages have a nested second one).
- Open Graph tags and `BreadcrumbList` markup.
- Images sized and compressed: old country pages weigh 3.6–5.3 MB.
- Canonical URL on https without `www`.

### Lead attribution

- **Form leads:** fields `site` (`bestvisa.ru`) and `channel` (`form`); existing UTM / first-touch fields stay.
  Handler change is backward compatible: only when `site` is present it adds the deal name prefix `[Сайт bestvisa.ru]`
  and the tag `сайт-bestvisa`; leads without `site` (old MODX forms, visabest.pro) behave exactly as now.
  Steps: copy the current handler into the repo (`server/bestvisa-shared/`, without config/token files), edit there,
  back up the live file outside `public_html`, upload via the Beget file manager, verify with one TEST lead sent by
  `curl`, owner deletes the TEST deal. In the prototype the handler is only prepared in the repo; it is uploaded to
  Beget at the production stage (owner: the prototype is a staging, the live site is not touched).
- **Calls:** Metrika goal `click_phone` on every `tel:` link. This counts intent, not answered calls.
- **Messengers:** goals `click_tg`, `click_wa`, `click_max`. WhatsApp link carries a prefilled text
  "с сайта bestvisa.ru". Telegram and Max are plain links; start parameters come later, after checking how the bot
  and Wazzup pass them to amoCRM.
- **Form goal:** `lead_submit`.
- **Yandex Business leads:** rename the amoCRM robot title from «новая заявка с вашего сайта» to
  «Заявка из Яндекс Бизнеса» (owner, or with the owner's access).

### Preview

- noindex (`X-Robots-Tag`), no Metrika, forms do not send; the form shows the payload it would send, so the owner
  sees the attribution fields.

## After approval (order, each a separate stage)

1. Roll the blocks out to all 138 pages; restore the four Thailand sub-pages (now a temporary 301); fill the empty `/uslugi/` hub.
2. Move to production on Beget with the same URLs and texts plus the fact fixes; http → https and `www` → no-`www`
   redirects; carry over `yandex_04c278c599b8d464.html`.
3. Wait 2–4 weeks, watch Webmaster and Metrika.
4. Rewrite texts in groups, from low-value pages to key ones, measuring each group for 3–4 weeks.
5. Merge the ~60 template-duplicate pages by 301, as its own stage.
6. Visual identity.

Answer discipline (missed calls, reply speed in messengers) is the owner's process, not part of the site; the
research ranks it second by effect on leads.

## Open facts (owner)

Answered 2026-11-19: passport — the agency speeds up obtaining it, terms as on the site; appointment help — yes, all
countries on the site; prices and requisites — as on the site; payment in advance; Japan approval 98%; refund if the
refusal is the agency's mistake; Roskomnadzor notification filed; `about-bestvisa.webp` is the team photo.

Still open, shown as placeholders:

1. Call-back time promised under the form (owner will find out).

Answered: a manager leads the client after payment. Builder's call: block 5 says "вас ведёт менеджер от заявки до
получения визы"; how status is reported is not described until the owner says.

## Left to the builder

- Temporary look based on the repo's current components; all colours, fonts and radii go through per-site theme
  tokens (CSS custom properties selected by `SITE`), so the visual stage does not touch block markup.
- Exact component names and file layout.
