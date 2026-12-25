# deep.py <id>: turn an inverse-depth picture (z/<id>.npy, 1/m, 960x538) into the two-layer scene used by the renderer
import cv2,numpy as np,sys
def fill(img,hole):
    # colour behind near things: pull in the far side, then give it the picture's own grain back
    s=.25;h,w=img.shape[:2];a=cv2.resize(img,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);m=cv2.resize(hole,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_NEAREST)
    m=cv2.dilate(m,np.ones((3,3),np.uint8));b=cv2.inpaint(a,m,5,cv2.INPAINT_TELEA);b=cv2.resize(b,(w,h),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    f=img.astype(np.float32);hp=f-cv2.GaussianBlur(f,(0,0),9);hp=np.where(hole[...,None]>0,np.roll(hp,(h//6,-w//5),(0,1)),hp)
    al=cv2.GaussianBlur((hole>0).astype(np.float32),(0,0),2)[...,None];al=np.maximum(al,(hole>0)[...,None]);return np.clip(f*(1-al)+(b+hp*.8)*al,0,255).astype(np.uint8)
def run(i):
    n=f'{i:02d}';v=np.load(f'z/{n}.npy').astype(np.float32);im=cv2.imread(f'r/tex/w/{n}.jpg');H,W=im.shape[:2]
    vw,vh=1920,1076;v=cv2.resize(v,(vw,vh),interpolation=cv2.INTER_LINEAR)
    # sharpen ramps into steps: every pixel takes the nearer of local min / max
    k=np.ones((7,7),np.uint8);lo=cv2.erode(v,k);hi=cv2.dilate(v,k);jump=(hi-lo)>.18*hi+.004;v=np.where(jump,np.where(v-lo<hi-v,lo,hi),v)
    # back layer: near sides of steps within reach are taken away
    R=61;kk=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(R,R));s=2;vs=cv2.resize(v,(vw//s,vh//s),interpolation=cv2.INTER_NEAREST);far=cv2.erode(vs,cv2.resize(kk,(R,R)))
    near=((vs-far)>.12*vs+.006).astype(np.uint8);b=vs.copy()
    b=np.where(near>0,far,vs);b=cv2.blur(b,(9,9))*near+b*(1-near)
    hole=cv2.resize(near,(vw,vh),interpolation=cv2.INTER_NEAREST);b=cv2.resize(b.astype(np.float32),(vw,vh));b=np.where(hole>0,b,v)
    hol=cv2.dilate(hole,np.ones((5,5),np.uint8));hol=cv2.resize(hol,(W,H),interpolation=cv2.INTER_NEAREST)
    cv2.imwrite(f'r/tex/z/{n}b.jpg',fill(im,hol),[1,93])
    np.stack([v,b],-1).astype(np.float16).tofile(f'r/tex/z/{n}.bin');M=float(v.max())
    # brush grain: high-pass tile of the busiest near part of the painting
    g=cv2.resize(im,(W,H)).astype(np.float32);hp=g-cv2.GaussianBlur(g,(0,0),14);y0=int(H*.55);best=None
    T=640 if W>2000 else 320
    for y in range(y0,H-T+1,40):
        for x in range(0,W-T+1,80):
            e=np.abs(hp[y:y+T,x:x+T]).mean();u=hp[y:y+T,x:x+T].reshape(4,T//4,4,T//4,3)
            sc=e-1.5*np.std([np.abs(hp[y+j*T//2:y+(j+1)*T//2,x+l*T//2:x+(l+1)*T//2]).mean() for j in(0,1) for l in(0,1)])
            if best is None or sc>best[0]:best=(sc,x,y)
    _,x,y=best;t=cv2.resize(hp[y:y+T,x:x+T],(512,512),interpolation=cv2.INTER_AREA).mean(-1);t=np.clip(128+t*1.0,0,255).astype(np.uint8);cv2.imwrite(f'r/tex/z/{n}g.jpg',t,[1,92]);cv2.imwrite(f'r/tex/z/{n}g.jpg',t)
    print(n,'max 1/m',M,'grain at',x,y,'hole',hole.mean())
if __name__=='__main__':
    for i in sys.argv[1:]:run(int(i))
