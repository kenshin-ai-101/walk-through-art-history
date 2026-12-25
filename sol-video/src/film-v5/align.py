# align.py <id>..: fit the model's relative depth to the painting's own ground (eye 1.5 m, horizon cy), snap the path to it
import numpy as np,cv2,json,subprocess,sys
C=json.loads(subprocess.run(['node','--input-type=module','-e',"import {W} from '/root/w/r/worlds.js';const X={3:{cx:800,cy:588,p:[[1076,1090],[900,985],[760,900],[660,850]]},16:{cx:900,cy:640,p:[[1076,1200],[960,1120],[870,985],[800,880],[720,870]]},28:{cx:466,cy:722,p:[[1076,800],[722,466]]}};Object.assign(W,X);console.log(JSON.stringify(W))"],capture_output=True,text=True).stdout)
F,CH=1663.,1.5
for a in sys.argv[1:]:
    c=C[a];n=f'{int(a):02d}';d=np.load(f'z/{n}_raw.npy');H,W=d.shape;Y,X=np.mgrid[0:H,0:W].astype(np.float32);cy=c['cy'];K=F*CH*c.get('k',1);g=(Y-cy)/K
    p=c['p'];p=[[1076,p]] if not isinstance(p,list) else p;ys=[q[0] for q in p][::-1];xs=[q[1] for q in p][::-1]
    if len(p)==1:ys=[cy,1076];xs=[c['cx'],p[0][1]]
    px=np.interp(Y[:,0],ys,xs)[:,None];wd=20+150*np.clip((Y-cy)/(1076-cy),0,1);m=(np.abs(X-px)<wd)&(Y>cy+30)
    A=d[m];B=g[m];w=np.ones_like(A)
    for _ in range(8):
        M=np.stack([A,np.ones_like(A)],1);s=np.linalg.lstsq(M*w[:,None],B*w,rcond=None)[0];r=np.abs(M@s-B);w=1/(1+(r/(np.median(r)*2+1e-5))**2)
    v=s[0]*d+s[1];far=1/260.;err=np.median(r)/B.mean()
    # sky and sea far away: soft floor
    v=np.where(v<far*2,far+np.maximum(v-far,0)*.5,v);v=np.maximum(v,far)
    # the walkable ground lies exactly on the plane
    near=np.clip(1-(np.abs(v-g)/np.maximum(g,.004)-.18)/.22,0,1)*(Y>cy+6);v=v*(1-near)+np.maximum(g,far)*near
    np.minimum(v,1/1.6,out=v);np.save(f'z/{n}.npy',v.astype(np.float32));print(n,'scale',s,'err %.3f'%err,'max',v.max(),'snap %.2f'%(near>.5).mean())
