# 11 The Bridal Collection — drop-in note

Matching reference screenshot: `ref/aruvi/11-bridal.jpg` (1920x1080).
Reference copy in repo: `screenshots/11-bridal.jpg`.

## What this is
One `<section class="bridal">` plus its ticker. Full-bleed dark section. Dependencies:
`../tokens.css` and `../images.js`.

## Rows it lands on, measured against the reference at 1920x1080
| element | y | x |
|---|---|---|
| eyebrow | 120-135 | left 40 |
| H2 (two lines, 94px) | 173-360 | left 40 |
| lead (two lines) | 425-475 | left 40, 420 wide |
| lamp dots + count | 528-545 | left 40 |
| piece name (two lines) | 205-320 | 1383-1760 |
| meta / price | 350 / 400 | same column |
| Add to bag + heart | 450-505 | same column |
| ticker | 1019-1080 (61px) | |

## Data to replace
- Copy block: eyebrow, H2 ("Collection." in the gradient span), lead, lamp count.
- Piece block: name, meta, price, and the button labels.
- The seven `.lamp` spans: add `lamp--on` to light one.

## Photo slots
`bridal.hero` on `.bridal__bg`, 1920x1080. The reference is a photograph of a bride under a
marigold arch in a lamp-lit temple corridor; the placeholder is a warm dark gradient with the
lamp glow, and a scrim (`.bridal__bg::after`) keeps the left and right text legible. If the
photo is bright at the edges, darken that scrim rather than the photo.

## Known gaps
- No interaction on the lamps yet; the reference lights one as you touch it.
- The section is a still: no falling petals, no flame movement.
