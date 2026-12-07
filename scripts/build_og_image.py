#!/usr/bin/env python3
"""Build the 1200x630 OG social image for the DARK WORLD site.
Black background, glossy lime sphere with orbital rings (matching the
new site design), giant DARK WORLD. wordmark. Pure PIL, no network."""
import math
import os

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "public", "og-image.jpg")
os.makedirs(os.path.join(ROOT, "public"), exist_ok=True)

W, H = 1200, 630
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
BN_BOLD = "/usr/share/fonts/truetype/noto/NotoSansBengali-Bold.ttf"

img = Image.new("RGB", (W, H), (11, 11, 11))
d = ImageDraw.Draw(img, "RGBA")

# subtle dot texture on the left half
for x in range(30, 620, 26):
    for y in range(30, H - 20, 26):
        d.ellipse([x, y, x + 2, y + 2], fill=(255, 255, 255, 14))

# --- glossy lime sphere, right side ---
cx, cy, R = 905, 315, 235


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


# radial gradient: light lime core (offset up-left) -> deep green edge
core = (cx - 70, cy - 80)
for r in range(R, 0, -1):
    t = r / R
    # distance of this ring from the core point
    col = lerp((217, 249, 157), (77, 124, 15), t ** 0.8)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col + (255,))
# gloss highlight
gloss = Image.new("RGBA", (W, H), (0, 0, 0, 0))
gd = ImageDraw.Draw(gloss)
gd.ellipse([cx - 150, cy - 195, cx + 30, cy - 55], fill=(255, 255, 255, 110))
gloss = gloss.rotate(0, resample=Image.BICUBIC)
img.paste(Image.alpha_composite(img.convert("RGBA"), gloss).convert("RGB"), (0, 0))
d = ImageDraw.Draw(img, "RGBA")

# orbital rings (rotated ellipse outlines)
for angle, color, width, rx, ry in [
    (-18, (255, 255, 255, 170), 5, R + 55, 78),
    (14, (198, 241, 53, 220), 6, R + 70, 96),
]:
    ring = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    rd = ImageDraw.Draw(ring)
    rd.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], outline=color, width=width)
    ring = ring.rotate(angle, center=(cx, cy), resample=Image.BICUBIC)
    img.paste(Image.alpha_composite(img.convert("RGBA"), ring).convert("RGB"), (0, 0))
    d = ImageDraw.Draw(img, "RGBA")

# small lime dot accent
d.ellipse([cx - 8, cy - R - 108, cx + 8, cy - R - 92], fill=(198, 241, 53, 255))

# --- text, left side ---
f_big = ImageFont.truetype(BOLD, 118)
f_mid = ImageFont.truetype(BOLD, 46)
f_tag = ImageFont.truetype(BOLD, 30)
f_bn = ImageFont.truetype(BN_BOLD, 34)
f_url = ImageFont.truetype(BOLD, 24)

d.text((56, 120), "DARK", font=f_big, fill=(255, 255, 255, 255))
d.text((56, 238), "WORLD.", font=f_big, fill=(255, 255, 255, 255))
d.text((60, 372), "CYBER SECURITY", font=f_mid, fill=(198, 241, 53, 255))
d.text((60, 440), "LEARN  |  EXPLORE  |  SECURE", font=f_tag, fill=(200, 200, 200, 255))
d.text((60, 500), "বাংলায় সাইবার সিকিউরিটি শেখো", font=f_bn, fill=(255, 255, 255, 255))
d.text((60, 566), "dark-world-cyber-security.vercel.app",
       font=f_url, fill=(150, 150, 150, 255))

img.save(OUT, quality=90)
print("wrote", OUT, os.path.getsize(OUT), "bytes")
