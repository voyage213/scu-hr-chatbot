"""Aya 全身立繪：以設計稿全身正面（src/4.webp）為身體，貼上各表情頭像的臉部。
依兩眼位置對齊縮放，橢圓羽化遮罩只換臉部；去背後水平縮為 0.88 倍成瘦高身形。
輸出 assets/img/aya_b_<表情>.webp。"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'src')
OUT = os.path.join(ROOT, 'assets', 'img')
BODY_EYES = ((487, 160), (535, 160))
SLIM = 0.88

# 名稱: (檔案, 左眼, 右眼, 遮罩下緣（以眼距為單位）)
FACES = {
    'joy':        ('2.webp', (202, 238), (315, 238), 1.13),
    'focus':      ('3.webp', (138.3, 203), (195, 203), 1.10),
    'unease':     ('3.webp', (366.7, 204.7), (421.7, 204.7), 1.10),
    'recall':     ('3.webp', (586.7, 213), (646.7, 213), 0.80, 1.32),
    'determined': ('3.webp', (366.7, 805), (425, 805), 1.10),
}


def compose(src, le, re, bottom, sy=1.0, base=None):
    body = (base or Image.open(os.path.join(SRC, '4.webp'))).convert('RGBA')
    face = Image.open(os.path.join(SRC, src)).convert('RGBA')
    d = re[0] - le[0]
    s = (BODY_EYES[1][0] - BODY_EYES[0][0]) / d
    mx, my = (le[0] + re[0]) / 2, le[1]
    mask = Image.new('L', face.size, 0)
    ImageDraw.Draw(mask).ellipse((mx - 0.87 * d, my - 0.50 * d, mx + 0.89 * d, my + bottom * d), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(9 * d / 113))
    fw, fh = round(face.width * s), round(face.height * s * sy)
    face = face.resize((fw, fh), Image.LANCZOS)
    mask = mask.resize((fw, fh), Image.LANCZOS)
    tx = round(BODY_EYES[0][0] - le[0] * s)
    ty = round(BODY_EYES[0][1] - le[1] * s * sy)
    layer = Image.new('RGBA', body.size, (0, 0, 0, 0))
    m = Image.new('L', body.size, 0)
    layer.paste(face, (tx, ty))
    m.paste(mask, (tx, ty))
    return Image.composite(layer, body, m).convert('RGB')


def cutout(im):
    w, h = im.size
    mark = im.copy()
    for p in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 2), (w // 2, h - 3)]:
        ImageDraw.floodfill(mark, p, (255, 0, 255), thresh=60)
    M = np.array(mark)
    bg = (M[:, :, 0] == 255) & (M[:, :, 1] == 0) & (M[:, :, 2] == 255)
    hard = Image.fromarray(np.where(bg, 0, 255).astype('uint8')).filter(ImageFilter.MinFilter(5))
    alpha = hard.filter(ImageFilter.GaussianBlur(0.8))
    A = np.array(im.convert('RGBA'))
    A[:, :, 3] = np.array(alpha)
    a = A[:, :, 3]
    lum = A[:, :, :3].mean(axis=2)
    halo = ((a > 0) & (a < 255)) | ((np.array(hard) < 255) & (lum > 200) & (a > 0))
    A[halo, 3] = (A[halo, 3] * 0.35).astype('uint8')
    return Image.fromarray(A)


if __name__ == '__main__':
    outs = {}
    for n, v in FACES.items():
        # 「回想」臉畫得較短：縱向拉長對齊下巴，遮罩止於手指之上；先鋪「專注」臉當底
        base = compose(*FACES['focus']) if n == 'recall' else None
        outs[n] = cutout(compose(*v, base=base))
    bb = outs['joy'].getbbox()  # 同一身體，統一裁切範圍，換表情時不跳動
    for name, im in outs.items():
        cv = im.crop(bb)
        cv = cv.resize((round(cv.width * SLIM), cv.height), Image.LANCZOS)
        cv.save(os.path.join(OUT, 'aya_b_' + name + '.webp'), 'WEBP', quality=90)
        print(name, cv.size)
