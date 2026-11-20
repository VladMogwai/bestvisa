# bestvisa.ru: Japan visa page as a real sample — short design

Date: 2026-11-20. Approved by the owner in chat ("Да, делай").

**Why.** The re-ordered page is still 22 phone screens of generic "AI" text in the visabest look. The owner judges the
site as a client: it must be short, concrete and look like its own site. One page is done properly first; if the owner
likes it, the rest follow the same way.

**What.** `/uslugi/viza-v-yaponiyu/` on the bestvisa build only:
- 5–6 phone screens before the collapsed reference block: first screen → prices → documents → how it goes →
  if refused → reviews → form → «Подробнее о визе в Японию» (collapsed: FAQ and the old long texts, kept for search).
- New copy, short and concrete, built only from facts already on the page or confirmed by the owner (prices, terms,
  documents, 98% for Japan, refusal policy, payment in advance, manager). No invented numbers.
- Own look: white page, dark navy text, green call button (call is the main channel), no AI pictures — the first
  screen has a checklist card instead of a photo.
- URL, title, description, H1 unchanged.

**Approaches.** A — new lean page template fed by a content file (picked: the old JSON stays untouched for search and
the template is reusable for other pages). B — edit the old JSON texts in place (mixes rewrite with migrated data,
harder to roll back). C — hand-write one Astro page (fast, but not reusable).

**Checks.** Build tests on the page's blocks and copy; visabest snapshot unchanged; the page viewed at 375×812 and
1280 before it is called done; page height before the collapsed block ≤ 6 phone screens.
