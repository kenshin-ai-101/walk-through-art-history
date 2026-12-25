import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as SK from 'three/addons/utils/SkeletonUtils.js';
import {SOL,SOLLIB} from './sol.js';
// The smile: everything under the lip line swings down on the hinge of the jaw and the corners of the mouth are drawn up and back.
// What is stretched between the lips (0 < mw < 1) is the inside of the mouth.
const SMILE=`float lipY(vec3 p){float b=p.z>.525?mix(.521,.545,clamp((p.z-.525)/.012,0.,1.)):p.z>.5?.5200:p.z>.46?mix(.5235,.5200,(p.z-.46)/.04):.5225;float c=max(0.,1.-abs(p.x-.0215)/.021);float f=smoothstep(.503,.522,p.z);return mix(b,.5205+.0130*c,f);}
 vec3 smileAt(vec3 p,out float mw){mw=0.;if(p.z<.405||p.y<.488||p.y>.60||abs(p.x)>.075)return p;float s=smile;
  mw=step(p.y,lipY(p))*step(.436,p.z);float hw=smoothstep(.418,.458,p.z)*(p.y<lipY(p)?1.:0.);
  float fr=smoothstep(.472,.53,p.z)*hw*s,xc=.0065+.0155*clamp((p.z-.462)/.08,0.,1.);p.x=xc+(p.x-xc)*(1.-.30*fr);p.z-=.017*fr;p.y-=.004*fr*(1.-pow((p.x-xc)/.03,2.));float a=-.34*s*hw;vec2 h=p.zy-vec2(.436,.528);p.zy=vec2(.436,.528)+vec2(cos(a)*h.x-sin(a)*h.y,sin(a)*h.x+cos(a)*h.y);
  vec2 c=(p.zy-vec2(.452,.525))/vec2(.020,.016);float k=exp(-dot(c,c))*(1.-mw)*s;p.y+=.018*k;p.z-=.011*k;p.x+=sign(p.x-.012)*.004*k;return p;}`;
// Builds Sol: one rig, a set of paint materials per style, optional ink outline, shadow, ghosts, mirror image and small bone-mounted props.
export async function makeSol({G,px,NOISE}){
 const g=await new GLTFLoader().loadAsync('dog.glb');const K=1.0/.6778;
 const U={...G,px:{value:px},alpha:{value:1},flip:{value:1},smile:{value:0},gy:{value:-.025}};
 let map,geo;
 const vs=(s,kind)=>`#include <common>
 #include <skinning_pars_vertex>
 uniform float time,boil,gy,smile;uniform vec2 px;varying vec3 n,w,ob,on;varying vec2 q;varying float mw;${SOLLIB}${SMILE}
 void main(){q=uv;mw=0.;
 #include <beginnormal_vertex>
 vec3 n0=objectNormal;on=normal;
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <begin_vertex>
 ${kind=='h'?'':`{vec3 t=smileAt(position,mw);${s.v||''} transformed=t;}`}
 ${kind=='o'?`transformed+=n0*${s.o[0].toFixed(4)};`:''}
 #include <skinning_vertex>
 ob=position;vec4 wp=modelMatrix*vec4(transformed,1.);n=normalize(mat3(modelMatrix)*objectNormal);
 ${kind=='s'?'float hh=max(0.,wp.y-gy);wp.x+=hh*.55;wp.z+=hh*.25;wp.y=.012;':''}
 w=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`;
 const head=`varying vec3 n,w,ob,on;varying vec2 q;varying float mw;uniform sampler2D m;uniform float time,boil,cmin,cmax,alpha,flip,smile;uniform vec2 px;${NOISE}${SOLLIB}`;
 const clip=`float z=-w.z;if(z<cmin||z>cmax)discard;`;
 const mat=(id,kind,mp,post='')=>{const s=SOL[id];let fs;
  if(kind=='s')fs=`${head}void main(){${clip}float e=.75+.25*fbm(w.xz*9.);gl_FragColor=vec4(${s.sh.slice(0,3).map(x=>x.toFixed(3)).join(',')},${s.sh[3].toFixed(3)}*e*alpha);}`;
  else if(kind=='o')fs=`${head}void main(){${clip}if(texture2D(m,q).a<.35)discard;gl_FragColor=vec4(${s.o.slice(1).map(x=>x.toFixed(3)).join(',')},alpha);}`;
  else fs=`${head}vec3 N;float L(vec3 d){return dot(N,normalize(d))*.5+.5;}
  void main(){${clip}vec4 tx=texture2D(m,q);if(tx.a<.35)discard;vec3 A=tx.rgb;N=normalize(n);vec3 V=normalize(cameraPosition-w);if(dot(N,V)<-.15)N=-N;
  float lum=dot(A,vec3(.3,.59,.11));float l=L(vec3(-.45,.75,.25));float rim=pow(1.-clamp(dot(N,V),0.,1.),2.);vec2 sc=gl_FragCoord.xy/px*vec2(1920.,1080.);vec3 c=A;
  ${s.b}
  ${kind=='d'?`{float em=smoothstep(.17,.07,lum)*smoothstep(.36,.42,ob.z)*smoothstep(.50,.55,ob.y);c=mix(c,vec3(${s.sh.slice(0,3).map(x=>(x*.22).toFixed(3)).join(',')}),em*.85);}`:''}
  ${kind=='d'?`{float im=smoothstep(.10,.20,mw)*smoothstep(.93,.80,mw)*smoothstep(.448,.453,ob.z)*step(.02,smile);c=mix(c,mix(vec3(.40,.08,.09),vec3(${s.sh.slice(0,3).map(x=>x.toFixed(3)).join(',')})*.5,${({32:.80,16:.5,17:.6}[id]||.22).toFixed(2)}),im*.95);}`:''}
  ${post}gl_FragColor=vec4(clamp(c,0.,1.),alpha);}`;
  return new THREE.ShaderMaterial({uniforms:{...U,m:{value:mp||map}},vertexShader:vs(s,kind),fragmentShader:fs,side:kind=='o'?THREE.BackSide:THREE.DoubleSide,transparent:true,depthWrite:kind!='s'})};
 const cache={};const get=(id,kind)=>cache[id+kind]??=mat(id,kind);
 g.scene.traverse(o=>{if(o.isMesh){map=[].concat(o.material)[0].map;map.colorSpace=THREE.NoColorSpace;map.needsUpdate=true}});
 const mk=()=>{const r=SK.clone(g.scene);let mesh;r.traverse(o=>{if(o.isSkinnedMesh)mesh=o});mesh.frustumCulled=false;const p=new THREE.Group();p.add(r);r.scale.multiplyScalar(K);r.rotation.y=Math.PI;const mx=new THREE.AnimationMixer(r);const act={};for(const a of g.animations)act[a.name]=mx.clipAction(a);return{p,r,mesh,mx,act}};
 const d=mk();const ink=new THREE.SkinnedMesh(d.mesh.geometry,null);ink.frustumCulled=false;d.mesh.parent.add(ink);ink.position.copy(d.mesh.position);ink.quaternion.copy(d.mesh.quaternion);ink.scale.copy(d.mesh.scale);ink.updateMatrixWorld();ink.bind(d.mesh.skeleton,d.mesh.bindMatrix);
 const scene=new THREE.Scene();scene.add(d.p);
 // ---- props, placed in rest-pose metres and carried by a bone
 const pm=(c,o={})=>new THREE.ShaderMaterial({uniforms:{...U,c:{value:new THREE.Vector3(...c)},c2:{value:new THREE.Vector3(...(o.c2||c))}},transparent:true,depthWrite:!o.glass&&!o.glow,side:THREE.DoubleSide,blending:o.glow?THREE.AdditiveBlending:THREE.NormalBlending,
  vertexShader:`varying vec3 n,w,ob;varying vec2 q;void main(){q=uv;ob=position;vec4 wp=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);w=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`,
  fragmentShader:`varying vec3 n,w,ob;varying vec2 q;uniform vec3 c,c2;uniform float time,boil,cmin,cmax,alpha;${NOISE}void main(){${clip}vec3 N=normalize(n),V=normalize(cameraPosition-w);if(dot(N,V)<0.)N=-N;float l=dot(N,normalize(vec3(-.45,.75,.25)))*.5+.5;float r=1.-max(dot(N,V),0.);vec3 k=c;float a=1.;
  ${o.f||''}
  ${o.glass?'a=.10+.75*r*r*r;k=mix(c,vec3(1.),pow(max(0.,dot(N,normalize(V+vec3(-.5,1.,0.)))),40.));a=max(a,pow(max(0.,dot(N,normalize(V+vec3(-.5,1.,0.)))),40.));':o.glow?'k*=a;':o.metal?'float e=reflect(-V,N).y*.5+.5;k*=.15+1.05*smoothstep(.2,1.,l*.5+e*.55);k+=c2*pow(e,14.)*.7;':'k*=.42+.72*l;'}
  gl_FragColor=vec4(k,a*alpha);}`});
 const bones=Object.fromEntries(d.mesh.skeleton.bones.map((b,i)=>[b.name.replace(/[.\s]/g,''),i]));
 const P={};const put=(name,bone,geo,mat,pos,rot=[0,0,0],scl=1,spin)=>{const M=new THREE.Matrix4().compose(new THREE.Vector3(...pos),new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),new THREE.Vector3().setScalar(scl));const i=bones[bone];if(i===undefined)throw Error('bone '+bone+' '+Object.keys(bones));const me=new THREE.Mesh(geo,mat);const h=new THREE.Group();h.matrixAutoUpdate=false;h.matrix.multiplyMatrices(d.mesh.skeleton.boneInverses[i],M);h.add(me);me.userData.spin=spin;me.frustumCulled=false;d.mesh.skeleton.bones[i].add(h);h.visible=false;(P[name]??=[]).push(h);return me};
 const cyl=(a,b,h,s=20)=>new THREE.CylinderGeometry(a,b,h,s),sph=(r,...x)=>new THREE.SphereGeometry(r,28,20,...x),tor=(r,t,a=Math.PI*2)=>new THREE.TorusGeometry(r,t,10,56,a),pl=(w,h)=>new THREE.PlaneGeometry(w,h,1,1);
 const HD='head',BK='spine_04',HP='spine2';
 // Byzantine nimbus, Symbolist moon disc
 put('halo',HD,new THREE.CircleGeometry(.155,64),pm([.95,.72,.26],{f:'float d=length(ob.xy);k=mix(vec3(.98,.78,.32),vec3(.72,.44,.12),step(.5,fract(atan(ob.y,ob.x)*7.)));if(d>.128)k=vec3(.60,.10,.06);if(d>.143)k=vec3(1.,.86,.45);k*=.75+.35*vn(ob.xy*260.);l=.8;'}),[0,.60,.385]);
 put('moon',HD,new THREE.CircleGeometry(.22,64),pm([.98,.80,.45],{glow:1,f:'float d=length(ob.xy)/.22;a=smoothstep(1.,.35,d)*.55+smoothstep(.05,.0,abs(d-.66))*.7;'}),[0,.60,.38]);
 // Rococo ribbon, Pre-Raphaelite wreath
 put('ribbon','neck1',tor(.088,.016),pm([.97,.56,.62]),[0,.475,.30],[-.85,0,0]);for(const s of[-1,1]){put('ribbon','neck1',tor(.032,.012),pm([.98,.64,.68]),[s*.036,.565,.235],[-.5,0,s*.5]);put('ribbon','neck1',new THREE.BoxGeometry(.018,.10,.006),pm([.97,.56,.62]),[s*.03,.52,.205],[-.4,0,s*.35])}
 for(let i=0;i<22;i++){const a=i/22*Math.PI*2;const r=.078;put('wreath',HD,i%3?sph(.013):sph(.018),pm(i%3==1?[.20,.36,.14]:i%3==2?[.86,.30,.36]:[.95,.88,.80]),[Math.cos(a)*r,.655+Math.sin(a*2)*.004,.375+Math.sin(a)*r*.75])}
 // Dada newspaper hat
 {const c=[.93,.88,.74],f='k*=1.-.75*step(.35,fract(ob.y*90.))*step(fract(ob.y*90.),.72)*step(.4,vn(vec2(ob.x*330.,floor(ob.y*90.)*9.)));';put('hat',HD,cyl(.058,.062,.12),pm([.12,.11,.12]),[0,.735,.385],[-.15,0,.12]);put('hat',HD,cyl(.105,.105,.008,32),pm([.12,.11,.12]),[.006,.677,.392],[-.15,0,.12]);put('hat',HD,cyl(.0635,.065,.03),pm([.93,.25,.20]),[.004,.695,.39],[-.15,0,.12])}
 // splashes
 for(let i=0;i<26;i++){const h=x=>{const y=Math.sin(i*x+1.7)*43758.5;return y-Math.floor(y)};put('splash',HP,sph(.007+.013*h(3.1)),pm([[.05,.05,.06],[.80,.20,.12],[.12,.22,.66],[.96,.96,.95]][i%4]),[(h(7.7)-.5)*.46,.16+.50*h(5.3),-.62+.55*h(9.1)])}
 // Steampunk boiler with gauge
 put('tank',BK,cyl(.052,.052,.20),pm([.86,.52,.20],{metal:1,c2:[1,.85,.6]}),[-.048,0.520,.02],[Math.PI/2,0,0]);put('tank',BK,cyl(.052,.052,.20),pm([.72,.33,.17],{metal:1,c2:[1,.8,.6]}),[.052,0.520,.02],[Math.PI/2,0,0]);
 for(const z of[-.06,.09])put('tank',BK,tor(.106,.007),pm([.20,.12,.07],{metal:1}),[0,0.490,z]);put('tank',BK,cyl(.040,.040,.018,32),pm([.95,.90,.76],{f:'float d=length(ob.xz);if(d>.031)k=vec3(.80,.48,.16);else if(abs(ob.x*.9-ob.z*.5)<.003&&ob.z>-.004)k=vec3(.75,.08,.05);'}),[0,0.585,-.085],[Math.PI/2-.5,0,0]);put('tank',BK,cyl(.013,.013,.10),pm([.78,.45,.18],{metal:1}),[.052,0.610,.07]);
 // Clockpunk winding key
 {const k=pm([.90,.72,.40],{metal:1,c2:[1,.95,.8]});put('key',BK,cyl(.013,.013,.12),k,[0,.56,-.02]);for(const s of[-1,1])put('key',BK,tor(.040,.012),k,[0,.655,-.02],[0,0,0],1,['key',s]);for(const [x,z]of[[-.11,-.05],[.11,.05]]){const gr=[];for(let i=0;i<12;i++)put('key',BK,new THREE.BoxGeometry(.012,.02,.02),k,[x,.42+Math.sin(i/12*6.283)*.058,z+Math.cos(i/12*6.283)*.058],[-i/12*6.283,0,0]);put('key',BK,tor(.047,.010),k,[x,.42,z],[0,Math.PI/2,0])}}
 // Dieselpunk propeller pack
 {const st=pm([.44,.44,.43],{metal:1,c2:[1,.5,.3]}),rd=pm([.72,.12,.07],{metal:1});put('prop',BK,cyl(.048,.062,.24),st,[0,0.530,.0],[Math.PI/2,0,0]);put('prop',BK,sph(.03),rd,[0,0.530,-.135]);for(const a of[0,1,2])put('prop',BK,new THREE.BoxGeometry(.036,.27,.006),rd,[0,0.530,-.14],[0,0,0],1,['spin',a*2.094]);for(const s of[-1,1])put('prop',BK,new THREE.BoxGeometry(.22,.010,.085),rd,[s*.15,0.500,.03],[0,0,s*.12])}
 // Atompunk atom, Raypunk helmet, Biopunk fins, Lunarpunk wings, Solarpunk mill and leaves
 for(const a of[0,1.05,2.09])put('atom',BK,tor(.10,.0055),pm([1.,.95,.82]),[0,.62,-.03],[1.2,a,a],1,['orb',a]);put('atom',BK,sph(.030),pm([.98,.22,.48]),[0,.62,-.03]);
 put('helmet',HD,sph(.158),pm([.85,.75,.90],{glass:1}),[0,.575,.42]);put('helmet','neck1',tor(.108,.017),pm([.85,.80,.86],{metal:1,c2:[1,.7,.75]}),[0,.48,.32],[-.75,0,0]);put('helmet',HD,cyl(.004,.004,.10),pm([.9,.8,.85],{metal:1}),[0,.775,.40]);put('helmet',HD,sph(.016),pm([1.,.30,.42]),[0,.83,.40]);
 {const f='float e=ob.y;k=mix(vec3(.80,.22,.18),vec3(.35,.90,.86),smoothstep(.0,.13,e));a=.92;l=.8;';for(let i=0;i<6;i++){const h=.09+.055*Math.sin((i+.7)/6*Math.PI);const s=new THREE.Shape();s.moveTo(-.045,0);s.quadraticCurveTo(-.05,h*.8,-.075,h);s.quadraticCurveTo(.0,h*.75,.045,0);put('fins',i<3?HP:BK,new THREE.ShapeGeometry(s,10),pm([.8,.3,.3],{f}),[0,.455+(i>4?.03:0),-.20+i*.075],[0,-Math.PI/2,0])}}
 {const f='float d=length(ob.xy);float rr=fract(d*22.);k=mix(vec3(.62,.66,.86),vec3(.95,.95,1.),smoothstep(.35,.5,rr));float o=length(ob.xy-vec2(.17,.10));float cr=smoothstep(.040,.036,o)*smoothstep(.030,.034,length(ob.xy-vec2(.186,.106)));k=mix(k,vec3(.25,.65,1.)*1.5,cr);k=mix(k,vec3(.25,.60,1.),smoothstep(.19,.27,d)*.8);a=.86;l=.9;';for(const s of[-1,1]){const sh=new THREE.Shape();sh.moveTo(0,0);sh.bezierCurveTo(.05,.20,.20,.27,.29,.21);sh.bezierCurveTo(.27,.10,.22,.05,.17,.02);sh.bezierCurveTo(.20,-.04,.14,-.10,.0,-.02);put('wings',BK,new THREE.ShapeGeometry(sh,18),pm([.7,.7,.9],{f}),[s*.02,.49,.03],[0,0,0],1,['flap',s])}}
 {const wd=pm([.55,.40,.24]),wh=pm([.93,.95,.90]);put('mill',BK,cyl(.007,.010,.20),wd,[0,.57,-.07]);put('mill',BK,sph(.015),pm([.98,.80,.30]),[0,.675,-.085]);for(let a=0;a<4;a++)put('mill',BK,new THREE.BoxGeometry(.028,.115,.004),a%2?pm([.92,.20,.50]):pm([.15,.70,.75]),[0,.675,-.088],[0,0,0],1,['mill',a*Math.PI/2]);
  const lf=new THREE.Shape();lf.moveTo(0,0);lf.quadraticCurveTo(.03,.05,0,.11);lf.quadraticCurveTo(-.03,.05,0,0);for(let i=0;i<14;i++){const s=i%2?1:-1;put('mill',BK,new THREE.ShapeGeometry(lf,8),pm(i%3?[.32,.58,.20]:[.55,.75,.26]),[s*(.03+.01*(i%3)),.475,-.24+i*.030],[-.5,s*.7,-s*(.6+.12*(i%4))])}}
 const spinAll=t=>{for(const n in P)for(const h of P[n]){if(!h.visible)continue;const m=h.children[0],s=m.userData.spin;if(!s)continue;const[k,a]=s;
  if(k=='key'){m.position.set(.042*a*Math.cos(t*3),0,.042*a*Math.sin(t*3));m.rotation.y=-t*3}
  if(k=='spin'||k=='mill'){const r=k=='spin'?t*19+a:t*7+a;const R=k=='spin'?.07:.062;m.rotation.z=r;m.position.set(-Math.sin(r)*R,Math.cos(r)*R,0)}
  if(k=='orb'){m.rotation.z=t*2.5+a}
  if(k=='flap'){const f=.35+.45*Math.sin(t*13);m.scale.x=a;m.rotation.y=a*f*1.;m.rotation.x=-.35;}}};
 let cur;
 // the tongue lies on the open jaw and tips over the lip
 const tg=(()=>{const n=26,k=20,g=new THREE.BufferGeometry(),P=[],I=[],uv=[];for(let i=0;i<=n;i++){const t=i/n,z=.462+.070*t-.012*t*t*t,y=.5185-.0245*t-.052*Math.pow(Math.max(0,t-.62),1.6)+.007*Math.sin(t*3.14),w=.0185*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,t-.45)/.55,2.6)))*(.8+.2*Math.sin(t*3.14));for(let j=0;j<=k;j++){const a=j/k*6.2832,c=Math.cos(a),s=Math.sin(a);P.push(.0065+.0155*t+c*w,y+s*.0042*(w/.0165)-(s>0?.0030*Math.exp(-c*c*30.)*(w/.0165):0),z);uv.push(j/k,t)}}
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*(k+1)+j;I.push(a,a+1,a+k+1,a+1,a+k+2,a+k+1)}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(I);g.computeVertexNormals();
  const px=new THREE.DataTexture(new Uint8Array([214,104,104,255]),1,1);px.needsUpdate=true;const m=new THREE.Mesh(g,null);m.frustumCulled=false;const h=new THREE.Group();h.matrixAutoUpdate=false;const i=bones.jaw_01;h.matrix.copy(d.mesh.skeleton.boneInverses[i]);h.add(m);d.mesh.skeleton.bones[i].add(h);h.visible=false;h.userData.px=px;h.userData.m=m;return h})();
 const tongue=id=>{const s=U.smile.value;tg.visible=s>.25;if(!tg.visible)return;const k=Math.min(1,(s-.25)/.6),m=tg.userData.m;m.material=cache[id+'tongue']??=mat(id,'h',tg.userData.px,'c=mix(c,vec3(.90,.42,.43)*(.45+.65*l),'+({32:'.22',16:'.40',17:'.35'}[id]||'.62')+');');m.scale.set(1,1,k);m.position.set(0,.028*(1-s)*.6,.462*(1-k))};
 const api={scene,d,SOL,U,P,
  style(id){cur=SOL[id];cur.id=id;for(const n in P)for(const h of P[n])h.visible=!!cur.p?.includes(n)},
  // cross-fade between two clips: a at time ta, b at time tb, w = share of b
  blend(t,a,ra,b,rb,w){for(const k in d.act){const c=d.act[k],on=k==a||k==b;c.enabled=on;if(on){if(!c.isRunning())c.play();c.setEffectiveTimeScale(k==b?rb:ra);c.setEffectiveWeight(k==b?w:1-w)}else c.stop()}d.mx.setTime(t);for(const k in d.act){d.act[k].setEffectiveTimeScale(1);d.act[k].setEffectiveWeight(1)}spinAll(t)},
  time(t,clip='run',rate=.8){for(const k in d.act){const on=k==clip;d.act[k].enabled=on;if(on&&!d.act[k].isRunning())d.act[k].play();if(!on)d.act[k].stop()}d.mx.setTime(t*rate);spinAll(t)},
  matFor(id,mp,nm){return cache[id+nm]??=mat(id,'h',mp,nm=='wool'?'c=mix(c*vec3(.70,.30,.30),vec3(.52,.13,.12)*(.35+.9*l),.45);':'c=mix(c,vec3(.96,.72,.56)*(.42+.72*l),.45);')},
  // any mix of clips, each at its own time: [[clip,seconds,weight],...]
  pose(L,t){for(const[b,q]of api.sv||[])b.quaternion.copy(q);api.sv=[];for(const k in d.act){const e=L.find(q=>q[0]==k&&q[2]>.001),c=d.act[k];c.enabled=!!e;if(e){if(!c.isRunning())c.play();c.setEffectiveTimeScale(1);c.setEffectiveWeight(e[2]);const D=c.getClip().duration;c.time=k=='sit'?Math.min(Math.max(e[1],0),D-.01):((e[1]%D)+D)%D}else c.stop()}d.mx.update(0);spinAll(t)},
  // gives a front paw: extra turns on top of the clip, about axes fixed to the dog's body
  paw(k,sd='L',lift=0){d.p.updateMatrixWorld(true);const B=n=>d.mesh.skeleton.bones[bones[n]],pq=new THREE.Quaternion(),q=new THREE.Quaternion(),rq=new THREE.Quaternion(),ax=new THREE.Vector3();const root=d.p.getWorldQuaternion(new THREE.Quaternion());
   const turn=(n,x,y,z,a)=>{const b=B(n);(api.sv??=[]).unshift([b,b.quaternion.clone()]);b.parent.getWorldQuaternion(pq);ax.set(x,y,z).applyQuaternion(root).applyQuaternion(pq.clone().invert());rq.setFromAxisAngle(ax,a*k);b.quaternion.premultiply(rq);b.updateMatrixWorld(true)};this._turn=turn;
   const T=window.PAWT||[['frontUpr',1,0,0,.76+lift],['frontUpr',0,1,0,sd=='L'?.22:-.22],['frontLwr',1,0,0,.46+lift*.5],['frontFoot',1,0,0,-.45]];for(const[n,x,y,z,a]of T)turn(n+sd,x,y,z,a);for(const[n,x,y,z,a]of window.HEADT||[['head',0,0,1,sd=='L'?-.13:.13]])turn(n,x,y,z,a)},
  bone(n,v){d.p.updateMatrixWorld(true);return d.mesh.skeleton.bones[bones[n]].getWorldPosition(v)},
  place(x,z,ry,sc=1){d.p.position.set(x,U.gy.value,z);d.p.rotation.y=ry;d.p.scale.set(sc,sc,sc)},
  draw(R,cam,o={}){const id=cur.id,t=o.t||0;tg.visible=false;const props=v=>{for(const n in P)for(const h of P[n])h.visible=v&&!!cur.p?.includes(n)};
   const pass=(kind,al)=>{U.alpha.value=al;d.mesh.material=get(id,kind);d.mesh.visible=true;ink.visible=false;R.render(scene,cam)};
   const s=d.p.scale.x;
   if(cur.mir||o.mir){d.p.scale.y=-s;props(false);R.state.setFrontFace;d.mesh.material=get(id,'d');const m=d.mesh.material;const dt=m.depthTest;m.depthTest=true;d.p.position.y=.03;pass('d',.34);d.p.scale.y=s;d.p.position.y=U.gy.value}
   props(false);tg.visible=false;pass('s',1);
   if(cur.g){const z=d.p.position.z,x0=d.p.position.x;for(let i=cur.g;i>0;i--){api.time(t-i*.075,o.clip,o.rate);d.p.position.z=z-i*.24;d.p.position.x=x0+(i%2?.09:-.09)*i;pass('d',.66-.13*i)}d.p.position.z=z;d.p.position.x=x0;api.time(t,o.clip,o.rate);R.clearDepth?.call;}
   tongue(id);props(true);U.alpha.value=1;d.mesh.material=get(id,'d');ink.visible=!!cur.o;if(cur.o)ink.material=get(id,'o');R.render(scene,cam)}};
 return api}
