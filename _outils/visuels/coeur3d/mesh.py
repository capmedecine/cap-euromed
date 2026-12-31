import numpy as np, pickle, trimesh
from scipy import ndimage as nd
from skimage.measure import marching_cubes
from sdf_load import load
D,O,H,N=pickle.load(open('sdf.pkl','rb'))
D={k:nd.zoom(v,H/0.5,order=1,grid_mode=False) for k,v in D.items()}
N0=pickle.load(open("sdf.pkl","rb"))[3]; N=np.array(D["LV"].shape); H=H*(N0[0]-1)/(N[0]-1)
sm=lambda a,s:nd.gaussian_filter(a,s/H)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
G=np.stack(np.meshgrid(*[O[i]+H*np.arange(N[i],dtype='f4') for i in range(3)],indexing='ij'),-1).astype('f4')
mi=np.array([32.9,-109.3,1216.5]); tr=np.array([.9,-134.8,1213.9])
lv=G[D['LV']<0]; apex=lv[np.argmax(np.linalg.norm(lv-mi,axis=1))]
n=np.cross(apex-mi,tr-mi); n/=np.linalg.norm(n); n*= -np.sign(n[1])  # vers l'avant (-y)
if n[1]>0:n=-n
c=(mi+tr+apex)/3; n=np.array([.35,-.75,.56]); n/=np.linalg.norm(n); mi=np.array([22.8,-94.6,1222.8]); tr=np.array([-10.9,-126.7,1221.]); c=.5*mi+.5*tr+n*3; plane=(G-c)@n
print('apex',apex,'normale',n.round(2))
from valves import MIT,TRI,PUL,Valve
def orif(q):
    v=Valve(**q); d=G-v.C; x=d@v.e1;y=d@v.e2;z=d@v.n
    return np.maximum((np.sqrt((x/(v.rx-1.2))**2+(y/(v.ry-1.2))**2)-1)*v.ry,np.abs(z)-7)
valves=np.minimum.reduce([D[k]+1 for k in('aortique','pulmonaire')]+[orif(MIT),orif(TRI),orif(PUL)])
cav=np.minimum.reduce([sm(D[k],1) for k in('LV','RV','RA','LA','AO','ARC','PT','SVC')]+[sm(valves,1)])
vent=sm(smin(D['LV']-10,D['RV']-4,6),1.5)
atr=sm(smin(D['RA']-2.6,D['LA']-2.6,3),1)
ves=sm(np.minimum.reduce([D[k]-2 for k in('AO','ARC','PT','SVC')]),.8)
near=lambda k,r:sm(D[k],1.5)-r
keep=np.minimum.reduce([near('SVC',9),near('PT',7),near('AO',4)])
clipm=smin(plane,keep,4)
clipf=smin(plane,sm(np.minimum.reduce([D[k] for k in('AO','ARC','PT','SVC')]),1)-2.2,3)
print({k:int(((np.abs(plane)<H/2)&(D[k]<0)).sum()*H*H) for k in('LV','RV','RA','LA')})
smax=lambda a,b,k:-smin(-a,-b,k)
def out(name,f,clip=clipm,avant=False):
    f=smax(f,-cav,1.6)
    f=np.maximum(f,-clip+.05) if avant else smax(f,clip,1.5)
    if name.startswith('vaisseaux'): f=np.maximum(f,G[...,2]-1306)
    f=np.pad(f,1,constant_values=5)
    v,t,_,_=marching_cubes(f,0,spacing=(H,)*3); v+=O-H
    m=trimesh.Trimesh(v,t[:,::-1]); 
    parts=[p for p in m.split(only_watertight=False) if len(p.faces)>2500]; m=trimesh.util.concatenate(parts); m=trimesh.Trimesh(m.vertices,m.faces); trimesh.smoothing.filter_taubin(m,iterations=25)
    print(name,len(m.faces)); R[name]=(m.vertices,m.faces)
R={}
out('ventricules',vent); out('oreillettes',np.maximum(atr,-vent+.2)); vp=sm(D['PT']-2,.8); ves=np.maximum(sm(np.minimum.reduce([D[k]-2 for k in('AO','ARC','SVC')]),.8),-vp+.3)
out('pulm',np.maximum(vp,-np.minimum(vent,atr)+.2),clipf); out('vaisseaux',np.maximum(ves,-np.minimum(vent,atr)+.2),clipf)
out('ventricules_av',vent,avant=True); out('oreillettes_av',np.maximum(atr,-vent+.2),avant=True)
for k,fs in dict(aortique=['FJ2426','FJ2431','FJ2435'],piliers=['FJ2418','FJ2429','FJ2419','FJ2430','FJ2437']).items():
    for f in fs:
        m=load(f)
        if f=='FJ2419':
            m=m.slice_plane(c+n*7,-n,cap=False)
            if len(m.faces)<150: print('retire',f); continue
        m=trimesh.Trimesh(m.vertices,m.faces); m=m.subdivide().subdivide() if len(m.faces)<2500 else m; trimesh.smoothing.filter_taubin(m,iterations=30)
        R[k+'_'+f]=(m.vertices,m.faces)
def parts(nom):
    r=[]
    for l in open('partof_element_parts.txt').read().splitlines()[1:]:
        a,b,e=l.split('\t')
        if b==nom:r.append(e)
    return r
def joint(fs): m=trimesh.util.concatenate([load(f) for f in fs]); return m.vertices,m.faces
R['arteres']=joint(sorted(set(parts('right coronary artery')+parts('left coronary artery')))); R['veines']=joint(parts('coronary sinus tree'))
from scipy.ndimage import map_coordinates as mc_
from scipy.spatial import cKDTree
epi=np.minimum(vent,atr); gr=[g.astype('f4') for g in np.gradient(sm(epi,1.5),H)]
for q in('arteres','veines'):
    v,f=R[q]; v=np.asarray(v,float).copy()
    for _ in range(3):
        I=((v-O)/H).T; e=mc_(epi,I,order=1,mode='nearest'); g=np.stack([mc_(x,I,order=1,mode='nearest') for x in gr],1); g/=np.linalg.norm(g,axis=1)[:,None]+1e-6
        d_=g*np.clip(.5-e,-1.5,6)[:,None]; T_=cKDTree(v); nb=T_.query(v,k=60)[1]; v=v+d_[nb].mean(1)
    R[q]=(v,f)
cart=[f for f in parts('rib cage') if f in sum([parts(f'{a} {b} costal cartilage') for a in('right','left') for b in('first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth')],[])]
X=dict(os=joint([f for f in parts('rib cage') if f not in cart]+parts('thoracic vertebral column')),cartilage=joint(cart))
print('cartilages',len(cart)); pickle.dump(X,open('cage.pkl','wb'))
pickle.dump(dict(R=R,n=n,c=c,apex=apex,mi=mi,tr=tr),open('mesh.pkl','wb'))

cR=np.minimum.reduce([D['RA'],D['RV'],D['PT'],orif(TRI),orif(PUL)]); cL=np.minimum.reduce([D['LA'],D['LV'],D['AO'],D['aortique'],orif(MIT)])
np.savez('champs.npz',cR=sm(cR,1).astype('f4'),cL=sm(cL,1).astype('f4'),O=O,H=H,cav=cav.astype('f4'),plane=plane.astype('f4'),LV=D['LV'],RV=D['RV'],RA=D['RA'],LA=D['LA'],AO=D['AO'],PT=D['PT'])
