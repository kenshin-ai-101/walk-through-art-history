// ---- the 40 other worlds: the painting itself is bent into a relief from its ground line and skyline
const SCL=.0030,ED=.2,SL=.58;
// beyond the outer fifth the painting is stretched gently, so a turned head still finds paint there
const wx=x=>{const e=ED*1920,f=d=>d*SL+(1-SL)*110*(1-Math.exp(-d/110));return x>1920-e?1920-e+f(x-1920+e):x<e?e-f(e-x):x};
const interp=(t,x)=>lerpT(t,wx(x));
async function picture(id){const c=CFG[id],tex=await T('w/'+String(id).padStart(2,'0')+(c.bg?'b':'')+'.jpg');const s=new THREE.Scene(),{cx,cy}=c;const L=LEN(id);
 const sc=(1076-cy)*SCL*(c.k||1),K=F*CH*sc,far=1/(c.far||240);
 const P=typeof c.p=='number'?[[1076,c.p]]:c.p;const tab=P.map(([y,x])=>{const z=K/(y-cy);return[z,(x-cx)*z/F]}).sort((a,b)=>a[0]-b[0]);const path=z=>smooth(tab,z);
 const z0=K/(1076-cy);const nx=300,ny=190,xs=[],ys=[];for(let i=0;i<=nx;i++)xs.push(-1100+4120*i/nx);for(let j=0;j<=ny;j++)ys.push(j<ny-14?-900+2050*j/(ny-15):cy+(1150-cy)*Math.pow(K/.7/(1150-cy),(j-ny+15)/15));
 // put grid rows exactly on the horizon
 {let b=0;ys.forEach((y,j)=>{if(Math.abs(y-cy)<Math.abs(ys[b]-cy))b=j});ys[b]=cy+1}
 const inv=new Float32Array((nx+1)*(ny+1));const inp=(p,x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[e,f]=p[j];if((b>y)!=(f>y)&&x<(e-a)*(y-b)/(f-b)+a)r=!r}return r};
 for(let i=0;i<=nx;i++){const x=xs[i],b=interp(c.B,x),t=c.T?interp(c.T,x):-1e5;const ib=Math.max(far,(b-cy)/K);
  for(let j=0;j<=ny;j++){const y=ys[j],g=Math.max(far,(y-cy)/K);let v;
   if(y>=b)v=g;else if(y>=t)v=ib;else{const u=ss(0,150,t-y);v=ib*(1-u)+g*u;}
   if(c.A&&y<b)for(let q=0;q<c.A.length;q+=2)if(inp(c.A[q],wx(x),y))v=1/c.A[q+1];
   // keep the running lane free of upright things
   if(y<b&&v>1/(Z0+L+7)){const z=1/v,X=(x-cx)*z/F,d=Math.abs(X-path(z));const u=ss(2.3,1.45,d);v=v*(1-u)+u/(Z0+L+9)}
   inv[j*(nx+1)+i]=v}}
 const sm=new Float32Array(inv);for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const y=ys[j],b=interp(c.B,xs[i]);if(y>b+14)continue;let q=0,w=0;for(let di=-2;di<=2;di++){const k=j*(nx+1)+clamp(i+di,0,nx);q+=inv[k];w++}sm[j*(nx+1)+i]=q/w}
 const g=new THREE.PlaneGeometry(1,1,nx,ny),a=g.attributes.position;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const k=j*(nx+1)+i,z=1/sm[k];const wd=ys[j]>1000?Math.max(1,9/z):1;a.setXYZ(k,(xs[i]-cx)*wd*z/F,CH*sc+(cy-ys[j])*z/F,-z)}
 // y in the paint shader counts from CH, so the scaled world keeps its own eye height
 add(s,g,paint(tex,cx,cy,{scale:sc,wob:c.wob??.8,sq:[4,12,13,14,21,23,29,32,35,39].includes(id)?.13:0,ed:1,nr:[F*CH/((c.yb||1058)-cy),(path(z0+2.5)-path(z0))/2.5]}),-5);
 // code-painted worlds: objects are real planes in space, so they keep crisp edges as the owner walks by
 if(c.polys){const P=[],C=[];for(const{v,c:k}of c.polys){const q=new THREE.Color(k);for(let i=1;i<v.length-1;i++)for(const w of[v[0],v[i],v[i+1]]){P.push(w[0],w[1],-w[2]);C.push(q.r,q.g,q.b)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('k',new THREE.Float32BufferAttribute(C,3));
  add(s,g,new THREE.ShaderMaterial({uniforms:{...G},side:THREE.DoubleSide,vertexShader:`attribute vec3 k;varying vec3 p,q;void main(){p=position;q=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 p,q;uniform float cmin,cmax;${NOISE}void main(){if(-p.z<cmin||-p.z>cmax)discard;gl_FragColor=vec4(q*(.985+.03*vn(p.xy*vec2(3.,40.)+p.z)),1.);}`}),-4)}
 if(c.cards){const o=[...c.cards].sort((a,b)=>b.z-a.z);for(let i=0;i<o.length;i++){const{i:n,r,z}=o[i],t=await T(n);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;const L=(x,y)=>[(x-cx)*z/F,CH*sc+(cy-y)*z/F,-z],g=quad(L(r[0],r[3]),L(r[2],r[3]),L(r[2],r[1]),L(r[0],r[1]));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));
  add(s,g,new THREE.ShaderMaterial({uniforms:{...G,m:{value:t}},side:THREE.DoubleSide,transparent:true,depthWrite:!!c.hard,vertexShader:`varying vec2 q;varying float z;void main(){q=uv;z=-position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 q;varying float z;uniform sampler2D m;uniform float cmin,cmax;void main(){if(z<cmin||z>cmax)discard;vec4 c=texture2D(m,q);if(c.a<${c.hard?.4:.004})discard;gl_FragColor=c;}`}),-3+i*.1)}}
 if(c.fx)particles(s,c.fx,path,id);
 return{id,s,path,cy:clamp(cy,400,655),yaw:(cx-960)/F*.8,tex,style:id,L,tint:null}}
function particles(s,kind,path,seed){const N={rain:1500,embers:260,dust:170,fire:240,petals:200,spray:420}[kind];const pos=new Float32Array(N*3),r=new Float32Array(N*2);const h=i=>{const y=Math.sin(i*12.9898+seed*7.3)*43758.5453;return y-Math.floor(y)};
 for(let i=0;i<N;i++){const z=4+h(i)*32;pos.set([path(z)+(h(i+1e3)-.5)*22,h(i+2e3)*(kind=='rain'?9:4.5),-z],i*3);r.set([h(i+3e3),h(i+4e3)],i*2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('r',new THREE.BufferAttribute(r,2));const col={rain:'.62,.75,1.',embers:'1.,.52,.18',dust:'1.,.90,.68',fire:id2(seed),petals:'.98,.72,.72',spray:'.88,.95,.93'}[kind],sz={rain:34,embers:11,dust:9,fire:12,petals:20,spray:10}[kind];
 const mv={rain:'p.y=mod(p.y-time*11.,9.);p.x-=(p.y)*.10;',embers:'p.y=mod(p.y+time*(.5+r.x),4.5);p.x+=.35*sin(time*1.4+r.y*20.);',dust:'p.y+=.2*sin(time*.6+r.x*20.);p.x+=.3*sin(time*.4+r.y*20.);',fire:'p.y+=.3*sin(time*.9+r.x*20.);p.x+=.5*sin(time*.6+r.y*20.);',petals:'p.y=mod(p.y-time*(.35+.4*r.x),4.5);p.x+=.5*sin(time*1.2+r.y*20.);',spray:'p.y=mod(p.y+time*(1.2+r.x)-1.6*fract(time*.5+r.y),4.5);p.x+=.4*sin(time*2.+r.y*20.);'}[kind];
 const m=new THREE.ShaderMaterial({uniforms:{...G,px:PX},transparent:true,depthWrite:false,blending:kind=='petals'?THREE.NormalBlending:THREE.AdditiveBlending,vertexShader:`attribute vec2 r;varying float z,k;varying vec2 rr;uniform float time;uniform vec2 px;void main(){rr=r;vec3 p=position;${mv}z=-p.z;vec4 v=viewMatrix*vec4(p,1.);k=smoothstep(.6,2.2,-v.z);gl_Position=projectionMatrix*v;gl_PointSize=clamp(${sz.toFixed(1)}*px.x/1920.*(.5+r.x)*4./max(.5,-v.z),1.,60.);}`,
 fragmentShader:`varying float z,k;varying vec2 rr;uniform float time,cmin,cmax;void main(){if(z<cmin||z>cmax)discard;vec2 q=gl_PointCoord-.5;float d=length(q);float a=${kind=='rain'?'smoothstep(.035,.0,abs(q.x+q.y*.1))*smoothstep(.5,.2,abs(q.y))*.42':kind=='petals'?'step(length(q*vec2(1.,1.9)+vec2(q.y*.6*sin(time*3.+rr.y*9.),0.)),.33)*.9':'smoothstep(.5,.0,d)*smoothstep(.5,.0,d)*(.45+.55*sin(time*(2.+rr.x*3.)+rr.y*30.))*'+(kind=='dust'?'.45':'.95')};a*=k;if(a<.01)discard;gl_FragColor=vec4(${col},a);}`});
 const pt=new THREE.Points(g,m);pt.frustumCulled=false;pt.renderOrder=3;s.add(pt)}
const id2=i=>i==46?'.35,.70,1.':'.80,1.,.45';
// ---- route
const IDS=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,49,50];
const LEN=id=>({1:11.5,3:13,16:13,32:13,10:12,43:12,23:12,50:22}[id]||9.6);
// Sol stops here: how far into the world he stands, and what happens. pet = sits, is stroked; wait = turns round until the owner has caught up
const STOP={3:['pet',8.0,2.9],10:['wait',8.8,.8],16:['wait',9.4,.9],23:['wait',8.8,.7],32:['pet',8.0,3.0],43:['wait',8.8,.8],50:['end',10.2,3.2]};

// ---- flat plates: the painting stays the picture it is. It is pushed in slowly around the point its path runs to;
// only the ground streams under Sol, in two cross-dissolving phases, so nothing is ever stretched
Object.assign(CFG,{
3:{cx:800,cy:588,p:[[1076,1090],[900,985],[760,900],[660,850]],B:[[0,1076],[420,1040],[640,900],[760,800],[880,700],[900,592],[1920,592]]},
16:{cx:900,cy:640,p:[[1076,1200],[960,1120],[870,985],[800,880],[720,870]],B:[[0,790],[600,745],[700,690],[1100,690],[1300,765],[1560,835],[1920,865]]},
28:{cx:466,cy:722,p:[[1076,800],[722,466]],B:[[0,740],[60,1010],[200,900],[440,724],[560,724],[760,775],[900,790],[1170,800],[1200,880],[1500,975],[1760,1060],[1920,1000]]}});
const CODE=new Set([22,24,25,27,30,31]);
const pathPx=(c,y)=>{const P=typeof c.p=='number'?[[1076,c.p]]:c.p;if(y>=P[0][0])return P[0][1]+(P.length>1?0:(c.p-c.cx)*(y-1076)/(1076-c.cy));for(let i=1;i<P.length;i++)if(y>=P[i][0]){const u=(y-P[i][0])/(P[i-1][0]-P[i][0]);return P[i][1]+(P[i-1][1]-P[i][1])*u}const l=P.at(-1);return l[0]<=c.cy?l[1]:c.cx+(l[1]-c.cx)*Math.max(0,(y-c.cy)/(l[0]-c.cy))};
const FV=`void main(){gl_Position=vec4(position.xy,.9999,1.);}`;
async function plate(id){const c=CFG[id],tex=await T('w/'+String(id).padStart(2,'0')+'.jpg');const mw=192,mh=108,d=new Uint8Array(mw*mh*4),e=new Float32Array(mw*mh),gm=new Float32Array(mw*mh),K=1/420;
 for(let j=0;j<mh;j++)for(let i=0;i<mw;i++){const x=(i+.5)/mw*1920,y=(j+.5)/mh*1076,b=lerpT(c.B,x),t=c.T?lerpT(c.T,x):-1e5;const near=Math.min(1,Math.max(0,(b-c.cy)*K)),gn=Math.min(1,Math.max(0,(y-c.cy)*K));let v=y>=b?gn:y>=t?near:Math.max(0,near*(1-(t-y)/170));if(y<b&&c.A)v=near;const k=j*mw+i;e[k]=v;gm[k]=ss(6,46,y-b)}
 const blur=(a,r)=>{const o=new Float32Array(a.length);for(let p=0;p<3;p++){for(let j=0;j<mh;j++){for(let i=0;i<mw;i++){let q=0,n=0;for(let u=-r;u<=r;u++){q+=a[j*mw+clamp(i+u,0,mw-1)];n++}o[j*mw+i]=q/n}}for(let j=0;j<mh;j++)for(let i=0;i<mw;i++){let q=0,n=0;for(let u=-r;u<=r;u++){q+=o[clamp(j+u,0,mh-1)*mw+i];n++}a[j*mw+i]=q/n}}return a};const bl=new Float32Array(mw*mh);for(let k=0;k<mw*mh;k++)bl[k]=lerpT(c.B,(k%mw+.5)/mw*1920);blur(e,9);blur(bl,7);blur(gm,2);
 for(let k=0;k<mw*mh;k++){const x=(k%mw+.5)/mw*1920,y=(Math.floor(k/mw)+.5)/mh*1076,_=0;d[k*4]=e[k]*255;d[k*4+1]=gm[k]*255;d[k*4+2]=clamp((bl[k]-300)/800)*255;d[k*4+3]=clamp(Math.abs(x-pathPx(c,Math.max(y,c.cy)))/600)*255}
 const mt=new THREE.DataTexture(d,mw,mh);mt.minFilter=mt.magFilter=THREE.LinearFilter;mt.needsUpdate=true;const s=new THREE.Scene();
 const U={...G,m:{value:tex},k:{value:mt},c:{value:new THREE.Vector2(c.cx,c.cy)},v:{value:new THREE.Vector4()},g:{value:new THREE.Vector4()},px:PX,wob:{value:c.wob??.8}};
 const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:FV,fragmentShader:`uniform sampler2D m,k;uniform vec2 c,px;uniform vec4 v,g;uniform float time,boil,wob;${NOISE}
 // v: screen x and y of the vanishing point, zoom, -; g: 3D horizon y, focal*eye, metres walked, ground strength
 vec4 K(vec2 q){return texture2D(k,clamp(q/vec2(1920.,1076.),0.,1.));}
 void main(){vec2 s=vec2(gl_FragCoord.x,px.y-gl_FragCoord.y)*1920./px.x;vec2 d=s-v.xy;float lm=log(v.z);
 vec2 q=c+d/v.z;for(int i=0;i<2;i++)q=c+d*exp(-lm*(.80+.55*K(q).r));
 vec2 gx=vec2(1920./px.x/v.z/1920.,0.),gy=vec2(0.,1920./px.x/v.z/1076.);vec4 a=K(q);float yh=s.y-g.x,base=a.b*800.+300.;vec3 col;q+=(vec2(vn(q*.047+boil*7.),vn(q*.047+40.+boil*11.))-.5)*1.9*wob;
 float str=a.g*g.w*mix(1.,.55,smoothstep(.30,.95,a.a));
 if(str>.01&&yh>3.){const float P=2.7;float z=g.y/yh;vec2 f=fract(vec2(g.z/P,g.z/P+.5));float room=max(q.y-base,1.);vec2 u[2];for(int i=0;i<2;i++){float o=(i==0?f.x:f.y)*P*str;float mv=(yh-g.y/(z+o))/v.z;mv=room*(1.-exp(-mv/room));float y2=q.y-mv;u[i]=vec2(c.x+(q.x-c.x)*max(y2-c.y,1.)/max(q.y-c.y,1.),y2);}
  float w=1.-abs(2.*f.x-1.);float n=fbm(u[0]*vec2(.012,.045)+floor(g.z/P)*7.);w=smoothstep(.30,.70,w+(n-.5)*.55);
  vec3 A=textureGrad(m,vec2(u[0].x/1920.,1.-u[0].y/1076.),gx,gy).rgb,B=textureGrad(m,vec2(u[1].x/1920.,1.-u[1].y/1076.),gx,gy).rgb;col=mix(B,A,w);}
 else col=textureGrad(m,vec2(q.x/1920.,1.-q.y/1076.),gx,gy).rgb;
 gl_FragColor=vec4(col,1.);}`}));q.frustumCulled=false;q.renderOrder=-10;s.add(q);
 const path=z=>0;const fx=new THREE.Scene();if(c.fx)particles(fx,c.fx,path,id);
 return{id,s,fx,flat:U,cfg:c,path,cy:c.cy,yaw:0,tex,style:id,tint:null}}

// ---- deep plates: every painting is a real space. Each screen ray is walked through the painting's own depth, in two layers
// (what is seen, and what lies behind the edges of near things), so nothing is ever stretched and near things pass by
const DEEP=new Set((Q.get('deep')||'1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,23,26,28,29,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,49,50').split(',').filter(Boolean).map(Number));
const KS=id=>+(Q.get("ks")||0)||CFG[id].ks||({1:2.3,3:2.2,6:2.4,32:3.4,9:1.1,33:1.1,40:3.5})[id]||2;
async function deep(id){const n=String(id).padStart(2,'0'),c=CFG[id];const[tex,bk,gr,buf]=await Promise.all([T('w/'+n+'.jpg'),T('z/'+n+'b.jpg'),T('z/'+n+'g.jpg'),fetch('tex/z/'+n+'.bin').then(r=>r.arrayBuffer())]);
 const dt=new THREE.DataTexture(new Uint16Array(buf),1920,1076,THREE.RGFormat,THREE.HalfFloatType);dt.minFilter=dt.magFilter=THREE.NearestFilter;dt.needsUpdate=true;for(const t of[tex,bk])t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;
 const s=new THREE.Scene(),U={...G,m:{value:tex},mb:{value:bk},gr:{value:gr},k:{value:dt},c:{value:new THREE.Vector4(c.cx,c.cy,F,CH*KS(id))},ks:{value:KS(id)},bot:{value:c.yb||1066},pt:{value:Array.from({length:24},()=>new THREE.Vector2())},cam:{value:new THREE.Vector4()},eye:{value:new THREE.Vector4()},px:PX,wob:{value:c.wob??.8},grain:{value:c.gr??1}};
 const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:FV,fragmentShader:`uniform sampler2D m,mb,gr,k;uniform vec2 px;uniform vec4 c,cam,eye;uniform float time,boil,wob,grain,ks,bot;uniform vec2 pt[24];${NOISE}
 float pth(float z){float q=clamp((z-1.)/1.5,0.,22.99);int i=int(q);return mix(pt[i].x,pt[i+1].x,fract(q));}
 // c: painting's vanishing point, focal length, eye height. cam: camera x, eye height, metres walked, -. eye: screen vanishing point, focal, -
 vec2 fold(vec2 p){p.x=abs(p.x);p.x=1920.-abs(1920.-p.x);p.y=abs(p.y);return p;}
 void main(){vec2 s=vec2(gl_FragCoord.x,px.y-gl_FragCoord.y)*1920./px.x;vec3 r=vec3((s-eye.xy)/eye.z,1.);
  vec3 o=vec3(cam.x,c.w-cam.y,cam.z); // y grows downwards, 0 = painting eye
  float zbot=c.z*c.w/(bot-c.y);
  // distance to the ground plane along this ray
  float sg=r.y>1e-5?(c.w-o.y)/r.y:1e5;float iS=1./max(.7,.8-o.z);float iE=1./min(sg*1.0005,900.);
  vec2 u=vec2(0.),uh=vec2(0.);float hit=0.,sh=sg;const int NS=__NS__;float jit=h21(floor(gl_FragCoord.xy)+7.);float ps=0.;bool behind=false;
  if(iE<iS){for(int i=0;i<NS;i++){float a=(float(i)+jit*.0+1.)/float(NS);float i2=mix(iS,iE,1.-(1.-a)*(1.-a));float t=1./i2;vec3 P=o+r*t;u=c.xy+c.z*P.xy/P.z;if(u.y>bot){ps=t;continue;}
    vec2 v=texture2D(k,vec2(fold(u).x/1920.,fold(u).y/1076.)).rg/ks;float w=1./P.z;
    if(w<=v.x){ // passed the front surface: refine between the last two samples
     float lo=ps,hi=t;for(int j=0;j<7;j++){float md=.5*(lo+hi);vec3 Q=o+r*md;vec2 uu=c.xy+c.z*Q.xy/Q.z;float vv=texture2D(k,fold(uu)/vec2(1920.,1076.)).r/ks;if(1./Q.z<=vv)hi=md;else lo=md;}
     vec3 A=o+r*lo,B=o+r*hi;vec2 ub=c.xy+c.z*B.xy/B.z;float vb=texture2D(k,fold(ub)/vec2(1920.,1076.)).r/ks;
     if(1./B.z>vb*.90-.0006){hit=1.;uh=ub;sh=hi;break;}
     if(w<=v.y){hit=2.;uh=u;sh=t;break;}}
    ps=t;}}
  if(hit<.5){vec3 P=o+r*min(sg,900.);uh=c.xy+c.z*P.xy/P.z;sh=min(sg,900.);hit=1.;}
  vec3 P=o+r*sh;bool gnd=uh.y>bot-2.;
  if(gnd){ // nearer than the painting begins: its foreground, turned round
   float z=P.z,z2=zbot+min(abs(zbot-z)*.6,3.)+.02;uh=vec2(c.x+c.z*P.x/z2,c.y+c.z*c.w/z2);}
  uh+=(vec2(vn(uh*.05+boil*7.),vn(uh*.05+40.+boil*11.))-.5)*1.6*wob;
  float mag=(P.z/sh)*(eye.z/c.z);vec2 T=uh/vec2(1920.,1076.);T.y=1.-T.y;float e=1920./px.x/mag;vec2 gx=vec2(e/1920.,0.),gy=vec2(0.,e/1076.);
  vec3 col=hit>1.5?textureGrad(mb,T,gx,gy).rgb:textureGrad(m,T,gx,gy).rgb;
  // ground: seen from closer than it was painted, the broad colour stays and the brushwork of the painting's own foreground is laid on it, at true size
  bool plane=abs(P.y-c.w)<.10+.012*P.z&&r.y>0.;float pn=gnd?1.:plane?max(smoothstep(1.25,2.1,mag),smoothstep(bot-110.,bot-4.,uh.y)):0.;
  if(pn>.01){float R1=.55;float l1=log2(max(R1*c.z/P.z*TS,1.));vec2 T0=vec2(uh.x/1920.,1.-uh.y/1076.);vec3 lowc=(gnd?textureLod(m,T0,l1):hit>1.5?textureLod(mb,T0,l1):textureLod(m,T0,l1)).rgb;
   float rg=3.2;vec3 hs=vec3(0.);for(int i=0;i<2;i++){float zz=P.z+(i==0?0.:rg*.5+1.3);float q0=zz/rg;float cell=floor(q0),f=fract(q0);float tri=abs(f*2.-1.);float zs=zbot*1.02+tri*rg;float xs=P.x-pth(P.z)+pth(zs)+(h21(vec2(cell,float(i)*3.))-.5)*.5;vec2 up=vec2(c.x+c.z*xs/zs,c.y+c.z*c.w/zs);vec2 T1=vec2(fold(up).x/1920.,1.-up.y/1076.);float fp=c.z/zs*sh/eye.z*1920./px.x;vec3 a=textureGrad(m,T1,vec2(fp/1920.,0.),vec2(0.,fp/1076.)).rgb-textureLod(m,T1,log2(max(R1*c.z/zs*TS,1.))).rgb;float wt=i==0?smoothstep(0.,.35,min(f,1.-f)*1.):1.-smoothstep(0.,.35,min(fract(P.z/rg),1.-fract(P.z/rg)));hs+=a*wt;}
   col=mix(col,lowc+hs,pn);}
  // paint grain at the size of a brush, wherever the painting is seen from closer than it was painted
  float lg=log2(max(mag,1.));float o0=floor(lg),fr=lg-o0;float g0=exp2(o0);float on=smoothstep(.25,1.1,lg)*grain*(1.-pn);if(on>.01&&P.z<120.){vec2 b=uh/380.;
   float A=texture2D(gr,b*g0*.75).r,B=texture2D(gr,b*g0*1.5+.37).r;float n=mix(A,B,fr)-.502;float L=dot(col,vec3(.3,.59,.11));col+=n*on*1.15*(.35+.9*L)*mix(vec3(1.),col/max(L,.08),.5);}
  gl_FragColor=vec4(col,1.);}`.replace('__NS__',String(c.ns||60)).replaceAll('TS',(tex.image.width/1920).toFixed(3))}));q.frustumCulled=false;q.renderOrder=-10;s.add(q);
 const P=typeof c.p=='number'?[[1076,c.p]]:c.p,K=F*CH*KS(id);const tab=P.map(([y,x])=>{const z=K/Math.max(y-c.cy,6);return[z,(x-c.cx)*z/F]}).sort((a,b)=>a[0]-b[0]);const path=z=>smooth(tab,z);
 U.pt.value.forEach((v,i)=>v.set(path(1+1.5*i),0));const fx=new THREE.Scene();if(c.fx)particles(fx,c.fx,path,id);
 return{id,s,fx,deep:U,cfg:c,path,cy:c.cy,yaw:0,tex,style:id,tint:null}}
// which way the owner looks while walking (+ left, - right), radians
const LOOK={1:.17,2:.15,3:0,4:.16,5:-.13,6:.12,7:.13,8:.15,9:.15,10:0,11:-.14,12:.15,13:.15,14:.04,15:.15,16:0,17:-.12,18:.13,19:-.13,20:.13,21:-.12,23:0,22:.10,24:.10,25:-.12,27:.12,30:-.12,31:-.14,26:-.13,28:-.10,29:-.08,32:0,33:-.13,34:.15,35:.15,36:.14,37:-.14,38:.13,39:-.13,40:.13,41:.15,42:-.14,43:0,44:.12,45:.15,46:-.13,47:.13,49:.16,50:0};
const N=IDS.length,ST=[0];IDS.forEach((id,i)=>ST.push(ST[i]+LEN(id)));
const order=new Array(N);const want=new Map();
const load=k=>{if(k<0||k>=N)return Promise.resolve();if(!want.has(k))want.set(k,(async()=>{const id=IDS[k];const w=CODE.has(id)?await picture(id):DEEP.has(id)?await deep(id):await plate(id);w.id=id;w.L=LEN(id);order[k]=w})());return want.get(k)};
const cyOf=k=>{const id=IDS[k],c=CFG[id];return CODE.has(id)?c.cy:clamp(c.cy,440,580)};
const eyeOf=k=>{const id=IDS[k],c=CFG[id];return CODE.has(id)?Math.min(CH*(1076-c.cy)*SCL,(985-c.cy)/F*6.1):clamp((985-cyOf(k))/F*6.1,1.4,2.0)};
function where(S){let k=0;while(k<N-1&&S>=ST[k+1])k++;return[k,Z0+S-ST[k]]}
// ---- the walk, stepped once at 120 Hz: the owner walks, Sol keeps ahead, stops, waits, is stroked, runs on
const V=3.0,T0=.35,HZ=120,ON=2.60;
const lead=S=>{const[k]=where(Math.max(0,S)),f=(S-ST[k])/LEN(IDS[k]);return 5.9+1.1*ss(.0,.35,f)*(1-ss(.5,.82,f))};
const pace=S=>{let q=0;for(let i=1;i<N;i++){const d=ST[i]-S;q=Math.max(q,ss(8.2,5.6,d)*(1-ss(-.2,-2.6,d)))}return V+1.9*q};
const SIM=(()=>{const o={Sc:[],Sd:[],ph:[],turn:[],sit:[],pet:[],near:[],hand:[]},ev=[];let Sc=-Z0+.0,Sd=Sc+6.0,vc=0,vd=0,ph=0,turn=0,sit=0,near=0,k=0,cur=null,tt=1e9;
 IDS.forEach((id,i)=>STOP[id]&&ev.push({k:i,s:ST[i]-0+STOP[id][1],kind:STOP[id][0],hold:STOP[id][2]}));const dt=1/HZ;let e=0;
 for(let i=0;i<HZ*400;i++){const t=i*dt,E=ev[e];let vC=t<T0?0:pace(Sc),vD=t<T0-.25?0:Math.min(6.6,Math.max(0,vc+1.8*(lead(Sc)-(Sd-Sc))+(t<1.6?1.2:0)));let sT=0,uT=0,hand=0,near1=0;
  if(E){const d=E.s-Sd;if(!E.rel){if(E.kind=='wait'&&d<7){vD=Math.max(vD,4.7);if(d<4)vC=Math.min(vC,Math.max(0,1.35*(Sd-Sc-5.5)))}vD=Math.min(vD,Math.sqrt(2*4.2*Math.max(0,d)));if(d<.05){if(!E.at)E.at=t;}
    if(E.at){vD=0;uT=1;if(E.kind!='wait'&&t>E.at+.75)sT=1;
     const want=E.kind=='wait'?5.7:ON;vC=Math.min(V*.9,Math.max(0,1.35*(Sd-Sc-want+.06)));near1=E.kind=='wait'?.30:1;
     if(!E.hold0&&t>E.at+.9&&Sd-Sc-want<.22)E.hold0=t;
     if(E.hold0){if(t>E.hold0+E.hold){if(E.kind!='end')E.rel=t;else if(!E.leave)E.leave=t}}}
    }else{const r=t-E.rel;if(E.kind=='pet'){sT=0;vD=r<.55?0:vD;uT=r<.35?1:0}else uT=0;vC=Sd-Sc<4.0?.0:Math.min(pace(Sc),.4+(r-.6)*2.2);near1=0;vD=r<(E.kind=='pet'?.55:.12)?0:Math.max(vD,4.2);if(Sd-Sc>5.2){e++}}}
  const ac=(v,g,a,b)=>v+Math.max(-b*dt,Math.min(a*dt,g-v));vc=ac(vc,vC,3.2,3.4);vd=ac(vd,vD,9,9);if(E&&!E.rel&&E.s-Sd<.02)vd=0;Sc+=vc*dt;Sd+=vd*dt;if(E?.leave){vc=-.42*ss(E.leave+.5,E.leave+1.6,t)*ss(E.leave+4.6,E.leave+2.6,t)}ph+=vd*dt;
  turn=ac(turn,uT,1.35,1.7);sit=ac(sit,sT,1.0,1.8);near=ac(near,near1,.75,.8);
  o.Sc.push(Sc);o.Sd.push(Sd);o.ph.push(ph);o.turn.push(turn);o.sit.push(sit);o.near.push(near);
  if(E?.leave&&t>E.leave+4.6){o.T=t;break}}
 o.ev=ev;o.v=i=>(o.Sd[Math.min(i+4,o.Sd.length-1)]-o.Sd[Math.max(0,i-4)])/(8*dt);return o})();
const at=(a,t)=>{const x=clamp(t*HZ,0,a.length-1),i=Math.min(a.length-2,Math.floor(x));return a[i]+(a[i+1]-a[i])*(x-i)};
const camS=t=>at(SIM.Sc,t),dogS=t=>at(SIM.Sd,t),first=(a,s)=>{let lo=0,hi=a.length-1;while(lo<hi){const m=lo+hi>>1;a[m]>=s?hi=m:lo=m+1}return lo/HZ};
export const DUR=SIM.T;window.DUR=DUR;const NOSE=.62;
const TC=ST.slice(1,N).map(s=>first(SIM.Sd,s-NOSE)),TX=ST.slice(1,N).map(s=>first(SIM.Sc,s)),TO=TC.map(x=>x-.50);
window.portalTimes=TX.map(x=>x-.35);window.contactTimes=TC;window.openTimes=TO;window.names=IDS;window.events=SIM.ev;window.TL=T0;
window.steps=(()=>{const r=[];let n=0;SIM.ph.forEach((p,i)=>{if(p>=n){r.push(i/HZ);n+=.62}});return r})();
const sol=await makeSol({G,px:PX.value,NOISE}),hand=await makeHand(sol,R),gate=makePortal({G,NOISE,px:PX.value});
const RATE=.72;
const intro=Q.get('nomap')?null:await makeIntro({R,G,NOISE,W,H});
const pickTint=id=>({2:[1,.6,.6],7:[1,.6,.5],18:[1,.5,.45],44:[.7,.8,1.2],46:[.6,.8,1.3],45:[.6,1.1,1]}[id]||[1,.92,.78]);
const v3=new THREE.Vector3(),v4=new THREE.Vector3();
function poseSol(t){const i=clamp(Math.round(t*HZ),0,SIM.Sd.length-1),v=SIM.v(i),ph=at(SIM.ph,t),tu=at(SIM.turn,t),si=at(SIM.sit,t);
 const run=ss(1.5,2.9,v),turning=4*tu*(1-tu),walk=Math.max(ss(.25,1.2,v)*(1-run),turning*.9*(1-run)),s=ss(0,.35,si),still=Math.max(0,1-run-walk);
 const L=[['run',ph*RATE/3,run],['walk',ph*.62+tu*.9+t*.15,walk*(1-s)],['idle',t+20,still*(1-s)],['sit',si<1?si*1.6:1.6+(t*1.0)%.001,s]];sol.pose(L,t);return{v,tu,si}}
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
