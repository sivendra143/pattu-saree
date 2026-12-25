/* ---------------------------------------------------------------------------
   PATTU — the hero photograph.

   This is the one place to swap the hero image. Point `image` and `imageSmall`
   at your own shop photograph (a portrait or 2:3 frame works best), and set
   `position` / `positionPhone` to the point you want kept in frame. Nothing
   else in the build needs to change.
--------------------------------------------------------------------------- */

export const HERO = {
  slot: 'hero.main',                          // photography-lane key
  slotSmall: 'hero.phone',
  image: './assets/hero-shop.jpg',            // 2400 x 1600, landscape
  imageSmall: './assets/hero-shop-900.jpg',   // 900 x 1350 portrait, served to phones
  position: '58% 42%',                        // desktop focal point  (x y)
  positionPhone: '58% 34%',                   // phone focal point    (x y)
  alt: 'Mannequins dressed in silk saris outside a saree shop, with bolts of fabric stacked behind them.',
  credit: 'Photograph: Pexels 4427652 (Pexels licence, free to use). Placeholder stock, not the shop\'s own photography; the people shown do not endorse the shop.'
};

/* ---------------------------------------------------------------------------
   Six Moods — one entry per arch, in reading order.
   Swap any arch's photograph by changing its `image` (and `position`).
--------------------------------------------------------------------------- */

export const MOODS = [
  { slot: 'mood.1', name: 'Kanchipuram icons', note: 'Three-ply silk · temple border', image: './assets/moods/p28943474.jpg', position: '50% 30%', open: true },
  { slot: 'mood.2', name: 'Zari signatures',   note: 'Gold on rose · heavy pallu',     image: './assets/moods/p41243502.jpg', position: '50% 26%', open: false },
  { slot: 'mood.3', name: 'Banarasi heirlooms',note: 'Kadhwa brocade · silver buta',   image: './assets/moods/p28517477.jpg', position: '50% 28%', open: false },
  { slot: 'mood.4', name: 'Festive radiance',  note: 'Emerald · gold selvedge',        image: './assets/moods/p33729211.jpg', position: '52% 24%', open: false },
  { slot: 'mood.5', name: 'Bridal elan',       note: 'Crimson · real zari',            image: './assets/moods/p5704311.jpg',  position: '50% 24%', open: false },
  { slot: 'mood.6', name: 'Wedding edit',      note: 'Rose silk · fine gold line',     image: './assets/moods/p35108820.jpg', position: '50% 26%', open: false }
];
