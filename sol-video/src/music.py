# original 15 s cue: felt piano -> guzheng-like plucks -> dry mallets & bass, one harmony throughout
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;D=15.6;N=int(SR*D);L=np.zeros(N);Rr=np.zeros(N);rng=np.random.default_rng(5)
f=lambda m:440*2**((m-69)/12)
def put(s,t,pan=0,g=1):
    i=int(t*SR)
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
P1,P2=6.16,10.51
_n=iter((19,13))
def NN(): return next(_n)
b=.3125 # eighth note, 96 bpm
# world 1: D major, rolling left hand
ch=[(50,57,62,66),(47,54,62,66),(55,59,62,67),(57,61,64,69)]
for i in range(NN()):
    c=ch[(i//4)%4];put(piano(c[i%4],2.2,.55+.12*(i%4==0)),.1+i*b,-.25)
for t,m in[(0,78),(2,81),(3,83),(4,81),(6,78),(8,74),(9,76),(10,79),(12,83),(13,81),(14,79),(16,76),(18,78)]:put(piano(m,2.6,.8),.1+t*b,.25)
put(pad((50,57,62,66),6.6),0,0)
# world 2: pentatonic plucks, space
t0=P1
put(pad((47,54,59,62),4.9,.9),t0-.3)
for t,m,v in[(0,71,1),(1,74,.8),(2,76,.8),(3,78,.95),(5,81,1),(6,78,.7),(7,76,.75),(8,74,.9),(10,71,.8),(11,69,.8),(12,71,1),(13,76,.8)]:put(pluck(m,2.4,v,bend=1),t0+t*b,.15*np.sin(t))
for t,m in[(0,47),(4,54),(8,43),(12,45)]:put(pluck(m,3,.9),t0+t*b,-.2)
for i,m in enumerate((83,86,88,90,93)):put(pluck(m,1.2,.4),P2-.42+i*.07,.4)
# world 3: dry, syncopated
t0=P2;prog=[(38,(62,66,69)),(43,(62,67,71)),(45,(61,64,69)),(38,(62,66,69))]
for i in range(NN()):
    c=prog[(i//4)%4] if i<12 else prog[3];put(bass(c[0]+(12 if i%4==2 else 0),v=1 if i%2==0 else .6),t0+i*b,0)
    put(mallet(c[1][i%3]+12,.75),t0+i*b,.45*(-1)**i)
    if i%2==1:put(mallet(c[1][(i+1)%3]+24,.35,.4),t0+(i+.5)*b,-.5)
    h=noise(.05,6000,12000)*np.exp(-np.arange(int(.05*SR))/SR*80);put(h,t0+(i+.0)*b,.3,.10 if i%2 else .17)
    if i%4==2:h=noise(.12,900,4500)*np.exp(-np.arange(int(.12*SR))/SR*40);put(h,t0+i*b,-.1,.42)
for t,m in[(0,78),(3,81),(6,83),(8,81),(10,79)]:put(piano(m+0,1.4,.85),t0+t*b,.1)
put(piano(74,3,1),14.2,0);put(piano(62,3,.8),14.2,0)
# portals: rising air + low bloom
for p in(P1,P2):
    d=1.5;t=np.arange(int(d*SR))/SR;s=noise(d,300,5200)*np.exp(-((t-1.0)/.28)**2);put(s,p-1.0,0,.23)
    t=np.arange(int(1.2*SR))/SR;put(np.sin(2*np.pi*(62*t-9*t*t))*np.exp(-t*4)*.5,p,0,.7)
# sea bed, louder at the beach
t=np.arange(N)/SR;sea=noise(D,150,1800)*(0.5+.5*np.sin(2*np.pi*t/4.4-1)**2)*np.interp(t,[0,5.7,6.5,10.2,10.8,15],[1,.9,.25,.25,.5,.5]);L+=sea*.035;Rr+=np.roll(sea,2400)*.035
# paws: gallop pattern (gait period set by picture)
import sys
G=float(sys.argv[1]) if len(sys.argv)>1 else .5
k=0
while .6+k*G<14.9:
    for o,g in((0,1),(.12,.8),(.42,.9),(.54,.7)):
        tt=.6+(k+o)*G
        if tt<14.9:
            hi=1400 if tt<P1 else 900 if tt<P2 else 2600
            s=noise(.07,120,hi)*np.exp(-np.arange(int(.07*SR))/SR*55);put(s,tt,0,.10*g*(1.3 if tt>P2 else 1))
    k+=1
def rev(x,seed):
    r=np.random.default_rng(seed);t=np.arange(int(1.7*SR))/SR;ir=r.normal(size=len(t))*np.exp(-t*3.6);ir=sosfilt(butter(1,[250,6000],'band',fs=SR,output='sos'),ir);ir/=np.sqrt((ir**2).sum());return fftconvolve(x,ir)[:N]
o=np.stack([L+.22*rev(L,1),Rr+.22*rev(Rr,2)],1);o*=np.interp(t,[0,.05,14.7,15.0,15.6],[0,1,1,0.0,0])[:,None]
o=o[:SR*15];o=np.tanh(o/np.abs(o).max()*1.5);o*=.84/np.abs(o).max()
wavfile.write('o/music.wav',SR,(o*32767).astype(np.int16));print(o.shape,np.sqrt((o**2).mean()))
