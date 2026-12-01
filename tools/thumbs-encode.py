# Encodes one lossless PNG (written by tools/thumbs.mjs) as the page's picture files:
#   <out>.jpg   progressive, optimised, no colour profile, JPEG quality --q (default 65)
#   <out>.webp  WebP quality --wq (default 70), unless --jpeg-only
# Needs Pillow with WebP support (pip install pillow).
#
#   python tools/thumbs-encode.py in.png site/thumbs/I03 [--q 65] [--wq 70] [--jpeg-only]
import argparse
import os
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('png')
ap.add_argument('out')
ap.add_argument('--q', type=int, default=65)
ap.add_argument('--wq', type=int, default=70)
ap.add_argument('--jpeg-only', action='store_true')
a = ap.parse_args()

im = Image.open(a.png).convert('RGB')
im.info.pop('icc_profile', None)
jpg = a.out + '.jpg'
im.save(jpg, 'JPEG', quality=a.q, progressive=True, optimize=True, icc_profile=None)
print(f'thumbs: {jpg} ({os.path.getsize(jpg)} bytes)')
if not a.jpeg_only:
    webp = a.out + '.webp'
    im.save(webp, 'WEBP', quality=a.wq, method=6)
    print(f'thumbs: {webp} ({os.path.getsize(webp)} bytes)')
