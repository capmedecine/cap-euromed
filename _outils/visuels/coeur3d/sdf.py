import numpy as np, trimesh, pickle
from scipy import ndimage as nd
from scipy.spatial import cKDTree
H=0.8; O=np.array([-50,-190,1165.]); N=(np.array([145,135,150])/H).astype(int)
def load(f):
    return trimesh.load(f'obj/{f}.obj',process=True,force='mesh')
def vox(m):
    # surface echantillonnee puis remplissage : tolere les petits trous
    g=np.zeros(N,bool); p,_=trimesh.sample.sample_surface(m,int(m.area/(H*H)*12)+2000,seed=1)
    i=np.round((p-O)/H).astype(int); ok=((i>=0)&(i<N)).all(1); g[tuple(i[ok].T)]=1
    c=nd.binary_closing(np.pad(g,3),iterations=1)[3:-3,3:-3,3:-3]
    return nd.binary_fill_holes(c|g), g
def dist(b): return nd.distance_transform_edt(~b)*H-nd.distance_transform_edt(b)*H
P=dict(LV='FJ2422',RV='FJ2423',RA='FJ2424',LA='FJ2425',AO='FJ3413',ARC='FJ3411',PT='FJ2966',SVC='FJ3645')
V={}
for k,f in P.items():
    m=load(f); b,s=vox(m); V[k]=b
    print(k,f,'etanche',m.is_watertight,'vol ml',round(b.sum()*H**3/1000,1),m.bounds.round().tolist())
for k,fs in dict(mitrale=['FJ2420','FJ2432'],tricuspide=['FJ2421','FJ2433','FJ2436'],aortique=['FJ2426','FJ2431','FJ2435'],pulmonaire=['FJ2417','FJ2427','FJ2434']).items():
    ms=trimesh.util.concatenate([load(f) for f in fs]); h=ms.convex_hull
    V[k]=vox(h)[0]; print(k,'centre',ms.vertices.mean(0).round(1),'hull ml',round(h.volume/1000,1))
D={k:dist(b).astype('f4') for k,b in V.items()}
cor=np.concatenate([load(f).vertices for f in 'FJ2631 FJ2635 FJ2642 FJ2672 FJ2692 FJ2693 FJ2714 FJ2723 FJ2651'.split()])
i=np.clip(np.round((cor-O)/H).astype(int),0,N-1); t=tuple(i.T)
for k in('LV','RV'): print('coronaires -> cavite',k,np.percentile(D[k][t],[5,25,50,75]).round(1))
pickle.dump((D,O,H,N),open('sdf.pkl','wb'))
