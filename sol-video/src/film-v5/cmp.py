import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
d='/tmp/claude-tool-results/de00b70f-5fe1-527c-9f2e-329d8cbe3f57/mcp-remote-devices-blob-'
rd=lambda x:cv2.imread(d+x+'.jpg')
f=lambda t:cv2.imread(f'sfilm/{round((t+6.2)*30):05d}.jpg')
W,H=940,529
def fit(a):
    h,w=a.shape[:2];t=W/H
    if w/h>t:c=int(h*t);a=a[:,(w-c)//2:(w-c)//2+c]
    else:c=int(w/t);a=a[:c]
    return cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA if a.shape[1]>W else cv2.INTER_CUBIC)
def grid(L):
    w=(W-6)//2;h=(H-6)//2;o=np.full((H,W,3),18,np.uint8)
    for i,a in enumerate(L):o[i//2*(h+6):i//2*(h+6)+h,i%2*(w+6):i%2*(w+6)+w]=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)
    return o
op=rd('1798110558341-43foo5-17d7b7cd');paw=rd('1798110942544-c5dx34-4a6aa0ac');po=rd('1798110942544-tnvm4l-8c852ec6');lh=rd('1798110615874-ayaing-e558d900')
cell=lambda im,r,c,h:im[r*h+(12 if h<250 else 14):(r+1)*h-3,c*355:(c+1)*355-2]
o1=lh[60:660,0:1064]
a=f(-2.2);m1=a[560:560+400,120:120+710]
o2=paw[300:597,0:530]
m2=f(9.9)
o3=cell(po,0,0,199)
m3=f(1.0)
o4=grid([cell(po,1,1,199),cell(po,2,0,199),cell(po,2,1,199),cell(po,3,0,199)])
m4=grid([f(4.33),f(4.45),f(4.75),f(5.3)])
R=[('拿导览图的手',o1,m1),('和小狗的互动',o2,m2),('场景',o3,m3),('场景切换',o4,m4)]
T=70;L=44;can=np.full((T+len(R)*(H+L),W*2+20,3),18,np.uint8)
for i,(n,x,y) in enumerate(R):
    t=T+i*(H+L)+L-6;can[t:t+H,0:W]=fit(x);can[t:t+H,W+20:]=fit(y)
im=Image.fromarray(can[...,::-1]);D=ImageDraw.Draw(im);import subprocess
fp=subprocess.check_output("fc-list | grep -i 'zen *hei' | head -1 | cut -d: -f1",shell=True,text=True).strip();F=ImageFont.truetype(fp,34);G=ImageFont.truetype(fp,24)
D.text((12,16),'原作（网页截图）',font=F,fill=(255,255,255));D.text((W+32,16),'第 5 版样片',font=F,fill=(255,255,255))
for i,(n,_,_) in enumerate(R):D.text((12,T+i*(H+L)+4),n,font=G,fill=(235,200,130))
im.save('o/cmp.jpg',quality=92)
