# mt.sh "<times>" cols width
cd ~/w; rm -f t/*; for k in 0 1 2; do node fs.js $k 3 "$1" t ${3:-960} & done; wait
venv/bin/python - $2 <<'P'
import cv2,numpy as np,glob,sys
c=int(sys.argv[1]);f=sorted(glob.glob('t/*.jpg'));I=[]
for x in f:
    a=cv2.resize(cv2.imread(x),(640,360),interpolation=cv2.INTER_AREA);cv2.putText(a,x[2:-4],(8,26),0,.8,(255,255,255),4);cv2.putText(a,x[2:-4],(8,26),0,.8,(0,0,0),2);I.append(a)
while len(I)%c:I.append(I[0]*0)
R=[np.hstack(I[i:i+c]) for i in range(0,len(I),c)]
for k in range(0,len(R),6):cv2.imwrite(f'o/m{k//6}.jpg',np.vstack(R[k:k+6]))
print(len(f))
P
