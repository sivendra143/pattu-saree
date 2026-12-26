/* ---------------------------------------------------------------------------
   PATTU — page wiring: the weave close-up, the rack, the interactions.
--------------------------------------------------------------------------- */

import { HERO, MOODS } from './config.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* ---------------- hero photograph (one config value: src/config.js) ---------------- */
(function applyHero() {
  const img = document.getElementById('hero-img');
  if (!img) return;
  img.srcset = `${HERO.imageSmall} 900w, ${HERO.image} 1600w`;
  img.sizes = '100vw';
  if (img.getAttribute('src') !== HERO.image) img.src = HERO.image;
  img.alt = HERO.alt;
  document.documentElement.style.setProperty('--hero-pos', HERO.position);
  document.documentElement.style.setProperty('--hero-pos-phone', HERO.positionPhone);
})();



/* ---------------- six moods: one arch per entry in src/config.js ---------------- */
const ARCH_PATH = document.querySelector('#archShape path')?.getAttribute('d') ?? '';

(function buildMoods() {
  const row = document.getElementById('archRow');
  if (!row) return;
  row.innerHTML = MOODS.map((m) => `
    <article class="arch${m.open ? ' is-open' : ''}">
      <div class="arch-frame">
        <img src="${m.image}" alt="" loading="lazy" decoding="async" style="object-position:${m.position}" />
        <svg class="arch-line" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><path d="${ARCH_PATH}" fill="none" stroke="var(--gold)" stroke-width="1" vector-effect="non-scaling-stroke" /></svg>
      </div>
      <div class="arch-cap">
        <h3>${m.name}</h3>
      </div>
    </article>`).join('');
})();

/* ---------------- scroll state ---------------- */
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { weaveDraw(); ticking = false; });
}
window.addEventListener('scroll', onScroll, { passive: true });
/* Floating navigation, section marker and scroll progress. */
(() => {
  const nav = $('.site-nav');
  const menu = $('.menu-btn', nav);
  const list = $('.nav-links', nav);
  const links = $$('.nav-links a', list);
  const indicator = document.createElement('span');
  indicator.className = 'nav-indicator';
  indicator.setAttribute('aria-hidden', 'true');
  list.prepend(indicator);
  const targets = links.map(link => document.getElementById(link.hash.slice(1)));
  function menuOpen(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('menu-open', open);
  }
  menu.addEventListener('click', () => menuOpen(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('keydown', event => { if (event.key === 'Escape') { menuOpen(false); menu.focus(); } });
  links.forEach(link => link.addEventListener('click', () => menuOpen(false)));
  /* The bar hides on the way down and returns the moment the page moves up.
     Downward travel has to add up before it hides, so a trackpad's one-pixel
     wobble cannot flicker it; upward travel of a single pixel brings it back. */
  const SHOW_AT_TOP = 90;   // inside the first screen the bar is always there
  const HIDE_AFTER = 8;     // px of sustained downward travel before it goes
  let lastY = window.scrollY, downTravel = 0, queued = false;
  const heroEl = document.getElementById('hero');
  const update = () => {
    queued = false;
    const y = Math.max(0, window.scrollY);
    /* Past the hero the bar sits over paper, where the dark glass pill reads
       as grey. Switch it to the cream treatment once its bottom edge clears
       the hero, and back the moment the hero is behind us again. */
    const heroBottom = heroEl ? heroEl.offsetTop + heroEl.offsetHeight : innerHeight;
    nav.classList.toggle('is-light', y + nav.offsetHeight > heroBottom);
    const dy = y - lastY;
    if (y <= SHOW_AT_TOP || dy < 0) {
      downTravel = 0;
      nav.classList.remove('nav-away');
    } else if (dy > 0) {
      downTravel += dy;
      if (downTravel >= HIDE_AFTER) nav.classList.add('nav-away');
    }
    lastY = y;
    nav.style.setProperty('--page-progress', `${100 * y / Math.max(1, document.documentElement.scrollHeight - innerHeight)}%`);
    let current = 0, closest = -Infinity;
    targets.forEach((target, i) => {
      const top = target?.getBoundingClientRect().top ?? Infinity;
      if (top <= 142 && top > closest) { current = i; closest = top; }
    });
    links.forEach((link, i) => {
      link.classList.toggle('is-on', i === current);
      if (i === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const bounds = links[current].getBoundingClientRect();
    const left = bounds.left - list.getBoundingClientRect().left;
    indicator.style.width = `${bounds.width}px`;
    indicator.style.transform = `translateX(${left}px)`;
    list.classList.toggle('indicator-on', bounds.width > 0);
  };
  window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, {passive: true});
  window.addEventListener('resize', update, {passive: true});
  document.fonts?.ready.then(update);
  update();
})();

// Repeat equal-length ribbons so they start full and loop without an empty lead-in.
$$('.ticker__track').forEach(track => {
  const first = document.createElement('span');
  first.className = 'ticker-set';
  first.append(...track.children);
  const second = first.cloneNode(true);
  second.setAttribute('aria-hidden','true');
  track.replaceChildren(first, second);
});

/* ---------------- reveals ---------------- */
$$('.weave-copy > *, .rack-head > *, .house-inner > *, .rack-note').forEach((el) => el.classList.add('rv'));
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { rootMargin: '-12% 0px -8% 0px' });
$$('.rv').forEach((el) => io.observe(el));

/* ---------------- the weave close-up ---------------- */
const weaveCanvas = $('#weaveCanvas');
const wctx = weaveCanvas.getContext('2d');

function sizeWeave() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const r = weaveCanvas.getBoundingClientRect();
  weaveCanvas.width = Math.max(1, Math.round(r.width * dpr));
  weaveCanvas.height = Math.max(1, Math.round(r.height * dpr));
  wctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function weaveProgress() {
  const sec = $('#weave');
  const r = sec.getBoundingClientRect();
  return clamp((window.innerHeight - r.top) / Math.max(1, window.innerHeight + r.height), 0, 1);
}

let wRaf = 0;
function weaveDraw() {
  if (wRaf) return;
  wRaf = requestAnimationFrame(() => { wRaf = 0; paintWeave(); });
}

function paintWeave() {
  const r = weaveCanvas.getBoundingClientRect();
  if (r.bottom < -100 || r.top > window.innerHeight + 100) return;
  const w = r.width, h = r.height;
  const p = weaveProgress();
  const zoom = 1 + p * 3.2;
  const base = 16;
  const step = base * zoom;
  const ctx = wctx;

  ctx.fillStyle = '#0a080d';
  ctx.fillRect(0, 0, w, h);

  // silk ground
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#1b0f22');
  g.addColorStop(0.45, '#2a1030');
  g.addColorStop(1, '#150a1c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const cols = Math.ceil(w / step) + 2;
  const rows = Math.ceil(h / step) + 2;
  const ox = (w - cols * step) / 2;
  const oy = (h - rows * step) / 2;
  const bandFrom = 0.66 + p * 0.12; // the zari band creeps up as you scroll
  const warpW = Math.max(2, step * 0.46);
  const weftH = Math.max(2, step * 0.40);

  // weft: continuous horizontal threads
  for (let j = 0; j < rows; j++) {
    const y = oy + j * step;
    const isBand = (y / h) > bandFrom;
    const shade = 0.5 + 0.5 * Math.sin(j * 1.3);
    const top = isBand ? [232, 198, 118] : [212, 58, 132];
    const bot = isBand ? [150, 112, 44] : [96, 26, 116];
    const grad = ctx.createLinearGradient(0, y - weftH / 2, 0, y + weftH / 2);
    grad.addColorStop(0, `rgb(${top.map((v) => Math.round(v * (0.82 + 0.22 * shade))).join(',')})`);
    grad.addColorStop(1, `rgb(${bot.map((v) => Math.round(v * (0.82 + 0.22 * shade))).join(',')})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, y - weftH / 2, w, weftH);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, y + weftH / 2 - Math.max(1, weftH * 0.14), w, Math.max(1, weftH * 0.14));
  }

  // warp: continuous vertical threads, drawn over the weft, with a shadow at each crossing
  for (let i = 0; i < cols; i++) {
    const x = ox + i * step;
    const shade = 0.5 + 0.5 * Math.sin(i * 0.7 + 1.2);
    const grad = ctx.createLinearGradient(x - warpW / 2, 0, x + warpW / 2, 0);
    grad.addColorStop(0, `rgb(${Math.round(58 + 30 * shade)},${Math.round(14 + 10 * shade)},${Math.round(64 + 26 * shade)})`);
    grad.addColorStop(0.35, `rgb(${Math.round(170 + 55 * shade)},${Math.round(36 + 22 * shade)},${Math.round(112 + 30 * shade)})`);
    grad.addColorStop(0.62, `rgb(${Math.round(196 + 50 * shade)},${Math.round(52 + 26 * shade)},${Math.round(134 + 30 * shade)})`);
    grad.addColorStop(1, `rgb(${Math.round(52 + 24 * shade)},${Math.round(12 + 8 * shade)},${Math.round(58 + 22 * shade)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(x - warpW / 2, 0, warpW, h);
    for (let j = 0; j < rows; j++) {
      const y = oy + j * step;
      if ((i + j) % 2 === 0) continue;
      ctx.fillStyle = 'rgba(0,0,0,0.30)';
      ctx.fillRect(x - warpW / 2, y - weftH / 2, warpW, weftH);
    }
  }

  // zari band with temple motifs
  const bandY = oy + Math.floor(rows * (bandFrom));
  ctx.save();
  const bg = ctx.createLinearGradient(0, bandY, 0, h);
  bg.addColorStop(0, 'rgba(201,162,74,0.10)');
  bg.addColorStop(0.2, 'rgba(201,162,74,0.34)');
  bg.addColorStop(1, 'rgba(242,220,164,0.20)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, bandY, w, h - bandY);
  ctx.strokeStyle = 'rgba(242,220,164,0.65)';
  ctx.lineWidth = Math.max(1, step * 0.06);
  const mstep = step * 2.2;
  for (let x = -mstep; x < w + mstep; x += mstep) {
    const s = mstep * 0.32;
    ctx.beginPath();
    ctx.moveTo(x, bandY + mstep * 0.55);
    ctx.lineTo(x + s, bandY + mstep * 0.55 - s);
    ctx.lineTo(x + s * 2, bandY + mstep * 0.55);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();

  // sheen across the whole cloth
  const sheen = ctx.createLinearGradient(0, 0, w, h * 0.7);
  sheen.addColorStop(0, 'rgba(255,255,255,0.06)');
  sheen.addColorStop(0.35, 'rgba(255,255,255,0.0)');
  sheen.addColorStop(0.62, 'rgba(255,255,255,0.05)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);
}

/* ---------------- boot ---------------- */
function layout() {
  sizeWeave();
  paintWeave();
}
window.addEventListener('resize', () => { clearTimeout(window.__rz); window.__rz = setTimeout(layout, 160); });
window.addEventListener('load', layout);
layout();
setTimeout(layout, 400);
