import * as THREE from 'three';
const V=(...a)=>new THREE.Vector3(...a),T=(...a)=>new THREE.Matrix4().makeTranslation(...a);
// left hand holding the left edge of a sheet in the plane z=0 (edge x=0): fingers behind, thumb pressing in front
export const P={roll:.2,tilt:.40,fl:[.05,.5,.3],spread:.11,pr:1.35,th:[.80,0,-.16,.26],tip:[.036,0,.0165]};
export const MAPPOSE=(h,q=P)=>{const X=[1,0,0],Y=[0,1,0],ops=[];
 ['index-finger','middle-finger','ring-finger','pinky-finger'].forEach((f,i)=>{const e=[0,.05,.1,.14][i];ops.push([f,1,Y,q.spread*(1.5-i)],[f,1,X,-q.fl[0]-e],[f,2,X,-q.fl[1]],[f,3,X,-q.fl[2]])});
 ops.push(['thumb',0,Y,-q.th[0]*-1],['thumb',0,X,q.th[1]],['thumb',1,Y,q.th[2]],['thumb',2,Y,q.th[3]],['thumb',0,'self',(q.pr||0)*.4],['thumb',1,'self',(q.pr||0)*.6]);
 const m=new THREE.Matrix4().makeBasis(V(0,1,0),V(0,0,-1),V(-1,0,0));
 const r=new THREE.Matrix4().makeRotationZ(q.tilt).multiply(new THREE.Matrix4().makeRotationX(q.roll)).multiply(m);
 const j=h.pose(ops,r).userData.J['thumb-tip'];return[ops,T(q.tip[0]-j.x,q.tip[1]-j.y,q.tip[2]-j.z).multiply(r)]};
