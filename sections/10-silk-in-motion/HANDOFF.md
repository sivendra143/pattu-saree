# 10 Silk in motion — drop-in note

Matching reference screenshot: `ref/aruvi/10-silk-in-motion.jpg` (1920x1080).
Reference copy in repo: `screenshots/10-silk-in-motion.jpg`.

## What this is
One `<section class="motion">` plus its ticker. All CSS inline; dependencies are
`../tokens.css` and `../images.js`.

## Rows and columns it lands on, measured against the reference at 1920x1080
| element | y | x |
|---|---|---|
| eyebrow / H2 | 74 / 120-205 | left 40 |
| lead paragraph | 60-108 | right block ending at 1880 |
| prev / pause / next | 141-185 | 1719 / 1775 / 1831 |
| reel row | 200-905 | full bleed, bleeds off both edges |
| centre reel (active) | 263-902 | 752-1114 |
| side reels | 293-886, 282-889, 336-886 | 393-716, 1152-1466, 1531-1773 |
| ticker | 1019-1080 (61px) | |

The row is a fan: six `article.reel` placed at left 12 / 29 / 48.6 / 68 / 86 / 99.5 percent,
each with its own width, height, rotation (-4 to +5 degrees) and vertical offset. The sixth
is a sliver at the right edge, as in the reference. `reel--on` marks the active card: it is
larger, has the play button, and its progress bar fills gold.

## Data to replace
- Six reels: label, duration, category, title, place, and the placeholder tones `--c1/--c2`.
- Header: eyebrow, H2 (last clause in the gradient span), lead paragraph.
- The three controls are buttons with no handlers; wire them to the reel state.

## Photo slots (see sections/IMAGE-KEYS.md)
`motion.reel.1` … `motion.reel.6`, one per `.reel__media`, 300-363 x 540-639 portrait.
The shade, top row, meta block and progress bar sit over the photo.

## Known gaps
- No video: the reels are stills until a source is wired, and the play button is inert.
- The header controls do not move the fan yet.
