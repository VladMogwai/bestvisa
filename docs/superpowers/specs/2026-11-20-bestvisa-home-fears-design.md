# bestvisa.ru home: fears that melt — short design

Date: 2026-11-20. Agreed with the owner in chat ("давай на вы").

**Why.** The home first screen must make a visitor want to call within seconds. The owner's idea: name the
client's fears and answer each; the reference is the "Melt" concept (kinetic type that dissolves).

**Home first screen (all widths, mobile first).** Full-screen brand blue, huge white type, addressing the client as «вы».
Plays by itself, one pair at a time — the fear appears letter by letter, melts (blur + drip), the answer appears:

1. «Боитесь отказа?» → «Проверим документы до подачи»
2. «Не знаете, какие нужны документы?» → «Скажем точно, что собрать»
3. «Не знаете, кому доверить паспорт?» → «С 2013 года. 21 623 клиента. 5,0 на Яндекс Картах»
4. Final line stays: «Позвоните — дальше мы».

The call button («Позвонить — ответим на вопросы и назовём цену») and «Перезвоните мне» are visible from the start.
The SEO H1 stays on the page, small, above the animation. Reduced motion: the final state, no animation.
Copy rules: no promise of «no refusal» (advertising law; refusals happen for Schengen and the USA) — the answer is what
the agency really does; numbers only from confirmed facts.

**Map moves to the bottom.** The satellite flight to the building is no longer the background of the first screens.
It becomes a «Где мы» section near the end of every page: address, metro, a map box; when the box scrolls into view
the flight plays A → B (city → building with the entrance mark), scrolling back up reverses it. «Построить маршрут»
opens the Yandex Maps card. The page no longer snaps.

**Service pages.** The first screen keeps its per-page slogan; the block with the path and the call button after it
is shown again (it was hidden while the flight ran over it).

**Approaches.** A — CSS/JS kinetic type, no video (picked: light, editable text, works offline of any CDN).
B — a video of the animation (heavy, text not editable, bad for search). C — Lottie (needs a designer's file).
