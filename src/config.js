/* ---------------------------------------------------------------------------
   PATTU — the hero photograph.

   This is the one place to swap the hero image. Point `image` and `imageSmall`
   at your own shop photograph (a portrait or 2:3 frame works best), and set
   `position` / `positionPhone` to the point you want kept in frame. Nothing
   else in the build needs to change.
--------------------------------------------------------------------------- */

export const HERO = {
  image: './assets/hero-shop.jpg',            // 1600 x 2400
  imageSmall: './assets/hero-shop-900.jpg',   // 900 x 1350, served to phones
  position: '46% 46%',                        // desktop focal point  (x y)
  positionPhone: '52% 42%',                   // phone focal point    (x y)
  alt: 'A Kanchipuram silk shop: shelves stacked with folded sarees and bolts of colour, a lit aisle running back into the store.',
  credit: 'Photograph: Pew Nguyen / Pexels (free licence). Placeholder — swap for your own shop photography.'
};

/* ---------------------------------------------------------------------------
   Six Moods — one entry per arch, in reading order.
   Swap any arch's photograph by changing its `image` (and `position`).
--------------------------------------------------------------------------- */

export const MOODS = [
  {
    name: 'Kanchipuram',
    note: 'Three-ply silk · temple border',
    image: './assets/moods/10317113.jpg',
    position: '50% 50%',
    open: false
  },
  {
    name: 'Banarasi',
    note: 'Kadhwa brocade · gold buta',
    image: './assets/moods/38890438.jpg',
    position: '50% 55%',
    open: false
  },
  {
    name: 'Bridal red',
    note: 'Crimson ground · heavy zari pallu',
    image: './assets/moods/5439054.jpg',
    position: '50% 50%',
    open: false
  },
  {
    name: 'Temple green',
    note: 'Peacock zari · korvai border',
    image: './assets/moods/6167463.jpg',
    position: '50% 50%',
    open: false
  },
  {
    name: 'Gold tissue',
    note: 'Tissue silk · real zari',
    image: './assets/moods/5447529.jpg',
    position: '50% 50%',
    open: false
  },
  {
    name: 'The Muse',
    note: 'Silk, worn',
    image: './assets/moods/28943474.jpg',
    position: '50% 38%',
    open: true
  }
];
