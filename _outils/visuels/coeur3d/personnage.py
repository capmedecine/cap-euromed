"""Anime une image fixe du personnage par déformation (sans IA) : paupières, bouche calée sur la voix, tête, respiration, main.
   python personnage.py debut a.png lea.mp3 sortie/ [images]   (5 s, zoom vers le coeur)
   python personnage.py fin fin.png - sortie/ [images]         (7 s, en blouse, fait signe)"""
import sys,os,subprocess,numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter
mode,src,voix,out=sys.argv[1:5]; os.makedirs(out,exist_ok=True)
I=np.asarray(Image.open(src).convert('RGB'),'f4'); FPS=30
sm=lambda x:(lambda x:x*x*(3-2*x))(np.clip(x,0,1)); seg=lambda t,a,b:sm((t-a)/(b-a))
C=lambda p,X:np.interp(X,*zip(*p))
def cligne(t,ts):
    k=0
    for a in ts:
        u=t-a
        if 0<=u<.26: k=max(k,float(sm(u/.09) if u<.09 else 1 if u<.12 else 1-sm((u-.12)/.14)))
    return k
def paupiere(X,Y,k,e):
    """le haut descend sur l'oeil, qui reste en place dessous"""
    if k<.01: return Y
    m=(X>e['x'][0])&(X<e['x'][1])&(Y>e['y'][0])&(Y<e['y'][1])
    if not m.any(): return Y
    x,y=X[m],Y[m]; br,lt,tp,bt=(C(e[c],x) for c in('sourcil','cils','haut','bas'))
    d=np.maximum(0,(bt-tp))*k*.97; r=y.copy()
    a=(y>br)&(y<=lt+d); r[a]=br[a]+(y[a]-br[a])*(lt[a]-br[a])/(lt[a]+d[a]-br[a])
    b=(y>lt+d)&(y<=tp+d); r[b]=y[b]-d[b]
    Y=Y.copy(); Y[m]=r; return Y
if mode=='debut':
    G=dict(x=(641,727),y=(1120,1205),sourcil=[(641,1128),(725,1129)],cils=[(641,1163),(650,1152),(665,1146),(682,1144),(700,1148),(712,1158),(722,1177),(727,1191)],
      haut=[(641,1176),(652,1176),(660,1165),(675,1155),(690,1153),(705,1157),(715,1168),(724,1190),(727,1192)],bas=[(641,1176),(652,1177),(660,1190),(680,1198),(700,1198),(727,1192)])
    D=dict(x=(799,873),y=(1095,1190),sourcil=[(799,1117),(825,1108),(845,1103),(873,1114)],cils=[(799,1180),(804,1160),(812,1141),(825,1131),(845,1127),(860,1132),(873,1146)],
      haut=[(799,1184),(804,1168),(812,1148),(825,1139),(838,1136),(852,1140),(865,1148),(873,1162)],bas=[(799,1184),(820,1185),(840,1184),(860,1176),(873,1162)])
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',voix,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,'<f4')
    env=np.array([np.sqrt((a[max(0,int((i/FPS-.02)*16000)):int((i/FPS+.045)*16000)]**2).mean()+1e-12) if i/FPS<len(a)/16000 else 0 for i in range(170)])
    env=np.clip(env/np.percentile(env[env>.01],88),0,1.1)**.75; env=gaussian_filter(env,.7); W,H,N=1080,1920,156
else:
    G=dict(x=(824,975),y=(640,792),sourcil=[(824,648),(880,651),(940,667),(975,680)],cils=[(824,713),(850,700),(890,693),(930,705),(955,725),(975,768)],
      haut=[(824,739),(840,722),(870,709),(900,706),(930,712),(955,735),(975,775)],bas=[(824,740),(840,765),(880,785),(910,788),(940,784),(975,776)])
    D=dict(x=(1123,1268),y=(615,776),sourcil=[(1123,662),(1180,643),(1240,624),(1268,632)],cils=[(1123,750),(1135,718),(1155,696),(1190,680),(1220,675),(1250,685),(1268,706)],
      haut=[(1123,766),(1135,735),(1155,708),(1185,690),(1215,687),(1245,697),(1268,720)],bas=[(1123,767),(1180,773),(1220,768),(1250,752),(1268,722)])
    W=H=620; N=210
    # calque de la main : tout ce qui n'est pas le fond jaune, à gauche des cheveux
    f=np.median(I[300:800,60:400].reshape(-1,3),0); yy,xx=np.mgrid[0:I.shape[0],0:I.shape[1]]
    zone=(yy>880)&(yy<1530)&(xx<592)&(xx>120); al=sm((np.abs(I-f).sum(2)-24)/45)*zone
    al=al*1.0; dehors=I.copy(); m=(gaussian_filter(al,4)>.02)&(yy<1500)&zone; dehors[m]=f
    main=np.dstack([I,al*255]).astype('f4')
yo,xo=np.mgrid[0:H,0:W].astype('f4'); LIP=[(721,1300),(735,1303),(760,1303.5),(780,1300),(800,1296),(823,1289)]
def ech(A,X,Y,o=1): return np.dstack([map_coordinates(A[...,c],[Y,X],order=o,mode='nearest') for c in range(A.shape[2])])
def debut(i):
    t=i/FPS; z=seg(t,3.75,4.65); s=1080/1520*(1.10+.012*t)*np.exp(.875*z)   # à la fin : échelle et place de la cage thoracique (image z0000)
    fx,fy=815,1690; ox=(fx*1080/1520)*(1-z)+601*z; oy=(fy*1080/1520+10)*(1-z)+1058*z
    X=(xo-ox)/s+fx; Y=(yo-oy)/s+fy
    th=np.radians(-1.6+3.0*seg(t,.95,1.7)-2.4*seg(t,2.5,3.0)+.5*np.sin(t*2.1)); w=1-sm((Y-1330)/150)
    dx,dy=X-780,Y-1400; X,Y=X+w*th*dy, Y-w*th*dx+w*(1.5*np.sin(t*2.6)-5*np.exp(-((t-2.75)/.16)**2))
    b=np.exp(-((Y-1680)/190)**2); X=X-(X-780)*.007*np.sin(t*2.3)*b; Y=Y+2.2*np.sin(t*2.3)*np.exp(-((Y-1560)/160)**2)
    so=7*(seg(t,2.45,2.65)*(1-seg(t,3.3,3.6)))+3*np.exp(-((t-.55)/.2)**2)          # sourcils levés
    Y=Y+so*(np.exp(-((X-690)/60)**2-((Y-1112)/22)**2)+np.exp(-((X-835)/62)**2-((Y-1097)/24)**2))
    e=env[max(0,min(169,int(round((t-.4)*FPS))))] if t>=.4 else 0
    rond=.24*max(np.exp(-((t-2.5)/.13)**2),np.exp(-((t-3.95)/.17)**2)); O=26*e*(1+rond)
    g=np.exp(-((X-772)/85)**2-((Y-1303)/45)**2); X=X+(X-772)*rond*g*1.15
    li=C(LIP,X); p=np.clip(1-((X-772)/49)**2,0,1)**.62; bas=O*.8*p; hau=O*.2*p; v=Y-li
    gap=np.clip(v+hau+.5,0,1)*np.clip(bas-v+.5,0,1)*(p>0)*np.clip(O/3,0,1); Y0=Y
    up=v<=(bas-hau)/2; Y=np.where(up,Y+hau*(1-sm((-v-16)/22)),Y-np.minimum(bas,1e9)*(1-sm((v-bas-18)/48)))
    Y=np.where(up,np.minimum(Y,np.maximum(li,Y0)),np.maximum(Y,np.minimum(li,Y0)))
    k=cligne(t,(.12,1.75,3.42)); Y=paupiere(X,paupiere(X,Y,k,G),k,D)
    R=ech(I,X,Y)
    if O>1:
        dedans=np.empty_like(R); dedans[:]=(74,17,22); h=v+hau; tot=bas+hau+1e-3
        lang=sm((h/tot-.62)/.2)[...,None]; dedans=dedans*(1-lang)+np.array((196,84,86))*lang
        dent=(np.clip(np.minimum(tot*.34,8)-h+.5,0,1)*np.clip((41-np.abs(X-772))/5,0,1))[...,None]; dedans=dedans*(1-dent)+np.array((244,238,232))*dent
        dedans*=(.72+.28*sm(h/5))[...,None]; R=R*(1-gap[...,None])+dedans*gap[...,None]
    return R
def fin(i):
    t=i/FPS; s=2048/W; X,Y=(xo+.5)*s,(yo+.5)*s
    th=np.radians(1.3*np.sin(t*2.2)); w=1-sm((Y-1080)/170); hx,hy=X+w*th*(Y-1200),Y-w*th*(X-1030)+w*4*np.sin(t*2.7)
    k=cligne(t,(.9,3.3,5.6)); hy=paupiere(hx,paupiere(hx,hy,k,G),k,D); R=ech(dehors,hx,hy)
    am=np.radians(9)*np.sin(t*7.2)*(1-seg(t,3.0,3.7)); q=1-sm((Y-1370)/150)
    c,n=np.cos(am*q),np.sin(am*q); u,vv=X-396,Y-1519; M=ech(main,396+c*u+n*vv,1519-n*u+c*vv); a=M[...,3:]/255; return R*(1-a)+M[...,:3]*a
L=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else range(N)
for i in L: Image.fromarray(np.clip((debut if mode=='debut' else fin)(i),0,255).astype('u1')).save(f'{out}/{i:04d}.webp',quality=93)
