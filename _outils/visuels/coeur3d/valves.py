# Valves auriculo-ventriculaires parametriques (ouvertes -> fermees) + cordages relies aux piliers
import numpy as np
def ss(a,b,x): x=np.clip((x-a)/(b-a),0,1); return x*x*(3-2*x)
NT,NS=96,14
class Valve:
    def __init__(s,C,nn,ref,rx,ry,k,phase,L=15.):
        s.C=np.array(C,float); s.n=np.array(nn,float)/np.linalg.norm(nn)
        e=np.array(ref,float); e-=s.n*(e@s.n); s.e1=e/np.linalg.norm(e); s.e2=np.cross(s.n,s.e1); s.rx,s.ry,s.k,s.ph,s.L=rx,ry,k,phase,L
        s.th=np.arange(NT)*2*np.pi/NT
        u=((s.th-s.ph)*k/(2*np.pi))%1                 # position dans le feuillet, 0/1 = commissure
        s.len=L*(.42+.58*np.sin(np.pi*u)**.7)
        if k==2: s.tx=np.cos(s.th)*rx*.80; s.ty=np.sin(s.th)*.6
        else:
            com=s.ph+2*np.pi*np.round((s.th-s.ph)*k/(2*np.pi))/k; r=np.cos(np.clip(s.th-com,-1.2,1.2)); r=.80*(1-np.sin(np.pi*u)**1.1)
            s.tx=np.cos(com)*rx*r; s.ty=np.sin(com)*ry*r
        s.fac=[(i*NS+j,i*NS+j+1,((i+1)%NT)*NS+j+1,((i+1)%NT)*NS+j) for i in range(NT) for j in range(NS-1)]
    def P(s,x,y,z): return s.C+np.multiply.outer(x,s.e1)+np.multiply.outer(y,s.e2)+np.multiply.outer(z,s.n)
    def forme(s,c):
        c=float(c); ax,ay=np.cos(s.th)*s.rx,np.sin(s.th)*s.ry
        A=s.P(ax,ay,0*ax); To=s.P(ax*.66,ay*.66,s.len); Tc=s.P(s.tx,s.ty,3.5+0*ax)
        Mo=s.P(ax*.90,ay*.90,s.len*.5); Mc=s.P(ax*.55+s.tx*.45,ay*.55+s.ty*.45,-2.2+0*ax)
        T=To*(1-c)+Tc*c; M=Mo*(1-c)+Mc*c; t=np.linspace(0,1,NS)[None,:,None]
        G=(1-t)**2*A[:,None]+2*t*(1-t)*M[:,None]+t*t*T[:,None]
        lip=(np.clip((t-.8)/.2,0,1)**1.5)*2.8*c; G=G+lip*s.n
        return G.reshape(-1,3),G[:,-1]
def tubes(A,B,sag,axe,r=.34,seg=9,co=5):
    # cordages : A bords libres, B sommets des piliers
    t=np.linspace(0,1,seg)[None,:,None]; d=B-A; l=np.linalg.norm(d,axis=1)[:,None]; u=d/l
    x=np.cross(u,axe); x/=np.linalg.norm(x,axis=1)[:,None]; y=np.cross(u,x)
    P=A[:,None]*(1-t)+B[:,None]*t+(4*t*(1-t))*sag[:,None,None]*x[:,None]
    a=np.arange(co)*2*np.pi/co; rr=r*(1+.9*np.abs(2*t[...,0]-1)**6)
    V=P[:,:,None]+rr[:,:,None,None]*(np.cos(a)[None,None,:,None]*x[:,None,None]+np.sin(a)[None,None,:,None]*y[:,None,None])
    return V.reshape(-1,3)
def tubes_faces(n,seg=9,co=5):
    F=[]
    for i in range(n):
        for j in range(seg-1):
            for k in range(co):
                q=lambda J,K:i*seg*co+J*co+K%co
                F.append((q(j,k),q(j,k+1),q(j+1,k+1),q(j+1,k)))
    return F
MIT=dict(C=[22.8,-94.6,1222.8],nn=[.60,-.74,-.29],ref=[.35,.1,.9],rx=17.5,ry=14,k=2,phase=0,L=17)
TRI=dict(C=[-10.9,-126.7,1221.],nn=[.81,-.47,-.35],ref=[.3,-.3,.9],rx=17,ry=14.5,k=3,phase=.5,L=17)

class Semi(Valve):
    # valve sigmoide (pulmonaire) : c=1 fermee, c=0 ouverte contre la paroi
    def forme(s,c):
        ax,ay=np.cos(s.th)*s.rx,np.sin(s.th)*s.ry; z=0*ax
        A=s.P(ax,ay,z+4*(1-(s.len/s.L-.42)/.58)); To=s.P(ax*.90,ay*.90,z+12); Tc=s.P(s.tx*1.1,s.ty*1.1,z+9)
        Mo=s.P(ax*.97,ay*.97,z+6); Mc=s.P(ax*.72,ay*.72,z-2.5)
        T=To*(1-c)+Tc*c; M=Mo*(1-c)+Mc*c; t=np.linspace(0,1,NS)[None,:,None]
        G=(1-t)**2*A[:,None]+2*t*(1-t)*M[:,None]+t*t*T[:,None]; return G.reshape(-1,3),G[:,-1]
PUL=dict(C=[25.5,-145.5,1249.],nn=[.18,.30,.94],ref=[1,0,0],rx=12.5,ry=11.5,k=3,phase=.5,L=11)
