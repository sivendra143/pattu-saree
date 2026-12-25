# 08 The Rack — drop-in note

Matching reference screenshot: `ref/aruvi/08-the-rack.jpg` (aruvi-saree, 1920x1080).
Reference copy in repo: `screenshots/08-the-rack.jpg`.

## What this is
A self-contained section: one `<section class="rack">` plus its ticker band, all CSS in
`<style>` at the top of `index.html`. Only external dependency is `../tokens.css`
(and through it `../fonts/inter-tight-latin.woff2`).

## How to drop it in
1. Copy `sections/08-the-rack/` into the repo next to the other sections.
2. Paste the `<section class="rack">` and the `.ticker` block where the rack belongs.
3. Move the `<style>` contents into the section's stylesheet (or keep it inline; the
   class names are all prefixed `rack__` / `hanger` / `chip` / `ticker`).
4. Nothing in it collides with the hero: no ids, no global selectors beyond
   `html,body` and `*` box-sizing, which can be dropped if the repo already sets them.

## Rows it lands on, measured against the reference at 1920x1080
| element | y |
|---|---|
| eyebrow | 50–73 |
| H2 (93px, line-height 1.0) | 79–172 |
| lead | 182–214 |
| brass rail | 225–233 |
| silk hems | ~820 |
| filter row | 952–998 |
| ticker band | 1023–1080 (57px) |

The section is `height:100vh` with the bands absolutely anchored, so these rows hold at
any width above 760px. If the page around it has a fixed header, offset `top` by the
header height rather than adding padding.

## Data to replace
- Ten `.hanger` figures carry `--c`, `--b`, `--rot`, `--sc`, `--dy` in a style attribute.
  These become the real saree photo, border colour, hang angle, scale and vertical offset.
- Filter chips: label + count in each `.chip`, `chip--on` marks the active one.
- Ticker strings: six `<span>`s.

## Placeholders to swap for photography
- `.hanger__cloth` is CSS cloth (fold gradient + optional plaid via `.hanger--plaid`).
  Replace with the saree cut-out at `height:var(--cloth-h)` and the same
  `clip-path` trapezoid, or drop the clip-path once the cut-out carries its own edge.
- `.hanger__wood` / `.hanger__hook` are CSS hanger shapes; swap for the hanger asset.
- `.rack__row--refl` is a mirrored duplicate of the row at 30% opacity, 1.5px blur.
  With real photography this can stay as is, or be replaced by the photo's own reflection.

## Known gaps
- No real cloth behaviour yet: hover tilts the silk 1.6deg. The reference's silks sway.
- Plaid is on four of ten; the rest are plain fold gradients.
