# mkmap.py: the illustrated guide map. One painted coast winds up the sheet; every stretch of it is made of the paintings themselves.
import cv2,numpy as np,json,subprocess
from PIL import Image,ImageDraw,ImageFont,ImageFilter
W,H=3000,1760;rng=np.random.default_rng(4)
N=json.loads(subprocess.run(['node','--input-type=module','-e',"import {EN,IDS} from '/root/w/r/names.js';import {W} from '/root/w/r/worlds.js';const C={};for(const i of IDS)C[i]=[W[i]?.cx??960,W[i]?.cy??500];Object.assign(C,{3:[800,588],16:[900,640],28:[466,722]});console.log(JSON.stringify({EN,IDS,C}))"],capture_output=True,text=True).stdout)
IDS=N['IDS'];EN=N['EN'];C=N['C'];n=len(IDS)
def fbm(w,h,s,o=4):
    a=np.zeros((h,w),np.float32);k=1
    for i in range(o):
        g=rng.normal(size=(max(2,int(h/s))+3,max(2,int(w/s))+3)).astype(np.float32);a+=cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC)*k;k*=.5;s=max(2,s/2)
    return a
# ---- the coast: three long reaches joined by two bends
ctl=[(250,1420),(600,1530),(1000,1440),(1400,1500),(1800,1420),(2200,1480),(2560,1380),(2690,1120),(2440,930),(2050,900),(1650,980),(1250,890),(850,960),(480,860),(350,610),(600,400),(1000,420),(1400,330),(1800,430),(2200,340),(2620,330)]
P=np.array(ctl,np.float32);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);cur=[]
for i in range(1,len(Q)-2):
    for t in np.linspace(0,1,60,endpoint=False):
        a,b,c,d=Q[i-1:i+3];cur.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
cur=np.array(cur+[P[-1]],np.float32);s=np.r_[0,np.cumsum(np.hypot(*np.diff(cur,axis=0).T))]
at=lambda u:np.stack([np.interp(u*s[-1],s,cur[:,k]) for k in(0,1)],-1)
ST=at(np.linspace(.012,.988,n));M=24;ROAD=at(np.linspace(.012,.988,(n-1)*M+1))
wob=lambda u:np.stack([9*np.sin(u*230),11*np.sin(u*175+1)],-1);ROAD=ROAD+wob(np.linspace(0,1,len(ROAD)));ST=ROAD[::M]
# ---- land
m=np.zeros((H,W),np.uint8);cv2.polylines(m,[np.round(cur).astype(np.int32)],False,255,250,cv2.LINE_AA)
dx,dy=fbm(W,H,170)*26,fbm(W,H,170)*26;gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
m=cv2.remap(m,gx+dx,gy+dy,cv2.INTER_LINEAR);land=(m>127).astype(np.uint8)
# which painting covers which ground
best=np.full((H,W),1e9,np.float32);sec=best.copy();own=np.zeros((H,W),np.int16);own2=own.copy();jx,jy=fbm(W,H,60)*13,fbm(W,H,60)*13
for i,(x,y) in enumerate(ST):
    d=np.hypot((gx+jx-x),(gy+jy-y)*.62);b=d<best;own2=np.where(b,own,np.where(d<sec,i,own2));sec=np.where(b,best,np.minimum(sec,d));own=np.where(b,i,own);best=np.where(b,d,best)
al=np.clip((sec-best)/26,0,1)[...,None]*.5+.5
# ground colour of every stretch: the painting's own colours, thinned with paper like watercolour
from icons import Pen,draw,mount,mix,tree,pine,cypress,INK
pal=[]
for i,id in enumerate(IDS):
    im=cv2.imread(f'r/tex/w/{id:02d}.jpg');k=im.shape[1]/1920;cy=int(C[str(id)][1]*k);t=cv2.resize(im[min(cy,im.shape[0]-200):],(48,32),interpolation=cv2.INTER_AREA).reshape(-1,3).astype(np.float32)
    _,lb,ce=cv2.kmeans(t,3,None,(3,30,.5),3,cv2.KMEANS_PP_CENTERS);sa=ce.max(1)-ce.min(1);o=ce[np.argsort(-(sa+.25*np.bincount(lb[:,0],minlength=3)/15))]
    q=[]
    for c in o:
        l=c.mean();c=l+(c-l)*1.15;c=c*(np.clip(168/max(l,30),.8,2.6));q.append(np.clip(.50*c+.50*np.array([112,196,190]),0,238))
    pal.append(q)
A=np.zeros((H,W,3),np.float32);B=A.copy();pat=fbm(W,H,34,3);p1=(pat>.35)[...,None];p2=(pat<-.7)[...,None]
PA=np.array([p[0] for p in pal],np.float32);PB=np.array([p[1] for p in pal],np.float32);PC=np.array([p[2] for p in pal],np.float32)
for T_,o in((A,own),(B,own2)):T_[:]=np.where(p1,PB[o]*.55+PA[o]*.45,np.where(p2,PC[o]*.5+PA[o]*.5,PA[o]))
L=A*al+B*(1-al);L=cv2.GaussianBlur(L,(0,0),2.2);ed=np.abs(cv2.GaussianBlur(pat,(0,0),1.5)-.35)
L=L*(1-.10*np.clip(1-ed/.10,0,1)[...,None])*(1+.05*fbm(W,H,120)[...,None]*.5)
# ---- sea
sea=np.zeros((H,W,3),np.float32);v=fbm(W,H,300)*.10;br=cv2.GaussianBlur(rng.normal(size=(H,W)).astype(np.float32),(0,0),sigmaX=9,sigmaY=1.6)*1.3
c1,c2=np.array([120,134,56],np.float32),np.array([138,156,86],np.float32);u=np.clip(.45+v+br*.6,0,1)[...,None];sea=c1*(1-u)+c2*u
dist=cv2.distanceTransform(1-land,cv2.DIST_L2,5);dist+=fbm(W,H,90)*1.6
sh=np.exp(-dist/55)[...,None];sea=sea*(1-.45*sh)+np.array([190,205,140])*.45*sh
S=Image.fromarray(np.clip(sea[...,::-1],0,255).astype(np.uint8));K=2
ov=Image.new('RGBA',(W*K,H*K),(0,0,0,0));D=ImageDraw.Draw(ov)
for cx_,cy_ in((430,1130),):
    for k in range(32):D.line([cx_*K,cy_*K,(cx_+4000*np.cos(k*np.pi/16))*K,(cy_+4000*np.sin(k*np.pi/16))*K],fill=(236,196,96,95),width=4 if k%4 else 6)
cream=(246,240,214)
cnt=0
while cnt<330:
    x,y=rng.uniform(90,W-150),rng.uniform(80,H-80)
    if dist[int(y),int(min(x+30,W-1))]<72:cnt+=1 if rng.random()<.2 else 0;continue
    w=rng.uniform(16,30);pts=[]
    for t in np.linspace(0,1,24):pts.append(((x+t*w*2.6)*K,(y-7*abs(np.sin(t*np.pi*2+.3)))*K))
    D.line(pts,fill=cream+(170,),width=int(rng.uniform(4,7)),joint='curve');cnt+=1
sb=np.array(S.convert('RGBA'));S=Image.alpha_composite(S.convert('RGBA'),ov.resize((W,H),Image.LANCZOS));sea=np.array(S.convert('RGB'))[...,::-1].astype(np.float32)
for r,a,wd in((13,.95,2.6),(27,.80,2.1),(42,.60,1.8),(58,.42,1.5),(75,.26,1.3)):
    k=np.clip(1.4-np.abs(dist-r)/wd,0,1)[...,None]*a;sea=sea*(1-k)+np.array([224,240,246])*k
# ---- coast edge: sand, then a brown pen line
din=cv2.distanceTransform(land,cv2.DIST_L2,5);k=np.clip(1-(din-3)/13,0,1)[...,None]*.80;L=L*(1-k)+np.array([150,205,236])*k
k=np.clip(1.5-np.abs(din-2)/2.2,0,1)[...,None]*.9;L=L*(1-k)+np.array([38,62,96])*k
la=cv2.GaussianBlur(land.astype(np.float32),(0,0),1.0)[...,None];sd=cv2.GaussianBlur(np.roll(land.astype(np.float32),(10,6),(0,1)),(0,0),8)[...,None]*.35*(1-la)
o=sea*(1-sd)*(1-la)+L*la
im=Image.fromarray(np.clip(o[...,::-1],0,255).astype(np.uint8)).convert('RGBA')
# ---- landmarks, small trees, hills
def layer(f):
    global im
    g=Image.new('RGBA',(W*2,H*2),(0,0,0,0));f(ImageDraw.Draw(g,'RGBA'));im=Image.alpha_composite(im,g.resize((W,H),Image.LANCZOS))
r2=np.random.default_rng(8);items=[]
for i,(x,y) in enumerate(ST):ox,oy={35:(-78,34),34:(-62,40),33:(92,34),17:(62,40),16:(-92,30),18:(46,-6)}.get(IDS[i],(0,0));items.append((y-24+oy,'i',i,x+ox,y-24+oy))
for k in range(1500):
    p=ROAD[r2.integers(len(ROAD))];x=p[0]+r2.uniform(-60,60);y=p[1]+r2.uniform(-110,112)
    if not(60<x<W-60 and 60<y<H-60) or din[int(y),int(x)]<15:continue
    if np.min(np.hypot(ROAD[:,0]-x,(ROAD[:,1]-y)*1.0))<34:continue
    if np.min(np.hypot(ST[:,0]-x,(ST[:,1]-66-y)*.8))<74:continue
    if any(q[1]!='i' and abs(q[3]-x)<22 and abs(q[4]-y)<15 for q in items):continue
    items.append((y,'t',k,x,y))
# far hills and ridges behind the landmarks, flower meadows in front of the path
for k in range(230):
    j=r2.integers(len(ROAD));p=ROAD[j];x=p[0]+r2.uniform(-40,40);y=p[1]-r2.uniform(26,96)
    if din[int(np.clip(y,0,H-1)),int(np.clip(x,0,W-1))]<20:continue
    items.append((y-40,'h',k,x,y))
for k in range(210):
    p=ROAD[r2.integers(len(ROAD))];x=p[0]+r2.uniform(-60,60);y=p[1]+r2.uniform(34,104)
    if din[int(np.clip(y,0,H-1)),int(np.clip(x,0,W-1))]<20:continue
    items.append((y-14,'f',k,x,y))
items.sort(key=lambda q:q[0])
def scene(D):
    # hatching on the hills
    for k in range(420):
        p=ROAD[r2.integers(len(ROAD))];x=p[0]+r2.uniform(-70,70);y=p[1]+r2.uniform(-105,108)
        if din[int(np.clip(y,0,H-1)),int(np.clip(x,0,W-1))]<16:continue
        w=r2.uniform(10,22);D.line([((x+w*(t-.5)*2)*2,(y-w*.32*np.sin(t*3.14))*2) for t in np.linspace(0,1,9)],fill=(70,54,36,120),width=3)
    for _,k,i,x,y in items:
        if k=='i':
            z=1.02 if IDS[i] in(34,33,17,16,35) else 1.34;D.ellipse([(x-62*z)*2,(y-6)*2,(x+66*z)*2,(y+15)*2],fill=(50,44,40,54));draw(IDS[i],Pen(D,x*2,y*2,2*z,np.random.default_rng(IDS[i])))
        elif k=='h':
            j=own[int(y),int(x)];c=np.array(pal[j][i%3][::-1]);g=np.array([[120,148,98],[158,150,100],[132,140,136]][i%3]);c=tuple(int(v) for v in np.clip(.62*g+.38*c,0,255));P=Pen(D,x*2,y*2,2,r2);w=r2.uniform(34,62);h=r2.uniform(20,42)
            if i%4==0:mount(P,0,0,w*.8,h*1.5,mix(c,(140,132,128),.55),i%8==0)
            else:
                p=[(w*t,-h*(1-t*t)**.8*(1+.10*np.sin(t*5+i))) for t in np.linspace(-1,1,22)];P.poly(p,c,1.2);P.tone([(w*t,-h*(1-t*t)**.8*(1+.10*np.sin(t*5+i))) for t in np.linspace(.05,1,14)]+[(w*.3,0)],(50,50,60,52))
                for q in range(5):t=-.6+.28*q;P.line([(w*t,-h*(1-t*t)**.8*.82),(w*(t+.04),-h*(1-t*t)**.8*.45)],.8)
        elif k=='f':
            cs=[tuple(int(v) for v in np.clip(np.array(q)[::-1]*[1.12,1.0,.96],0,255)) for q in pal[own[int(y),int(x)]]]+[(226,110,84),(246,214,120),(250,240,214),(120,146,84)]
            for q in range(34):
                a,b_=r2.normal()*20,r2.normal()*7;q_=r2.uniform(1.6,3.4)
                D.ellipse([(x+a-q_)*2,(y+b_-q_*.8)*2,(x+a+q_)*2,(y+b_+q_*.8)*2],fill=cs[r2.integers(len(cs))]+(235,))
        else:
            j=own[int(y),int(x)];c=pal[j][i%3][::-1];g=np.array([[96,136,74],[70,112,78],[150,150,80]][i%3]);c=tuple(int(v) for v in np.clip(.70*g+.30*c*.9,0,255));P=Pen(D,x*2,y*2,2,r2);h=r2.uniform(26,42);D.ellipse([(x-9)*2,(y-3)*2,(x+12)*2,(y+4)*2],fill=(50,44,40,60));(tree if i%5<2 else pine if i%5<4 else cypress)(P,x,y*0,h,c) if 0 else (tree if i%5<2 else pine if i%5<4 else cypress)(P,0,0,h,c)
    # the footpath everyone walks
    pt=[(a*2,b*2) for a,b in ROAD];D.line(pt,fill=(92,64,36,255),width=22,joint='curve');D.line(pt,fill=(248,230,186,255),width=15,joint='curve')
land_before=im.copy();layer(scene)
# everything on land takes the grain of watercolour: pigment gathers and thins, the paper shows through
a=np.array(im.convert('RGB')).astype(np.float32);wm=cv2.GaussianBlur((np.abs(a-np.array(land_before.convert('RGB')).astype(np.float32)).sum(-1)>8).astype(np.float32),(0,0),1)[...,None]
wash=(1+.10*fbm(W,H,46,4)+.05*fbm(W,H,9,2))[...,None];y_=a.mean(-1,keepdims=True);b_=y_+(a-y_)*.86;b_=b_*np.clip(wash,.72,1.3)*.93+np.array([246,228,190])*.07
b_=np.stack([cv2.remap(b_[...,c],gx+fbm(W,H,14,2)*.55,gy+fbm(W,H,14,2)*.55,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT) for c in range(3)],-1).astype(np.float32)
k=np.maximum(wm,la);im=Image.fromarray(np.clip(a*(1-k)+b_*k,0,255).astype(np.uint8)).convert('RGBA')
# ---- compass, ship, sea serpent, lettering
big=Image.new('RGBA',(W*K,H*K),(0,0,0,0));D=ImageDraw.Draw(big)
gold,dk=(236,196,96,255),(58,44,24,255)
def compass(x,y,R):
    x,y,R=x*K,y*K,R*K
    for r,w in((R,7),(R*.93,3),(R*.60,5),(R*.55,3)):D.ellipse([x-r,y-r,x+r,y+r],outline=gold,width=w)
    for k in range(72):
        a=k*np.pi/36;D.line([x+R*.93*np.cos(a),y+R*.93*np.sin(a),x+R*(.80 if k%6==0 else .87)*np.cos(a),y+R*(.80 if k%6==0 else .87)*np.sin(a)],fill=gold,width=4)
    for ln,of,wd in((.78,np.pi/8,.10),(1.0,np.pi/4,.15),(1.32,0,.19)):
        for k in range(4 if of!=np.pi/8 else 8):
            a=k*(np.pi/2 if of!=np.pi/8 else np.pi/4)+of;t=(x+R*ln*np.cos(a),y+R*ln*np.sin(a))
            for sg,c in((1,gold),(-1,(122,72,34,255) if ln<1.3 else (176,44,28,255))):
                b=a+sg*np.pi/4;D.polygon([(x,y),(x+R*wd*np.cos(b),y+R*wd*np.sin(b)),t],fill=c,outline=dk)
    D.ellipse([x-R*.07,y-R*.07,x+R*.07,y+R*.07],fill=gold,outline=dk,width=3)
compass(330,1150,105) if False else None
def ship(x,y,z,fl=1):
    q=lambda p:[((x+fl*a*z)*K,(y+b*z)*K) for a,b in p];sail=(250,238,206,255);sh=(214,190,146,255)
    def poly(p,c,w=4):D.polygon(q(p),fill=c);D.line(q(p+[p[0]]),fill=dk,width=w,joint='curve')
    for mx,hh in((-40,92),(4,118),(46,88)):
        D.line(q([(mx,0),(mx,-hh)]),fill=dk,width=int(5*z))
        k=3 if hh>90 else 2
        for j in range(k):
            y0=-14-j*32;y1=y0-27;w0=24-5*j;w1=w0-4;c=[(mx-w1,y1)]
            c+=[(mx+w1,y1)]+[(mx+w0+9*np.sin(t*3.14),y1+(y0-y1)*t) for t in np.linspace(.1,1,7)]+[(mx-w0+9*np.sin(t*3.14),y1+(y0-y1)*t) for t in np.linspace(1,.1,7)]
            poly(c,sail,3);D.polygon(q([(mx+w0-5,y0),(mx-w0+6,y0),(mx-w0+13,y0-9),(mx+w0+2,y0-9)]),fill=sh)
        fy=-hh;D.polygon(q([(mx,fy),(mx,fy-11),(mx+20,fy-6)]),fill=(196,52,34,255))
    poly([(58,-8),(98,-30),(50,-70)],sail,3)
    hull=[(-78,-14),(-70,14),(-52,28),(40,28),(66,12),(86,-10),(60,-4),(-54,-2),(-58,-16)];poly(hull,(134,78,38,255),5);D.line(q([(-68,8),(70,6)]),fill=(236,196,96,255),width=int(5*z))
    D.line(q([(80,-8),(112,-34)]),fill=dk,width=int(5*z))
    for j,w in enumerate((104,84,60)):
        pts=[((x+fl*(-w+2*w*t)*z)*K,(y+(33+j*9+3*np.sin(t*19+j))*z)*K) for t in np.linspace(0,1,40)];D.line(pts,fill=cream+(230-40*j,),width=int(5*z),joint='curve')
def serpent(x,y,z):
    g,gd=(58,122,92,255),(30,60,50,255)
    for j,(a,r) in enumerate(((0,34),(74,28),(138,21),(190,14))):
        w=26-5*j;D.arc([(x+(a-r)*z)*K,(y-r*1.2*z)*K,(x+(a+r)*z)*K,(y+r*1.2*z)*K],180,360,fill=gd,width=int((w+5)*z));D.arc([(x+(a-r+2.4)*z)*K,(y-(r*1.2-2.4)*z)*K,(x+(a+r-2.4)*z)*K,(y+(r*1.2-2.4)*z)*K],180,360,fill=g,width=int(w*z))
    pts=[(-34,2),(-44,-30),(-40,-58),(-54,-78)];Pq=[((x+a*z)*K,(y+b*z)*K) for a,b in pts]
    D.line(Pq,fill=gd,width=int(30*z),joint='curve');D.line(Pq,fill=g,width=int(24*z),joint='curve');hx,hy=(x-62*z)*K,(y-82*z)*K;D.ellipse([hx-24*z,hy-13*z,hx+22*z,hy+14*z],fill=g,outline=gd,width=4);D.ellipse([hx-6*z,hy-8*z,hx+3*z,hy+1*z],fill=(250,240,200,255),outline=dk,width=2)
    for w_ in range(2):D.line([((x+(-70+300*t)*z)*K,(y+(6+w_*8+3*np.sin(t*30))*z)*K) for t in np.linspace(0,1,60)],fill=cream+(220,),width=5,joint='curve')
FN=lambda p,s:ImageFont.truetype(subprocess.check_output(['fc-match','-f','%{file}',p],text=True),int(s*K))
# where the open water is widest (label, x, y, size, look)
def text(x,y,t,f,fill,edge=(24,54,58,255),w=5,ang=0,sp=0,sh=True):
    tw=sum(f.getlength(c)+sp*K for c in t) if sp else f.getlength(t);T=Image.new('RGBA',(int(tw)+80,int(f.size*2)),(0,0,0,0));d=ImageDraw.Draw(T);xx=40
    for c in (t if sp else [t]):d.text((xx,f.size*1.0),c,font=f,fill=fill,stroke_width=w,stroke_fill=edge,anchor='lm');xx+=f.getlength(c)+sp*K
    T=T.rotate(ang,expand=True,resample=Image.BICUBIC)
    if sh:
        S_=Image.new('RGBA',T.size,(10,34,38,0));S_.putalpha(T.getchannel('A').filter(ImageFilter.GaussianBlur(5)).point(lambda v:int(v*.55)));big.alpha_composite(S_,(max(0,int(x*K-T.width/2)+6),max(0,int(y*K-T.height/2)+8)))
    big.alpha_composite(T,(max(0,int(x*K-T.width/2)),max(0,int(y*K-T.height/2))))
F_={'ser':'Liberation Serif:italic','serb':'Liberation Serif:bold','cal':'Caladea:bold:italic','cha':'Bitstream Charter:bold:italic','chr':'Bitstream Charter:bold','sans':'Inter Display:weight=210','mono':'JetBrains Mono:bold','cour':'Courier 10 Pitch:bold','car':'Carlito:bold:italic','lib':'Liberation Sans:bold','thin':'Inter Display:weight=50','fs':'FreeSerif:bold:italic'}
cw=(250,240,212,255)
LOOK={1:('ser',46,cw),2:('car',44,(255,120,64,255)),3:('ser',42,(214,226,255,255)),4:('mono',32,(255,222,92,255)),5:('cal',42,(206,236,180,255)),6:('fs',46,(246,200,86,255)),7:('car',42,(255,190,64,255)),8:('serb',40,cw),10:('fs',46,(240,196,110,255)),12:('serb',38,cw),14:('cal',38,(196,226,170,255)),16:('fs',42,(238,238,232,255)),18:('chr',46,(226,214,255,255)),20:('lib',32,(255,236,120,255)),24:('sans',36,(255,214,60,255)),25:('sans',36,(255,96,72,255)),27:('sans',36,(255,255,255,255)),28:('lib',38,(255,226,96,255)),30:('sans',42,(255,255,255,255)),33:('chr',46,(238,206,160,255)),34:('cha',46,(190,220,255,255)),37:('sans',46,(255,112,170,255)),38:('serb',46,(246,206,96,255)),39:('cour',46,(240,184,112,255)),44:('mono',42,(120,246,255,255)),46:('ser',44,(214,206,255,255)),47:('cha',42,(222,246,130,255)),50:('ser',48,(255,232,170,255))}
json.dump({'st':ST.round(1).tolist(),'road':ROAD.round(1).tolist()},open('o/mapgeo.json','w'))
# a name sits in the water beside its stretch of coast, on the side with more room
occ=(cv2.dilate(land,np.ones((25,25),np.uint8))>0).astype(np.uint8);occ[:70]=1;occ[-70:]=1;occ[:,:90]=1;occ[:,-90:]=1
def box(x,y,w,h):return occ[max(0,int(y-h/2)):int(y+h/2),max(0,int(x-w/2)):int(x+w/2)]
res=[]
def reserve(x,y,w,h):occ[max(0,int(y-h/2)):int(y+h/2),max(0,int(x-w/2)):int(x+w/2)]=1
def place(w,h,x0,y0,rad=260):
    bestp=None
    for yy in range(int(y0-rad),int(y0+rad),8):
        for xx in range(int(x0-rad*.8),int(x0+rad*.8),12):
            if xx-w/2<90 or xx+w/2>W-90 or yy-h/2<70 or yy+h/2>H-70:continue
            if box(xx,yy,w,h).any():continue
            c=abs(yy-y0)+1.3*abs(xx-x0)
            if bestp is None or c<bestp[0]:bestp=(c,xx,yy)
    return bestp
p=place(330,330,520,1180,420);print('compass',p)
if p:compass(p[1],p[2],112);reserve(p[1],p[2],330,330)
p=place(250,170,2000,1160,760);print('ship',p)
if p:ship(p[1]-8,p[2]+44,1.0);reserve(p[1],p[2],250,170)
p=place(320,160,1500,640,700);print('serpent',p)
if p:serpent(p[1]-50,p[2]+40,.95);reserve(p[1],p[2],320,160)
for id,(f,sz,col) in LOOK.items():
    ft=FN(F_[f],sz);t=EN[str(id)];w=ft.getlength(t)/K+26;x,y=ST[IDS.index(id)];p=place(w,sz*1.25,x,y,300)
    if not p:print('no room',t);continue
    text(p[1],p[2],t,ft,col);reserve(p[1],p[2],w,sz*1.25)
im=Image.alpha_composite(im,big.resize((W,H),Image.LANCZOS))
# ---- paper: grain, soft folds, a hand-drawn border
o=np.array(im.convert('RGB')).astype(np.float32);g=(fbm(W,H,7,2)*2.4+fbm(W,H,240)*3)[...,None];o+=g
for k in range(1,6):
    x=W*k/6;o*=(1-.055*np.exp(-((gx-x-5)/13)**2)+.05*np.exp(-((gx-x+8)/13)**2))[...,None]
y=H/2;o*=(1-.055*np.exp(-((gy-y-5)/13)**2)+.05*np.exp(-((gy-y+8)/13)**2))[...,None]
ew=np.minimum(np.minimum(gx,W-1-gx),np.minimum(gy,H-1-gy))+3*np.sin(gx/37)+3*np.sin(gy/41+1);pa=np.array([224,198,148],np.float32)+g*1.6
k=np.clip((34-ew)/2,0,1)[...,None];o=o*(1-k)+pa*k
for r,w,c in((36,3.4,(66,44,22)),(46,3.2,(248,238,210)),(56,1.8,(66,44,22))):
    k=np.clip(1.5-np.abs(ew-r)/w,0,1)[...,None];o=o*(1-k)+np.array(c,np.float32)*k
k=np.exp(-ew/60)[...,None]*.20;o*=1-k
Image.fromarray(np.clip(o,0,255).astype(np.uint8)).save('r/tex/map.jpg',quality=95)
open('r/mapgeo.js','w').write('export const STOPS='+json.dumps(ST.round(1).tolist())+',ROAD='+json.dumps(ROAD.round(1).tolist())+';\n')
