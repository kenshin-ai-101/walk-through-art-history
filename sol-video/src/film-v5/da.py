import onnxruntime as ort,cv2,numpy as np,sys
s=ort.InferenceSession('/root/dl/depth/depth_anything_v2_vits.onnx',providers=['CPUExecutionProvider']);i=s.get_inputs()[0];print(i.name,i.shape,[ (o.name,o.shape) for o in s.get_outputs()])
for n in sys.argv[1:]:
    n=f'{int(n):02d}';im=cv2.cvtColor(cv2.imread(f'tex/w/{n}.jpg'),cv2.COLOR_BGR2RGB);acc=0
    for fl in(0,1):
        a=im[:,::-1] if fl else im
        h,w=(i.shape[2],i.shape[3]) if isinstance(i.shape[2],int) else (770,1372)
        x=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255;x=(x-[.485,.456,.406])/[.229,.224,.225];o=s.run(None,{i.name:x.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze();acc=acc+(o[:,::-1] if fl else o)
    d=cv2.resize(acc/2,(1920,1076),interpolation=cv2.INTER_LINEAR);np.save(f'z/{n}_raw.npy',d.astype(np.float32));print(n,d.min(),d.max())
    v=((d-d.min())/(d.max()-d.min())*255).astype(np.uint8);cv2.imwrite(f'z/{n}_v.jpg',np.hstack([cv2.resize(cv2.imread(f'tex/w/{n}.jpg'),(960,538)),cv2.resize(cv2.applyColorMap(v,cv2.COLORMAP_INFERNO),(960,538))]))
