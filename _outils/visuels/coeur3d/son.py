import numpy as np,subprocess
from scipy.io import wavfile
R=44100;D=45;V=6.0
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af','loudnorm=I=-16:TP=-2,aresample=44100','-ac','1','-f','f32le','-'],capture_output=True).stdout,'<f4').copy()
o=np.zeros(R*D+R)
for f,t in(('lea.mp3',.4),('voix.mp3',V)): x=rd(f); i=int(t*R); x=x[:len(o)-i]; o[i:i+len(x)]+=x
vx=o.copy()
def coup(f,d,g):
    t=np.arange(int(.32*R))/R; ph=2*np.pi*(f*t+f*.35*d*(1-np.exp(-t/d))); return g*np.sin(ph)*np.exp(-t/d)*np.minimum(1,t/.004)+g*.35*np.sin(2*ph)*np.exp(-t/(d*.6))*np.minimum(1,t/.004)
Z0,Z1=4.5,8.3
P=[(Z1,0),(Z1+.3,0),(15.9,4.5),(18.2,4.52),(19.9,4.66),(22.2,5),(22.9,5.15),(24.7,5.18),(25.3,5.24),(26.1,5.3),(28.8,5.5),(30.2,6),(31.05,6.15),(31.17,6.19),(31.55,6.5),(32.2,7),(38.2,13)]
T,Y=map(np.array,zip(*P)); ev=[]
for k in range(13):
    for q,s in((.19,1),(.50,2)):
        if k+q>Y[0]: ev.append((float(np.interp(k+q,Y,T)),s))
for q,s in((.19,1),(.5,2)): ev.append((Z0+(Z1-Z0)*q,s))
ev+= [(3.45,1),(3.75,2)]
for t,s in ev:
    if t>38: continue
    g=.62 if 31<t<31.7 else (.34 if t<6 else .20)
    c=coup(52 if s==1 else 68,.085 if s==1 else .06,g); i=int(t*R); o[i:i+len(c)]+=c
o=o[:R*D]; o*=min(1,.95/np.abs(o).max()); wavfile.write('son.wav',R,(o*32767).astype('i2')); print(len(ev),'coups', [round(e[0],2) for e in ev if 30<e[0]<33])
