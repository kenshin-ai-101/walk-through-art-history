import numpy as np
F,CH=1663.,1.5
v=np.load('z/03_net.npy');H,W=v.shape;cy=588
y,x=np.mgrid[0:H,0:W].astype(np.float32)
P=[(592,905),(640,890),(700,840),(760,760),(830,660),(900,560),(1040,330),(1076,250)]
e=np.interp(y[:,0],[p[0] for p in P],[p[1] for p in P]).astype(np.float32)[:,None]
s=.42;vs=(y-cy+s*np.maximum(e-x,0))/(F*CH)
obj=(v>.01)&(x<e)|((y>640)&(x<e))
low=vs<.030
o=np.where(obj&~low,vs,np.nan)
# what stands on the crest (umbrellas, tents) stands as far away as the crest under it
for c in range(W):
    col=o[:,c];ok=np.where(~np.isnan(col))[0]
    if len(ok)and obj[:,c].any():
        t=ok[0];up=np.where(obj[:t,c])[0];o[up,c]=max(col[t],.030)
import cv2
r=np.where(np.isnan(o),np.minimum(v,.004),o)
top=(r>.01)&(y<560);a=r.copy();m=cv2.blur(np.where(top,r,0),(61,1))/np.maximum(cv2.blur(top.astype(np.float32),(61,1)),1e-3);r=np.where(top,m,r)
np.save('z/03.npy',r.astype(np.float32));cv2.imwrite('o/z.png',np.clip(r*1500,0,255).astype(np.uint8))
