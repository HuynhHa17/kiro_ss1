"""Generate simple branded placeholder photos for seed products that have no image file yet.

Run: uv run python scripts/make_placeholders.py
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
IMAGES = ROOT / "seed" / "images"
BG, INK, ACCENT = (240, 244, 245), (4, 35, 46), (0, 168, 150)
W, H = 800, 600

# Device outline (x0, y0, x1, y1, radius) per category, centred in the frame.
SHAPES = {
    "Phone": [(320, 90, 480, 420, 28)],
    "Tablet": [(230, 100, 570, 420, 24)],
    "Laptop": [(200, 110, 600, 360, 14), (150, 360, 650, 390, 10)],
    "Accessory": [(300, 150, 500, 380, 60)],
}


def font(size):
    for name in ("arialbd.ttf", "DejaVuSans-Bold.ttf", "Arial Bold.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def draw(product, path):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    for x0, y0, x1, y1, r in SHAPES.get(product["category"], SHAPES["Accessory"]):
        d.rounded_rectangle((x0, y0, x1, y1), radius=r, fill=INK)
    x0, y0, x1, y1, r = SHAPES.get(product["category"], SHAPES["Accessory"])[0]
    d.rounded_rectangle((x0 + 12, y0 + 12, x1 - 12, y1 - 12), radius=max(r - 10, 4), fill=ACCENT)
    f = font(34)
    text = product["name"]
    tw = d.textlength(text, font=f)
    d.text(((W - tw) / 2, 470), text, font=f, fill=INK)
    img.save(path, quality=88)


def main():
    IMAGES.mkdir(parents=True, exist_ok=True)
    data = json.loads((ROOT / "seed" / "seed-products.json").read_text(encoding="utf-8"))
    for p in data:
        if p.get("photo") and not (IMAGES / p["photo"]).exists():
            draw(p, IMAGES / p["photo"])
            print("created", p["photo"])


if __name__ == "__main__":
    main()
