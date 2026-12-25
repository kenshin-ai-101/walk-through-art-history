import cv2,numpy as np
U='/mnt/user-data/uploads/50/_sol-video/4k/'
def load(n): return cv2.imread(U+n+'.jpg')
def fill(img,mask,scale=8,noise=0.6):
    """inpaint: smooth low-res fill + texture borrowed from a shifted region"""
    h,w=img.shape[:2]; s=(w//scale,h//scale)
    m=cv2.dilate(mask,np.ones((9,9),np.uint8),iterations=2)
    ms=(cv2.resize(m,s,interpolation=cv2.INTER_AREA)>8).astype(np.uint8)*255
    lo=cv2.inpaint(cv2.resize(img,s,interpolation=cv2.INTER_AREA),ms,9,cv2.INPAINT_TELEA)
    return m,cv2.resize(cv2.GaussianBlur(lo,(0,0),2),(w,h),interpolation=cv2.INTER_CUBIC)
def detail(src): return src.astype(np.int16)-cv2.resize(cv2.GaussianBlur(cv2.resize(src,None,fx=.125,fy=.125,interpolation=cv2.INTER_AREA),(0,0),3),(src.shape[1],src.shape[0]),interpolation=cv2.INTER_CUBIC).astype(np.int16)
def comp(img,low,det,m):
    a=cv2.GaussianBlur(cv2.resize(m,None,fx=.25,fy=.25),(0,0),3);a=cv2.resize(a,(img.shape[1],img.shape[0]))[...,None].astype(np.float32)/255
    f=np.clip(low.astype(np.int16)+det,0,255)
    return (img*(1-a)+f*a).astype(np.uint8)
def save(n,i,q=93): cv2.imwrite('tex/'+n,i,[cv2.IMWRITE_JPEG_QUALITY,q])


im=load('28');H,W=im.shape[:2];S=W/1920
P=lambda pts,k=None:np.array([[int(x*S),int(y*S)] for x,y in pts],np.int32)
def poly(pts):
    z=np.zeros((H,W),np.uint8);cv2.fillPoly(z,[P(pts)],255);return z
lum=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
I=lambda v:int(v*S)
med=np.array([200,226,241]);r=im[I(790):I(815),I(1010):I(1080)].reshape(-1,3);med=np.percentile(r,35,axis=0);print(med)
rng=np.random.default_rng(1)
gr=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),1.6);gr=gr/gr.std()*3.5
bg=im.astype(np.float32)
def put(mask,col):
    global bg
    a=cv2.GaussianBlur(mask,(0,0),1.5)[...,None]/255.
    bg=bg*(1-a)+np.clip(col+gr[...,None],0,255)*a
# extend cylinders down over chair backs
for x0,x1,y0,y1 in [(1321,1447,783,856),(1540,1716,790,866)]:
    col=im[I(y0-14):I(y0),I(x0):I(x1)].astype(np.float32).mean(0,keepdims=True)
    t=np.zeros_like(bg);t[:,I(x0):I(x1)]=col
    z=np.zeros((H,W),np.uint8);cv2.rectangle(z,(I(x0),I(y0)),(I(x1),I(y1)-I(8)),255,-1);cv2.ellipse(z,(I((x0+x1)/2),I(y1)-I(8)),(I((x1-x0)/2),I(8)),0,0,180,255,-1)
    keep=z
    put(poly([(1175,822),(1300,840),(1530,850),(1790,872),(1920,885),(1920,1076),(1500,1076),(1240,945)]),med) if x0==1321 else None
    put(keep,t)
put(poly([(855,785),(960,783),(960,806),(855,800)]),med)
put(poly([(452,724),(466,724),(325,1076),(0,1076),(0,960)]),med)
# sea rows
src=im[:,I(0):I(60)].astype(np.float32)
sea=np.zeros_like(bg);reps=int(np.ceil(W/src.shape[1]/2))
row=np.hstack([src,src[:,::-1]]);row=np.tile(row,(1,reps,1))[:,:W]
yy=np.arange(H);top=I(724);lim=I(905);span=lim-I(800);yy2=np.where(yy>lim,lim-np.abs((yy-lim)%(2*span)-0)*0-np.minimum((yy-lim)%(2*span),2*span-(yy-lim)%(2*span)),yy)
sea=row[yy2]
a=cv2.GaussianBlur(poly([(0,880),(150,880),(445,722),(454,722),(190,1076),(0,1076)]),(0,0),1.5)[...,None]/255.
bg=bg*(1-a)+sea*a
save('28_bg.jpg',np.clip(bg,0,255).astype(np.uint8));save('28_fg.jpg',im)
chairs=poly([(1175,775),(1300,780),(1520,775),(1780,835),(1800,900),(1920,930),(1920,1076),(1500,1055),(1240,935)])
line=cv2.morphologyEx(lum,cv2.MORPH_BLACKHAT,np.ones((41,41),np.uint8))
A=np.clip((120-lum.astype(int))*4,0,255).astype(np.uint8);A=np.minimum(A,cv2.GaussianBlur(chairs,(0,0),3))
# drop dark bits belonging to walls/cylinder shade
kill=poly([(1175,775),(1920,775),(1920,850),(1790,850),(1770,832),(1580,832),(1560,800),(1420,783),(1410,800),(1330,797),(1310,790),(1250,790),(1250,800),(1175,806)])
A[kill>0]=0
cv2.imwrite('tex/28_ch.png',cv2.resize(A,(2048,1148),interpolation=cv2.INTER_AREA))
cv2.imwrite('s/b.jpg',np.hstack([cv2.resize(bg.astype(np.uint8),(960,538),interpolation=cv2.INTER_AREA),cv2.resize(A,(960,538),interpolation=cv2.INTER_AREA)[...,None].repeat(3,2)]))
# ---- 16
im=load('16');H,W=im.shape[:2];S=W/1920
lum=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)
d=detail(im)
def soft(pts,b): return cv2.GaussianBlur(poly(pts),(0,0),b*S)
near=soft([(20,700),(250,690),(420,625),(780,625),(790,790),(700,840),(760,960),(790,1100),(-60,1100),(-60,900)],9)
trees=soft([(790,1100),(800,960),(850,900),(1000,810),(1230,820),(1260,950),(1290,905),(1400,905),(1500,1020),(1500,1100)],7)
right=soft([(1360,830),(1370,740),(1530,680),(1590,500),(1700,480),(1740,370),(1980,370),(1980,900),(1600,800)],12)
mid=soft([(-60,60),(180,60),(330,120),(520,40),(640,0),(780,20),(880,100),(990,250),(1100,340),(1290,400),(1200,560),(950,520),(780,500),(450,620),(-60,640)],14)
allm=np.maximum(np.maximum(near,trees),right)
seal=poly([(-5,430),(36,430),(36,660),(-5,660)])
def alpha(m,lo,hi): return (m.astype(np.float32)/255*np.clip((hi-lum)/(hi-lo),0,1)*255).astype(np.uint8)
im0=im.copy();mm,l=fill(im,seal);im=comp(im,l,d*0,mm)
mm,l=fill(im,(allm>20).astype(np.uint8)*255)
blur=cv2.resize(cv2.GaussianBlur(cv2.resize(l,(480,269)),(0,0),14),(W,H),interpolation=cv2.INTER_CUBIC)
l=cv2.addWeighted(blur,.55,np.full_like(l,(222,234,240)),.45,0)
bg=comp(im,l,(np.random.default_rng(2).normal(0,3,im.shape[:2])[...,None]*np.ones(3)).astype(np.int16),mm)
save('16_bg.jpg',bg);save('16_fg.jpg',im)
cv2.imwrite('tex/16_near.png',alpha(near,165,212));cv2.imwrite('tex/16_trees.png',alpha(trees,150,205));cv2.imwrite('tex/16_right.png',alpha(right,165,222))
o=[bg]+[(im*(a[...,None]/255.)+128*(1-a[...,None]/255.)).astype(np.uint8) for a in (alpha(near,165,212),alpha(trees,150,205),alpha(right,165,222))]
o=[cv2.resize(x,(960,538)) for x in o];cv2.imwrite('s/c.jpg',np.vstack([np.hstack(o[:2]),np.hstack(o[2:])]))
