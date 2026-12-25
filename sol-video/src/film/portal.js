// The gate between two paintings. A point of light gathers in front of Sol, springs open into a carved gold ring, and
// the whole next painting is already there behind a thin liquid film. Sol breaks the film; flakes of the new paint fly out.
import * as THREE from 'three';
const R0=2.05,BW=.25,CY=1.80;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const PRE=.42,openR=t=>{if(t<=0)return 0;const x=cl(t/.62);return 1+2.1*Math.pow(x-1,3)+1.1*Math.pow(x-1,2)}; // springs a little past its size
export function makePortal({G,NOISE,px}){
 const NS=NOISE.replace(/float h21\(vec2 p\)\{.*?\}/,'float h21(vec2 p){uvec2 q=uvec2(ivec2(floor(p+.5))+ivec2(4096));uint h=q.x*1597334677u^q.y*3812015801u;h=(h^(h>>15))*2246822519u;h^=h>>13;return float(h&0xffffu)/65535.;}');
 const s=new THREE.Scene(),U={...G,px:{value:px},r:{value:null},op:{value:0},sc:{value:1},since:{value:-1},dx:{value:0},spin:{value:0},tint:{value:new THREE.Vector3(1,.9,.7)}};
 const vs=`varying vec3 p,n;varying float z;void main(){p=position;n=normalize(normal);vec4 w=modelMatrix*vec4(position,1.);z=-w.z;gl_Position=projectionMatrix*viewMatrix*w;}`;
 const hd=`varying vec3 p,n;varying float z;uniform float time,boil,cmin,cmax,op,sc,since,dx,spin;uniform vec2 px;uniform vec3 tint;uniform sampler2D r;${NS}`;
 const M=(fs,o={})=>new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:hd+fs,transparent:true,depthWrite:false,side:THREE.DoubleSide,...o});
 const add=(g,m,o,k)=>{const x=new THREE.Mesh(g,m);x.frustumCulled=false;x.renderOrder=o;x.userData.k=k;s.add(x);return x};
 // the next painting behind the film: bent at the rim like a lens, rippled where Sol touches it
 add(new THREE.CircleGeometry(R0+.03,128),M(`void main(){if(z<cmin||z>cmax||op<0.)discard;vec2 q=p.xy;float L=length(q)/${R0.toFixed(2)};vec2 dir=q/max(length(q),.001);vec2 as=vec2(px.y/px.x,1.);
  float settle=1.-exp(-op*4.2),rim=smoothstep(.70,1.,L);vec2 off=-dir*(rim*rim*.034+L*.16*(1.-settle));
  float S=max(since,0.);vec2 c=vec2(dx,-${(CY-.62).toFixed(2)});float d=length(q-c);vec2 dc=(q-c)/max(d,.05);float front=smoothstep(.0,-.5,d-S*5.2)*step(.0001,S);float wv=sin(d*8.5-S*19.)*exp(-S*2.6)*exp(-d*.35)*front;off+=dc*wv*.014;
  off+=vec2(vn(q*1.6+time*.8)-.5,vn(q*1.6+30.-time*.7)-.5)*.006*(1.-exp(-op*2.))*exp(-S*3.);
  vec2 u=gl_FragCoord.xy/px;vec3 col=vec3(texture2D(r,u+off*as*1.07).r,texture2D(r,u+off*as).g,texture2D(r,u+off*as*.93).b);
  float hl=wv*.34;col+=vec3(1.,.93,.78)*max(hl,0.)+col*min(hl,0.)*.6;
  vec3 gold=vec3(1.,.80,.44);float a=atan(q.y,q.x);
  col+=gold*pow(rim,3.)*(.30+.9*exp(-op*3.2));col+=vec3(1.,.95,.84)*pow(rim,2.)*.42*pow(max(0.,sin(a*1.+.9+time*.35)),18.);
  col=mix(col,vec3(1.,.95,.82),clamp(1.25*exp(-op*7.5)+.55*exp(-abs(L-op*2.6)*9.)*exp(-op*4.),0.,1.));
  gl_FragColor=vec4(col,1.);}`,{depthWrite:true}),1,'sc');
 const lg=new THREE.LatheGeometry([[R0,-.10],[R0+BW,-.10],[R0+BW,.10],[R0,.10],[R0,-.10]].flatMap(([a,b],i,A)=>i?[new THREE.Vector2(...A[i-1]),new THREE.Vector2(a,b)]:[]),200);lg.rotateX(Math.PI/2);
 add(lg,M(`float H(vec2 u){float h=0.;float e=abs(u.y);h=max(h,1.-smoothstep(.0,.10,abs(e-.87)));h=max(h,.7*(1.-smoothstep(.0,.045,abs(e-.70))));
   float s=u.x*6.2831853;float v=u.y-.36*sin(s);float w=abs(v)/sqrt(1.+5.*cos(s)*cos(s));h=max(h,.95*(1.-smoothstep(.02,.095,w)));
   for(int i=0;i<2;i++){float sg=i==0?1.:-1.;vec2 c=vec2(fract(u.x-(i==0?.75:.25)+.5)-.5,u.y-sg*.16);c.x*=3.4;float d=length(c),a=atan(c.y,c.x);float sp=abs(d-.17-.05*(a*sg)/3.1416);h=max(h,.85*(1.-smoothstep(.02,.075,sp))*step(d,.36));h=max(h,1.-smoothstep(.0,.085,d));
    vec2 l=vec2(fract(u.x-(i==0?.02:.52)+.5)-.5,u.y-sg*.34);l.x*=3.4;l=mat2(.8,-.6*sg,.6*sg,.8)*l;float le=length(l/vec2(.30,.11));h=max(h,.8*(1.-smoothstep(.55,1.,le)));}
   return h;}
  void main(){if(z<cmin||z>cmax||op<0.)discard;float L=length(p.xy);float an=atan(p.y,p.x);vec3 N;float h=1.;
  if(abs(n.z)>.5){vec2 u=vec2((an+spin)/6.2831853*26.,(L-${R0.toFixed(2)})/${BW.toFixed(2)}*2.-1.);h=H(u);vec2 e=vec2(.012,.03);float hx=H(u+vec2(e.x,0.))-H(u-vec2(e.x,0.)),hy=H(u+vec2(0.,e.y))-H(u-vec2(0.,e.y));
   vec2 rd=p.xy/L,tg=vec2(-rd.y,rd.x);N=normalize(vec3(-(tg*hx*.8+rd*hy*1.1),1.));}
  else{N=normalize(n);h=.55;}
  float l=dot(N,normalize(vec3(-.45,.75,.55)))*.5+.5;float g=vn(p.xy*38.)*.5+vn(p.xy*90.)*.5;
  vec3 c=mix(vec3(.34,.17,.06),vec3(.98,.70,.32),h);c*=.42+.95*l;c=mix(c,vec3(1.,.93,.70),smoothstep(.55,.92,l)*h*.9);c*=.86+.28*g;
  c+=vec3(1.,.80,.46)*.55*pow(max(0.,sin(an*1.5-time*2.3)),26.)*(.4+.6*h);c=mix(c,c*tint*1.25,.20);
  float hot=exp(-op*2.6);float pul=exp(-max(since,0.)*3.5)*step(0.,since);c=mix(c,vec3(1.,.93,.70)*(1.+.3*h),clamp(hot*1.15+pul*.45,0.,1.));gl_FragColor=vec4(c,1.);}`,{depthWrite:true}),2,'sc');
 // light: halo, rays thrown over the old painting, and the shock ring of the opening
 const gg=new THREE.PlaneGeometry(26,26);gg.translate(0,0,.14);add(gg,M(`void main(){if(z<cmin||z>cmax)discard;float L=length(p.xy),a=atan(p.y,p.x);float R=${(R0+BW/2).toFixed(3)}*sc;float k=0.;float live=step(0.,op);
  if(live>.5){float d=L-R;float o=smoothstep(.0,.13*sc+.02,d);k+=(.42*exp(-abs(d)*5.)+.17*exp(-abs(d)*1.5))*mix(.12,1.,o)*(1.+1.5*exp(-op*2.4)+.8*exp(-max(since,0.)*3.)*step(0.,since));
   float ra=pow(vn(vec2(a*7.+3.,time*.7))*.55+vn(vec2(a*19.,time*1.1+9.))*.45,2.6);k+=ra*2.1*o*exp(-max(d,0.)*.42)*(.12+1.15*exp(-op*1.9)+.55*exp(-max(since,0.)*2.4)*step(0.,since));
   float w=op*7.5+.1;k+=.75*exp(-pow((L-w)/(.10+op*.35),2.))*exp(-op*3.2)*o;if(since>=0.){float w2=R+since*6.5;k+=.45*exp(-pow((L-w2)/(.12+since*.3),2.))*exp(-since*3.4);}}
  else{float t=1.+op/${PRE.toFixed(2)};k+=t*t*(1.3*exp(-L*7.)+.5*exp(-L*2.2));k+=t*t*.9*(exp(-abs(p.x)*22.-abs(p.y)*2.)+exp(-abs(p.y)*22.-abs(p.x)*1.4));}
  k*=smoothstep(12.8,8.,L)*mix(.30,1.,smoothstep(-.05,.45,p.y+${CY.toFixed(2)}));gl_FragColor=vec4(min(vec3(1.,.74,.34)*k*.72,vec3(.96)),1.);}`,{blending:THREE.CustomBlending,blendSrc:THREE.OneMinusDstColorFactor,blendDst:THREE.OneFactor,depthTest:false}),3,'c');
 const fl=new THREE.PlaneGeometry(12,8);fl.rotateX(-Math.PI/2);const pool=add(fl,M(`void main(){if(z<cmin||z>cmax)discard;float g=smoothstep(-${PRE.toFixed(2)},.35,op);vec2 e=p.xz/vec2(1.6+1.4*g,.9+1.1*g);float k=exp(-dot(e,e))*.42*g;float ca=pow(1.-abs(vn(p.xz*2.3+time*.9)-vn(p.xz*2.9-time*.8+7.)),9.);k*=(.62+.75*ca)*(1.+1.2*exp(-max(op,0.)*2.)+.9*exp(-max(since,0.)*2.5)*step(0.,since));gl_FragColor=vec4(mix(vec3(1.,.76,.40),tint,.35)*k,1.);}`,{blending:THREE.CustomBlending,blendSrc:THREE.OneMinusDstColorFactor,blendDst:THREE.OneFactor}),0,'f');
 // sparks: they rush in, burst out, then keep circling the ring
 const rnd=i=>{const y=Math.sin(i*12.9898+4.1)*43758.5453;return y-Math.floor(y)};
 const cloud=K=>{const P=new Float32Array(K*3),Q=new Float32Array(K*4);for(let i=0;i<K;i++){P[i*3]=i;Q.set([rnd(i),rnd(i+1e3),rnd(i+2e3),rnd(i+3e3)],i*4)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('q',new THREE.BufferAttribute(Q,4));return g};
 const pts=new THREE.Points(cloud(1300),new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute vec4 q;varying float al,z,st;uniform float time,op,sc,since;uniform vec2 px;void main(){float R=${(R0+BW/2).toFixed(3)}*sc;float a=q.x*6.2831853;vec3 o=vec3(0.);al=0.;
   if(op<0.){float t=clamp(1.+op/${PRE.toFixed(2)}-q.y*.35,0.,1.)/.65;t=min(t,1.);a+=t*3.2;float rr=(1.-t*t)*(.7+1.5*q.z);o=vec3(cos(a)*rr,sin(a)*rr,(q.w-.5)*rr);al=t*step(q.w,.5);}
   else if(q.w<.42){a+=time*(.35+.5*q.y)*(q.z>.5?1.:.6);float life=fract(time*(.5+.5*q.y)+q.z);float r=R+(q.y-.45)*.34+.22*life;o=vec3(cos(a)*r,sin(a)*r+life*.22,.14+(q.z-.5)*.35);al=sin(life*3.1416)*(.65+.35*sin(time*15.+q.x*90.))*smoothstep(.15,.5,op);}
   else{float s=q.w<.75?op:max(since,0.);float on=q.w<.75?1.:step(.0001,since);float sp=1.4+4.6*q.y*q.y;float k=(1.-exp(-s*2.4))/2.4;float r0=q.w<.75?R*.9:R;o=vec3(cos(a+s*.7),sin(a+s*.7),0.)*(r0+sp*k*(.25+q.z))+vec3(0.,-1.1*s*s,sp*k*(q.z-.1)*1.2);al=on*exp(-s*(1.5+1.7*q.z))*1.5;}
   st=step(.88,q.x);vec4 w=modelMatrix*vec4(o,1.);z=-w.z;vec4 v=viewMatrix*w;gl_Position=projectionMatrix*v;gl_PointSize=clamp(px.x/1920.*(st>.5?170.:46.)*(.5+q.y)/max(.4,-v.z),1.,110.);al*=smoothstep(.2,1.,-v.z);}`,
  fragmentShader:`varying float al,z,st;uniform float cmin,cmax;void main(){if(z<cmin||z>cmax)discard;vec2 q=gl_PointCoord-.5;float d=length(q);float k=st>.5?(smoothstep(.028,.0,abs(q.x))*smoothstep(.5,.05,abs(q.y))+smoothstep(.028,.0,abs(q.y))*smoothstep(.5,.05,abs(q.x)))*.9+smoothstep(.14,.0,d):smoothstep(.5,.0,d)*smoothstep(.5,.0,d);k*=al;if(k<.01)discard;gl_FragColor=vec4(vec3(1.,.86,.54)*k*1.1,1.);}`}));pts.frustumCulled=false;pts.renderOrder=5;pts.userData.k='c';s.add(pts);
 // flakes of the next painting's own paint, blown out through the gate towards the owner
 const flk=new THREE.Points(cloud(300),new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:`attribute vec4 q;varying float al,z,an,sq;varying vec3 c;uniform float time,op,sc;uniform vec2 px;uniform sampler2D r;void main(){float T=op-q.z*.75;float a=q.x*6.2831853,r0=sqrt(q.y)*1.75;vec3 o=vec3(cos(a)*r0,sin(a)*r0,.05);
   vec4 v0=projectionMatrix*viewMatrix*modelMatrix*vec4(o,1.);vec2 u=clamp(v0.xy/v0.w*.5+.5,.02,.98);c=texture2D(r,u).rgb;c=mix(vec3(dot(c,vec3(.33))),c,1.45);float lu=max(c.r,max(c.g,c.b));c=lu<.45?mix(c*1.9+.04,vec3(.95,.72,.36),.35*step(.5,q.w)):c;
   float sp=2.2+3.4*q.w,tw=a+T*(1.1+q.w*1.4);r0+=T*(.35+1.1*q.x);o=vec3(cos(tw)*r0,sin(tw)*r0+.25*sin(T*3.+q.w*9.)-.10*T*T,.05+sp*T*(.45+.35*T));
   al=step(0.,T)*step(0.,op)*smoothstep(0.,.10,T)*smoothstep(2.0,1.2,T);vec4 w=modelMatrix*vec4(o,1.);z=-w.z;vec4 v=viewMatrix*w;gl_Position=projectionMatrix*v;an=q.w*6.28+T*(2.+5.*q.x);sq=.35+.65*abs(cos(T*(3.+4.*q.y)+q.x*6.));gl_PointSize=clamp(px.x/1920.*(90.+230.*q.w*q.w)/max(.5,-v.z),2.,170.*px.x/1920.);al*=smoothstep(.35,1.1,-v.z);}`,
  fragmentShader:`varying float al,z,an,sq;varying vec3 c;uniform float cmin,cmax;${NS}void main(){if(z<cmin||z>cmax||al<.01)discard;vec2 q=gl_PointCoord-.5;q=mat2(cos(an),-sin(an),sin(an),cos(an))*q;vec2 e=vec2(q.x/.46,q.y/(.20*sq));float n=vn(vec2(q.x*9.+an,q.y*46.));float d=length(e)+(n-.5)*.5;float k=smoothstep(1.,.86,d);if(k<.02)discard;gl_FragColor=vec4(c*(.86+.34*n)+.05,k*al);}`}));flk.frustumCulled=false;flk.renderOrder=6;flk.userData.k='c';s.add(flk);
 // crossing: a breath of warm light from the edges of the frame
 const fs2=new THREE.Scene(),fm=new THREE.ShaderMaterial({uniforms:{...U,k:{value:0}},transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 q;uniform float k,time;${NS}void main(){vec2 v=q*vec2(1.6,1.);float L=length(v),a=atan(v.y,v.x);float ra=pow(vn(vec2(a*16.,time*3.))*.6+vn(vec2(a*47.,time*2.+9.))*.4,3.);float e=smoothstep(.55,1.85,L);gl_FragColor=vec4(vec3(1.,.82,.50)*k*(e*.5+ra*e*1.2),1.);}`});
 const fq=new THREE.Mesh(new THREE.PlaneGeometry(2,2),fm);fq.frustumCulled=false;fs2.add(fq);
 return{CY,draw(R,cam,{x,z,op,since,tex,tint,dx}){const sc=openR(op);U.r.value=tex;U.op.value=op;U.sc.value=sc;U.since.value=since;U.dx.value=dx/Math.max(sc,.05);U.spin.value=-3.2*Math.exp(-Math.max(op,0)*3.4)-.05*op;if(tint)U.tint.value.set(...tint);
   const cy=1.0+(CY-1.0)*ss(-.05,.45,op);for(const o of s.children){const k=o.userData.k;if(k=='f')o.position.set(x,.03,z+.3);else{o.position.set(x,cy,z);if(k=='sc')o.scale.setScalar(Math.max(sc,1e-3))}}R.render(s,cam)},
  flash(R,cam,k){fm.uniforms.k.value=k;R.render(fs2,cam)}}}
