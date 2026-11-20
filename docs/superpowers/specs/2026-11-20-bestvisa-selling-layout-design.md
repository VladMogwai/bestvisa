# New bestvisa.ru: selling layout pass — design

Date: 2026-11-20. Status: draft for approval. Follows `2026-11-19-bestvisa-selling-prototype-design.md`.

## Intent

The staging prototype has the selling blocks but still looks and reads like visabest.pro: on a phone the first
screen is a photo, the H1 and the call button are below it, and the selling blocks sit between long old texts.
The owner wants the site to sell first; "красивости потом" (brand look is a later stage).

## Goals

- Within the first screen on a phone (375×812): H1, price "от", term, rating, the call button and "Оставить заявку".
- Blocks in buying order on service pages: first screen → price → slot → refusal → how we work (+ manager) →
  reviews → guarantees / comparison / hard cases → final form → long texts → FAQ.
- Less noise: no running counters, no grain/blotch animation on buttons, at most 4 items in the feature strip.
- Real photos where they exist; nothing AI-looking on the first screen.
- Readable on a phone: body text ≥ 16px, muted text with enough contrast.

## Non-goals

- New colours, fonts, logo (brand stage, later).
- Rewriting texts. Texts move only in position, never in wording.
- visabest.pro changes.
- A/B tests (after the move to Beget, with Varioqub).

## Anti-goals

- Removing old texts from the page (SEO): they move below the form, they stay on the page.
- A first screen that needs scrolling to find the phone.

## Approaches

- **A. Selling re-layout on the current style (picked by the owner).** Hierarchy, order, noise, photos, readability.
- B. Copy a strong competitor's layout: faster, but we lose what competitors lack (refusal table, rating with count).
- C. 2–3 first-screen variants chosen by data: needs real traffic, so after the move, with Varioqub.

## Design (bestvisa only, gated by `IS_BESTVISA`)

1. **First screen on a phone:** text first, photo after it and lower (≈200px) or hidden. Order: rating row
   (stars, 5,0, 132 отзыва, link) → H1 → price and term as large figures → one line of lead → "Позвонить" (full width)
   → "Оставить заявку" → "21 623 клиента с 2013 года" as a small line (the badge moves off the photo).
2. **First screen on desktop:** same order in the left column; photo on the right as now.
3. **Feature strip:** first 4 features only.
4. **Block order on service pages** as in Goals. `info` sections (long texts) and FAQ go after the final form.
5. **Noise:** static client number instead of the odometer; CTA buttons in a flat colour with readable text
   (no animated grain); no `data-split` text animation on headings.
6. **Photos:**
   - home first screen: `about-bestvisa.webp` (team photo, confirmed by the owner);
   - home "О компании": office photo `2026-01-30_00-58-53.webp`;
   - reviews block: the 5 quoted Yandex reviews first, messenger screenshots `screen1–6.webp` after them;
   - country photos stay until the owner marks which ones are AI-generated (open fact).
7. **Readability:** body 16px minimum on phones; muted text colour darkened to pass WCAG AA (4.5:1) on white.

## Checks

- Build test: on the three pages the order of section ids matches Goals; no `data-odometer`, no `data-split` on bestvisa.
- Browser check at 375×812 on the three pages: H1, price and the call button visible without scrolling (screenshots
  to the owner).
- visabest text snapshot: no differences.

## Open facts (owner)

- Which photos on the site are AI-generated and should go; are there more real photos (office, team, clients with
  passports and visas)?

## Left to the builder

- Exact spacing, sizes and breakpoints; how the photo shrinks on phones.
