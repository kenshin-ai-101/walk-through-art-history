function handAt(t){for(const e of SIM.ev){if(e.kind=='wait'||!e.hold0)continue;const h=t-e.hold0+.35,D=(e.rel?e.rel-e.hold0:e.hold)+.35;if(h>-.1&&h<D+.35)return{k:ss(0,.6,h)*(1-ss(D-.35,D+.2,h)),h,e}}return null}
// ---- one camera for everything seen in a frame: every world is a real space, laid out so that its path runs under Sol
const vcam=new THREE.PerspectiveCamera(36,16/9,.05,400);
const setCam=(c,cx,cy,f,x,y,z)=>{c.position.set(x,y,z);c.rotation.set(0,0,0);const n=.05,fr=400,e=c.projectionMatrix.elements;c.fov=2*Math.atan(540/f)*180/Math.PI;c.aspect=W/H;c.near=n;c.far=fr;c.updateProjectionMatrix();e[8]=-(cx-960)/960;e[9]=(cy-540)/540;c.projectionMatrixInverse.copy(c.projectionMatrix).invert();c.updateMatrixWorld()};
const bump=(k,S)=>{const f=(S-ST[k])/LEN(IDS[k]);return ss(.04,.36,f)*(1-ss(.50,.84,f))};
let L={};
const FL=F*1.12; // lens: a little longer than the painter's, which leaves room to look aside
const zcOf=(k,S)=>Z0+S-ST[k];
// where the painting's vanishing point may sit without running out of paint
const vxOf=(k,S)=>{const c=CFG[IDS[k]],q=FL/F,lo=1920-(1920-c.cx)*q-20,hi=c.cx*q+20,want=960+LOOK[IDS[k]]*bump(k,S)*900+(c.cx-960)*.35;return clamp(want,Math.min(lo,hi),Math.max(lo,hi))};
const vyOf=k=>{const c=CFG[IDS[k]];return clamp(c.cy*.94,300,Math.min(520,c.cy*FL/F))};
// camera's sideways place in world k: the path six metres ahead lies where the common layout wants it
const camX=(k,S)=>{const w=order[k],z=zcOf(k,S);return w.path(z+(6*(1-L.near)+2*L.near))-L.rel};
function renderWorld(k,t,target,depth,clipLo){const S=L.S,has=k+1<N&&t>TO[k]-PRE,op=has?t-TO[k]:-9,next=has&&op>=0&&depth<2?order[k+1]:null;if(next)renderWorld(k+1,t,RT[depth],depth+1,Z0);
 const w=order[k],zc=zcOf(k,S),X=camX(k,S);R.setRenderTarget(target);R.clear();G.cmin.value=w.deep?clipLo:-1e9;G.cmax.value=1e9; // drawn worlds: only their ground lies nearer than the gate
 setCam(vcam,L.vx,L.V,L.f,X,L.eye,-zc);
 if(w.deep){const kk=CFG[IDS[k]].k||1;w.deep.cam.value.set(X,L.eye,zc,0);w.deep.eye.value.set(L.vx,L.V,L.f,0);R.render(w.s,vcam);if(w.cfg.fx)R.render(w.fx,vcam)}else R.render(w.s,vcam);
 R.clearDepth();
 const dS=dogS(t),dz=Z0+dS-ST[k],zEnd=k+1<N?Z0+LEN(IDS[k]):1e9;G.cmin.value=k>0?Math.max(clipLo,Z0):clipLo;G.cmax.value=zEnd;
 const pX=z=>w.path(z)+(L.dogx||0);
 if(dz>Z0-1.6&&dz<zEnd+1.6&&!Q.get('nodog')){sol.style(w.id);const q=poseSol(t);const intr=2.72*(1-ss(-.85,.25,t)),sg=k%2?-1:1;const wait=SIM.ev.find(e=>e.k==k)?.kind=='wait';const x=pX(dz),x2=pX(dz+.9);
  const face=!wait&&sg*2.98; // looks up at the owner
  sol.place(x,-dz,-clamp(Math.atan2(x2-x,.9),-.6,.6)*(1-q.tu)*(1-L.near)+intr+sg*ss(0,1,q.tu)*(wait?2.45:Math.abs(face)));
  const hd=handAt(t),pk=hd&&hd.e.k==k?ss(.05,.5,hd.h)*(1-ss(-.05,.35,t-(hd.e.rel||hd.e.leave||1e9)+.25)):0;if(pk>0)sol.paw(pk,sg>0?'L':'R',.05*Math.sin(t*5)*pk);
  const ev=SIM.ev.find(e=>e.k==k&&e.at);sol.U.smile.value=ev?ss(.35,1.05,t-ev.at)*(1-ss(.7,1.5,t-(ev.rel||1e9)))*(.90+.10*Math.sin(t*9)):0; // Sol is glad of the company
  sol.draw(R,vcam,{t,clip:'run',rate:RATE,mir:[15,44].includes(w.id)});if(hd&&hd.k>.002&&hd.e.k==k)petting(hd,w.id,t,sg)}
 if(has&&op>-PRE){G.cmin.value=clipLo;G.cmax.value=1e9;const z=zEnd-zc;if(z>.06){const gx=pX(zEnd)*ss(0,2.2,z)+(X+(960-L.vx)/L.f*z)*(1-ss(0,2.2,z));gate.draw(R,vcam,{x:gx,z:-zEnd,op,since:t-TC[k],tex:RT[depth]?.texture??null,tint:pickTint(IDS[k+1]),dx:0})}}}
function petting(hd,id,t,sg){const end=hd.e.kind=='end',o=1-hd.k,st=Math.sin((hd.h-.6)*4.4)*ss(.55,.9,hd.h);
 const b=sol.bone(sg>0?'frontFootL':'frontFootR',v3);b.y+=-.045-.30*o;b.x+=.16*o;b.z+=.03+.22*o;
 hand.draw(R,vcam,id,{at:b,shoulder:v4.set(b.x+.40,b.y-.22,b.z+.40),end:false,palm:true,st:st*.5,o})}
window.renderT=async t=>{const S=camS(t);const[k]=where(Math.max(0,S+.07));for(const q of[k,k+1])await load(q);
 for(let i=0;i<N;i++)if(order[i]&&(i<k-1||i>k+3)){const w=order[i];for(const sc of[w.s,w.fx])sc?.traverse(o=>{o.geometry?.dispose();if(o.material){for(const u of Object.values(o.material.uniforms||{}))if(u.value?.isTexture&&u.value.image)u.value.dispose();o.material.dispose()}});order[i]=undefined;want.delete(i)}
 G.time.value=t;G.boil.value=Math.floor(t*9);
 const gone=SIM.ev.some(e=>e.kind=='pet'&&e.rel&&t>e.rel&&t<e.rel+3.5),near=Math.max(ss(0,1,at(SIM.near,t)),gone?ss(5.2,2.8,dogS(t)-S):0),pet=SIM.ev.some(e=>e.kind!='wait'&&e.at&&t>e.at-3&&t<(e.rel||1e9)+3);
 let VY=0,vx=0;const b=i=>i<=0?1:i>=N?0:ss(TC[i-1]-.8,TX[i-1]+.3,t);L={t,S,near:0,rel:0};for(let i=Math.max(0,k-1);i<=Math.min(N-1,k+2);i++){const w=b(i)-(i+1<N?b(i+1):0);if(w<=0)continue;VY+=w*vyOf(i);vx+=w*vxOf(i,S)}
 const vw=clamp((camS(t+.05)-camS(t-.05))/.1/V);const endT=SIM.ev.at(-1).leave||1e9,up=ss(endT+.2,endT+4.4,t),nn=pet?near:near*.25;
 const rel=.30*Math.sin(S*.23+.8);
 L={t,S,near:nn,V:VY+(210-VY)*nn+70*up*nn-7*vw*Math.sin(t*9.7),vx:vx+(960-vx)*nn+10*Math.sin(t*.5),eye:1.72+(1.03+.10*up-1.72)*nn+vw*(.022*Math.sin(t*9.7)+.010*Math.sin(t*4.85)),f:FL,rel:rel*(1-nn)-.02*nn};
 renderWorld(k,t,null,0,-1e9);
 let fl=0;for(const x of TX){const d=t-x+.12;if(d>-.4&&d<.9)fl=Math.max(fl,d<0?ss(-.32,0,d):Math.exp(-d*5))}if(fl>.01)gate.flash(R,vcam,fl*.18);
 if(intro&&t<.2)intro.draw(t);R.setRenderTarget(null);return IDS[k]};
window.shot=async(t,q=.95)=>{await renderT(t);return R.domElement.toDataURL('image/jpeg',q)};
R.autoClearColor=false;window.ready=1;
