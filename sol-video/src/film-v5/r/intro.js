// opening: two hands lift the guide map, the route draws itself across all 43 worlds, the map drops and Sol is off
import * as THREE from 'three';import {loadHand,SKINF} from './hands.js';import {MAPPOSE} from './poses.js';import {drawMap,drawRoute,MW,MH} from './map.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const smin=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1-h)};
export const cap=(p,a,b,r1,r2)=>{const bx=b.x-a.x,by=b.y-a.y,bz=b.z-a.z,px=p[0]-a.x,py=p[1]-a.y,pz=p[2]-a.z,h=cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz));return Math.hypot(px-bx*h,py-by*h,pz-bz*h)-mix(r1,r2,h)};
export const ell=(p,c,r)=>{const x=(p[0]-c.x)/r.x,y=(p[1]-c.y)/r.y,z=(p[2]-c.z)/r.z,k=Math.hypot(x,y,z);return(k-1)*Math.min(r.x,r.y,r.z)};
// surface nets
export function surf(f,b0,b1,s){const n=[0,1,2].map(i=>Math.ceil((b1[i]-b0[i])/s)+1),[X,Y,Z]=n,v=new Float32Array(X*Y*Z),at=(i,j,k)=>i+X*(j+Y*k);for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)v[at(i,j,k)]=f([b0[0]+i*s,b0[1]+j*s,b0[2]+k*s]);
 const id=new Int32Array(X*Y*Z).fill(-1),P=[],I=[];const E=[];for(let a=0;a<8;a++)for(let b=1;b<8;b<<=1)if(!(a&b))E.push([a,a|b]);
 for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const c=[];for(let a=0;a<8;a++)c.push(v[at(i+(a&1),j+(a>>1&1),k+(a>>2))]);let m=0,q=[0,0,0];for(const[a,b]of E)if((c[a]<0)!=(c[b]<0)){const t=c[a]/(c[a]-c[b]);for(let d=0;d<3;d++){const A=a>>d&1,B=b>>d&1;q[d]+=A+(B-A)*t}m++}if(m){id[at(i,j,k)]=P.length/3;P.push(b0[0]+(i+q[0]/m)*s,b0[1]+(j+q[1]/m)*s,b0[2]+(k+q[2]/m)*s)}}
 for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const o=v[at(i,j,k)]<0;const quad=(a,b,c,d,fl)=>{if(Math.min(a,b,c,d)<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  if(o!=v[at(i+1,j,k)]<0)quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],o);if(o!=v[at(i,j+1,k)]<0)quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],o);if(o!=v[at(i,j,k+1)]<0)quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],o)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
const vs=`varying vec3 o,n;varying vec2 q;uniform float flip;void main(){o=position;q=uv;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
export async function makeIntro({R,G,NOISE,W,H}){
 const base=await drawMap(),c=document.createElement('canvas');c.width=MW;c.height=MH;const g=c.getContext('2d');const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.NoColorSpace;tex.anisotropy=8;
 const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(2*Math.atan(.5/1.32*9/16)*180/Math.PI,16/9,.05,20);const rig=new THREE.Group();S.add(rig);const mh=MH/MW;
 // paper: slow roll, six fold panels, a soft wave that moves with the hands
 const pg=new THREE.PlaneGeometry(1,mh,120,70);const paper=new THREE.Mesh(pg,new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,uniforms:{...G,m:{value:tex},fl:{value:0}},
  vertexShader:`varying vec2 q;varying vec3 n,o;uniform float time,fl;float ht(vec2 p){float x=p.x*6.+3.;float z=.0075*(abs(fract(x*.5)-.5)*2.-.5);float e=smoothstep(.36,.5,abs(p.x));z=mix(z,0.,e)+.030*(1.-4.*p.x*p.x)*(1.+fl*.8);z+=.006*sin(p.x*9.+time*2.1)*smoothstep(.0,.3,p.y)*(1.+4.*fl);z-=.05*pow(max(0.,p.y+.05)/.35,2.)*(.6+.4*sin(p.x*5.+1.));return z;}
  void main(){q=uv;vec3 p=position;p.z+=ht(p.xy);float e=.004;n=normalize(normalMatrix*vec3(-(ht(p.xy+vec2(e,0.))-ht(p.xy-vec2(e,0.)))/(2.*e),-(ht(p.xy+vec2(0.,e))-ht(p.xy-vec2(0.,e)))/(2.*e),1.));o=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec2 q;varying vec3 n,o;uniform sampler2D m;uniform float time,boil;${NOISE}
  float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
  void main(){vec2 u=q;float ed=min(min(q.x,1.-q.x)*1.7,min(q.y,1.-q.y));float ea=ed-.004-.005*fbm(q*vec2(60.,36.));float pa=clamp(ea/max(fwidth(ed),1e-5)+.5,0.,1.);if(pa<.01)discard;vec3 c=gl_FrontFacing?texture2D(m,u).rgb:vec3(.70,.62,.46);
  float l=dot(normalize(n),normalize(vec3(-.55,.62,.62)));c*=.62+.52*l;
  c*=.94+.12*fbm(q*vec2(190.,110.));vec2 p=vec2(.5-abs(o.x),o.y);float s=seg(p+vec2(-.006,.115+.016),vec2(-.03,-.014),vec2(.026,.0));c*=mix(1.,.45,smoothstep(.034,.008,s));
  c=mix(c*vec3(.93,.94,1.02),c*vec3(1.05,1.,.90),smoothstep(-.3,.4,o.y-o.x*.5));gl_FragColor=vec4(c,pa);}`.replaceAll('Y0','(-.115)')}));rig.add(paper);
 const skin=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...G,fs:{value:1}},vertexShader:`attribute vec4 nl;attribute vec2 fold;attribute vec3 rest;varying vec4 vl;varying vec2 vf;varying vec3 vr,n,o;void main(){vl=nl;vf=fold;vr=rest;o=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec4 vl;varying vec2 vf;varying vec3 vr,n,o;uniform float boil;${NOISE}${SKINF}
  void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float nail;vec3 c=skinAlbedo(vl,vf,vr,nail);vec2 st=vec2(vr.x*420.+vr.y*300.,vr.z*260.);float b=fbm(st)-.5;N=normalize(N+vec3(b*.16,b*.16,0.)*(1.-nail));float l=dot(N,normalize(vec3(-.5,.66,.56))),r=1.-max(N.z,0.);
  vec3 sh=c*vec3(.40,.33,.33),md=c*vec3(.76,.71,.68),li=c*vec3(1.0,.99,.95);vec3 q=mix(sh,md,smoothstep(-.55,.28,l));q=mix(q,li,smoothstep(.12,.92,l));
  q+=vec3(.10,.03,.02)*smoothstep(.55,.0,abs(l-.05))*(1.-nail);q+=nail*.20*pow(max(dot(N,normalize(vec3(-.25,.42,.87))),0.),40.);q+=.05*pow(max(dot(N,normalize(vec3(-.3,.45,.84))),0.),14.);q*=1.-.28*smoothstep(.55,1.,r);q*=.95+.12*fbm(st*.45+9.);
  q*=mix(1.,.62,smoothstep(.012,-.05,o.z)*.55);gl_FragColor=vec4(q,1.);}`});
 const wool=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...G},vertexShader:vs,fragmentShader:`varying vec3 o,n;varying vec2 q;${NOISE}
  // knit: v-shaped stitches; the cuff is ribbed, a cream and gold band runs round the forearm
  float V2(vec2 g){vec2 f=fract(g);float s=abs(f.x-.5)*2.;float v=fract(f.y+s*.55);return smoothstep(.0,.35,v)*smoothstep(1.,.65,v)*(.55+.45*smoothstep(1.,.75,s))*smoothstep(.0,.16,s);}
  void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float cf=1.-smoothstep(.172,.180,q.y);vec2 g=vec2(q.x*62.,q.y*92.);float st=V2(g);float rib=.5+.5*cos(q.x*6.28318*44.);
  N=normalize(N+vec3((st-.45)*.25*(1.-cf)+(rib-.5)*.25*cf,(st-.45)*.2,0.));float l=dot(N,normalize(vec3(-.50,.68,.54)));
  vec3 c=vec3(.40,.105,.085);vec3 cr=vec3(.82,.74,.58),go=vec3(.78,.54,.22);vec2 ce=floor(g);float b=(ce.y-24.);float zz=abs(mod(ce.x,8.)-4.);
  float band=step(24.,ce.y)*step(ce.y,39.);if(band>.5){if(b<1.||b>14.)c=go;else if(abs(b-3.5-zz)<1.)c=cr;else if(abs(b-8.5-zz)<.8)c=cr;}
  c=mix(c,vec3(.30,.075,.065),cf);c=mix(c,go,smoothstep(.006,.003,abs(q.y-.150)));
  float w=fbm(vec2(q.x*300.,q.y*240.));c*=.30+.78*smoothstep(-.45,.95,l);c*=mix(.70+.42*st,.74+.34*rib,cf);c*=.86+.28*w;c+=vec3(.10,.06,.04)*pow(1.-max(N.z,0.),3.)*(.5+w);
  c*=smoothstep(-.004,.02,q.y)*.35+.65;gl_FragColor=vec4(c,1.);}`});
 const HD=await loadHand(),US=1.50,hg=HD.pose(...MAPPOSE(HD));hg.scale(US,US,US);
 // sleeve: follows the forearm from the wrist, shirt cuff first, then wool
 const J=hg.userData.J,wr=J.wrist.clone().multiplyScalar(US),fd=J.wrist.clone().sub(J['middle-finger-phalanx-proximal']).normalize();fd.z*=.4;fd.y-=.22;fd.normalize();
 const kn=J['middle-finger-phalanx-proximal'].clone().multiplyScalar(US);const fd2=V(-.80,-.56,.10).normalize();
 // a knitted jumper: the ribbed cuff comes up over the heel of the hand, so little more than the thumb shows
 const A=wr.clone().lerp(kn,.36).add(V(.0,-.012,.004)),B=A.clone().addScaledVector(fd2,.62);const sl=(()=>{const nu=96,nv=110,g=new THREE.PlaneGeometry(1,1,nu,nv),p=g.attributes.position,uv=g.attributes.uv;const u0=V(0,0,1).cross(fd2).normalize();
  const mid=wr.clone().addScaledVector(fd2,.05),cu=new THREE.CatmullRomCurve3([A,wr.clone().lerp(mid,.5).add(V(0,-.004,0)),mid.clone().addScaledVector(fd2,.10),B]);
  for(let j=0;j<=nv;j++){const t=j/nv,c=cu.getPointAt(t),d=cu.getTangentAt(t),u=V(0,0,1).cross(d).normalize(),w=d.clone().cross(u);const cf=1-ss(.17,.20,t);for(let i=0;i<=nu;i++){const a=i/nu*6.28319;let r=.0705+.030*Math.pow(t,.8)+.0045*ss(.165,.20,t);r-=.005*cf*Math.sin(cl(t/.18)*3.14159);r+=.0016*cf*Math.abs(Math.sin(a*22));r+=(1-cf)*(.0034*Math.sin(t*34+Math.sin(a*2+.6)*1.9)*ss(.2,.34,t));if(t<.012)r-=.004*(1-t/.012);
   const q=c.clone().addScaledVector(u,r*Math.cos(a)).addScaledVector(w,r*.74*Math.sin(a));const k=j*(nu+1)+i;p.setXYZ(k,q.x,q.y,q.z);uv.setXY(k,i/nu,t)}}g.computeVertexNormals();return g})();
 for(const s of[1,-1]){const h=new THREE.Group();h.add(new THREE.Mesh(hg,skin),new THREE.Mesh(sl,wool));h.scale.set(s,1,1);h.position.set(-.5*s,-.115,0);h.userData.s=s;rig.add(h);rig['h'+s]=h}
 S.traverse(o=>o.frustumCulled=false);
 // t in seconds, 0 = Sol starts to run
 return{draw(t){const up=ss(-5.35,-4.35,t),dn=ss(-1.35,-.45,t),k=up*(1-dn);if(k<.002)return;const f=ss(-4.15,-1.75,t)*.75+cl((t+4.15)/2.4)*.25;g.drawImage(base.map,0,0);if(f>0)drawRoute(g,f);g.drawImage(base.tags,0,0);tex.needsUpdate=true;
  const m=1-k;rig.position.set(.010*Math.sin(t*1.3)+.02*m,-.030-1.0*m+.007*Math.sin(t*1.9),-1.93+.08*ss(-4.3,-1.4,t)-.10*m);rig.rotation.set(-.10-1.0*m+.012*Math.sin(t*1.1),.022*Math.sin(t*.9+1),.016*Math.sin(t*.8)+.05*m-.012);paper.material.uniforms.fl.value=Math.min(1,4*k*(1-k));
  for(const s of[1,-1]){const h=rig['h'+s];h.rotation.z=s*(.02*Math.sin(t*1.7+s)+.04);h.position.y=-.115+.0}
  R.setRenderTarget(null);R.clearDepth();G.cmin.value=-1e9;G.cmax.value=1e9;R.render(S,cam)}}}
