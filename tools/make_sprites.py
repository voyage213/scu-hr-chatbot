"""Cut Aya/Ori sprites from design sheets, knock out white background."""
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(ROOT,'assets','src'); OUT=os.path.join(ROOT,'assets','img')
def knock(im, tol=28):
    im=im.convert('RGB'); w,h=im.size
    # flood-fill from all border pixels that are near-white
    mask=Image.new('L',(w,h),0)
    px=im.load()
    seed=im.copy()
    ImageDraw.floodfill  # noqa
    from collections import deque
    vis=bytearray(w*h); q=deque()
    def white(x,y):
        r,g,b=px[x,y]; return r>255-tol and g>255-tol and b>255-tol-6
    for x in range(w):
        for y in (0,h-1):
            if white(x,y): q.append((x,y))
    for y in range(h):
        for x in (0,w-1):
            if white(x,y): q.append((x,y))
    mp=mask.load()
    while q:
        x,y=q.popleft(); i=y*w+x
        if vis[i]: continue
        vis[i]=1
        if not white(x,y): continue
        mp[x,y]=255
        if x>0:q.append((x-1,y))
        if x<w-1:q.append((x+1,y))
        if y>0:q.append((x,y-1))
        if y<h-1:q.append((x,y+1))
    alpha=ImageChops.invert(mask).filter(ImageFilter.GaussianBlur(0.8))
    out=im.convert('RGBA'); out.putalpha(alpha)
    bb=alpha.point(lambda v:255 if v>40 else 0).getbbox()
    return out.crop(bb) if bb else out
def save(name, src, box, tol=28, size=None):
    im=Image.open(os.path.join(SRC,src)).crop(box)
    o=knock(im,tol)
    if size: o.thumbnail(size, Image.LANCZOS)
    o.save(os.path.join(OUT,name+'.webp'),'WEBP',quality=88)
    print(name,o.size)
# Aya
save('aya_full','4.webp',(330,60,700,1010),size=(420,900))
save('aya_think','1.webp',(200,80,850,1000),size=(520,740))
save('aya_joy','2.webp',(110,0,470,435))
save('aya_anger','2.webp',(570,0,935,435))
save('aya_sorrow','2.webp',(110,505,470,940))
save('aya_amused','2.webp',(570,505,935,940))
save('aya_focus','3.webp',(25,68,270,318))
save('aya_unease','3.webp',(270,68,515,318))
save('aya_recall','3.webp',(515,68,760,318))
save('aya_cold','3.webp',(25,398,265,640))
save('aya_smile','3.webp',(275,398,488,640))
save('aya_determined','3.webp',(275,690,505,930))
save('aya_overload','3.webp',(515,398,765,640))
save('aya_ui','6.webp',(540,40,1000,448),size=(460,420))
# Ori
save('ori_full','10.webp',(180,20,860,1010),size=(560,820))
save('ori_think','11.webp',(0,0,512,1010),size=(480,900))
save('ori_happy','11.webp',(500,0,1024,1010),size=(480,900))

# ---- normalized stage portraits (same head size, top-centred) ----
SCALE={'aya_joy':1.35,'aya_amused':1.35,'aya_sorrow':1.35,'aya_anger':1.35}
for n in ['aya_focus','aya_unease','aya_recall','aya_cold','aya_smile','aya_overload','aya_determined']: SCALE[n]=2.35
for n,s in SCALE.items():
    im=Image.open(os.path.join(OUT,n+'.webp'))
    im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS)
    cv=Image.new('RGBA',(560,560),(0,0,0,0))
    cv.paste(im,((560-im.width)//2,560-im.height),im)
    cv.save(os.path.join(OUT,'st_'+n[4:]+'.webp'),'WEBP',quality=88)
# avatars
def face(name,src,box,size=160):
    im=Image.open(os.path.join(OUT,src)).crop(box).convert('RGBA')
    bg=Image.new('RGBA',im.size,(233,247,245,255)); bg.alpha_composite(im)
    bg=bg.resize((size,size),Image.LANCZOS); bg.convert('RGB').save(os.path.join(OUT,name+'.webp'),'WEBP',quality=90)
a=Image.open(os.path.join(OUT,'aya_smile.webp')); w,h=a.size
face('aya_face','aya_smile.webp',(int(w*.12),int(h*.05),int(w*.88),int(h*.05)+int(w*.76)))
o=Image.open(os.path.join(OUT,'ori_happy.webp')); w,h=o.size
face('ori_face','ori_happy.webp',(int(w*.12),int(h*.12),int(w*.12)+int(w*.66),int(h*.12)+int(w*.66)))
