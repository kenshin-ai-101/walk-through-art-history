import cv2,numpy as np,glob,sys,json
d=sys.argv[1];fps=float(sys.argv[2]);f=sorted(glob.glob(d+'/*.jpg'));p=None;D=[]
for x in f:
    a=cv2.resize(cv2.imread(x,cv2.IMREAD_REDUCED_COLOR_4 if d=='film' else 1),(160,90),interpolation=cv2.INTER_AREA).astype(np.int16)
    D.append(0 if p is None else np.abs(a-p).mean());p=a
D=np.array(D);I=json.load(open('o/info.json'));T=[int(x[-9:-4])/fps for x in f]
for i in range(3,len(D)-3):
    m=np.median(np.r_[D[i-3:i],D[i+1:i+4]])
    if D[i]>1.6*m+1.2:
        t=T[i];k=sum(t>=q for q in I['p']);print(f[i][-9:-4],round(t,2),'world',I['n'][k],'since switch',round(t-([0]+I['p'])[k],2),round(D[i],1),round(m,1))
print('mean',D.mean(),'n',len(D))
