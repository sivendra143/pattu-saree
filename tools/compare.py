import sys
from PIL import Image, ImageDraw, ImageFont

W, H = 1600, 900
def panel(img, w, h, bg=(12, 8, 10)):
    img = img.convert('RGB')
    s = min(w / img.width, h / img.height)
    r = img.resize((max(1,int(img.width*s)), max(1,int(img.height*s))), Image.LANCZOS)
    out = Image.new('RGB', (w, h), bg)
    out.paste(r, ((w - r.width)//2, (h - r.height)//2))
    return out

def label(im, text, x, y):
    d = ImageDraw.Draw(im)
    try:
        f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
    except Exception:
        f = ImageFont.load_default()
    d.rectangle([x-10, y-8, x+16+len(text)*13, y+30], fill=(0,0,0))
    d.text((x, y), text, fill=(240, 220, 180), font=f)

ref_path, ours_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
w = int(sys.argv[4]) if len(sys.argv) > 4 else W
h = int(sys.argv[5]) if len(sys.argv) > 5 else H
ref = panel(Image.open(ref_path), w, h)
ours = panel(Image.open(ours_path), w, h)
canvas = Image.new('RGB', (w*2 + 12, h), (0,0,0))
canvas.paste(ref, (0,0)); canvas.paste(ours, (w+12,0))
label(canvas, 'REFERENCE', 24, 20)
label(canvas, 'OURS', w + 12 + 24, 20)
canvas.save(out_path, quality=90)
print('wrote', out_path, canvas.size)
