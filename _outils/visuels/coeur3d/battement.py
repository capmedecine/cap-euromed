
import numpy as np
from scipy.ndimage import map_coordinates
from scipy.interpolate import CubicSpline
def ss(a,b,x): x=np.clip((x-a)/(b-a),0,1); return x*x*(3-2*x)
# un battement, t de 0 a 1 : 0-0.15 systole auriculaire, 0.18-0.5 systole ventriculaire, puis remplissage
def sV(t): t=t%1; return ss(.18,.42,t)*(1-ss(.50,.74,t))
def sA(t): t=t%1; return ss(0,.09,t)*(1-ss(.12,.24,t))
def sig(t): t=t%1; return 1-ss(.215,.27,t)*(1-ss(.47,.53,t))   # valves de sortie : 1 = fermees
def ferm(t): t=t%1; return ss(.16,.22,t)*(1-ss(.50,.60,t))
class Coeur:
    nb=520
    def __init__(s,d,right,up,n):
        z=np.load('champs.npz'); s.F={k:z[k] for k in z.files}; s.O=s.F['O']; s.H=float(s.F['H']); s.n=n
        s.mi=np.array(d['mi']); s.tr=np.array(d['tr']); s.ap=np.array(d['apex']); s.a=(s.ap-s.mi)/np.linalg.norm(s.ap-s.mi)
        ao=np.array([20.7,-120.2,1245.1]); pu=np.array([26.6,-143.6,1254.5]); r=np.random.default_rng(3)
        s.base=[s.a*8.0,s.a*7.0]; s.mi=np.array([22.8,-94.6,1222.8]); s.tr=np.array([-10.9,-126.7,1221.]); ra=np.array([-16,-118,1240.]); la=np.array([27,-90,1243.]); rv=np.array([22,-150,1192.]); lvb=s.ap*.72+s.mi*.28
        X=[-.3,0,.33,.66,.85,1]
        s.path=[CubicSpline(X,np.array([[-15,-115,1288.],ra,s.tr,rv,pu,pu+[2,0,22]])),CubicSpline(X,np.array([[50,-80,1250.],la,s.mi,lvb,ao,ao+[-8,0,24]]))]
        m=s.nb//4   # quarts : (droite entrant, droite sortant, gauche entrant, gauche sortant) ; memes tirages pour entrant/sortant
        def tir(f): a,b=f(),f(); return np.concatenate([a,a,b,b])
        s.ph=tir(lambda:r.random(m)); s.off=tir(lambda:np.clip(r.normal(size=(m,3)),-1.7,1.7)*8); s.rot=tir(lambda:r.random((m,3))*6.28); s.sp=tir(lambda:r.integers(-1,2,(m,3)).astype(float))
    def f(s,k,p): return map_coordinates(s.F[k],((p-s.O)/s.H).T,order=1,mode='nearest')
    def fc(s,p): h=len(p)//2; return np.concatenate([s.f('cR',p[:h]),s.f('cL',p[h:])])
    def poids(s,v,k):
        d=v-s.mi; ax=d@s.a; rad=d-ax[:,None]*s.a; R=np.linalg.norm(rad,axis=1)+1e-6; u=rad/R[:,None]
        dl=s.f('LV',v); dr=s.f('RV',v); bas=ss(-6,14,ax)
        m=7*np.exp(-np.clip(dl,0,None)/7)+1.2
        m=np.maximum(m,5*np.exp(-np.clip(dr,0,None)/8)*ss(16,28,R)); m=np.minimum(m,.38*R)*bas
        base=9*(1-ss(0,55,ax))*ss(-40,-4,ax)          # descente du plancher des valves vers la pointe
        da=np.minimum(s.f('RA',v),s.f('LA',v)); c=np.where((s.f('RA',v)<s.f('LA',v))[:,None],[-16,-120,1235.],[14,-99,1238.])-v
        at=(c*.10)*(np.exp(-np.clip(da,0,None)/5)*(1-ss(-12,2,ax)))[:,None]
        V=-u*m[:,None]+s.a*base[:,None]
        L=np.zeros_like(v)
        return V,at,L
    def deforme(s,v,p,t): return v+p[0]*sV(t)+p[1]*sA(t)+p[2]*ferm(t)
    def init_valves(s,rest):
        from valves import Valve,MIT,TRI
        s.va=[]
        from valves import Semi,PUL
        s.pul=Semi(**PUL)
        for q,ps in((MIT,('piliers_FJ2418','piliers_FJ2429')),(TRI,tuple(k for k in('piliers_FJ2419','piliers_FJ2430','piliers_FJ2437') if k in rest))):
            v=Valve(**q); r=np.random.default_rng(5); tips=[]
            for k in ps:
                V=rest[k]; h=np.linalg.norm(V-(v.C+v.n*12),axis=1); ids=np.argsort(h)[:40]; tips.append((k,ids))
            idx=np.arange(1,96,3); T=v.forme(0)[1][idx]; at=[]
            for i,p in zip(idx,T):
                o=min(range(len(ps)),key=lambda a:np.linalg.norm(rest[ps[a]][tips[a][1]].mean(0)-p)); at.append((ps[o],r.choice(tips[o][1])))
            s.va.append((v,idx,at))
    def valve(s,j,t,P):
        from valves import tubes
        v,idx,at=s.va[j]; c=ferm(t); g,T=v.forme(c)
        def dep(p): w=s.poids(p,'x'); return p+w[0]*sV(t)
        gd=g+s.base[j]*sV(t); Td=T+s.base[j]*sV(t)
        B=np.array([P[k][i] for k,i in at]); A=Td[idx]; dist=np.linalg.norm(A-B,axis=1)
        return gd,tubes(A,B,np.full(len(A),1.6*(1-c)+.2),v.n)
    def sang(s,t):
        t=t%1; P=np.zeros((s.nb,3)); m=s.nb//4; Y=np.zeros(s.nb)
        for i in range(s.nb):
            q=i//m; x=s.ph[i]; sp=s.path[q//2]
            if q%2==0: y=-.3+(.3+x*.36)*ss(.12+.1*x,.46,t)+.36*ss(.52,1.0,t)
            else:
                y=.36+.36*x
                if (i*7)%10>=4: y+=.66*ss(.20+.12*(1-x),.50,t)   # ~60 % ejectes (fraction d'ejection)
                else: y+=-.36*0
            Y[i]=min(y,1.0); P[i]=sp(Y[i])
        P=P+s.off*np.interp(Y,[-.3,0,.33,.6,.85,1],[.4,1.2,.9,1.1,.45,.4])[:,None]
        gauche=np.arange(s.nb)>=s.nb//2; seuil=-1.   # toujours derrière la coupe : sinon le sang déborde de la paroi des oreillettes en entrant
        for _ in range(14):
            c=s.fc(P)+2.6; pl=s.f('plane',P)+1.0
            e=1.; g=np.stack([(s.fc(P+np.eye(3)[j]*e)-s.fc(P-np.eye(3)[j]*e))/(2*e) for j in range(3)],1); g/=np.linalg.norm(g,axis=1)[:,None]+1e-6
            P=P-g*np.clip(c,0,2)[:,None]-s.n*(np.clip(pl,0,None)*((Y<.78)&(Y>seuil)))[:,None]
        d=P-s.mi; ax=d@s.a; rad=d-ax[:,None]*s.a; P=P-rad*(.22*sV(t)*ss(0,14,ax))[:,None]
        return P,s.rot+s.sp*6.283*t,np.where(gauche,ss(-.24,-.12,Y),ss(-.30,-.14,Y))*(1-ss(.93,1.0,Y))
