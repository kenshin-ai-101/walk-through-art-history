# original score for the full film: one song in D, re-orchestrated at every portal
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;import json
IN=json.load(open('/root/w/o/info.json'));DUR=IN['d'];OFF=6.2;D=DUR+OFF+.6;N=int(SR*D);L=np.zeros(N);Rr=np.zeros(N);rng=np.random.default_rng(5)
f=lambda m:440*2**((m-69)/12)
def put(s,t,pan=0,g=1):
    i=int((t+OFF)*SR)
    if i>=N:return
    s=s[:N-i]*g;L[i:i+len(s)]+=s*np.cos((pan+1)*np.pi/4);Rr[i:i+len(s)]+=s*np.sin((pan+1)*np.pi/4)
def piano(m,d=2.4,v=1):
    t=np.arange(int(d*SR))/SR;x=0
    for k in range(1,9):
        fk=f(m)*k*np.sqrt(1+.0004*k*k);x=x+np.sin(2*np.pi*fk*t+k)*np.exp(-t*(1.1+.75*k))*(.62**(k-1))*(v**(k*.35))
    n=rng.normal(size=len(t))*np.exp(-t*90)*.05
    return (x+n)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.1)*.24*v
def pluck(m,d=2.2,v=1,bend=0):
    p=int(SR/f(m));b=rng.uniform(-1,1,p);b=np.convolve(b,np.ones(3)/3,'same');n=int(d*SR);y=np.zeros(n);y[:p]=b
    for i in range(p,n,p):
        a=y[i-p:i];q=np.roll(a,1);s=.4985*(a+q);e=min(p,n-i);y[i:i+e]=s[:e]
    t=np.arange(n)/SR
    if bend:y=np.interp(t+bend*.0009*np.sin(2*np.pi*5.2*t)*np.minimum(1,t*2),t,y)
    return y*np.minimum(1,(d-t)/.1)*.42*v
def mallet(m,v=1,d=.7):
    t=np.arange(int(d*SR))/SR;return (np.sin(2*np.pi*f(m)*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*f(m)*3.98*t)*np.exp(-t*22))*.34*v
def bass(m,d=.42,v=1):
    t=np.arange(int(d*SR))/SR;x=sum(np.sin(2*np.pi*f(m)*k*t)/k for k in(1,2,3));return x*np.exp(-t*4)*np.minimum(1,t/.005)*np.minimum(1,(d-t)/.05)*.30*v
def pad(ms,d,v=1):
    t=np.arange(int(d*SR))/SR;x=0
    for m in ms:
        for dt in(-.06,.05):x=x+sum(np.sin(2*np.pi*f(m+dt)*k*t+m+k)/k**1.8 for k in(1,2,3,4))
    return x*np.minimum(1,t/.8)*np.minimum(1,(d-t)/.9)*.022*v
def noise(d,lo,hi):
    return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),rng.normal(size=int(d*SR)))

def env(n,a,r,d):
    t=np.arange(n)/SR;return np.minimum(1,t/a)*np.minimum(1,(d-t)/r)
def organ(m,d,v=1):
    t=np.arange(int(d*SR))/SR;x=sum(g*np.sin(2*np.pi*f(m)*k*t+k) for k,g in((.5,.5),(1,1),(2,.7),(3,.35),(4,.4),(6,.15),(8,.12)));return x*env(len(t),.03,.12,d)*.07*v
def harpsi(m,d=1.1,v=1):
    t=np.arange(int(d*SR))/SR;x=sum(np.sin(2*np.pi*f(m)*k*t+k*k)*np.exp(-t*(2.2+.5*k))/k**.75 for k in range(1,15) if f(m)*k<16000);return x*env(len(t),.001,.05,d)*.10*v
def strings(m,d,v=1):
    t=np.arange(int(d*SR))/SR;x=0
    for dt in(-.07,0,.08):
        vb=.004*np.sin(2*np.pi*(5.1+dt)*t)*np.minimum(1,t*2);ph=2*np.pi*f(m+dt)*(t+vb/6)
        x=x+sum(np.sin(k*ph+k+dt*40)/k**1.35 for k in range(1,10) if f(m)*k<12000)
    return x*env(len(t),min(.12,d/3),min(.2,d/3),d)*.055*v
def brass(m,d,v=1):
    t=np.arange(int(d*SR))/SR;b=np.minimum(1,t/.06)*np.exp(-t*1.2);x=sum(np.sin(2*np.pi*f(m)*k*t+.3*k)*b**(k*.45)/k**.7 for k in range(1,10) if f(m)*k<12000);return x*env(len(t),.015,.08,d)*.10*v
def bell(m,d=2.6,v=1):
    t=np.arange(int(d*SR))/SR;return np.sin(2*np.pi*f(m)*t+2.2*np.exp(-t*3)*np.sin(2*np.pi*f(m)*3.5*t))*np.exp(-t*2)*env(len(t),.002,.1,d)*.20*v
def synth(m,d,v=1,cut=9):
    t=np.arange(int(d*SR))/SR;c=2+cut*np.exp(-t*7);x=0
    for dt in(-.08,.08):x=x+sum(np.sin(2*np.pi*f(m+dt)*k*t+k*dt*9)/k*np.clip(c-k+1,0,1) for k in range(1,12) if f(m)*k<15000)
    return x*env(len(t),.004,.05,d)*.12*v
def chip(m,d,v=1):
    t=np.arange(int(d*SR))/SR;return sum(np.sin(2*np.pi*f(m)*k*t)/k for k in(1,3,5,7) if f(m)*k<16000)*np.exp(-t*3)*env(len(t),.002,.03,d)*.16*v
def flute(m,d,v=1):
    t=np.arange(int(d*SR))/SR;x=np.sin(2*np.pi*f(m)*t+.12*np.sin(2*np.pi*5*t)*np.minimum(1,t*3))+.22*np.sin(4*np.pi*f(m)*t);return (x+noise(d,900,5000)[:len(t)]*.10)*env(len(t),.05,.1,d)*.15*v
def kick(v=1):
    t=np.arange(int(.32*SR))/SR;return np.sin(2*np.pi*(48*t+6*(1-np.exp(-t*30))))*np.exp(-t*11)*.55*v
def snare(v=1):
    n=int(.16*SR);t=np.arange(n)/SR;return (noise(.16,900,7500)[:n]*.45+np.sin(2*np.pi*190*t)*.4)*np.exp(-t*24)*.35*v
def hat(v=1):
    n=int(.05*SR);return noise(.05,6500,14000)[:n]*np.exp(-np.arange(n)/SR*85)*.20*v
P=IN['p'];ID=IN['n'];K=lambda t:sum(t>=p for p in P)
# lead, accompaniment, drum pattern, mood (0 bright, 1 dark), level of motion
S={1:('strings','strings',0,1),2:('brass','mallet',2,0),3:('piano','piano',0,0),4:('mallet','pluck',0,0),5:('flute','pluck',0,0),6:('organ','organ',0,1),7:('strings','piano',2,0),8:('flute','harpsi',0,0),9:('strings','harpsi',0,1),10:('strings','organ',0,1),11:('harpsi','harpsi',0,0),12:('strings','piano',0,0),13:('piano','pluck',0,0),14:('flute','pluck',0,0),15:('bell','bell',0,1),16:('pluck','pluck',0,0),17:('strings','piano',0,1),18:('organ','organ',2,1),
19:('chip','mallet',1,0),20:('piano','mallet',3,0),21:('mallet','piano',0,1),22:('strings','piano',0,1),24:('mallet','synth',1,0),25:('piano','mallet',2,0),27:('mallet','pluck',3,0),30:('synth','mallet',1,1),31:('bell','piano',0,0),23:('mallet','piano',1,0),26:('brass','mallet',2,1),28:('mallet','mallet',1,0),29:('bell','pluck',0,1),32:('strings','piano',0,1),33:('mallet','piano',3,1),34:('bell','bell',0,1),35:('flute','piano',0,0),36:('brass','synth',2,0),37:('brass','chip',1,0),38:('brass','piano',3,0),39:('synth','mallet',2,1),40:('bell','mallet',3,1),41:('synth','synth',2,1),42:('chip','synth',1,0),43:('synth','synth',1,1),44:('synth','synth',1,1),45:('strings','bell',0,1),46:('synth','bell',1,0),47:('flute','synth',3,0),49:('strings','piano',0,0),50:('piano','strings',0,0)}
LD={'piano':lambda m,d,v:piano(m,2.4,v),'pluck':lambda m,d,v:pluck(m,2.2,v,bend=1),'mallet':lambda m,d,v:mallet(m+12,1.2*v,.9),'bell':lambda m,d,v:bell(m+12,2.4,.8*v),'harpsi':lambda m,d,v:harpsi(m,1.2,1.1*v),'organ':lambda m,d,v:organ(m,d+.1,1.5*v),'strings':lambda m,d,v:strings(m,d+.18,1.25*v),'brass':lambda m,d,v:brass(m,d+.05,1.1*v),'synth':lambda m,d,v:synth(m,d+.08,.9*v),'chip':lambda m,d,v:chip(m,d,.9*v),'flute':lambda m,d,v:flute(m,d+.1,1.2*v)}
AC={'piano':lambda m,v:piano(m,1.8,.6*v),'pluck':lambda m,v:pluck(m,1.6,.5*v),'mallet':lambda m,v:mallet(m+12,.75*v,.6),'bell':lambda m,v:bell(m+12,1.4,.35*v),'harpsi':lambda m,v:harpsi(m,.8,.65*v),'organ':lambda m,v:organ(m,.42,1.0*v),'strings':lambda m,v:strings(m,.34,.85*v),'synth':lambda m,v:synth(m,.26,.6*v,5),'chip':lambda m,v:chip(m,.22,.45*v)}
# eight-bar harmony, bright and dark versions share bass motion so the change at a portal never clashes
B0=[(50,(62,66,69)),(47,(62,66,71)),(43,(62,67,71)),(45,(61,64,69)),(54,(62,66,69)),(52,(64,67,71)),(43,(62,67,71)),(45,(61,64,69))]
B1=[(47,(62,66,71)),(47,(62,66,71)),(43,(62,67,71)),(42,(61,66,69)),(47,(62,66,71)),(52,(64,67,71)),(43,(62,67,71)),(42,(61,66,69))]
# melody: (eighth, length, note) over the eight bars, two verses
M=[[(0,3,78),(3,1,76),(4,4,74)],[(0,2,74),(2,2,78),(4,4,81)],[(0,3,83),(3,1,81),(4,2,79),(6,2,78)],[(0,6,76),(6,2,78)],[(0,3,81),(3,1,78),(4,2,74),(6,2,78)],[(0,3,79),(3,1,78),(4,4,76)],[(0,2,74),(2,2,76),(4,2,79),(6,2,83)],[(0,4,81),(4,2,76),(6,2,73)]]
M2=[[(0,1,74),(1,1,78),(2,2,81),(4,3,86),(7,1,85)],[(0,3,83),(3,1,81),(4,2,78),(6,2,81)],[(0,2,83),(2,1,86),(3,1,83),(4,4,79)],[(0,3,81),(3,1,79),(4,2,76),(6,2,81)],[(0,2,86),(2,2,81),(4,2,78),(6,2,81)],[(0,3,88),(3,1,86),(4,4,83)],[(0,2,86),(2,2,83),(4,2,79),(6,2,83)],[(0,3,85),(3,1,83),(4,4,81)]]
REST=[(e['at']+.2,(e.get('rel') or 1e9)) for e in IN['e'] if e['kind']!='wait']
b=.3125;ST0=.35;END=P[-1]+.2;bar=8*b
nb=int((DUR-ST0)/bar)+1
cache={}
def C(key,fn):
    if key not in cache:cache[key]=fn()
    return cache[key]
for i in range(nb):
    t0=ST0+i*bar;verse=(i//8)%2
    for e in range(8):
        t=t0+e*b
        if t>DUR-5.5:break
        k=K(t+.02);ld,ac,dr,mood=S[ID[k]];calm=any(x<t<y for x,y in REST) and ID[k]!=50;dr=0 if calm else dr;last=ID[k]==50;arc=.72+.28*min(1,t/120)
        ro,tr=(B1 if mood else B0)[i%8]
        if t<P[-1]+3:
            pat=[0,1,2,1,0,2,1,2] if i%2 else [0,2,1,2,0,1,2,1];n=tr[pat[e]]-(12 if e%4==0 and ac not in('mallet','bell') else 0)
            put(C(('a',ac,n,e%4==0),lambda:AC[ac](n,1 if e%4==0 else .8)),t,.35*(-1)**e,(.62 if ac!='mallet' else .8)*(.7 if calm else 1)*(.6 if last else 1))
        for (q,dl,m) in (M2 if verse else M)[i%8]:
            if q==e:
                if mood and m in(73,85):m-=0
                put(C(('l',ld,m,dl),lambda:LD[ld](m,dl*b,1)),t,.12,(.5 if calm else .80)*arc)
        if e in(0,4) or (dr in(1,2) and e%2==0):
            g=.85 if e in(0,4) else .5
            if not last or e==0:put(C(('b',ro,dr>0),lambda:bass(ro-12 if ro>47 else ro,.9 if dr==0 else .4)),t,0,g*(.7 if last else 1))
        if dr==1:
            if e in(0,3,4):put(C('k',kick),t,0,.75)
            if e in(2,6):put(C('s',snare),t,-.1,.6)
            put(C('h',hat),t,.3,.5 if e%2 else .8)
        if dr==2:
            if e in(0,4):put(C('k',kick),t,0,.8)
            if e in(3,6,7):put(C('s',snare),t,.1,.32)
        if dr==3:
            put(C('h',hat),t,.3,.6 if e%2 else .3)
            if e==0:put(C('k',kick),t,0,.5)
    # quiet pad holds the song together
    k=K(t0+.6);mood=S[ID[k]][3];ro,tr=(B1 if mood else B0)[i%8]
    if t0<DUR-7:put(C(('p',i%8,mood),lambda:pad((ro,)+tr,bar+.9,1.0)),t0-.2 if t0>.2 else t0,0,.85)

# prelude: paper unfolds, a bell-like line climbs as the route draws itself, a breath, and the tune starts
def paper(d,v):
    n=int(d*SR);t=np.arange(n)/SR;x=noise(d,1400,9000)[:n];g=np.zeros(n)
    for c in rng.uniform(.03,d-.08,int(d*26)):g+=np.exp(-np.abs(t-c)*rng.uniform(60,220))*rng.uniform(.2,1)
    return x*(g*.8+.25)*np.sin(np.pi*t/d)**.8*v
put(paper(1.05,.17),-5.4,.0);put(paper(.95,.15),-1.4,0)
put(pad((47,54,62,66),2.9,1.3),-6.1);put(pad((43,55,62,67),2.3,1.3),-3.7);put(pad((45,57,61,64),2.3,1.3),-1.8)
for t0,m,v in((-6.0,62,.5),(-5.6,66,.5),(-5.2,71,.6),(-4.6,74,.6)):put(piano(m,2.6,v),t0,-.1)
up=(62,66,69,71,74,76,78,81,83,86,88,90,93)
for i,m in enumerate(up):
    tt=-4.1+2.35*(i/(len(up)-1))**.92;put(pluck(m,1.8,.55),tt,-.5+i/12);put(bell(m,1.6,.30),tt,.5-i/12)
put(bell(98,2.4,.5),-1.72,.2);put(piano(69,2.0,.6),-1.35,0);put(piano(73,1.8,.6),-.75,.1);put(piano(76,1.4,.7),-.2,.1);put(bass(45,1.2,.5),-1.35)
# last picture: the tune comes home on piano alone
e0=ST0+bar*(int((DUR-5.5-ST0)/bar)+0);tt=DUR-5.3
for q,m,v in((0,62,.7),(.0,69,.6),(.9,74,.7),(1.8,78,.6),(2.7,86,.45)):put(piano(m,3.0,v),tt+q,0,.9)
put(pad((50,57,62,66),5.2,1.2),tt-.2)
# portals: rising air, low bloom, and a small upward run that hands over to the next world
TC=[c-.42 for c in IN["c"]]
for j,p in enumerate(P):
    c=TC[j];d=1.0;t=np.arange(int(d*SR))/SR;put(noise(d,2600,11000)[:len(t)]*(t/d)**2*np.minimum(1,(d-t)/.12),c-1.0,.25*(-1)**j,.05)
    for i,m in enumerate((86,90,93,98,102)):put(C(('g',m),lambda:bell(m,1.2,.4)),c-.95+i*.17,-.4+.2*i,.20)
    d=1.6;t=np.arange(int(d*SR))/SR;put(noise(d,260,4200)[:len(t)]*np.exp(-((t-.45)/.30)**2),c-.35,.3*(-1)**j,.15)
    t=np.arange(int(1.2*SR))/SR;put(np.sin(2*np.pi*(62*t-9*t*t))*np.exp(-t*4.2)*np.minimum(1,t/.02)*.42,c,0,.65)
    for i,m in enumerate((81,86,88,93)):put(C(('r',m),lambda:mallet(m,.5,.5)),p-.28+i*.07,.5-.2*i,.33)
sea=noise(D,150,1800)[:N];t=np.arange(N)/SR-OFF;sea*=(.45+.55*np.sin(2*np.pi*t/4.4-1)**2)*np.interp(t,[0,6,8,P[-1]-1,P[-1]+2,DUR],[1,.8,.35,.35,1,1]);L+=sea*.030;Rr+=np.roll(sea,2400)*.030
wet={3:1,16:0,44:1,46:1,49:1}
PAW={m:[C(('paw',m,h),lambda:noise(.07,120,hz)[:3360]*np.exp(-np.arange(3360)/SR*55)) for h in range(3)] for m,hz in((0,1300),(1,2600))}
jig=lambda n,v:sum(np.pad(np.sin(2*np.pi*fr*np.arange(int(.35*SR))/SR)*np.exp(-np.arange(int(.35*SR))/SR*(16+3*i)),(i*2160,(n-i)*2160)) for i,fr in enumerate((5210,6340,4870,5890,6720,5130)[:n]))*v
for i,tt in enumerate(IN['s']):
    put(PAW[wet.get(ID[K(tt)],0)][i%3],tt,0,.085*(1,.8,.95,.7)[i%4])
    if i%8==0:put(jig(2,.012),tt,.1)
# Sol stops, the owner catches up: two whistled notes, the collar answers, soft strokes, and off again
def whistle(v):
    t=np.arange(int(.62*SR))/SR;fr=np.where(t<.24,1560+500*(t/.24)**2,1750-260*((t-.24)/.38));g=np.minimum(1,t/.03)*np.minimum(1,(.62-t)/.12)*(1-.85*np.exp(-((t-.25)/.022)**2));n=noise(.62,1300,2600)[:len(t)]*.10;return (np.sin(2*np.pi*np.cumsum(fr)/SR)+n)*g*v
def stroke(v):
    n=int(.55*SR);t=np.arange(n)/SR;return noise(.55,500,3600)[:n]*np.sin(np.pi*t/.55)**2*v
for e in IN['e']:
    at,h=e['at'],e['hold0'];r=e.get('rel') or e.get('leave')
    if e['kind']=='wait':put(whistle(.05),h-.35,-.15);put(jig(5,.045),at+.35,.1);put(jig(4,.04),r+.1,.1)
    else:
        put(jig(5,.045),at+.45,.1)
        for q in np.arange(h+.25,h+e['hold']-.35,.683):put(stroke(.075),q,.12)
        put(jig(6,.05),r+.35,.1)
def rev(x,seed):
    r=np.random.default_rng(seed);t=np.arange(int(1.7*SR))/SR;ir=r.normal(size=len(t))*np.exp(-t*3.6);ir=sosfilt(butter(1,[250,6000],'band',fs=SR,output='sos'),ir);ir/=np.sqrt((ir**2).sum());return fftconvolve(x,ir)[:N]
o=np.stack([L+.22*rev(L,1),Rr+.22*rev(Rr,2)],1);o*=np.interp(np.arange(N)/SR,[0,.05,DUR+OFF-1.6,DUR+OFF-.05,D],[0,1,1,0,0])[:,None]
o=o[:int(SR*(DUR+OFF))];q=np.percentile(np.abs(o),99.9);o=np.tanh(o/q*.8);o*=.84/np.abs(o).max()
wavfile.write('o/music.wav',SR,(o*32767).astype(np.int16))
w=SR*4;print(len(o)/SR,'rms per 4 s dB',[round(20*np.log10(np.sqrt((o[i:i+w]**2).mean())+1e-9),1) for i in range(0,len(o)-w,w)])
