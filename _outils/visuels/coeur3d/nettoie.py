import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
for f in sys.argv[2:]:
    a=np.asarray(Image.open(f).convert('RGBA')).astype('f4')/255; al=a[...,3]; pm=a[...,:3]*al[...,None]
    b=nd.uniform_filter(al,13); m=nd.binary_opening((b>.06)&(b<.75),np.ones((21,21))); m=nd.gaussian_filter(nd.binary_dilation(m,iterations=3).astype('f4'),3)
    g=nd.gaussian_filter(al,3.5); gp=np.stack([nd.gaussian_filter(pm[...,i],3.5) for i in range(3)],-1)
    A=al*(1-m)+g*m; P=pm*(1-m[...,None])+gp*m[...,None]
    Image.fromarray((np.dstack([P/np.maximum(A,1e-4)[...,None],A]).clip(0,1)*255+.5).astype('u1')).save(sys.argv[1]+'/'+f.split('/')[-1])
