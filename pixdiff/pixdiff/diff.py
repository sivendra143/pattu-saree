"""Pixel diff: reference section vs ours. Fixed command: python3 pixdiff/diff.py

Two numbers per region, deliberately separate:

  colour %    raw pixel mismatch (any channel differs by more than TOL). This is
              what the eye sees. A palette change moves this on its own.
  shape %     1 - IoU of the two ink masks, where ink = pixel differs from that
              image's own background colour. Colour-invariant, so it measures
              geometry, type size and placement only.

Offsets are the ink bounding box of the region in ours minus the same box in the
reference, in px, so "x +12" means ours sits 12px further right.
"""
import json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
CFG = json.load(open(os.path.join(HERE, 'config.json')))
OUT = os.path.join(HERE, 'out')
REFROOT = CFG['refRoot']
TOL = 24          # per-channel delta that counts as a mismatched pixel
INK_TOL = 30      # distance from the background that counts as ink


def load(p):
    return np.asarray(Image.open(p).convert('RGB')).astype(np.int16)


def bg_colour(a):
    """Modal colour of the image, quantised to 8 levels so photos still vote."""
    q = (a // 8).reshape(-1, 3)
    vals, counts = np.unique(q, axis=0, return_counts=True)
    c = vals[counts.argmax()] * 8 + 4
    return c.astype(np.int16)


def ink_mask(a, bg):
    d = np.abs(a - bg[None, None, :]).max(2)
    return d > INK_TOL


def bbox(mask):
    r = np.where(mask.sum(1) > 0)[0]
    c = np.where(mask.sum(0) > 0)[0]
    if not len(r) or not len(c):
        return None
    return int(c.min()), int(r.min()), int(c.max()), int(r.max())


def headline_row(a, bg):
    """Row with the most ink in the upper-left area: the headline's dense band.
    Starts below row 20 so a 1px rule or a stray border at the image top does
    not win the argmax."""
    m = ink_mask(a, bg)
    h, w = m.shape
    band = m[20: int(h * 0.45), : int(w * 0.75)]
    counts = band.sum(1)
    return int(counts.argmax()) + 20


def heat(diff, h, w):
    """White = pixel match, red = mismatch, near-black = large mismatch."""
    d = np.clip(diff / 140.0, 0, 1)
    fade = 1 - 0.82 * d
    r = 255 * fade
    g = 255 * fade * (1 - d)
    b = 255 * fade * (1 - d)
    return np.stack([r, g, b], 2).astype(np.uint8)


rows = []
for s in CFG['sections']:
    ref_path = os.path.join(REFROOT, s['ref'])
    ref = load(ref_path)
    for vp in CFG['viewports']:
        ours_path = os.path.join(OUT, f"ours-{s['id']}-{vp['tag']}.png")
        if not os.path.exists(ours_path):
            print(f"MISSING {ours_path}")
            continue
        ours = load(ours_path)

        W = min(ref.shape[1], ours.shape[1])
        ref = ref[:, :W]
        ours = ours[:, :W]
        bgR, bgO = bg_colour(ref), bg_colour(ours)

        # --- align
        if s['anchor'] == 'headline':
            dy = headline_row(ref, bgR) - headline_row(ours, bgO)
            shift = np.zeros_like(ours)
            H = ours.shape[0]
            if dy >= 0:
                shift[dy:min(H, H + dy)] = ours[0:max(0, H - dy)]
            else:
                shift[0:H + dy] = ours[-dy:H]
            ours = shift
            ref = ref[:H]
        H = min(ref.shape[0], ours.shape[0])
        ref, ours = ref[:H], ours[:H]
        dy = 0 if s['anchor'] == 'origin' else dy

        # --- whole-section metrics over the rows that exist in both
        diff = np.abs(ref - ours).max(2)
        valid = np.ones_like(diff, bool)
        if dy < 0:
            valid[H + dy:, :] = False
        elif dy > 0:
            valid[:dy, :] = False
        colour_mis = float((diff[valid] > TOL).mean() * 100)
        mR, mO = ink_mask(ref, bgR), ink_mask(ours, bgO)
        inter = np.logical_and(mR & valid, mO & valid).sum()
        union = np.logical_or(mR & valid, mO & valid).sum() or 1
        shape_mis = float((1 - inter / union) * 100)
        leftR = int(np.where(mR.any(0))[0].min()) if mR.any() else -1
        leftO = int(np.where(mO.any(0))[0].min()) if mO.any() else -1

        sec = dict(section=s['name'], width=W, height=H, shift_y=dy,
                   colour_pct=round(colour_mis, 1), shape_pct=round(shape_mis, 1),
                   left_ink_ref=leftR, left_ink_ours=leftO, regions=[])

        for name, (x0, y0, x1, y1) in s['regions'].items():
            x1, y1 = min(x1, W), min(y1, H)
            if x1 <= x0 or y1 <= y0:
                continue
            d = diff[y0:y1, x0:x1]
            c = float((d > TOL).mean() * 100)
            aR, aO = mR[y0:y1, x0:x1], mO[y0:y1, x0:x1]
            i = np.logical_and(aR, aO).sum()
            u = np.logical_or(aR, aO).sum() or 1
            sh = float((1 - i / u) * 100)
            bR, bO = bbox(aR), bbox(aO)
            off = None
            if bR and bO:
                off = dict(dx=int(bO[0] - bR[0]), dy=int(bO[1] - bR[1]),
                           dw=int((bO[2] - bO[0]) - (bR[2] - bR[0])),
                           dh=int((bO[3] - bO[1]) - (bR[3] - bR[1])))
            sec['regions'].append(dict(region=name, colour_pct=round(c, 1), shape_pct=round(sh, 1), offset=off))
        rows.append(sec)

        # --- images: reference | ours | heat
        hm = heat(diff, H, W)
        gap = np.full((H, 12, 3), 255, np.uint8)
        strip = np.concatenate([ref.astype(np.uint8), gap, ours.astype(np.uint8), gap, hm], 1)
        Image.fromarray(strip).save(os.path.join(OUT, f"diff-{s['id']}-{vp['tag']}.png"))
        Image.fromarray(hm).save(os.path.join(OUT, f"heat-{s['id']}-{vp['tag']}.png"))

json.dump(rows, open(os.path.join(OUT, 'report.json'), 'w'), indent=1)

# --- table
print(f"{'section':12}{'region':14}{'colour%':>9}{'shape%':>9}   biggest offset (ours - reference)")
print('-' * 92)
for sec in rows:
    print(f"{sec['section']:12}{'WHOLE':14}{sec['colour_pct']:9.1f}{sec['shape_pct']:9.1f}   {sec['width']}x{sec['height']} anchor dy={sec['shift_y']:+d}  left ink ref {sec['left_ink_ref']} vs ours {sec['left_ink_ours']}")
    for r in sec['regions']:
        o = r['offset']
        if o:
            bits = []
            if abs(o['dx']) >= 2: bits.append(f"x {o['dx']:+d}px")
            if abs(o['dy']) >= 2: bits.append(f"y {o['dy']:+d}px")
            if abs(o['dw']) >= 2: bits.append(f"{o['dw']:+d}px wide")
            if abs(o['dh']) >= 2: bits.append(f"{o['dh']:+d}px tall")
            off = ', '.join(bits) if bits else 'within 2px'
        else:
            off = 'no ink in one side'
        print(f"{'':12}{r['region']:14}{r['colour_pct']:9.1f}{r['shape_pct']:9.1f}   {off}")
    print()
