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
  const update = () => {
    queued = false;
    const y = Math.max(0, window.scrollY);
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

if (document.getElementById('rail')) {
  /* ---------------- the rack ---------------- */
  const SILKS = [
    { key: 'magenta', name: 'Magenta shot', detail: 'Pure zari · temple border', a: '#b3236b', b: '#3f155e' },
    { key: 'oxblood', name: 'Oxblood', detail: 'Half-fine zari · rudraksha border', a: '#8d1229', b: '#34070f' },
    { key: 'peacock', name: 'Peacock', detail: 'Annam butta · gold selvedge', a: '#0f6474', b: '#072a35' },
    { key: 'kumkum', name: 'Kumkum', detail: 'Korvai border · checks body', a: '#cf4a2b', b: '#5f160f' },
    { key: 'indigo', name: 'Indigo', detail: 'Checked body · gold tissue pallu', a: '#2a3577', b: '#0d1230' },
    { key: 'sandal', name: 'Sandal', detail: 'Tissue pallu · gold border', a: '#c2914f', b: '#60401f' },
  ];

  function paintCard(cv, silk) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = cv.getBoundingClientRect();
    const w = Math.max(1, r.width), h = Math.max(1, r.height);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // ground
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, silk.a);
    g.addColorStop(0.5, silk.b);
    g.addColorStop(1, silk.a);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // folds
    const folds = 9;
    for (let i = 0; i < folds; i++) {
      const x = (i / folds) * w;
      const fw = w / folds;
      const fg = ctx.createLinearGradient(x, 0, x + fw, 0);
      fg.addColorStop(0, 'rgba(0,0,0,0.30)');
      fg.addColorStop(0.35, 'rgba(255,255,255,0.10)');
      fg.addColorStop(0.6, 'rgba(255,255,255,0.02)');
      fg.addColorStop(1, 'rgba(0,0,0,0.26)');
      ctx.fillStyle = fg;
      ctx.fillRect(x, 0, fw, h);
    }

    // butta
    ctx.fillStyle = 'rgba(233, 199, 122, 0.85)';
    const cols = 4, rows = 7;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = (i + 0.5 + (j % 2) * 0.5) * (w / cols);
        const y = (j + 0.6) * (h / (rows + 1));
        const s = Math.min(w, h) * 0.017;
        ctx.beginPath();
        ctx.moveTo(x, y - s * 1.5);
        ctx.lineTo(x + s, y);
        ctx.lineTo(x, y + s * 1.5);
        ctx.lineTo(x - s, y);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, y, s * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,246,220,0.9)';
        ctx.fill();
        ctx.fillStyle = 'rgba(233, 199, 122, 0.85)';
      }
    }

    // zari border
    const bh = h * 0.17;
    const bg = ctx.createLinearGradient(0, h - bh, 0, h);
    bg.addColorStop(0, '#8c6a26');
    bg.addColorStop(0.25, '#d9b45f');
    bg.addColorStop(0.55, '#f4e0a8');
    bg.addColorStop(0.8, '#c79f47');
    bg.addColorStop(1, '#7c5a1d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, h - bh, w, bh);

    // motifs in the border
    ctx.strokeStyle = 'rgba(88, 60, 12, 0.55)';
    ctx.lineWidth = Math.max(1, w * 0.006);
    const ms = w * 0.13;
    for (let x = ms * 0.4; x < w; x += ms) {
      ctx.beginPath();
      ctx.moveTo(x, h - bh * 0.18);
      ctx.lineTo(x + ms * 0.34, h - bh * 0.72);
      ctx.lineTo(x + ms * 0.68, h - bh * 0.18);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + ms * 0.34, h - bh * 0.84, ms * 0.06, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,250,235,0.9)';
      ctx.fill();
    }
    // border rails
    ctx.fillStyle = 'rgba(255,250,235,0.55)';
    ctx.fillRect(0, h - bh + bh * 0.08, w, Math.max(1, h * 0.002));
    ctx.fillRect(0, h - bh * 0.1, w, Math.max(1, h * 0.002));

    // selvedges
    const sg = ctx.createLinearGradient(0, 0, w * 0.06, 0);
    sg.addColorStop(0, 'rgba(201,162,74,0.55)');
    sg.addColorStop(1, 'rgba(201,162,74,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, w * 0.06, h);
    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, w * 0.06, h);
    ctx.restore();

    // vignette
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.4, h * 0.2, w * 0.5, h * 0.5, h * 0.85);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }

  const rail = $('#rail');
  if (!rail) { /* the new rack section replaces the drawn rail */ }
  SILKS.forEach((s) => {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-cloth"><canvas aria-label="${s.name} saree, drawn cloth"></canvas></div>
      <div class="card-meta"><h3>${s.name}</h3><p>${s.detail}</p></div>`;
    rail.appendChild(card);
  });

  function paintRack() {
    $$('.card').forEach((card, i) => {
      const cv = card.querySelector('canvas');
      paintCard(cv, SILKS[i]);
    });
  }

  /* drag the rail */
  let dragging = false, startX = 0, startLeft = 0, moved = 0;
  rail.addEventListener('pointerdown', (e) => {
    dragging = true; moved = 0;
    startX = e.clientX; startLeft = rail.scrollLeft;
    rail.classList.add('is-dragging');
    rail.setPointerCapture?.(e.pointerId);
  });
  rail.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    rail.scrollLeft = startLeft - dx;
  });
  const endDrag = () => { dragging = false; rail.classList.remove('is-dragging'); };
  rail.addEventListener('pointerup', endDrag);
  rail.addEventListener('pointerleave', endDrag);
  rail.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { rail.scrollBy({ left: 320, behavior: 'smooth' }); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { rail.scrollBy({ left: -320, behavior: 'smooth' }); e.preventDefault(); }
  });

  /* rail fades only where there is more to see */
  const fadeL = $('.rail-fade-l');
  const fadeR = $('.rail-fade-r');
  function updateFades() {
    const max = rail.scrollWidth - rail.clientWidth;
    fadeL.style.opacity = rail.scrollLeft > 8 ? '1' : '0';
    fadeR.style.opacity = rail.scrollLeft < max - 8 ? '1' : '0';
  }
  rail.addEventListener('scroll', updateFades, { passive: true });
  window.addEventListener('resize', updateFades);

}
/* ---------------- boot ---------------- */
function layout() {
  sizeWeave();
  paintWeave();
  if (document.getElementById('rail')) { paintRack(); updateFades(); }
}
window.addEventListener('resize', () => { clearTimeout(window.__rz); window.__rz = setTimeout(layout, 160); });
window.addEventListener('load', layout);
layout();
setTimeout(layout, 400);
