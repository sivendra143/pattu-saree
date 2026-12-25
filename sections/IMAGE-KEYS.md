# Photo slots and their keys

Every placeholder in these sections is a slot: an element with `data-img-key="<key>"`.
`sections/images.js` paints any slot whose key has a URL; with no URL the CSS/SVG
placeholder stays exactly as it is. A photo drops in with no rebuild.

Fill it either before the script loads:

    <script>window.SAREE_IMAGES = { "rack.saree.1": "/img/rack/01.jpg" };</script>
    <script src="../images.js"></script>

or at any time after:

    SAREE_IMAGES.set({ "look.figure.hero": "/img/look/hero.jpg" });

Images are laid over the slot with `object-fit: cover`, so supply roughly the aspect of
the slot box below. `data-img-loaded="1"` appears on a slot once it has a photo.

## 08 The Rack — `sections/08-the-rack/`
| key | slot | box at 1920x1080 |
|---|---|---|
| `rack.saree.1` … `rack.saree.10` | each `.hanger__cloth`, left to right on the rail | 223 x 562, portrait |
The same ten keys are used by the mirrored row, so a photo also appears in the floor reflection.

## 05 Try the Look — `sections/05-try-the-look/`
| key | slot | box at 1920x1080 |
|---|---|---|
| `look.figure.hero` | the sharp centre model | 352 x 800, full length portrait, cut out |
| `look.figure.left` | blurred model, left of hero | 250 x 470 |
| `look.figure.right` | blurred model, right of hero | 250 x 450 |
| `look.figure.left-far` | blurred, far left | 200 x 320 |
| `look.figure.right-far` | blurred, far right | 200 x 300 |
| `look.product.saree` | Turquoise Kanjivaram with Fish Pallu | 262 x 235 |
| `look.product.blouse` | Coral Rose Silk Blouse | 262 x 202 |
| `look.product.choker` | Coral and Pearl Choker | 198 x 141 |
| `look.product.jhumka` | Coral Jhumka Pair | 198 x 154 |
| `look.product.bangles` | Gold and Turquoise Bangles | 198 x 208 |
| `look.product.ottiyanam` | Conch Shell Ottiyanam | 340 x 81, wide |
The blurred figures are blurred by CSS (9px far, 5px mid); supply a sharp cut-out and the
blur stays. The hero is not blurred.

## 04 Six Moods — `sections/04-six-moods/`
| key | slot | box at 1920x1080 |
|---|---|---|
| `mood.1` … `mood.6` | the six arch scenes, left to right | 205 x 470 each, portrait, seen only when an arch is open |
Mood order: 1 Wedding Edit, 2 Kanchipuram Icons, 3 Everyday Silks, 4 Festive Reds,
5 Pastel Garden, 6 Heirloom Gold.

## 14 Footer — `sections/14-footer/`
| key | slot | box at 1920x1080 |
|---|---|---|
| `brand.wordmark` | the house mark, top of the footer | 2100 x 508, transparent PNG or SVG, gold on nothing |
| `footer.silk` | the red Kanjivaram ground behind the whole footer | 1920 x 1080, landscape, dark enough for white type |
| `footer.zari` | the gold zari border along the bottom | 1920 x 167, landscape, repeating motif |

## Not built yet, keys reserved
| section | keys |
|---|---|
| 10 Silk in motion | `motion.film.poster`, `motion.reel.1` … `motion.reel.4` |
| 11 Bridal Collection | `bridal.hero`, `bridal.piece.1` … `bridal.piece.3` |
| 12 The Loom | `loom.stage`, `loom.finished` |
| 07 Find your forever saree | `forever.hero` |
| Hero (build agent's) | not named here; the hero section owns its own keys |
