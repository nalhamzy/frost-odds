# Makes assets/icon.svg, assets/icon-180.png and assets/og.png (1200x630). Run once: python tools/make-images.py
# Needs Pillow. The outputs are committed, so the build does not need Python.
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
GREEN, ICE, LEAF, DARK = (42, 107, 76), (223, 241, 251), (185, 229, 154), (15, 24, 21)

SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#2a6b4c"/><g stroke="#dff1fb" stroke-width="2.2" stroke-linecap="round"><path d="M16 4v13M10.4 7.2l11.2 6.5M21.6 7.2 10.4 13.7"/></g><path d="M16 28c0-5 0-7 0-9" stroke="#b9e59a" stroke-width="2.4" stroke-linecap="round"/><path d="M16 22c-4 0-6-2-6.5-5 3.5 0 6 1.5 6.5 5zM16 21c3.5 0 5.6-1.8 6-4.6-3.2 0-5.5 1.4-6 4.6z" fill="#b9e59a"/></svg>\n'


def font(size, bold=False):
    for name in (["segoeuib.ttf", "arialbd.ttf"] if bold else ["segoeui.ttf", "arial.ttf"]):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def icon(size):
    s = size * 4 / 32  # draw at 4x on the 32-unit grid of the SVG, then shrink
    im = Image.new("RGBA", (size * 4, size * 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, size * 4 - 1, size * 4 - 1], radius=int(7 * s), fill=GREEN)
    w = int(2.2 * s)
    for (x1, y1, x2, y2) in [(16, 4, 16, 17), (10.4, 7.2, 21.6, 13.7), (21.6, 7.2, 10.4, 13.7)]:
        d.line([(x1 * s, y1 * s), (x2 * s, y2 * s)], fill=ICE, width=w)
    d.line([(16 * s, 19 * s), (16 * s, 28 * s)], fill=LEAF, width=int(2.4 * s))
    d.polygon([(16 * s, 22 * s), (9.5 * s, 17 * s), (13 * s, 18.2 * s)], fill=LEAF)
    d.polygon([(16 * s, 21 * s), (22 * s, 16.4 * s), (19 * s, 17.6 * s)], fill=LEAF)
    return im.resize((size, size), Image.LANCZOS)


def og():
    w, h = 1200, 630
    im = Image.new("RGB", (w, h), DARK)
    d = ImageDraw.Draw(im)
    ic = icon(140)
    im.paste(ic, (80, 80), ic)
    d.text((80, 250), "Frost Odds", font=font(96, True), fill=(255, 255, 255))
    d.text((84, 372), "Frost dates by ZIP code, with the real odds", font=font(42), fill=ICE)
    d.text((84, 432), "NOAA 1991-2020 records  ·  seed-starting calendar", font=font(32), fill=(157, 179, 170))
    for i, x in enumerate(range(80, 1120, 52)):
        d.rectangle([x, 540, x + 40, 556], fill=GREEN if i % 3 else LEAF)
    return im


(ROOT / "assets").mkdir(exist_ok=True)
(ROOT / "assets" / "icon.svg").write_text(SVG, encoding="utf-8")
og().save(ROOT / "assets" / "og.png", optimize=True)
icon(180).save(ROOT / "assets" / "icon-180.png", optimize=True)
print("wrote assets/icon.svg, assets/og.png and assets/icon-180.png")
