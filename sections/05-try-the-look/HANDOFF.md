# 05 Try the Look — drop-in note

Matching reference screenshot: `ref/aruvi/04-try-the-look.jpg` (aruvi-saree, 1920x1080).
Reference copy in repo: `screenshots/04-try-the-look.jpg`.
(Our section numbering calls this 05; the reference file is 04.)

## What this is
One `<section class="look">` plus its ticker. All CSS inline; only dependency is
`../tokens.css` (and through it `../fonts/inter-tight-latin.woff2`).

## Rows it lands on, measured against the reference at 1920x1080
| element | y | x |
|---|---|---|
| eyebrow / H2 / lead | 56 / 87-161 / 177-195 | left 61 |
| figure stack | 40-950 | 0-1113 |
| product column | 44-895 | 1202-1859 |
| saree + blouse images | 44-279 / 96-298 | |
| choker / jhumka / bangles | bottom-aligned at 610 | |
| ottiyanam image | 752-833 | |
| price + CTA + save | 885-987 | right 61 |
| pager | 953-993 | centred in the left 56% |
| ticker | 1019-1080 (61px) | |

The grid is a 12-column grid; each card sets its own `--ih` image height to match the
reference's box, and the row bottom-aligns them. Change the photo, keep the height.

## Data to replace
- Six `<li class="card">`: `--c1`/`--c2` (placeholder tones), name, price, `--ih`.
  The maroon CTA, the total (50,400) and the struck total (56,000) sit in `.look__buy`.
- Pager: look name + "4 of 8" in `.look__name`.

## Placeholders to swap for photography
- `.look__fig` figures are inline SVG silhouettes (`.look__cap` says "placeholder drape").
  Swap each `<svg>` for the model cut-out; the stack is five figures at
  left 9 / 23 / 56 / 84 / 95 percent of the stage, heights 34 / 50 / 84 / 48 / 44 percent,
  with `--far` and `--mid` blurred (9px / 5px) to fake depth of field.
- `.card__img` is a colour block with a fold gradient and the word PHOTO.

## Known gaps
- The figures carry no cloth behaviour; in the reference the hero's pallu moves.
- Product images are flat colour, so the right column reads as swatches until photography.
