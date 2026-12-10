"""Assemble les planches de cartes TTS à partir des captures de tools/tts/shots.py (img/<lang>/...)."""
from PIL import Image
import json,math,os,sys
D='/home/claude/tts/img/'; O='/home/claude/gh_empires/tts/'
C=4
def crop(f): im=Image.open(f).convert('RGB'); return im.crop((C,C,im.width-C,im.height-C))
for l in ['fr','en','it']:
  os.makedirs(O+l,exist_ok=True); meta=json.load(open(D+l+'/meta.json'))
  for k,n,cols in [('w1',len(meta['w1']),10),('w2',len(meta['w2']),10),('sanct',len(meta['sanct']),4),('off',meta['off'],10)]:
    ims=[crop(D+f'{l}/{k}_{i:03d}.png') for i in range(n)]
    w,h=ims[0].size; rows=4 if k=='sanct' else math.ceil(n/cols)
    sh=Image.new('RGB',(w*cols,h*rows),'white')
    for i,im in enumerate(ims): sh.paste(im.resize((w,h)),((i%cols)*w,(i//cols)*h))
    sh.save(O+f'{l}/{k}.jpg',quality=88)
    crop(D+f'{l}/{k}_{n:03d}.png').save(O+f'{l}/{k}_back.jpg',quality=90)
print('planches OK')
