# Usage: python scripts/slice.py sheet.png  (needs pillow numpy scipy)
import sys, numpy as np
from PIL import Image
from scipy import ndimage
im = Image.open(sys.argv[1]).convert('RGBA'); W,H = im.size; sx,sy = W/1536, H/1024
def crop(b): return im.crop((round(b[0]*sx),round(b[1]*sy),round(b[2]*sx),round(b[3]*sy)))
BG = dict(morning=(9,12,504,300), mandapam=(517,12,1019,300), courtyard=(1033,12,1526,302),
          dusk=(8,311,460,549), night=(471,311,925,549))
CUT = dict(temple=(930,322,1116,556), stage=(1115,318,1383,554), banana=(1380,312,1528,556),
  toran=(12,562,392,722), lamp=(472,562,545,762), peacock=(553,577,632,762), palm=(888,590,1023,798),
  mango=(1022,572,1175,798), swing=(1155,596,1345,795), gate=(1343,562,1520,793), couple=(34,712,190,1005),
  car=(200,773,520,992), arch=(532,760,795,1001), pillar=(802,776,872,1004), urn=(938,823,1080,1005),
  lotus=(1358,940,1450,995), jasmine=(1418,802,1525,930))
for n,b in BG.items(): crop(b).convert('RGB').save(f'public/assets/{n}.jpg',quality=90)
for n,b in CUT.items():
    a = np.array(crop(b)); c = a[...,:3].astype(int)
    checker = (np.ptp(c,axis=2)<28) & (c.min(axis=2)>180)   # grey/white checkerboard
    lab,_ = ndimage.label(checker); size = np.bincount(lab.ravel())
    edge = set(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]])
    drop = [i for i in range(1,len(size)) if i in edge or size[i]>120]
    a[np.isin(lab,drop),3] = 0
    # drop specks and slivers of neighbouring artwork
    lab,num = ndimage.label(a[...,3]>0); size = np.bincount(lab.ravel()); size[0]=0
    edge = set(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]])
    keep = [i for i in range(1,num+1) if size[i]==size.max() or (size[i]>60 and (i not in edge or size[i]>0.08*size.max()))]
    a[~np.isin(lab,keep),3] = 0
    out = Image.fromarray(a); out.crop(out.getbbox()).save(f'public/assets/{n}.png')
