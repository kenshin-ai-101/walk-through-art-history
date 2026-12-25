import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as SK from 'three/addons/utils/SkeletonUtils.js';
const Q=new URLSearchParams(location.search);const W=+(Q.get('w')||1920),H=Math.round(W*9/16);
const F=1663,CH=1.5; // painting focal length (px at 1920), painting camera height (m)
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H,false);R.autoClear=false;R.outputColorSpace=THREE.LinearSRGBColorSpace;document.body.append(R.domElement);
THREE.ColorManagement.enabled=false;
const TL=new THREE.TextureLoader();
const T=async(n)=>{const t=await TL.loadAsync('tex/'+n);t.colorSpace=THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.anisotropy=8;return t};
const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;
const G={time:{value:0},boil:{value:0},cmin:{value:-1e9},cmax:{value:1e9}};
// every surface looks its colour up by projecting back into the painting
function paint(tex,cx,cy,o={}){return new THREE.ShaderMaterial({uniforms:{...G,m:{value:tex},a:{value:o.alpha||null},c:{value:new THREE.Vector2(cx,cy)},off:{value:new THREE.Vector3(...(o.off||[0,0,0]))},sc:{value:o.scale||1},water:{value:o.water||0},cloud:{value:o.cloud||0},dn:{value:o.dn||0},sky:{value:o.sky||0},wob:{value:o.wob??1},rg:{value:new THREE.Vector4(...(o.rg||[0,0,0,0]))},nr:{value:new THREE.Vector2(...(o.nr||[0,0]))},sq:{value:o.sq||0},sx:{value:o.sx||0}},
 transparent:!!o.alpha||!!o.transparent,depthWrite:o.depthWrite??!o.alpha,side:THREE.DoubleSide,defines:o.alpha?{HASA:1}:{},
 vertexShader:`varying vec3 p;void main(){p=position;vec4 w=modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 p;uniform sampler2D m,a;uniform vec2 c;uniform vec3 off;uniform float time,boil,cmin,cmax,water,cloud,sc,dn,sky,wob;uniform vec4 rg;uniform vec2 nr;uniform float sq,sx;${NOISE}
 void main(){float z=-p.z;vec3 q=(p-off)/sc;float d=-q.z;float wz=z;if(wz<cmin||wz>cmax)discard;d=max(d,max(.05,dn));if(d<nr.x&&q.y<.02){float e=2.*nr.x-d;q.x+=nr.y*(e-d);d=e;}
 vec2 u=vec2(c.x+${F}.*q.x/d,c.y-${F}.*(q.y-${CH.toFixed(2)})/d)/vec2(1920.,1076.);
 if(water>0.){float w=smoothstep(.0,.6,p.x-water);u.x+=w*.0011*sin(p.z*1.1+time*1.6+vn(p.xz*.7)*4.);u.y+=w*.0012*sin(p.z*1.7-time*2.+p.x*.5);}
 if(cloud>0.)u.x+=cloud*time*smoothstep(0.,.3,c.y/1076.-u.y)*(.6+.4*vn(u*5.));
 u+=(vec2(vn(u*90.+boil*7.),vn(u*90.+40.+boil*11.))-.5)*.0011*wob;
 if(sx>0.&&u.x>1.-sx)u.x=mix(u.x,1.-sx*exp(-(u.x-1.+sx)/sx),smoothstep(22.,34.,wz));
 if(sq>0.&&u.y<sq)u.y=mix(u.y,sq*exp((u.y-sq)/sq),smoothstep(60.,120.,wz));
 u.y=u.y>1.?2.-u.y:u.y;if(sky>0.&&u.x<0.){u.y-=2.*sky*u.x;if(u.y>.63)u.y=.612+.02*h21(floor(u*vec2(1920.,1076.)));}if(rg.y>0.){u.x=clamp(u.x,rg.x,rg.y);u.y=clamp(u.y,rg.z,rg.w);}
 vec4 t=texture2D(m,vec2(u.x,1.-u.y));float al=1.;
 #ifdef HASA
 al=texture2D(a,vec2(u.x,1.-u.y)).r;if(u.x<-.08||u.x>1.||u.y<0.)al=0.;if(al<.01)discard;
 #endif
 gl_FragColor=vec4(t.rgb,al);}`})}
const lift=(cx,cy,px,py,d)=>[(px-cx)*d/F,CH+(cy-py)*d/F,-d];
function relief(cx,cy,x0,x1,y0,y1,nx,ny,depth){const g=new THREE.PlaneGeometry(1,1,nx,ny),a=g.attributes.position;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const px=x0+(x1-x0)*i/nx,py=y0+(y1-y0)*j/ny;a.setXYZ(j*(nx+1)+i,...lift(cx,cy,px,py,depth(px,py)))}return g}
const quad=(...v)=>{const g=new THREE.BufferGeometry();const[a,b,c,d]=v;g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));return g};
const ground=(()=>{const g=new THREE.PlaneGeometry(700,420,60,120);g.rotateX(-Math.PI/2);g.translate(0,0,-200);return g})();
const lerpT=(tab,x)=>{if(x<=tab[0][0])return tab[0][1];for(let i=1;i<tab.length;i++)if(x<=tab[i][0]){const[a,b]=tab[i-1],[c,d]=tab[i];let t=(x-a)/(c-a);return b+(d-b)*t}return tab.at(-1)[1]};
const smooth=(tab,x)=>{let s=0;for(let i=-3;i<=3;i++)s+=lerpT(tab,x+i*.5);return s/7};
const add=(s,g,m,o=0)=>{const x=new THREE.Mesh(g,m);x.frustumCulled=false;x.renderOrder=o;s.add(x);return x};
const L=15,Z0=3.5;           // each world: enter at Z0, leave at Z0+L
const worlds=[];
async function impression(){const s=new THREE.Scene(),cx=960,cy=585;const[bg,fg,al]=await Promise.all([T('03_bg.jpg'),T('03_fg.jpg'),T('03_a.png')]);
 add(s,relief(cx,cy,-1200,3100,-900,612,2,2,()=>380),paint(bg,cx,cy,{cloud:.0018}),-10);
 const gm=paint(bg,cx,cy,{water:.9});add(s,ground,gm,-9);
 const base=[[-400,1900],[0,1500],[300,1250],[450,1120],[640,1000],[700,850],[800,785],[880,748],[960,735]];
 const dep=(px,py)=>{const b=smoothB(px);return F*CH/(b-cy)*(1+.0011*Math.max(0,b-py))};const smoothB=x=>{let q=0;for(let i=-4;i<=4;i++)q+=lerpT(base,x+i*18);return q/9};
 const g=relief(cx,cy,0,930,190,1200,130,130,dep);
 for(const[ox,oz,sc,o]of[[-9.5,-19,1.5,-6],[-3.2,-9.5,1.05,-5],[0,0,1,-4]]){const mt=paint(fg,cx,cy,{alpha:al,off:[ox,0,oz],scale:sc});const g2=g.clone();g2.scale(sc,sc,sc);g2.translate(ox,CH*0,oz);
  add(s,g2,mt,o)}
 return{s,path:z=>smooth([[-20,.5],[3,.5],[6,.35],[9,.2],[13,-.1],[18.5,-.5],[40,-3]],z),cy,yaw:0,tex:bg,style:0}}
async function shanshui(){const s=new THREE.Scene(),cx=960,cy=600;const[bg,fg,a1,a2,a3]=await Promise.all([T('16_bg.jpg'),T('16_fg.jpg'),T('16_near.png'),T('16_trees.png'),T('16_right.png')]);
 add(s,relief(cx,cy,-1500,3400,-1100,2300,2,2,()=>380),paint(bg,cx,cy,{}),-10);
 const path=z=>1.15*Math.sin((z-3.5)*.42)*Math.min(1,Math.max(0,(z-3.5)/4))*Math.min(1,Math.max(0,(18.5-z)/3))+(z>18.5?1.6*Math.sin((z-18.5)*.2):0);
 const pg=new THREE.PlaneGeometry(16,70,64,560);pg.rotateX(-Math.PI/2);pg.translate(0,0,-29);{const a=pg.attributes.position;for(let i=0;i<a.count;i++){const z=-a.getZ(i);a.setX(i,a.getX(i)+path(z))}}
 add(s,relief(cx,cy,1300,1920,340,900,2,2,()=>42),paint(fg,cx,cy,{alpha:a3}),-8);
 const rm=new THREE.ShaderMaterial({uniforms:{...G,m:{value:fg}},transparent:true,depthWrite:false,vertexShader:`varying vec3 p;varying vec2 q;void main(){p=position;q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 p;varying vec2 q;uniform sampler2D m;uniform float time,boil,cmin,cmax;${NOISE}
 void main(){float z=-p.z;if(z<cmin||z>cmax)discard;float x=(q.x-.5)*16.;float s=sign(x);vec2 w=vec2(x,z);
 float n=fbm(w*vec2(1.3,.55)+3.),n2=fbm(w*vec2(5.,2.)+boil*.03),fine=fbm(w*vec2(22.,5.));
 float d=abs(x)+(n-.5)*.75;float path=1.-smoothstep(.72,.86,d);
 vec3 paper=vec3(.925,.895,.835)-.07*n2-.05*smoothstep(.55,.75,fine);
 // washed ink bank, texture taken from the painted rock
 vec2 u=vec2(fract(.5+.13*x*.35),0.);vec3 rk=texture2D(m,vec2(.19+.10*fract(abs(x)*.23+n*.3),1.-(.78+.17*abs(fract(z*.11)*2.-1.)))).rgb;
 float bank=smoothstep(.70,.95,d)*(1.-smoothstep(1.2,3.4,d+n2*1.5));
 float edge=smoothstep(.66,.78,d)*(1.-smoothstep(.84,1.15,d+(fine-.5)*.8));
 vec3 ink=mix(rk,vec3(.12,.14,.16),.35+.4*edge);
 float dry=smoothstep(.62,.7,fbm(vec2(x*9.,z*1.1)+5.))*path*.30;
 vec3 c=mix(paper,ink,clamp(bank*.95+edge*.6,0.,1.));c=mix(c,vec3(.36,.36,.36),dry);
 float al=max(path,max(bank*(.55+.45*n2),edge*.9))*(1.-smoothstep(26.,46.,z));
 gl_FragColor=vec4(c,al);}`});
 add(s,pg,rm,-7);
 // cut-outs from the painting stood along the path
 const card=(al,px0,px1,py0,py1,x,z,h,flip,o)=>{const asp=(px1-px0)/(py1-py0),w=h*asp;const g=new THREE.PlaneGeometry(w,h);g.translate(x,h/2-h*.1,-z);g.setAttribute('e',g.attributes.uv.clone());const uv=g.attributes.uv;for(let i=0;i<4;i++){let u=uv.getX(i),v=uv.getY(i);if(flip)u=1-u;uv.setXY(i,(px0+u*(px1-px0))/1920,1-(py1-v*(py1-py0))/1076)}
  const mt=new THREE.ShaderMaterial({uniforms:{...G,m:{value:fg},a:{value:al}},transparent:true,depthWrite:false,vertexShader:`attribute vec2 e;varying vec2 q,ee;varying float z,ly;void main(){q=uv;ee=e;z=-position.z;ly=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 q,ee;varying float z,ly;uniform sampler2D m,a;uniform float cmin,cmax,boil;${NOISE}void main(){if(z<cmin||z>cmax)discard;vec2 u=q+(vec2(vn(q*160.+boil*5.),vn(q*160.+boil*9.+30.))-.5)*.0012;float nn=(fbm(q*60.)-.5)*.25;float al=texture2D(a,u).r*smoothstep(.04,.42,ee.y+nn)*smoothstep(0.,.13,ee.x+nn*.3)*smoothstep(1.,.87,ee.x+nn*.3);if(al<.01)discard;gl_FragColor=vec4(texture2D(m,u).rgb,al);}`});
  add(s,g,mt,o)};
 const C=[[a1,20,770,625,1076,-9.5,34,9,0],[a2,840,1500,815,1076,9,30,4.5,0],[a1,20,770,625,1076,8.5,25,6.5,1],[a2,1000,1220,815,1040,-4.2,21,3.4,0],[a1,20,770,625,1076,-7.4,16,5.2,0],[a2,840,1500,815,1076,6.6,13.5,3,1],[a2,1000,1220,815,1040,3.3,10.5,2.7,1],[a2,840,1500,815,1076,-5.2,8.4,1.9,0]];
 C.forEach((c,i)=>card(c[0],c[1],c[2],c[3],c[4],c[5],c[6],c[7],c[8],-6+i*.1));
 // drifting mist
 for(let i=0;i<7;i++){const z=[40,31,24,19,14.5,11,7.5][i];const g=new THREE.PlaneGeometry(60,5+z*.12);g.translate(0,.2,-z);
  add(s,g,new THREE.ShaderMaterial({uniforms:{...G,k:{value:i}},transparent:true,depthWrite:false,vertexShader:`varying vec2 q;varying vec3 p;void main(){q=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 q;varying vec3 p;uniform float time,k,cmin,cmax;${NOISE}void main(){float z=-p.z;if(z<cmin||z>cmax)discard;float n=fbm(vec2(p.x*.22+time*.10+k*9.,p.y*.7+k*3.-time*.03));float e=smoothstep(0.,.45,q.y)*(1.-smoothstep(.45,1.,q.y));float away=smoothstep(.6,3.5,abs(p.x));float al=smoothstep(.38,.72,n)*e*(.25+.65*away);gl_FragColor=vec4(.95,.93,.885,al*.85);}`}),-5.95+i*.1+(i>2?.1:0))}
 return{s,path,cy,yaw:0,tex:fg,style:1}}
async function bauhaus(){const s=new THREE.Scene(),cx=466,cy=722;const[bg,ch]=await Promise.all([T('28_bg.jpg'),T('28_ch.png')]);const fg=await T('28_fg.jpg'),cl=await T('28_clean.jpg');const sky=paint(cl,cx,cy,{sky:.413,wob:0});const m=paint(bg,cx,cy,{wob:0}),ms=rg=>{const q=paint(bg,cx,cy,{wob:0,rg});q.side=THREE.FrontSide;return q};
 add(s,relief(cx,cy,-1500,3300,-1500,726,2,2,()=>380),sky,-10);add(s,ground,paint(cl,cx,cy,{dn:7.15,wob:0}),-9);
 const mw=paint(cl,cx,cy,{wob:0});
 const V=(x,y,z)=>[x,y,-z];
 // long facade and set-back glass, right-hand wall, stacked front blocks: simple boxes that receive the painting
 const top=30;
 const wall=(x,z0,z1,yt0,yt1,yb=0)=>add(s,quad(V(x,yb,z0),V(x,yb,z1),V(x,yt1,z1),V(x,yt0,z0)),mw,-5);
 const ed=(d,py)=>CH+(cy-py)*d/F;
 const X1=13.4,X2=12.2,X3=15.3;
 wall(X1,X1*F/(1135-cx),260,4.4,4.4);
 const zA=X2*F/(940-cx),zB=X2*F/(768-cx)*1.0,zC=X2*F/(622-cx),zD=X2*F/(560-cx);
 wall(X2,zA,zB,ed(zA,110),ed(zB,332),ed(zA,592));
 wall(X2,zB,260,ed(zB,470),ed(zB,470),ed(zA,592));
 add(s,quad(V(X2,ed(zA,592),zA),V(X2+16,ed(zA,592),zA),V(X2+16,ed(zA,250),zA),V(X2,ed(zA,110),zA)),m,-5);
 add(s,quad(V(X2,ed(zA,592),zA),V(X2+9,ed(zA,592),zA),V(X2+9,ed(zA,592),260),V(X2,ed(zA,592),260)),m,-5);
 {const zg=X1*F/(1135-cx);add(s,quad(V(X1,0,zg),V(X1+12,0,zg),V(X1+12,4.4,zg),V(X1,4.4,zg)),mw,-5)}
 const zw=X3*F/(1232-cx);
 wall(X3,2,zw,CH+(722-297)/(1232-cx)*X3,CH+(722-297)/(1232-cx)*X3);
 add(s,quad(V(X3,0,zw),V(X3+30,0,zw),V(X3+30,20,zw),V(X3,CH+(722-297)/(1232-cx)*X3,zw)),m,-5);
 // free-standing solids
 const solid=(px0,px1,pyB,pyT)=>{const d=F*CH/(pyB-cy),x0=(px0-cx)*d/F,x1=(px1-cx)*d/F,r=(x1-x0)/2,h=ed(d,pyT);const g=new THREE.CylinderGeometry(r*.985,r*.985,h,40,1,true);g.translate((x0+x1)/2,h/2,-(d+r));add(s,g,ms([(px0+5)/1920,Math.min(px1-5,1908)/1920,(pyT+14)/1076,(pyB-16)/1076]),-4)};
 solid(1321,1447,856,640);solid(1540,1716,866,596);solid(1818,2030,882,482);
 {const d=F*CH/(822-cy);const x=(1213-cx)*d/F;const g=new THREE.CylinderGeometry(.07*d/4*1.2,46*d/F,ed(d,672),32,1,true);g.translate(x,ed(d,672)/2,-(d+.4));add(s,g,m,-4)}
 {const d=9.4;add(s,relief(cx,cy,1160,1920,760,1076,2,2,()=>d),paint(fg,cx,cy,{alpha:ch}),-3)}
 // promenade rail rebuilt as real tubes
 const rm=new THREE.ShaderMaterial({uniforms:G,vertexShader:`varying vec3 n,w;void main(){n=normal;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 n,w;uniform float cmin,cmax;${NOISE}void main(){float z=-w.z;if(z<cmin||z>cmax)discard;float l=dot(normalize(n),normalize(vec3(.35,.8,.1)))+(h21(floor(w.xy*300.)+floor(w.z*90.))-.5)*.35;gl_FragColor=vec4(l>.62?vec3(.94,.88,.79):vec3(.075,.07,.065),1.);}`});
 const rx=-1.25;for(const y of[1.0,.62]){const g=new THREE.CylinderGeometry(y>.9?.032:.018,y>.9?.032:.018,220,10,1);g.rotateX(Math.PI/2);g.translate(rx,y,-108);add(s,g,rm,-2)}
 {const N=60;const g0=new THREE.CylinderGeometry(.022,.022,1,8);g0.translate(0,.5,0);for(let i=0;i<N;i++){const g=g0.clone();g.translate(rx,0,-(1+i*2.1));add(s,g,rm,-2)}}
 return{s,path:z=>1.05+0*z,cy,yaw:-.235,tex:bg,style:2}}
// ---- Sol
const DS=[]; let dogRoot,mixer,dogMats=[],shadowMats=[];
const D={st:{value:0},px:{value:new THREE.Vector2(W,H)}};
function dogMat(tex,skinned,shadow){return new THREE.ShaderMaterial({uniforms:{...G,...D,m:{value:tex},hasT:{value:tex?1:0}},side:THREE.DoubleSide,transparent:shadow,depthWrite:!shadow,
 vertexShader:`#include <common>
 #include <skinning_pars_vertex>
 varying vec3 n,w,ob;varying vec2 q;void main(){q=uv;
 #include <beginnormal_vertex>
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <begin_vertex>
 #include <skinning_vertex>
 ob=position;vec4 wp=modelMatrix*vec4(transformed,1.);n=normalize(mat3(modelMatrix)*objectNormal);
 ${shadow?'wp.x+=wp.y*.55;wp.z+=wp.y*.25;wp.y=.012;':''}
 w=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`,
 fragmentShader:`varying vec3 n,w,ob;varying vec2 q;uniform sampler2D m;uniform float hasT,time,boil,cmin,cmax;uniform int st;uniform vec2 px;${NOISE}
 void main(){float z=-w.z;if(z<cmin||z>cmax)discard;
 ${shadow?`vec3 c=st==0?vec3(.29,.25,.50):st==1?vec3(.2,.22,.25):vec3(.05);float a=st==0?.62:st==1?.38:.9;if(st==1)a*=.6+.6*fbm(w.xz*9.);gl_FragColor=vec4(c,a);}`:`
 vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;vec3 V=normalize(cameraPosition-w);vec3 A=hasT>.5?texture2D(m,q).rgb:vec3(.78,.55,.28);float al=hasT>.5?texture2D(m,q).a:1.;if(al<.35)discard;
 float lum=dot(A,vec3(.3,.59,.11));vec3 LD=normalize(vec3(-.45,.75,.25));float l=dot(N,LD)*.5+.5;float rim=pow(1.-max(dot(N,V),0.),2.);
 vec3 c;vec2 sc=gl_FragCoord.xy/px*vec2(1920.,1080.);
 if(st==0){float a1=fbm(q*vec2(70.,24.)+boil*.7),b1=fbm(q*vec2(26.,80.)+9.+boil*.5);l+=(a1-.5)*.5;float k=smoothstep(.35,.75,l);
  c=mix(vec3(.42,.30,.50),A*vec3(1.25,1.02,.80)+vec3(.06,.02,0.),k);c=mix(c,vec3(1.,.80,.52),smoothstep(.82,1.05,l+b1*.25)*.75);c=mix(c,vec3(.93,.50,.22),smoothstep(.56,.66,b1)*.45);c=mix(c,vec3(.45,.47,.78),smoothstep(.60,.68,a1)*(1.-k)*.4);}
 else if(st==1){float f=fbm(q*vec2(90.,16.)+boil*.35),g=fbm(q*vec2(20.,20.)+3.);float t=l*.75+.33*lum/.6*.45+(f-.5)*.55;vec3 pap=vec3(.93,.90,.84);
  c=mix(vec3(.13,.14,.15),vec3(.52,.49,.45),smoothstep(.25,.5,t));c=mix(c,vec3(.80,.72,.58),smoothstep(.45,.62,t));c=mix(c,pap,smoothstep(.62,.8,t));c=mix(c,vec3(.72,.47,.24),.50*smoothstep(.30,.65,g));c=mix(c,vec3(.08,.09,.10),smoothstep(.45,.85,rim+(f-.5)*.35)*.85);}
 else{float gr=h21(floor(sc*.8)+floor(boil))*.20-.10;float t=l+gr+(lum-.45)*.25;c=t>.66?vec3(.94,.88,.79):t>.40?vec3(.91,.31,.13):vec3(.08,.07,.065);if(t>.52&&t<=.66)c=vec3(.93,.64,.20);}
 gl_FragColor=vec4(c,1.);}`}`})}
const dogScene=new THREE.Scene(),shScene=new THREE.Scene();
async function loadDog(){let root,anim=[];const url=Q.get('dog');
 if(url){const g=await new GLTFLoader().loadAsync(url);root=g.scene;anim=g.animations}
 else{root=new THREE.Group();const c=(r,l,x,y,z,rx)=>{const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,6,16));m.position.set(x,y,z);m.rotation.x=rx;root.add(m);return m};c(.13,.42,0,.46,0,Math.PI/2);c(.09,.14,0,.68,.36,.6);c(.05,.1,0,.68,.5,Math.PI/2);c(.03,.3,0,.6,-.42,-1);root.legs=[c(.035,.3,.08,.2,.22,0),c(.035,.3,-.08,.2,.22,0),c(.04,.3,.08,.2,-.22,0),c(.04,.3,-.08,.2,-.22,0)]}
 window.anims=anim.map(a=>[a.name,a.duration]);
 const prep=(r,sh)=>{r.traverse(o=>{if(o.isMesh){const M=[].concat(o.material)[0];const t=M?.map||null;if(t)t.colorSpace=THREE.NoColorSpace,t.needsUpdate=true;o.material=dogMat(t,o.isSkinnedMesh,sh);o.frustumCulled=false}});return r};
 const mk=(r,sc,sh)=>{const p=new THREE.Group();p.add(r);sc.add(p);prep(r,sh);const mx=anim.length?new THREE.AnimationMixer(r):null;const want=Q.get('clip')||'Run';const cl=anim.find(a=>a.name.toLowerCase().includes(want.toLowerCase()))||anim[0];if(cl)mx.clipAction(cl).play();return{p,mx,r,cl}};
 const box=new THREE.Box3().setFromObject(root);window.dogBox=[box.min.toArray(),box.max.toArray()];const k=1.0/(box.max.y-box.min.y);const s2=url?SK.clone(root):root.clone(true);if(root.legs)s2.legs=s2.children.slice(4);
 for(const r of[root,s2]){r.scale.multiplyScalar(k);r.position.y-=box.min.y*k;r.rotation.y=+(Q.get('ry')||Math.PI)}
 DS.push(mk(root,dogScene,false),mk(s2,shScene,true))}
// ---- portals
const portal=(()=>{const R0=1.5;const s=new THREE.Scene();const disc=new THREE.Mesh(new THREE.CircleGeometry(R0,96),new THREE.ShaderMaterial({uniforms:{...G,r:{value:null},px:D.px},vertexShader:`varying vec2 q;varying float z;void main(){q=position.xy;vec4 w=modelMatrix*vec4(position,1.);z=-w.z;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec2 q;varying float z;uniform sampler2D r;uniform vec2 px;uniform float boil,cmin,cmax;${NOISE}void main(){if(z<cmin||z>cmax)discard;float a=atan(q.y,q.x);if(length(q)>1.44+.06*vn(vec2(a*9.,boil)))discard;gl_FragColor=vec4(texture2D(r,gl_FragCoord.xy/px).rgb,1.);}`}));
 const ring=new THREE.Mesh(new THREE.RingGeometry(1.2,2.35,128,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...G,m:{value:null},m2:{value:null}},vertexShader:`varying vec2 q;varying float z;void main(){q=position.xy;vec4 w=modelMatrix*vec4(position,1.);z=-w.z;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec2 q;varying float z;uniform sampler2D m,m2;uniform float time,boil,cmin,cmax;${NOISE}void main(){if(z<cmin||z>cmax)discard;float r=length(q),a=atan(q.y,q.x);vec2 d=vec2(cos(a),sin(a));float sw=a*1.+time*.5;float n=fbm(vec2(cos(sw),sin(sw))*2.6+r*2.2);float st=fbm(vec2(cos(sw+r*1.2),sin(sw+r*1.2))*13.+vec2(r*3.));
 float outer=1.62+.55*(n-.35)+.22*(st-.5);float al=smoothstep(1.40,1.45,r)*(1.-smoothstep(outer-.03,outer+.03,r));
 vec3 c1=texture2D(m2,vec2(.5+.42*cos(sw*.5+r*.4),.45+.35*sin(sw*.5+st*.6))).rgb;vec3 gold=mix(vec3(.62,.38,.12),vec3(1.,.86,.50),smoothstep(.3,.7,st));
 vec3 c=mix(c1*1.08,gold,smoothstep(1.72,1.46,r)*.8);c=mix(c,vec3(1.,.95,.80),smoothstep(1.52,1.45,r)*.8);
 vec2 ce=floor(q*24.);float sp=step(.985,h21(ce+floor(boil*.34)))*step(length(fract(q*24.)-.5),.18+.3*h21(ce+3.))*smoothstep(2.3,1.7,r)*step(outer,r);if(sp>.5){c=mix(gold,c1,.5);al=.9;}
 if(al<.01)discard;gl_FragColor=vec4(c,al);}`}));disc.renderOrder=0;ring.renderOrder=1;s.add(disc,ring);return{s,disc,ring}})();
const RT=[0,1].map(()=>new THREE.WebGLRenderTarget(W,H,{samples:4}));
const cam=new THREE.PerspectiveCamera(50,16/9,.04,900);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const DUR=15;
let order=[];
// distance along the whole route -> world index, local z, lateral position
function where(S){const k=clamp(Math.floor(S/L),0,order.length-1);return[k,Z0+S-k*L]}
const offs=[];function X(S){const[k,z]=where(S);return offs[k]+order[k].path(z)}
const V0=3.45,T0=.35,TA=.9;function camS(t){t=Math.max(0,t-T0);return -Z0+(t<TA?V0*t*t/(2*TA):V0*(t-TA/2))}
function dogS(t){return camS(t)+5.75+.3*Math.sin(t*.9)-1.6*(1-ss(0,1.6,t))+.8*ss(12.5,15,t)}
function renderWorld(k,S0,t,target,depth,clipLo){ // camera stands at route distance S0; draw world k
 const next=order[k+1];if(next&&depth<2)renderWorld(k+1,S0,t,RT[depth],depth+1,Z0);
 const w=order[k];const zc=Z0+S0-k*L;
 cam.position.set(cam.userData.X-offs[k],cam.userData.y,-zc);cam.updateMatrixWorld();
 R.setRenderTarget(target);R.clear();
 G.cmin.value=clipLo;G.cmax.value=1e9;
 R.render(w.s,cam);
 const dS=dogS(t),dz=Z0+dS-k*L;
 const zEnd=next?Z0+L:1e9;
 // Sol is cut at the portal planes, so half of him can already be in the next painting
 G.cmin.value=k>0?Math.max(clipLo,Z0):clipLo;G.cmax.value=zEnd;D.st.value=w.style;
 if(dz>Z0-1.5&&dz<zEnd+1.5||k==0&&dz<zEnd+1.5){for(const d of DS){d.p.visible=!Q.get('nodog');d.p.position.set(X(dS)-offs[k],-.025,-dz);d.p.rotation.y=-Math.atan2(X(dS+.6)-X(dS-.3),.9)}
  R.render(shScene,cam);R.render(dogScene,cam)}
 if(next){G.cmin.value=clipLo;G.cmax.value=1e9;const P=portal;P.disc.material.uniforms.r.value=RT[depth]?.texture??null;P.ring.material.uniforms.m2.value=next.tex;for(const o of[P.disc,P.ring])o.position.set(w.path(Z0+L),1.47,-(Z0+L)+(o===P.ring?.01:0));P.disc.visible=depth<2;R.render(P.s,cam)}
}
window.renderT=(t)=>{G.time.value=t;G.boil.value=Math.floor(t*9);
 const S=camS(t);const[k]=where(Math.max(0,S+.07)); // switch before the near plane cuts the portal
 let x=0,wt=0;for(let i=0;i<=8;i++){x+=X(S+i*.45);wt++}x/=wt;
 cam.userData.X=(x*.9+X(S)*.1)*ss(0,2.4,t)+.7*ss(.6,2.4,t)*(1-ss(3.6,5.6,t))-1.0*ss(6.4,7.6,t)*(1-ss(8.4,10,t))+1.15*ss(10.7,12.6,t);cam.userData.y=1.30+.20*(1-ss(0,2.2,t))-.0+.03*Math.sin(t*2.7);
 // blend look direction and horizon height across worlds
 let yaw=0,cy=0;const b=i=>i<0?0:i>=order.length?1:ss(i*L-2.2,i*L+2.2,S);for(let i=0;i<order.length;i++){const w=(i==0?1:b(i))-(i+1<order.length?b(i+1):0);yaw+=w*order[i].yaw;cy+=w*Math.min(order[i].cy,655)}
 const dS=dogS(t);yaw+=-Math.atan2(X(dS)-cam.userData.X,dS-S)*.55*ss(.3,2.5,t);
 cam.rotation.set(0,yaw,.004*Math.sin(t*1.7));cam.fov=2*Math.atan(538/(F*1.10))*180/Math.PI;cam.updateProjectionMatrix();
 cam.projectionMatrix.elements[9]=-(cy-538)/540*-1*1.0; // lens shift keeps verticals upright
 cam.projectionMatrix.elements[9]=(cy-538)/538;
 cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
 for(const d of DS){if(d.mx){d.mx.setTime(t*(+(Q.get('rate')||1)));}else if(d.r.legs)d.r.legs.forEach((l,i)=>l.rotation.x=.7*Math.sin(t*14+(i%2?0:.5)+(i>1?Math.PI:0)))}
 renderWorld(k,S,t,null,0,-1e9);R.setRenderTarget(null);return k};
window.shot=(t,q=.95)=>{renderT(t);return R.domElement.toDataURL('image/jpeg',q)};
R.autoClearColor=false;
order=await Promise.all([impression(),shanshui(),bauhaus()]);
{let o=0;order.forEach((w,i)=>{if(i){const p=order[i-1];o+=p.path(Z0+L)-w.path(Z0)}offs[i]=o})}
await loadDog();window.ready=1;
