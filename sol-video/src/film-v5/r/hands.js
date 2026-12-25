// An anatomical left hand (25-joint generic hand, MIT), smoothed, posed once on the CPU and given nails and skin folds.
// Local frame after posing: wrist at the origin, fingers towards -Z, palm towards -Y, thumb towards +X. Metres.
import * as THREE from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const FN=['thumb','index-finger','middle-finger','ring-finger','pinky-finger'];
const JN=f=>f=='thumb'?['thumb-metacarpal','thumb-phalanx-proximal','thumb-phalanx-distal','thumb-tip']:['metacarpal','phalanx-proximal','phalanx-intermediate','phalanx-distal','tip'].map(s=>f+'-'+s);
export async function loadHand(url='hand_l.glb'){
 const g=await new GLTFLoader().loadAsync(url);g.scene.updateMatrixWorld(true);let sk;g.scene.traverse(o=>{if(o.isSkinnedMesh)sk=o});
 const to=v=>V(-v.z,-v.x,v.y),bones=sk.skeleton.bones,J={},bi={};bones.forEach((b,i)=>{const p=b.getWorldPosition(V());J[b.name]=to(p);bi[b.name]=i});const w0=J.wrist.clone();for(const k in J)J[k].sub(w0);
 const a=sk.geometry.attributes,N=a.position.count;let P=[],Nn=[],Wt=[];const v=V();
 for(let i=0;i<N;i++){v.fromBufferAttribute(a.position,i);sk.localToWorld?v.applyMatrix4(sk.bindMatrix):0;P.push(to(v).sub(w0));v.fromBufferAttribute(a.normal,i);Nn.push(to(v).normalize());const w={};for(let k=0;k<4;k++){const s=a.skinWeight.getComponent(i,k);if(s>0)w[a.skinIndex.getComponent(i,k)]=(w[a.skinIndex.getComponent(i,k)]||0)+s}Wt.push(w)}
 let I=[...sk.geometry.index.array];
 // weld, then two rounds of curved subdivision
 {const m=new Map(),r=[];const P2=[],N2=[],W2=[];P.forEach((p,i)=>{const k=[p.x,p.y,p.z].map(q=>Math.round(q*2e4)).join();if(!m.has(k)){m.set(k,P2.length);P2.push(p);N2.push(Nn[i].clone());W2.push(Wt[i])}else N2[m.get(k)].add(Nn[i]);r[i]=m.get(k)});P=P2;Nn=N2.map(n=>n.normalize());Wt=W2;I=I.map(i=>r[i]);const J2=[];for(let i=0;i<I.length;i+=3)if(I[i]!=I[i+1]&&I[i+1]!=I[i+2]&&I[i]!=I[i+2])J2.push(I[i],I[i+1],I[i+2]);I=J2}
 const nrm=()=>{const n=P.map(()=>V());for(let i=0;i<I.length;i+=3){const[a,b,c]=[P[I[i]],P[I[i+1]],P[I[i+2]]];const q=b.clone().sub(a).cross(c.clone().sub(a));for(let k=0;k<3;k++)n[I[i+k]].add(q)}Nn=n.map(x=>x.normalize())};
 nrm();
 const tris0=I.length/3;
 for(let r=0;r<2;r++){const E=new Map(),K=[];const mid=(i,j)=>{const k=i<j?i*1e6+j:j*1e6+i;if(E.has(k))return E.get(k);const p=P[i].clone().add(P[j]).multiplyScalar(.5),q=V();for(const t of[i,j])q.add(p.clone().addScaledVector(Nn[t],-p.clone().sub(P[t]).dot(Nn[t])));q.multiplyScalar(.5);P.push(p.lerp(q,.78));const w={};for(const t of[i,j])for(const b in Wt[t])w[b]=(w[b]||0)+Wt[t][b]*.5;Wt.push(w);Nn.push(Nn[i].clone().add(Nn[j]).normalize());E.set(k,P.length-1);return P.length-1};
  for(let i=0;i<I.length;i+=3){const[a,b,c]=[I[i],I[i+1],I[i+2]],x=mid(a,b),y=mid(b,c),z=mid(c,a);K.push(a,x,z,x,b,y,z,y,c,x,y,z)}I=K;nrm()}
 // the source thumb is short and thick: lengthen its two free segments and slim it, following its own bone line
 {const a0=J['thumb-phalanx-proximal'].clone(),a1=J['thumb-phalanx-distal'].clone(),a2=J['thumb-tip'].clone();const d1=a1.clone().sub(a0),L1=d1.length();d1.normalize();const d2=a2.clone().sub(a1),L2=d2.length();d2.normalize();
  const K1=1.24,K2=1.20,SW=1.02,ST=.94,cl=x=>Math.min(1,Math.max(0,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)};const up=V(.62,.78,-.05);
  const wt=i=>{let w=0;for(const n of JN('thumb').slice(1))w+=Wt[i][bi[n]]||0;return w};
  const warp=(p,w)=>{const s1=p.clone().sub(a0).dot(d1),s2=p.clone().sub(a1).dot(d2);const t=sm((s1-L1+.006)/.012),ax=d1.clone().lerp(d2,t).normalize();const c=s1<L1?a0.clone().addScaledVector(d1,s1):a1.clone().addScaledVector(d2,s2);const r=p.clone().sub(c);const u=up.clone().addScaledVector(ax,-up.dot(ax)).normalize(),v=ax.clone().cross(u);const g=sm((s1+.012)/.03);
   const r2=r.clone().addScaledVector(u,r.dot(u)*(ST-1)*g).addScaledVector(v,r.dot(v)*(SW-1)*g);const e1=cl(s1/L1)*L1*(K1-1),e2=Math.max(0,s2)*(K2-1);return c.add(r2).addScaledVector(d1,e1).addScaledVector(d2,e2).sub(p).multiplyScalar(w)};
  P.forEach((p,i)=>{const w=wt(i);if(w>.01)p.add(warp(p,sm(w*1.15)))});const A1=a1.clone().addScaledVector(d1,L1*(K1-1));J['thumb-phalanx-distal'].copy(A1);J['thumb-tip'].copy(A1).addScaledVector(d2,L2*K2);nrm()}
 // per-vertex finger coordinates in the rest pose: which finger, along and across its last segment, how far to the back of it
 const ax={};for(const f of FN){const n=JN(f),t=J[n.at(-1)],d=J[n.at(-2)],m=J[n.at(-3)];const a=t.clone().sub(d).normalize();let u=f=='thumb'?V(.62,.78,-.05):V(0,1,0);u.addScaledVector(a,-u.dot(a)).normalize();ax[f]={d,t,m,a,u,s:a.clone().cross(u),L:t.distanceTo(d)}}
 const nl=new Float32Array(P.length*4),fold=new Float32Array(P.length*2);
 P.forEach((p,i)=>{let best=-1,bw=0;FN.forEach((f,k)=>{let w=0;for(const n of JN(f).slice(1))w+=Wt[i][bi[n]]||0;if(w>bw){bw=w;best=k}});nl[i*4+3]=bw;if(best>=0){const f=FN[best],A=ax[f],q=p.clone().sub(A.d);nl[i*4]=q.dot(A.a)/A.L;nl[i*4+1]=q.dot(A.s)*1000;nl[i*4+2]=q.dot(A.u)*1000;fold[i*2]=best;
   // distance in mm to the nearest joint crease, measured along the finger
   let m=99;const n=JN(f);for(let k=1;k<n.length-1;k++){const pj=J[n[k]],dir=J[n[k+1]].clone().sub(J[n[k-1]]).normalize();const e=p.clone().sub(pj).dot(dir)*1000;if(Math.abs(e)<Math.abs(m))m=e}fold[i*2+1]=m}else fold[i*2+1]=99});
 // flesh: the source hand is slim, so give fingers a little body
 P.forEach((p,i)=>{const w=nl[i*4+3];p.addScaledVector(Nn[i],nl[i*4+3]>.4&&fold[i*2]==0?.0004:.0007+.0008*w)});
 return{J,JN,pose(ops,post){ // ops: [finger, joint 0.., axis, radians] in the local frame, applied from the root outwards
  const M=bones.map(()=>new THREE.Matrix4()),pj={};for(const k in J)pj[k]=J[k].clone();
  for(const[f,k,axis,r]of ops){const n=JN(f),c=pj[n[k]].clone(),R=new THREE.Matrix4().makeTranslation(c.x,c.y,c.z).multiply(new THREE.Matrix4().makeRotationAxis(axis=='self'?pj[n[k+1]].clone().sub(c).normalize():V(...axis).normalize(),r)).multiply(new THREE.Matrix4().makeTranslation(-c.x,-c.y,-c.z));for(let i=k;i<n.length;i++){M[bi[n[i]]].premultiply(R);if(i>k)pj[n[i]].applyMatrix4(R)}}
  const o=new Float32Array(P.length*3),q=V(),s=V();P.forEach((p,i)=>{s.set(0,0,0);for(const b in Wt[i]){q.copy(p).applyMatrix4(M[b]);s.addScaledVector(q,Wt[i][b])}let W=0;for(const b in Wt[i])W+=Wt[i][b];s.multiplyScalar(1/W);if(post)s.applyMatrix4(post);o.set([s.x,s.y,s.z],i*3)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(o,3));g.setAttribute('nl',new THREE.BufferAttribute(nl,4));g.setAttribute('fold',new THREE.BufferAttribute(fold,2));g.setAttribute('rest',new THREE.BufferAttribute(new Float32Array(P.flatMap(p=>[p.x,p.y,p.z])),3));g.setIndex(I);g.computeVertexNormals();if(post)for(const k in pj)pj[k].applyMatrix4(post);g.userData.J=pj;return g}}}
// colour of the skin: nail, folds, knuckles. Used by the map hands and, repainted, by the petting hand
export const SKINV=`attribute vec4 nl;attribute vec2 fold;attribute vec3 rest;varying vec4 vl;varying vec2 vf;varying vec3 vr,vn_;void main(){vl=nl;vf=fold;vr=rest;vn_=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
export const SKINF=`vec3 skinAlbedo(vec4 l,vec2 f,vec3 r,out float nail){float th=step(f.x,.5)*step(.3,l.w);float hw=mix(5.4,6.1,th),b0=mix(.30,.40,th),b1=mix(1.14,1.10,th);float cu=(l.y/hw)*(l.y/hw);
 float up=smoothstep(.5,2.2,l.z-0.)*step(.4,l.w);float x=(l.x-(b0+b1)*.5)/((b1-b0)*.5);float d=pow(pow(abs(x),2.5)+pow(abs(l.y/hw),2.5),1./2.5);nail=smoothstep(1.03,.95,d)*up;
 vec3 c=vec3(.88,.68,.56);c=mix(c,vec3(.86,.56,.47),.40*smoothstep(.2,1.1,l.x)*step(.4,l.w));float dorsal=smoothstep(-2.,3.,l.z);
 float e=abs(f.y);c*=1.-mix(.12,.05,dorsal)*smoothstep(1.3,.0,e)-.05*smoothstep(.9,.0,abs(e-2.4))*dorsal;c=mix(c,vec3(.82,.50,.41),.20*smoothstep(8.,.0,e)*dorsal);
 c*=1.-.16*smoothstep(1.16,1.03,d)*(1.-nail)*up;vec3 n=vec3(.91,.72,.64);n=mix(n,vec3(.94,.82,.75),smoothstep(-.62,-.80,x-.10*cu)*.45);n=mix(n,vec3(.94,.86,.79),smoothstep(.78,.90,x+.10*cu)*.8);return mix(c,n,nail);}`;
