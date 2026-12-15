from PIL import Image, ImageDraw, ImageFilter
import sys
SRC = '/Users/apple/Dropbox/東吳大學/人事室/人事室諮詢機器人/assets/src/'
OUT = sys.argv[1]
body = Image.open(SRC + '4.webp').convert('RGBA')
joy = Image.open(SRC + '2.webp').convert('RGBA').crop((0, 0, 512, 512))
# eye alignment: joy eyes (202,238),(315,238) -> body eyes (487,160),(535,160)
s = 48 / 113
jw, jh = int(512 * s), int(512 * s)
joy_s = joy.resize((jw, jh), Image.LANCZOS)
tx, ty = round(487 - 202 * s), round(160 - 238 * s)
mask = Image.new('L', (512, 512), 0)
ImageDraw.Draw(mask).ellipse((160, 182, 360, 366), fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(9)).resize((jw, jh), Image.LANCZOS)
face = Image.new('RGBA', body.size, (0, 0, 0, 0))
face.paste(joy_s, (tx, ty))
m = Image.new('L', body.size, 0)
m.paste(mask, (tx, ty))
out = Image.composite(face, body, m)
out.save(OUT)
out.crop((380, 40, 660, 320)).resize((560, 560), Image.LANCZOS).save(OUT.replace('.png', '_head.png'))
