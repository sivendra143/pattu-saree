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
