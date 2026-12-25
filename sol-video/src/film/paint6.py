# six paintings made by code: Color Field, Hard-edge, Suprematism, De Stijl, Op Art, Minimalism. 1920x1076, seen by the film's own camera
import numpy as np,cv2,json,sys
W,H,SS=1920,1076,2;F=1663;rng=np.random.default_rng(7);CF={}
class Cam:
    def __init__(s,cx,cy):s.cx,s.cy=cx,cy;s.E=1.5*(1076-cy)*.003;s.K=F*s.E
    def p(s,x,y,z):return(s.cx+F*x/z,s.cy+F*(s.E-y)/z)
    def y(s,z):return s.cy+s.K/z
    def x(s,x,z):return s.cx+F*x/z
hexc=lambda h:tuple(int(h[i:i+2],16) for i in(5,3,1))
class C:
    def __init__(s,c):s.a=np.full((H*SS,W*SS,3),hexc(c),np.uint8)
    def poly(s,P,c):cv2.fillPoly(s.a,[np.round(np.array(P,float)*SS*16).astype(np.int32)],hexc(c),cv2.LINE_AA,4)
    def circ(s,x,y,r,c):cv2.circle(s.a,(int(x*SS*16),int(y*SS*16)),int(r*SS*16),hexc(c),-1,cv2.LINE_AA,4)
    def out(s):return cv2.resize(s.a,(W,H),interpolation=cv2.INTER_AREA)
def noise(o,seed,sx=1.,sy=1.):
    r=np.random.default_rng(seed);t=np.zeros((H,W),np.float32);a=.5
    for i in range(o,o+5):
        n=r.random((max(2,int(2**i*sy)+2),max(2,int(2**i*1.78*sx)+2)),dtype=np.float32);t+=a*cv2.resize(n,(W,H),interpolation=cv2.INTER_CUBIC);a*=.55
    return (t-t.mean())/t.std()
def canvas(im,k=.02,seed=1,weave=True):
    f=im.astype(np.float32);yy,xx=np.mgrid[:H,:W];n=noise(6,seed)*.5+np.random.default_rng(seed).normal(size=(H,W)).astype(np.float32)*.6
    if weave:n+=.5*np.sin(xx*2.1)+.5*np.sin(yy*2.1)
    return np.clip(f*(1+k*n)[...,None],0,255).astype(np.uint8)
save=lambda i,im:cv2.imwrite(f'tex/w/{i}.jpg',im,[1,95])
saveb=lambda i,im:cv2.imwrite(f'tex/w/{i}b.jpg',im,[1,95])
def card(i,k,rgb,al,z): # painted object on its own transparent sheet, standing at depth z
    ys,xs_=np.where(al>.004);x0,x1,y0,y1=xs_.min(),xs_.max()+1,ys.min(),ys.max()+1;cv2.imwrite(f'tex/w/{i}_{k}.png',np.dstack([np.clip(rgb,0,255),al*255]).astype(np.uint8)[y0:y1,x0:x1]);return dict(i=f'w/{i}_{k}.png',r=[int(x0),int(y0),int(x1),int(y1)],z=z)
band=lambda P,x0,x1,z0,z1:[P.p(x0,0,z0),P.p(x1,0,z0),P.p(x1,0,z1),P.p(x0,0,z1)]
yy,xx=np.mgrid[:H,:W].astype(np.float32)
sg=lambda e:1/(1+np.exp(-np.clip(e,-30,30)))
def colorfield():
    P=Cam(960,440);sm=lambda a:cv2.GaussianBlur(a,(0,0),9);wx=xx+sm(noise(2,3))*11+sm(noise(5,4))*5;wy=yy+sm(noise(2,5))*9+sm(noise(5,6))*4
    im=np.ones((H,W,3),np.float32)*np.array(hexc('#5b1424'),np.float32)
    def field(m,c,op,seed):
        nonlocal im
        w=1+.060*sm(noise(1,seed))+.022*noise(4,seed+9,.6,1.6);a=np.clip(m*op*(.95+.045*sm(noise(2,seed+3))),0,1)[...,None];im=im*(1-a)+np.array(hexc(c),np.float32)*w[...,None]*a
    box=lambda x0,x1,y0,y1,s=16:sg((wx-x0)/s)*sg((x1-wx)/s)*sg((wy-y0)/s)*sg((y1-wy)/s)
    field(box(-200,2120,38,268,20),'#e2562a',.94,11);field(box(-200,2120,60,200,46),'#f08a3a',.55,12)
    field(box(-200,2120,292,418,12),'#f2b44c',.92,13);field(box(-200,2120,430,520,9),'#27264f',.95,14)
    field(sg((wy-546)/13),'#8d1f3a',.92,15);field(sg((wy-760)/90),'#6b1638',.6,16)
    z=P.K/np.maximum(wy-P.cy,1);gx=(wx-P.cx)*z/F;field(sg((1.32-np.abs(gx))/.13)*sg((wy-540)/12),'#f0a07a',.90,17);field(sg((.8-np.abs(gx))/.4)*sg((wy-560)/20),'#f7cf9a',.5,18)
    S=[(-6.4,-3.0,11.5,3.4,'#d9a02f','#efc65a'),(3.1,5.9,14,4.3,'#c9566e','#e58a94'),(-9.5,-5.2,21,5.2,'#33305f','#4c4a86'),(5.6,10.5,24,6.2,'#e2703a','#f09a58')]
    saveb(22,canvas(np.clip(im,0,255).astype(np.uint8),.022,2));full=im.copy();cards=[]
    for k,(a,b,zz,h,c,c2) in enumerate(sorted(S,key=lambda q:-q[2])):
        x0,x1,y0,y1=P.x(a,zz),P.x(b,zz),P.p(0,h,zz)[1],P.y(zz);field(box(x0,x1,y0,y1,11)*0,c,.95,int(zz*3));d=(x1-x0)*.14;im=np.ones((H,W,3),np.float32)*np.array(hexc(c),np.float32);field(im[...,0]*0+1,c,1,int(zz*3));field(box(x0+d,x1-d,y0+d,y1-d*1.4,16),c2,.6,int(zz*5));al=box(x0,x1,y0,y1-30,11);cards.append(card(22,k,im,al,zz));full=full*(1-al[...,None])+im*al[...,None]
    im=full
    save(22,canvas(np.clip(im,0,255).astype(np.uint8),.022,2))
    CF[22]=dict(cx=960,cy=440,p=960,bg=1,cards=cards,B=[[0,442],[1920,442]])
def blocks(P,L):
    xs=sorted({0,1920,*[q for a,b,_ in L for q in(a-15,a-14,b+14,b+15)]});xs=[x for x in xs if 0<=x<=1920]
    return [[round(x),round(max([P.cy+2]+[y for a,b,y in L if a-14.5<=x<=b+14.5]))] for x in xs]
def hardedge():
    P=Cam(1010,425);c=C('#f4ead6');curve=lambda f,x0,x1,n=80:[(x,f(x)) for x in np.linspace(x0,x1,n)]
    c.poly([(0,0),(1920,0),(1920,150)]+curve(lambda x:150+210*np.sin((x-200)/1920*3.0)**2,1920,0),'#1f49c8')
    c.circ(1300,425,235,'#ee3b24');c.circ(1300,425,140,'#f9c61f')
    c.poly([(0,425),(1920,425),(1920,1076),(0,1076)],'#0d8f8c');c.poly([(0,452),(1920,452),(1920,478),(0,478)],'#0c1f3d');c.poly([(0,500),(1920,500),(1920,512),(0,512)],'#f4ead6')
    c.poly(curve(lambda x:536+.00009*(x-1010)**2,0,1920)+[(1920,1076),(0,1076)],'#f9c61f')
    c.poly([(0,640)]+curve(lambda x:640+.00052*(x)**1.9,0,980)+[(980,1076),(0,1076)],'#ee3b24')
    c.poly([(1920,610)]+curve(lambda x:610+.0011*(1920-x)**1.9,1920,1330)+[(1330,1076),(1920,1076)],'#17814b')
    q=lambda x,z:P.p(x,0,z);c.poly([q(-1.75,3),q(1.75,3),q(1.75,34),q(-1.75,34)],'#111418');c.poly([q(-1.35,3),q(1.35,3),q(1.35,34),q(-1.35,34)],'#fbf7ec')
    saveb(24,canvas(c.out(),.006,3,False));S=[];PL=[]
    def slab(x0,x1,z,h0,h1,a,b):
        A,B,Cc,D=P.p(x0,0,z),P.p(x1,0,z),P.p(x1,h1,z),P.p(x0,h0,z);c.poly([A,B,Cc,D],a);c.poly([A,((A[0]+B[0])/2,A[1]),Cc,D],b) if b else 0;PL.extend([dict(v=[[x0,0,z],[x1,0,z],[x1,h1,z],[x0,h0,z]],c=a)]+([dict(v=[[x0,0,z-.02],[(x0+x1)/2,0,z-.02],[x1,h1,z-.02],[x0,h0,z-.02]],c=b)] if b else []));S.append(([D,Cc,B,A],z,A[0],B[0],A[1]))
    slab(7.4,15,30,2.2,5.6,'#111418','#1f49c8');slab(-17,-4.2,27,3.4,9.6,'#17814b','#111418');slab(3.0,6.6,17,1.2,3.6,'#f4ead6','#f58a1f');slab(-8.2,-3.0,14.5,4.9,1.6,'#1f49c8','#f4ead6')
    save(24,canvas(c.out(),.006,3,False))
    CF[24]=dict(cx=1010,cy=425,p=1010,wob=.2,bg=1,polys=PL,B=[[0,427],[1920,427]])
def supre():
    P=Cam(930,455);c=C('#f3f0e8');q=lambda x,z:P.p(x,0,z)
    c.poly([(0,452),(1920,449),(1920,486),(0,470)],'#1d4fa8');c.poly([(1180,500),(1920,512),(1920,522),(1180,506)],'#16171a')
    c.poly([q(-1.5,3),q(1.5,3),q(1.15,60),q(-1.15,60)],'#d42a1e')
    c.poly([q(-9,7.4),q(-3.1,7.2),q(-3.4,8.6),q(-9.4,9.4)],'#16171a');c.poly([q(2.9,9.2),q(12,12.4),q(12.4,13.6),q(2.9,10.2)],'#f0b41c');c.poly([q(2.4,15),q(3.0,15),q(9,34),q(7.6,34)],'#16171a');c.poly([q(-14,18),q(-3.4,15.4),q(-3.5,16.6),q(-15,20)],'#1f7a4a');c.poly([q(-6,28),q(-3,25),q(-3,28),q(-6.4,32)],'#e58a9b')
    tx=lambda:(lambda im:canvas(np.clip(np.where((im.min(2)>215)[...,None],im*(1+.012*noise(4,8,.5,3)[...,None]),im*(1+.03*noise(5,9,.6,3)[...,None])),0,255).astype(np.uint8),.012,4))(c.out().astype(np.float32))
    saveb(25,tx());PL=[];W3=lambda p,z:[(p[0]-P.cx)*z/F,P.E+(P.cy-p[1])*z/F,z]
    def quad(x,y,w,h,a,col,d,shear=0):
        a=np.deg2rad(a);R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]);B=[(R@np.array([u*w/2+v*shear,v*h/2])+[x,y]).tolist() for u,v in((-1,-1),(1,-1),(1,1),(-1,1))];c.poly(B,col);PL.append(dict(v=[W3(b,d-len(PL)*.02) for b in B],c=col))
    c.circ(1610,150,92,'#16171a');PL.append(dict(v=[W3((1610+92*np.cos(k/48*2*np.pi),150+92*np.sin(k/48*2*np.pi)),30) for k in range(48)],c='#16171a'))
    quad(420,205,430,300,-14,'#16171a',34,18);quad(1190,120,520,36,-24,'#d42a1e',46);quad(1270,205,360,20,-24,'#16171a',46);quad(760,95,120,120,18,'#d42a1e',40);quad(1500,330,300,74,12,'#f0b41c',26);quad(1700,300,34,250,12,'#1d4fa8',22);quad(1600,392,190,16,12,'#16171a',26);quad(170,395,250,30,-9,'#1d4fa8',24);quad(95,340,46,170,-9,'#d42a1e',20);quad(640,330,150,24,-38,'#f0b41c',38);quad(700,372,110,12,-38,'#16171a',38);quad(1010,300,44,44,-10,'#1d4fa8',52);quad(1080,250,24,24,-10,'#16171a',52)
    save(25,tx());CF[25]=dict(cx=930,cy=455,p=930,wob=.4,bg=1,polys=PL,B=[[0,457],[1920,457]])
def destijl():
    P=Cam(960,450);wh,gy,bk,rd,bl,ye='#f3f0e6','#d9d8d0','#141416','#d3231c','#1b4aa6','#f3c414';c=C(wh);r=np.random.default_rng(12)
    # sky: planes and bars
    X=[-20,190,560,1010,1390,1660,1940];Y=[-20,120,300,450]
    col={(0,0):gy,(1,0):wh,(2,0):bl,(3,0):wh,(4,0):ye,(5,0):ye,(0,1):wh,(1,1):gy,(2,1):wh,(3,1):gy,(4,1):wh,(5,1):gy,(0,2):rd,(1,2):wh,(2,2):wh,(3,2):wh,(4,2):gy,(5,2):wh}
    for (i,j),k in col.items():c.poly([(X[i],Y[j]),(X[i+1],Y[j]),(X[i+1],Y[j+1]),(X[i],Y[j+1])],k)
    for x,a,b in((190,0,450),(560,0,300),(1010,120,450),(1390,0,300),(1660,120,450)):c.poly([(x-7,a),(x+7,a),(x+7,b),(x-7,b)],bk)
    for y,a,b in((120,0,1920),(300,0,1920)):c.poly([(a,y-7),(b,y-7),(b,y+7),(a,y+7)],bk)
    # ground: a street of planes running to the sea
    gx=[-14,-8.6,-5,-1.55,1.55,5,9,15];gz=[2.6,5.4,7.2,9.6,12.6,17,23,32,44];pal=[wh,gy,wh,rd,wh,ye,gy,bl,wh]
    for i in range(7):
        for j in range(8):
            k=wh if i==3 else pal[(i*4+j*7+i*j)%9];c.poly(band(P,gx[i],gx[i+1],gz[j],gz[j+1]),k)
    c.poly(band(P,-200,200,44,5000),bl)
    for x in gx:c.poly(band(P,x-.075,x+.075,2.6,44),bk)
    for j,zz in enumerate(gz[1:]):
        for i in range(7):
            if i==3 and j%2:continue
            c.poly(band(P,gx[i],gx[i+1],zz-.012*zz,zz+.012*zz),bk)
    c.poly([(0,444),(1920,444),(1920,457),(0,457)],bk)
    # houses: two receding walls of planes
    saveb(27,canvas(c.out(),.010,5,False));PL=[]
    def wq(v,k,o=0.):
        c.poly([P.p(*q) for q in v],k);PL.append(dict(v=[[q[0]-np.sign(q[0])*o,q[1],q[2]] for q in v],c=k))
    for s in(-1,1):
        x=5.0*s;zs=[7.4,9.2,11.4,14.4,18,23.5,30];hs=[0,1.3,2.5,3.9]
        for j in range(6):
            top=3.9 if (j%2==0) else (2.5 if s<0 else 3.9)
            for h in range(3):
                if hs[h+1]>top:continue
                k=[wh,bl,wh,ye,gy,wh,rd,wh,gy][(j*5+h*4+(s>0)*3)%9];wq([[x,hs[h],zs[j]],[x,hs[h],zs[j+1]],[x,hs[h+1],zs[j+1]],[x,hs[h+1],zs[j]]],k)
                for y0 in(hs[h],hs[h+1]):wq([[x,y0-.06,zs[j]],[x,y0-.06,zs[j+1]],[x,y0+.06,zs[j+1]],[x,y0+.06,zs[j]]],bk,.03)
            for zz in(zs[j],zs[j+1]):wq([[x,0,zz*.992],[x,0,zz*1.008],[x,top,zz*1.008],[x,top,zz*.992]],bk,.03)
    save(27,canvas(c.out(),.010,5,False));L=lambda s,z:[round(P.x(5*s,z)),round(P.y(z))];Tt=lambda s,z:[round(P.x(5*s,z)),round(P.p(0,3.95,z)[1])]
    z8=5*F/960
    CF[27]=dict(cx=960,cy=450,p=960,wob=.2,bg=1,polys=PL,B=[[0,452],[1920,452]])
def opart():
    P=Cam(960,470);s=3;Y,X=np.mgrid[:H*s,:W*s].astype(np.float32);X=(X+.5)/s;Y=(Y+.5)/s
    d=np.maximum(Y-P.cy,.01);z=P.K/d;gx=(X-P.cx)*z/F
    # ground: bands that swell over hidden dunes
    ph=np.log(d+26)*9.2
    for x,zz,rx,rz,a in((-4.6,9.5,2.2,2.3,1.5),(4.9,11,2.4,3.,-1.6),(-8,17,4,5,2.),(9,20,4.5,6,-2.2),(3.6,7.2,1.3,1.0,.8),(-3.4,24,2.4,6,1.2)):ph+=a*np.exp(-((gx-x)/rx)**2-((z-zz)/rz)**2)
    on=np.abs(gx)<1.32;v=np.sin(ph*np.pi+np.where(on,np.pi,0))
    im=np.where(v>0,1.,0.);im=np.where(np.abs(np.abs(gx)-1.32)<.035,0.,im)
    sea=(Y>=P.cy-2)&(Y<P.cy+44);im=np.where(sea,(np.sin((Y+2.2*np.sin(X/31)+1.6*np.sin(X/83+1))*np.pi/5.5)>0)*1.,im)
    # sky: rings around a sun, each a little thicker, bent like wind
    r=np.hypot((X-1330)*.92+26*np.sin(Y/70),(Y-238)*1.12+20*np.sin(X/140));q=np.sqrt(r+60)*1.02;sky=(np.sin(q*np.pi)>0)*1.;sky=np.where(r<74,1.,sky);im=np.where(Y<P.cy-2,sky,im)
    im=np.where(np.abs(Y-P.cy)<3,0.,im)
    tone=lambda im:canvas((bk+(wt-bk)*cv2.resize(im.astype(np.float32),(W,H),interpolation=cv2.INTER_AREA)[...,None]).astype(np.uint8),.006,6,False)
    bk,wt=np.array(hexc('#0d0d10'),np.float32),np.array(hexc('#f6f3ec'),np.float32);saveb(30,tone(im));cards=[]
    for x,zz,R in((9.4,27,3.6),(-8.6,23,3.0),(5.0,15.5,1.75),(-4.7,13,1.45)):
        ux,uy,ur=P.x(x,zz),P.p(0,R,zz)[1],R*F/zz;u=(X-ux)/ur;w=(Y-uy)/ur;rr=u*u+w*w;m=rr<1;zz_=np.sqrt(np.maximum(1-rr,0));lat=np.arctan2(w*.985-zz_*.17,np.hypot(u,zz_*.985+w*.17));st=(np.sin(lat*11+1.2*np.arctan2(u,zz_+.2))>0)*1.;im=np.where(m,st,im);im=np.where((rr>=.97)&(rr<1.02),0.,im)
        cards.append(card(30,len(cards),tone(im),cv2.resize((rr<1.02).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA),zz))
    save(30,tone(im));CF[30]=dict(cx=960,cy=470,p=960,wob=.15,bg=1,hard=1,cards=cards,B=[[0,472],[1920,472]])
def minimal():
    P=Cam(900,505);t=np.clip(yy/505,0,1)[...,None];im=np.array(hexc('#cfd3d4'),np.float32)*(1-t)+np.array(hexc('#efece5'),np.float32)*t
    sea=((yy>505)&(yy<=548))[...,None];im=np.where(sea,np.array(hexc('#9fabb0'),np.float32),im)
    z=P.K/np.maximum(yy-505,.5);gx=(xx-900)*z/F;gr=np.array(hexc('#dedbd3'),np.float32)*(1-.10*np.clip((yy-548)/528,0,1))[...,None];im=np.where((yy>548)[...,None],gr,im)
    a=(sg((1.35-np.abs(gx))/.012)*(yy>548))[...,None];im=im*(1-a)+np.array(hexc('#f3f1ec'),np.float32)*a
    aa=(sg((.012-np.abs(np.abs(gx)-1.40))/.004)*(yy>556)*.55)[...,None];im=im*(1-aa)+np.array(hexc('#8a8a86'),np.float32)*aa
    zs=[8.6,12.4,16.2,20,23.8,27.6,31.4,35.2]
    # long even shadows
    sh=np.zeros((H,W),np.float32)
    for zz in zs:cv2.fillPoly(sh,[np.round(np.array([P.p(3,0,zz),P.p(5,0,zz),P.p(5+3.4,0,zz+1.7),P.p(3+3.4,0,zz+3.7),P.p(3,0,zz+2)])*16).astype(np.int32)],1.,cv2.LINE_AA,4)
    sh=cv2.GaussianBlur(sh,(0,0),3)[...,None];im=im*(1-.17*sh)
    # light: amber tubes standing on the left, each throwing the same glow on the ground
    tz=[36,30,24,18,12.5]
    def glow(zz,wall):
        x0=P.x(-3.6,zz);y1=P.y(zz);y0=P.p(0,3.,zz)[1];return np.exp(-np.abs(xx-x0)/(.35*F/zz))*np.exp(-np.maximum(0,np.maximum(y0-yy,yy-y1))/(.3*F/zz))*.5 if wall else .4*np.exp(-((xx-x0)/(1.6*F/zz))**2-((yy-y1-.02*F/zz)/(.28*F/zz))**2)
    am,core=np.array(hexc('#ffb04a'),np.float32),np.array(hexc('#fff1cf'),np.float32)
    g=np.clip(sum(glow(z_,0) for z_ in tz),0,.85)[...,None];im=im*(1-g)+(im*.45+am*.55)*g;im=canvas(np.clip(im,0,255).astype(np.uint8),.006,7,False);saveb(31,im);PL=[];cards=[];im=im.astype(np.float32)
    for k,zz in enumerate(tz):
        x0=P.x(-3.6,zz);y1=P.y(zz);y0=P.p(0,3.,zz)[1];w=.055*F/zz;m=np.zeros((H,W),np.float32);cv2.fillPoly(m,[np.round(np.array([(x0-w,y0),(x0+w,y0),(x0+w,y1),(x0-w,y1)])*16).astype(np.int32)],1.,cv2.LINE_AA,4)
        g=glow(zz,1)*.62*np.clip((y1+4-yy)/6,0,1);al=np.maximum(g,m);al[al<.012]=0;rgb=am*(1-m[...,None])+core*m[...,None];cards.append(card(31,k,rgb,al,zz));im=im*(1-al[...,None])+rgb*al[...,None]
    c=C('#ffffff');c.a=cv2.resize(im.astype(np.uint8),(W*SS,H*SS))
    for zz in zs[::-1]:
        for v,k in(([[3,0,zz],[3,0,zz+2],[3,2,zz+2],[3,2,zz]],'#6c7276'),([[3,2,zz],[5,2,zz],[5,2,zz+2],[3,2,zz+2]],'#eceeec'),([[3,0,zz],[5,0,zz],[5,2,zz],[3,2,zz]],'#a7aeb0')):c.poly([P.p(*q) for q in v],k);PL.append(dict(v=v,c=k))
    save(31,c.out());CF[31]=dict(cx=900,cy=505,p=900,wob=.15,bg=1,polys=PL,cards=cards,B=[[0,507],[1920,507]])
for f in(colorfield,hardedge,supre,destijl,opart,minimal):f()
s=open('r/worlds.js').read();m='// painted by code'
if m in s:s=s[:s.index(m)]
s=s.rstrip();s=s[:-2] if s.endswith('};') else s
open('r/worlds.js','w').write(s.rstrip()+'\n'+m+'\n'+'\n'.join(f'{k}:{json.dumps(v,default=float)},' for k,v in CF.items())+'\n};\n')
I=[cv2.resize(cv2.imread(f'tex/w/{k}.jpg'),(960,538),interpolation=cv2.INTER_AREA) for k in CF];cv2.imwrite('o/six.jpg',np.vstack([np.hstack(I[i:i+2]) for i in(0,2,4)]))
