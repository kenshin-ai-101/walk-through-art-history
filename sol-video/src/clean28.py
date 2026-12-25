import cv2,numpy as np
im=cv2.imread('tex/28_bg.jpg').astype(np.float32);H,W=im.shape[:2];S=W/1920
rng=np.random.default_rng(3);g=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),1.5);g=g/g.std()*3.5
def put(pts,col):
    global im
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.array([[int(x*S),int(y*S)] for x,y in pts],np.int32)],255);a=cv2.GaussianBlur(m,(0,0),1.2)[...,None]/255.
    im=im*(1-a)+(np.array(col,np.float32)+g[...,None])*a
px=lambda x,y:np.median(im[int(y*S)-8:int(y*S)+8,int(x*S)-8:int(x*S)+8].reshape(-1,3),0)
wall=px(1500,700);teal=px(1500,770);deck=np.array([214,242,254]);dark=px(1340,600)
put([(1160,660),(1232,660),(1232,745),(1160,745)],px(1150,700)) if False else None
put([(1172,655),(1234,655),(1234,792),(1160,792)],px(1100,745)*.0+np.array([92,100,104]))
put([(1412,600),(1920,440),(1920,765),(1412,752)],wall)
put([(1283,630),(1411,630),(1411,735),(1283,730)],dark)
put([(1411,735),(1411,752),(1283,748),(1283,730)],wall)
put([(1232,748),(1920,763),(1920,858),(1450,806),(1232,784)],teal)
put([(1165,800),(1232,784),(1450,806),(1920,858),(1920,960),(1165,900)],deck)
put([(1130,798),(1232,786),(1232,900),(1130,900)],deck)
cv2.imwrite('tex/28_clean.jpg',np.clip(im,0,255).astype(np.uint8),[1,93]);cv2.imwrite('s/d.jpg',cv2.resize(im.clip(0,255).astype(np.uint8),(960,538)))
