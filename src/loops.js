import { LOOPS } from './config.js';

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const network = navigator.connection;
const capture = new URLSearchParams(location.search).has('capture');
const allowed = () => !capture && !document.hidden && !motion.matches
  && !network?.saveData && !['slow-2g', '2g', '3g'].includes(network?.effectiveType);
const active = [];
for (const slot of document.querySelectorAll('[data-motion-key]')) {
  const key = slot.dataset.motionKey;
  const config = LOOPS[key];
  if (!config?.poster) continue;
  if (key !== 'hero.motion') {
    const still = document.createElement('img');
    still.src = config.poster;
    still.alt = '';
    still.loading = 'lazy';
    still.decoding = 'async';
    still.className = 'loop-poster';
    slot.prepend(still);
  }
  if (!config.video) continue;
  const reel = {slot, config, visible: false, failed: false, pausedByViewer: false, video: null, button: null};
  active.push(reel);
}
function sync(reel) {
  const {slot, config} = reel;
  if (reel.button) reel.button.hidden = !allowed() || !reel.visible || reel.failed;
  if (!allowed() || !reel.visible || reel.failed || reel.pausedByViewer) {
    reel.video?.pause();
    slot.classList.remove('loop-playing');
    return;
  }
  if (!reel.video) {
    const video = document.createElement('video');
    video.className = 'loop-video';
    video.muted = video.defaultMuted = video.autoplay = video.loop = video.playsInline = true;
    video.preload = 'none';
    video.setAttribute('aria-hidden', 'true');
    video.poster = config.poster;
    video.addEventListener('playing', () => {
      if (allowed() && reel.visible) slot.classList.add('loop-playing');
    });
    for (const event of ['pause', 'waiting', 'stalled', 'error']) {
      video.addEventListener(event, () => slot.classList.remove('loop-playing'));
    }
    video.addEventListener('error', () => { reel.failed = true; sync(reel); });
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'loop-toggle';
    button.textContent = 'Pause motion';
    button.addEventListener('click', () => {
      reel.pausedByViewer = !reel.pausedByViewer;
      button.textContent = reel.pausedByViewer ? 'Play motion' : 'Pause motion';
      sync(reel);
    });
    slot.append(button);
    reel.button = button;
    slot.prepend(video);
    reel.video = video;
    video.src = config.video;
  }
  reel.video.play().catch(() => slot.classList.remove('loop-playing'));
}
if (active.length && 'IntersectionObserver' in window) {
  const lookup = new Map(active.map(r => [r.slot,r]));
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const reel = lookup.get(entry.target);
      reel.visible = entry.intersectionRatio > 0.25;
      sync(reel);
    }
  }, {threshold: 0.25});
  const refresh = () => active.forEach(sync);
  document.addEventListener('visibilitychange', refresh);
  motion.addEventListener('change', refresh);
  network?.addEventListener('change', refresh);
  const start = () => active.forEach(r => observer.observe(r.slot));
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, {once: true});
}
