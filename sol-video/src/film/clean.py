# remove signatures, pseudo-text and the soft-drink logo; crop the poster margin of 26. Coordinates in 1920x1076.
import cv2,numpy as np,glob,os
D='/mnt/user-data/uploads/50/_sol-video/2880/';O='/root/w/tex/w/';os.makedirs(O,exist_ok=True)
def rects(a,rs,thr=14,grow=5,r=6):
    k=a.shape[1]/1920
    for (x0,y0,x1,y1) in rs:
        x0,y0,x1,y1=[int(v*k) for v in (x0,y0,x1,y1)];y1=min(y1,a.shape[0]);x1=min(x1,a.shape[1])
        p=24;X0,Y0,X1,Y1=max(0,x0-p),max(0,y0-p),min(a.shape[1],x1+p),min(a.shape[0],y1+p)
        s=a[Y0:Y1,X0:X1];m=np.zeros(s.shape[:2],np.uint8);g=cv2.cvtColor(s,cv2.COLOR_BGR2GRAY)
        if thr:
            md=cv2.medianBlur(g,min(61,(min(g.shape)//2)*2-1));d=(cv2.absdiff(g,md)>thr).astype(np.uint8)*255;d=cv2.dilate(d,np.ones((grow,grow),np.uint8))
            m[y0-Y0:y1-Y0,x0-X0:x1-X0]=d[y0-Y0:y1-Y0,x0-X0:x1-X0]
        else:m[y0-Y0:y1-Y0,x0-X0:x1-X0]=255
        a[Y0:Y1,X0:X1]=cv2.inpaint(s,m,r,cv2.INPAINT_TELEA)
    return a
C={'02':[(1780,1000,1870,1060)],'13':[(1670,1000,1915,1070)],'19a':[(1740,1010,1905,1074)],'32':[(50,990,300,1060)],'36':[(0,1015,250,1070)],'37':[(1780,1025,1920,1076)],'45':[(1750,970,1880,1030)],'49':[(1800,1015,1919,1074)],'47':[(1415,180,1450,230)]}
for f in sorted(glob.glob(D+'*.jpg')):
    n=os.path.basename(f)[:-4]
    if n in('03a','03b','16','28','19b'):continue
    a=cv2.imread(f);k=a.shape[1]/1920
    if n in C:a=rects(a,C[n])
    if n=='20':
        a=rects(a,[(1780,1010,1900,1070)])
        # the grey band with letter-like strokes: rebuild from its own clean strip
        y0,y1=int(745*k),a.shape[0];b=a[y0:].astype(np.float32);bl=cv2.GaussianBlur(cv2.medianBlur(cv2.resize(a[y0:],None,fx=.125,fy=.125),31),(0,0),6);bl=cv2.resize(bl,(b.shape[1],b.shape[0]),interpolation=cv2.INTER_CUBIC).astype(np.float32)
        s0,s1=int(700*k),int(780*k);x0,x1=int(1000*k),int(1700*k);t=a[s0+int(5*k):s1,x0:x1].astype(np.float32);t=t-cv2.GaussianBlur(t,(0,0),14*k)
        h,w=b.shape[:2];tt=np.concatenate([t,t[::-1]],0);tt=np.concatenate([tt]*(h//tt.shape[0]+1),0)[:h];tt=np.concatenate([tt]*(w//tt.shape[1]+1),1)[:,:w]
        ph=np.exp(1j*np.angle(np.fft.fft2(np.random.default_rng(3).normal(size=(h,w)))));tx=np.stack([np.fft.ifft2(np.abs(np.fft.fft2(tt[...,c]))*ph).real for c in range(3)],-1).astype(np.float32);tx*=t.std()/max(tx.std(),1e-3)
        al=np.clip((np.arange(b.shape[0])/(60*k)),0,1)[:,None,None];a[y0:]=np.clip(b*(1-al)+(bl+tx*1.0)*al,0,255).astype(np.uint8)
    if n=='37':
        x0,x1,y0,y1=[int(v*k) for v in(150,392,462,566)];s=a[y0:y1,x0:x1];src=a[int(596*k):int(596*k)+(y1-y0),x0:x1].copy()
        m=np.zeros(s.shape[:2],np.float32);m[8:-8,int(10*k):-int(10*k)]=1;m=cv2.GaussianBlur(m,(0,0),5)[...,None];a[y0:y1,x0:x1]=(s*(1-m)+src*m).astype(np.uint8)
    if n=='26':a=a[0:int(1009*k),int(96*k):int(1896*k)];a=cv2.resize(a,(2880,1614),interpolation=cv2.INTER_CUBIC)
    a=cv2.resize(a,(2880,1614),interpolation=cv2.INTER_CUBIC) if a.shape[1]>=2000 else cv2.resize(a,(1920,1076),interpolation=cv2.INTER_CUBIC)
    cv2.imwrite(O+n[:2]+'.jpg',a,[1,94])
R=[('02',1500,850,420,226),('13',1500,850,420,226),('19',1500,850,420,226),('20',0,650,1920,426),('32',0,850,420,226),('36',0,850,420,226),('37',60,400,420,226),('37',1500,850,420,226),('45',1500,850,420,226),('49',1500,850,420,226),('47',1300,100,420,226),('26',0,0,1920,1076)]
T=[]
for n,x,y,w,h in R:
    a=cv2.imread(O+n+'.jpg');k=a.shape[1]/1920;T.append(cv2.resize(a[int(y*k):int((y+h)*k),int(x*k):int((x+w)*k)],(480,260)))
cv2.imwrite('/root/w/o/cl.jpg',np.vstack([np.hstack(T[i:i+4]) for i in(0,4,8)]))
