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

# ---- 03b
im=load('03b');H,W=im.shape[:2];S=W/1920
sm=cv2.resize(im,(960,538),interpolation=cv2.INTER_AREA)
g=np.full(sm.shape[:2],cv2.GC_PR_BGD,np.uint8)
P=lambda pts,k=.5:np.array([[int(x*k),int(y*k)] for x,y in pts],np.int32)
g[:]=cv2.GC_BGD
prob=P([(0,220),(60,250),(210,240),(360,340),(560,390),(670,470),(670,560),(800,620),(900,680),(890,760),(720,840),(660,1076),(0,1076)])
cv2.fillPoly(g,[prob],cv2.GC_PR_FGD)
cv2.fillPoly(g,[P([(0,420),(120,470),(200,540),(480,520),(620,580),(700,680),(860,700),(850,740),(690,800),(520,760),(560,1000),(560,1076),(0,1076)])],cv2.GC_FGD)
for (cx,cy,a,b) in [(200,325,140,45),(450,392,95,30),(560,460,55,18),(620,470,25,12)]:
    cv2.ellipse(g,(cx//2,cy//2),(a//2,b//2),6,0,360,cv2.GC_FGD,-1)
cv2.fillPoly(g,[P([(120,440),(270,430),(260,490),(130,480)]),P([(280,440),(400,430),(400,510),(270,500)])],cv2.GC_FGD)
bm=np.zeros((1,65));fm=np.zeros((1,65))
cv2.grabCut(sm,g,None,bm,fm,6,cv2.GC_INIT_WITH_MASK)
m=np.where((g==1)|(g==3),255,0).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
M=cv2.resize(m,(W,H),interpolation=cv2.INTER_CUBIC);M=cv2.GaussianBlur(M,(0,0),2.5);M=np.clip((M.astype(int)-110)*4,0,255).astype(np.uint8)
hor=int(585*S)
d=detail(im)
# sky part & ground part inpainted separately
sky=im.copy();mk=M.copy();mk[hor-6:]=0
mm,lo=fill(sky[:hor-4],mk[:hor-4]);dd=np.roll(d[:hor-4],-int(1100*S),1)
sky2=im.copy();sky2[:hor-4]=comp(sky[:hor-4],lo,dd,mm)
gm=M.copy();sh=np.zeros_like(M);cv2.fillPoly(sh,[P([(0,585),(700,585),(900,680),(900,790),(740,860),(760,1076),(0,1076)],S)],255)
gm=np.maximum(gm,sh)[hor:]
gr=im[hor:]
mm,lo=fill(gr,gm);
sand=np.roll(d,-int(650*S),1)[hor:]
# tint: left ground fades to dry warm sand
out=comp(gr,lo,sand,mm)
bg=sky2.copy();bg[hor:]=out
save('03_bg.jpg',bg);save('03_fg.jpg',im);save('03_a.png',cv2.resize(M,(2048,1148),interpolation=cv2.INTER_AREA))
cv2.imwrite('s/a.jpg',np.hstack([cv2.resize(bg,(960,538)),cv2.resize(M,(960,538))[...,None].repeat(3,2)]))
# ---- 28
im=load('28');lum=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
d=detail(im)
def poly(pts):
    z=np.zeros((H,W),np.uint8);cv2.fillPoly(z,[P(pts,S)],255);return z
rail=poly([(0,960),(440,725),(475,722),(470,745),(370,1000),(300,1076),(0,1076)])
sea=poly([(0,723),(438,723),(130,905),(0,970)])
# deck under chairs
chairs=poly([(1175,800),(1300,780),(1520,775),(1780,835),(1800,900),(1920,930),(1920,1076),(1500,1055),(1240,935)])
chsmall=poly([(840,740),(935,740),(935,806),(840,800)])|poly([(565,732),(620,732),(620,760),(565,755)])|poly([(705,738),(815,738),(815,785),(705,778)])
low=im.copy()
cream=np.array([200,225,240],np.uint8)
med=np.median(im[int(870*S):int(900*S),int(1000*S):int(1100*S)].reshape(-1,3),0);print('cream',med)
bg=im.copy()
base=np.zeros_like(im)+med.astype(np.uint8)
grain=np.roll(d,0,1)
gy=np.zeros_like(im,dtype=np.int16);ph=im[int(880*S):int(960*S),int(1000*S):int(1180*S)].astype(np.int16)-med.astype(np.int16)
ph=np.clip(ph,-20,20)
ty=int(np.ceil(H/ph.shape[0]/2));tx=int(np.ceil(W/ph.shape[1]/2))
t=np.vstack([ph,ph[::-1]]);t=np.hstack([t,t[:,::-1]]);gy=np.tile(t,(ty,tx,1))[:H,:W]
def put(mask,col):
    global bg
    a=cv2.GaussianBlur(mask,(0,0),1.5)[...,None]/255.
    bg=(bg*(1-a)+np.clip(np.array(col)+gy,0,255)*a).astype(np.uint8)
gchairs=poly([(1175,822),(1300,832),(1530,845),(1790,870),(1920,885),(1920,1076),(1500,1076),(1240,945)])
put(gchairs,med)
put(poly([(855,790),(960,785),(960,806),(855,800)]),med)
seac=np.median(im[int(880*S):int(940*S),int(20*S):int(90*S)].reshape(-1,3),0);print('sea',seac)
# left of rail foot line = sea, right strip = cream curb
put(poly([(438,724),(464,724),(320,1076),(0,1076),(0,960)]),med)
put(poly([(0,900),(130,890),(445,724),(452,724),(180,1076),(0,1076)]),seac)
save('28_bg.jpg',bg);save('28_fg.jpg',im)
A=np.clip((150-lum.astype(int))*3,0,255).astype(np.uint8);A=np.minimum(A,cv2.GaussianBlur(chairs|chsmall,(0,0),3))
save('28_ch.png',cv2.resize(A,(2048,1148),interpolation=cv2.INTER_AREA))
cv2.imwrite('s/b.jpg',np.hstack([cv2.resize(bg,(960,538)),cv2.resize(A,(960,538))[...,None].repeat(3,2)]))
