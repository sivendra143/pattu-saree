# Pixel diff — the harness the build is judged by

Fixed command, run from the repo root:

    python3 -m http.server 8899 &        # serve the site once
    node pixdiff/capture.mjs             # capture our sections at the reference's geometry
    python3 pixdiff/diff.py              # numbers + heat maps into pixdiff/out/

Needs `puppeteer-core` (already in the repo for `tools/capture.mjs`) and Python 3 with numpy and Pillow.

## What it does

1. **Capture.** For each section in `config.json`, it opens the site at 1920x`height` (the reference
   section's own height), device pixel ratio 1, waits for `document.fonts.ready` plus 2.6s of settle
   time, scrolls the section's top edge to the viewport top, and screenshots the viewport at 1:1.
2. **Align.** Hero aligns at the origin (both are the first section). Other sections align on the
   headline's densest ink row, because the reference screenshots are cropped mid-section and their
   own top edge is not the section's top edge. The shift is printed as `anchor dy`.
3. **Measure.** Two numbers per region, kept separate on purpose:
   - **colour %** — share of pixels whose worst channel differs by more than 24. What the eye sees.
     A palette change moves this on its own.
   - **shape %** — 1 − IoU of the two ink masks, where ink = pixel differs from *that image's own*
     background colour. Colour-invariant, so it measures geometry, type size and placement only.
4. **Offsets.** The ink bounding box of each region in ours minus the same box in the reference:
   `x +12` means ours sits 12px further right, `-22px wide` means our block is 22px narrower.
5. **Heat map.** White = pixel match, red = mismatch, near-black = large mismatch. Saved alone as
   `heat-*.png` and as a three-panel `diff-*.png` (reference | ours | heat).

## Editing it

`config.json` is the only file to touch: add sections with their reference image, our selector, the
anchor mode, the reference height, and named region boxes in reference pixels. Re-run the two commands.

## Known limits, so the numbers are read correctly

- The reference captures are 1886-1917px wide, not a uniform 1920. The harness compares at the
  narrower of the two and crops the right edge, so the left gutter stays aligned.
- Region boxes are the reference's boxes. Where our section puts different words in a different
  place (our lead sits under the headline, theirs sits top-right), a region can report
  `no ink in one side` — that is a layout difference, not a missing measurement.
- Where the two surfaces are inverted (white page vs near-black page) the colour map saturates
  everywhere and shape % is the informative number.
