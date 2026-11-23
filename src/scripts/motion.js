// Calm motion, no libraries: blocks fade up once as they enter, numbers roll like an odometer,
// the header gets a hairline after scrolling. Everything is visible without JS,
// and nothing moves with prefers-reduced-motion.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Header hairline ----------
const header = document.querySelector('[data-header]');
const onScroll = () => header?.classList.toggle('is-scrolled', scrollY > 8);
onScroll();
addEventListener('scroll', onScroll, { passive: true });

// ---------- Reveal on scroll ----------
// Groups reveal their children one after another; single blocks reveal on their own.
const GROUPS = '.cols, .plans, .types, .services, .dests, .posts, .compare, .strip__list, .product__perks, .journey, .lean-tariffs, .lean-docs, .lean-steps, .refusal, .reviews';
const SINGLES = '.section-head, .info > h2, .info > .prose, .statement, .ask, .discount, .about > *, .cta > *, .counter, .proof > *, .faq, .ui, .call-block__lead, .hero-actions__call, .lean h2';

// bestvisa.ru: no scroll reveal, content is visible at once (blank areas while scrolling cost attention).
const calm = false;
if (!reduce && !calm && 'IntersectionObserver' in window) {
  const items = [];
  document.querySelectorAll(GROUPS).forEach((g) => {
    [...g.children].forEach((el, i) => {
      el.dataset.reveal = '';
      el.style.transitionDelay = `${Math.min(i, 6) * 70}ms`;
      items.push(el);
    });
  });
  document.querySelectorAll(SINGLES).forEach((el) => {
    if (el.closest('[data-reveal]')) return;
    el.dataset.reveal = '';
    items.push(el);
  });

  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }),
    { rootMargin: '0px 0px -8% 0px' },
  );
  items.forEach((el) => {
    // Already on screen at load: show without waiting
    if (el.getBoundingClientRect().top < innerHeight) el.classList.add('is-in');
    else io.observe(el);
  });
}

// ---------- Odometer ----------
// <span data-odometer>21 623</span> → each digit is a reel that rolls to its value.
document.querySelectorAll('[data-odometer]').forEach((el) => {
  const text = el.textContent.trim();
  if (reduce || !/\d/.test(text)) return;
  el.setAttribute('aria-label', text);
  el.textContent = '';
  const reels = [];
  for (const ch of text) {
    if (!/\d/.test(ch)) {
      const sep = document.createElement('span');
      sep.className = 'odo-sep';
      sep.textContent = ch === ' ' || ch === ' ' ? '' : ch;
      if (sep.textContent) sep.style.width = 'auto';
      sep.setAttribute('aria-hidden', 'true');
      el.append(sep);
      continue;
    }
    const box = document.createElement('span');
    box.className = 'odo';
    box.setAttribute('aria-hidden', 'true');
    const reel = document.createElement('span');
    reel.className = 'odo__reel';
    // Two full turns before landing on the digit
    const digits = [];
    for (let n = 0; n < 20; n++) digits.push(n % 10);
    digits.push(Number(ch));
    reel.innerHTML = digits.map((d) => `<span>${d}</span>`).join('');
    box.append(reel);
    el.append(box);
    reels.push(reel);
  }
  const run = () =>
    reels.forEach((reel, i) => {
      const steps = reel.children.length - 1;
      reel.animate([{ transform: 'translateY(0)' }, { transform: `translateY(-${steps}em)` }], {
        duration: 1600 + i * 180,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      });
    });
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      run();
      io.disconnect();
    }
  });
  io.observe(el);
});

// bestvisa: the bottom contact bar appears once the first-screen buttons are scrolled away (no duplicate buttons).
const bar = document.querySelector('.mbar[data-after-hero]');
// the bar stays away while the first-screen buttons are on screen
// bestvisa home has two first screens (call screen on phones, regular hero on desktop). Which one is shown can change
// with the window width, so the check runs on every scroll and resize, not once at load.
// The bar is rendered hidden (no flash on load); pages without first-screen buttons show it at once.
const callHero = document.querySelector('.callhero');
const legacyActions = document.querySelector('.hero-actions');
if (bar) {
  let queued = false;
  const firstScreenButtons = () => {
    // computed display, not offsetParent: some in-app browsers (Telegram on iOS) report it unreliably
    if (callHero && getComputedStyle(callHero).display !== 'none') return callHero.querySelector('.callhero__actions');
    return legacyActions && legacyActions.getClientRects().length ? legacyActions : null;
  };
  const syncBar = () => {
    queued = false;
    const el = firstScreenButtons();
    // waiting while the first-screen buttons are still on screen (or below it)
    bar.classList.toggle('is-waiting', !!el && el.getBoundingClientRect().bottom > 0);
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(syncBar); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('load', queue);
  addEventListener('pageshow', queue);
  syncBar();
}

// The bar also steps aside while the request form is on screen (it must not cover the fields).
const formBlock = document.querySelector('#zayavka');
if (bar && formBlock && 'IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => bar.classList.toggle('is-over-form', e.isIntersecting), { threshold: 0.25 }).observe(formBlock);
}
