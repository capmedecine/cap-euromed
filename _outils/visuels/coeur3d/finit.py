"""Finit les images 3D : bords adoucis, grain des zones transparentes retiré, images intermédiaires du battement, WebP.
   python finit.py hd hdn z 0 72   |   python finit.py hd hdn b 0 96"""
import sys,os,numpy as np
from multiprocessing import Pool
from PIL import Image
from scipy import ndimage as nd
S,D,P,a,b=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5])
def lit(i):
    x=np.asarray(Image.open(f'{S}/{P}{i:04d}.png').convert('RGBA')).astype('f4')/255; return np.dstack([x[...,:3]*x[...,3:],x[...,3]])
def net(x,tronc):
    G=lambda s:np.dstack([nd.gaussian_filter(x[...,k],s) for k in range(4)]); al=x[...,3]
    if tronc:
        u=nd.uniform_filter(al,13); m=nd.binary_opening((u>.06)&(u<.75),np.ones((21,21))); m=nd.gaussian_filter(nd.binary_dilation(m,iterations=3).astype('f4'),3)[...,None]; x=x*(1-m)+G(3.5)*m; al=x[...,3]
    e=np.clip((nd.maximum_filter(al,3)-nd.minimum_filter(al,3))*2.5,0,1); e=nd.gaussian_filter(e,.8)[...,None]          # bord : léger flou contre les escaliers
    return x*(1-e)+G(.85)*e
def ecrit(x,i): Image.fromarray((np.dstack([x[...,:3]/np.maximum(x[...,3:],1e-4),x[...,3]]).clip(0,1)*255+.5).astype('u1')).save(f'{D}/{P}{i:04d}.webp',quality=94,method=3)
def fait(i):
    if os.path.exists(f'{D}/{P}{i:04d}.webp'): return 0
    if os.path.exists(f'{S}/{P}{i:04d}.png'): ecrit(net(lit(i),P=='b' or i>=56),i); return 1
    if P=='b':
        n=(i+1)%96
        if os.path.exists(f'{S}/{P}{i-1:04d}.png') and os.path.exists(f'{S}/{P}{n:04d}.png'): ecrit((net(lit(i-1),True)+net(lit(n),True))/2,i); return 1
    print('manque',P,i); return 0
if __name__=='__main__':
    os.makedirs(D,exist_ok=True)
    with Pool(int(sys.argv[6]) if len(sys.argv)>6 else 4) as p: print(sum(p.map(fait,range(a,b),1)),'images')
