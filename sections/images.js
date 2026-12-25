/* Photo slots.
   Every placeholder in these sections is a slot. A slot is any element with
   data-img-key="<key>". If SAREE_IMAGES has a URL for that key, the slot gets an
   <img> laid over it (object-fit: cover) and data-img-loaded="1"; if not, the
   CSS/SVG placeholder stays exactly as it is. No rebuild needed either way.

   Fill it by dropping a config before this script loads, or by calling
   SAREE_IMAGES.set({...}) at any time:

     <script>window.SAREE_IMAGES = { "rack.saree.1": "/img/rack/01.jpg" };</script>
     <script src="../images.js"></script>

   or, after load:
     SAREE_IMAGES.set({ "look.figure.hero": "/img/look/hero.jpg" });

   Keys are listed in sections/IMAGE-KEYS.md. */
(function () {
  var cfg = window.SAREE_IMAGES || {};

  function paint(el) {
    var key = el.getAttribute('data-img-key');
    var url = cfg[key];
    if (!url) { return; }
    var img = el.querySelector(':scope > img[data-slot-img]');
    if (!img) {
      img = document.createElement('img');
      img.setAttribute('data-slot-img', '');
      img.alt = el.getAttribute('aria-label') || '';
      img.style.position = 'absolute';
      img.style.inset = '0';
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'cover';
      if (getComputedStyle(el).position === 'static') { el.style.position = 'relative'; }
      el.appendChild(img);
    }
    img.src = url;
    el.setAttribute('data-img-loaded', '1');
  }

  function paintAll() {
    var slots = document.querySelectorAll('[data-img-key]');
    for (var i = 0; i < slots.length; i++) { paint(slots[i]); }
  }

  cfg.set = function (map) {
    for (var k in map) { if (Object.prototype.hasOwnProperty.call(map, k)) { cfg[k] = map[k]; } }
    paintAll();
  };
  window.SAREE_IMAGES = cfg;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', paintAll);
  } else {
    paintAll();
  }
})();
