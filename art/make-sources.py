"""Cuts the two pictures the film uses out of Henry's own artwork: python art/make-sources.py"""
from PIL import Image
import numpy as np
s=lambda v:(lambda q:q*q*(3-2*q))(np.clip(v,0,1))
b=Image.open('art/source/banner.webp').convert('RGB'); a=np.asarray(b,np.float32); h,w=a.shape[:2]; x=np.linspace(0,1,w)[None,:,None]; y=np.linspace(0,1,h)[:,None,None]
# the sides only: castle, staves, moon and ruins. The stone and the name in the middle are what the film builds
low=s((y-.60)/.12)
left=s((.33-x)/.16)*(1-low)+s((.192-x)/.07)*low; right=s((x-.64)/.14)*(1-low)+s((x-.735)/.07)*low
m=np.maximum(left,right)*s((.99-y)/.30)*s(y/.25)*s(x/.09)*s((1-x)/.09)
a=np.maximum(a-9,0)*255/246
Image.fromarray(np.clip(a*m,0,255).astype(np.uint8)).save('art/source/sides.png')
g=Image.open('src/assets/media/malachite-logo.png').convert('RGB').crop((631,156,903,548)); g.resize((816,1176),Image.LANCZOS).save('art/source/stone.png')
