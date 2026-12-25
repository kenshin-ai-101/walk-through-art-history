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
T2=lambda t:cv2.imread(f't/{t}.jpg')
a=T2('-2.2');o1=cell(op,0,2,199);m1=a[150:1010,230:230+1530]
o2=lh[60:660,0:1064];m2=a[560:960,130:840]
o3=paw[300:597,0:530];b=T2('10.2');m3=b[230:1080,280:280+1511]
o4=paw[300:300+190,150:150+338];m4=b[250:250+520,500:500+924]
R=[('整张导览图',o1,m1),('导览图细节',o2,m2),('握手',o3,m3),('微笑',o4,m4)]
T=70;L=44;can=np.full((T+len(R)*(H+L),W*2+20,3),18,np.uint8)
for i,(n,x,y) in enumerate(R):
    t=T+i*(H+L)+L-6;can[t:t+H,0:W]=fit(x);can[t:t+H,W+20:]=fit(y)
im=Image.fromarray(can[...,::-1]);D=ImageDraw.Draw(im);import subprocess
fp=subprocess.check_output("fc-list | grep -i 'zen *hei' | head -1 | cut -d: -f1",shell=True,text=True).strip();F=ImageFont.truetype(fp,34);G=ImageFont.truetype(fp,24)
D.text((12,16),'原作（网页截图）',font=F,fill=(255,255,255));D.text((W+32,16),'这次修改后',font=F,fill=(255,255,255))
for i,(n,_,_) in enumerate(R):D.text((12,T+i*(H+L)+4),n,font=G,fill=(235,200,130))
im.save('o/cmp2.jpg',quality=92)
