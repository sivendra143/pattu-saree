# PATTU — a saree house page, in real time

A one-page saree brand site where the hero is real cloth, not video: a verlet
mass-spring pallu simulated in the browser, rendered with three.js and a
procedural silk + zari shader.

Live: https://sivendra143.github.io/pattu-saree/

## Why it is built this way

The old 3D demo (aura-gt) played a frame sequence from a third-party AI video
tool: a watermark baked into 574 frames, and it broke on phones. This build
throws the frame sequence away.

- **The cloth is simulated, not filmed.** 46 x 62 particles (30 x 40 on
  phones), structural + shear + bend constraints, a pointer that pushes the
  sheet, and a shape-memory pull back to the rest drape so it never collapses.
- **Everything you see is drawn in the shader.** Shot-silk two-tone, warp and
  weft micro structure, butta motifs, the zari band with gopram peaks, the
  selvedge. No images, so it stays sharp at any zoom and costs no bytes.
- **No 3D model files.** Nothing to download, nothing to license.

## Files

| Path | What it is |
|---|---|
| `index.html` | The page: hero, the weave, the rack, the house |
| `src/cloth.js` | Cloth simulation + silk/zari shader |
| `src/main.js` | Weave close-up, rack cards, interactions |
| `src/style.css` | Design system and layout |
| `src/fonts.css`, `fonts/` | Cormorant Garamond + Jost, self-hosted |
| `vendor/three.module.min.js` | three.js r170, self-hosted |
| `tools/capture.mjs` | Screenshot harness (1600x900 and 390x844) |

## Run it

```
python3 -m http.server 8899
# open http://localhost:8899/index.html
```

`?capture=1` keeps the WebGL drawing buffer so headless screenshots are not
blank. It is the only difference in the render path.

## What is a placeholder

- The brand name **PATTU** (a working title; the real name goes in the
  wordmark and the title tag).
- All photography: there is none. The rack cards are drawn cloth, not product
  shots. Real saree photography (or a model shoot) is needed for the rack and
  for the pallu reference.
- Prices, stock, contact details, and the shop link.

## Build rounds

1. **Structure** — layout, type, spacing, no animation. Done.
2. **Motion** — cloth simulation, pointer drag, scroll-driven weave, reveals. Done.
3. **Polish** — in progress: drape poses per silk, a second cloth state for the
   rack, fold-level shadow detail, a slower settling wind.

## Build loop

`tools/deploy.sh "commit message" [section ...]` commits, pushes with the vault
token, waits for Pages, shoots the live page at 1600x900 and 390x844, and writes
side-by-side comparisons (reference left, ours right) into `screens/`.

Reference screenshots live at `/workspace/ref/noolam/*.png` and
`/workspace/ref/aruvi/*.jpg`; the reference prompt list is
`/workspace/ref/docs/noolam-PROMPTS.md`.

The hero image `assets/hero-silk.jpg` is rendered from the cloth engine:
`tools/heroshot.mjs` (fill mode, 2560x1440). Re-run it only if the shader changes.
