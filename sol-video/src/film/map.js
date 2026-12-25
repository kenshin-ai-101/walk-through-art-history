// the guide map: all 43 worlds strung along one winding coast path. drawMap(ctx) paints everything but the red route line
import {EN,IDS} from './names.js';import {W as CFG} from './worlds.js';
export const MW=3000,MH=1760;
const h=i=>{const y=Math.sin(i*127.1+3.7)*43758.5453;return y-Math.floor(y)};
// rows of 9,8,9,8,9 stops, walked like a mountain road, bottom left to top right
export const STOPS=(()=>{const o=[];const rows=[10,10,9,10,10];rows.forEach((n,r)=>{for(let i=0;i<n;i++){const u=(i+.5)/n,f=r%2?1-u:u;const x=250+f*(MW-500)+(h(r*20+i)-.5)*30,y=MH-235-r*318+Math.sin(f*7+r*1.9)*34+(h(r*31+i+7)-.5)*22;o.push([x,y])}});return o})();
export const ROAD=(()=>{const P=[],S=STOPS,n=S.length;for(let i=0;i<n-1;i++){const a=S[Math.max(0,i-1)],b=S[i],c=S[i+1],d=S[Math.min(n-1,i+2)];for(let k=0;k<24;k++){const t=k/24,t2=t*t,t3=t2*t;P.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}P.push(S[n-1]);return P})();
const trace=(g,a=0,b=ROAD.length)=>{g.beginPath();ROAD.slice(a,b).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))};
const img=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>j(new Error('no '+u));i.src=u});
export async function drawMap(){const mk=()=>{const c=document.createElement('canvas');c.width=MW;c.height=MH;return c};const c=mk(),tags=mk(),l2=tags.getContext('2d');let g=c.getContext('2d');
 // sea: old paper washed with blue-green
 let gr=g.createRadialGradient(MW/2,MH/2,200,MW/2,MH/2,1900);gr.addColorStop(0,'#cfd6c0');gr.addColorStop(.6,'#b9c8b6');gr.addColorStop(1,'#8fa79b');g.fillStyle=gr;g.fillRect(0,0,MW,MH);
 for(let i=0;i<260;i++){g.fillStyle=`rgba(${h(i)<.5?'70,110,112':'236,222,186'},${.02+.05*h(i+9)})`;g.beginPath();g.ellipse(h(i+1e3)*MW,h(i+2e3)*MH,80+260*h(i+3e3),40+120*h(i+4e3),h(i+5e3)*3,0,7);g.fill()}
 g.strokeStyle='rgba(38,74,84,.40)';g.lineWidth=2.4;g.lineCap='round';for(let i=0;i<620;i++){const x=h(i+11)*MW,y=h(i+511)*MH,w=20+26*h(i+99);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w*.5,y-9,x+w,y);g.quadraticCurveTo(x+w*1.5,y-9,x+w*2,y);g.stroke()}
 // compass lines
 g.strokeStyle='rgba(120,84,40,.22)';g.lineWidth=2;for(let k=0;k<32;k++){g.beginPath();g.moveTo(MW*.5,MH*.5);g.lineTo(MW*.5+3e3*Math.cos(k*Math.PI/16),MH*.5+3e3*Math.sin(k*Math.PI/16));g.stroke()}
 // coast: soundings, shore, land
 g.lineJoin='round';for(const[w,a]of[[268,.16],[248,.24],[230,.36]]){trace(g);g.strokeStyle=`rgba(38,74,84,${a})`;g.lineWidth=w+3;g.stroke();trace(g);g.strokeStyle='rgba(196,208,186,1)';g.lineWidth=w-2;g.stroke()}
 trace(g);g.strokeStyle='#5d4526';g.lineWidth=214;g.stroke();trace(g);g.strokeStyle='#e3cf9b';g.lineWidth=207;g.stroke();
 const land=document.createElement('canvas');land.width=MW;land.height=MH;const l=land.getContext('2d');l.lineJoin='round';l.lineCap='round';trace(l);l.lineWidth=206;l.stroke();l.globalCompositeOperation='source-in';const lg=l.createLinearGradient(0,MH,MW,0);['#b99a5c','#a9a468','#86955f','#6f8a72','#a79a6a','#d0a066','#dcb277'].forEach((q,i)=>lg.addColorStop(i/6,q));l.fillStyle=lg;l.fillRect(0,0,MW,MH);l.globalCompositeOperation='source-atop';
 for(let i=0;i<900;i++){l.fillStyle=`rgba(${['88,106,60','214,186,120','120,84,48','232,214,164'][i%4]},${.10+.14*h(i+3)})`;const p=ROAD[Math.floor(h(i+71)*ROAD.length)];l.beginPath();l.ellipse(p[0]+(h(i+72)-.5)*230,p[1]+(h(i+73)-.5)*210,14+50*h(i+74),8+24*h(i+75),h(i+76)*3,0,7);l.fill()}
 // little hills and trees between the stops
 l.strokeStyle='rgba(70,48,24,.75)';l.lineWidth=3;for(let i=0;i<420;i++){const p=ROAD[Math.floor(h(i+171)*ROAD.length)],x=p[0]+(h(i+172)-.5)*190,y=p[1]+(h(i+173)-.5)*180;if(STOPS.some(s=>Math.hypot(s[0]-x,s[1]-y)<98))continue;if(i%3){l.fillStyle=i%2?'rgba(74,96,58,.9)':'rgba(96,110,60,.9)';l.beginPath();l.ellipse(x,y-14,9,15,0,0,7);l.fill();l.stroke();l.beginPath();l.moveTo(x,y);l.lineTo(x,y+9);l.stroke()}else{l.fillStyle='rgba(168,136,86,.9)';l.beginPath();l.moveTo(x-22,y);l.lineTo(x-4,y-26);l.lineTo(x+20,y);l.fill();l.stroke();l.beginPath();l.moveTo(x-4,y-26);l.lineTo(x+4,y-8);l.stroke()}}
 g.drawImage(land,0,0);
 trace(g);g.strokeStyle='rgba(84,58,28,.9)';g.lineWidth=15;g.stroke();trace(g);g.strokeStyle='#f3e4b8';g.lineWidth=10;g.stroke();
 // medallions
 const R=76;const ims=await Promise.all(IDS.map(id=>img([3,16,28].includes(id)?'p/'+{3:'03a',16:'16',28:'28'}[id]+'.jpg':'tex/w/'+String(id).padStart(2,'0')+'.jpg').catch(()=>null)));
 IDS.forEach((id,i)=>{const[x,y]=STOPS[i],m=ims[i];g.save();g.shadowColor='rgba(40,24,8,.65)';g.shadowBlur=16;g.shadowOffsetY=7;g.fillStyle='#caa04c';g.beginPath();g.arc(x,y-10,R+10,0,7);g.fill();g.restore();
  for(let k=0;k<40;k++){const a=k/40*6.283;g.strokeStyle=k%2?'#f6df9b':'#96702c';g.lineWidth=5;g.beginPath();g.arc(x,y-10,R+5,a,a+.13);g.stroke()}
  if(m){g.save();g.beginPath();g.arc(x,y-10,R,0,7);g.clip();const q=m.height*.9,cx=Math.min(m.width-q/2,Math.max(q/2,(CFG[id]?.cx??({3:960,16:960,28:900})[id])/1920*m.width));g.drawImage(m,cx-q/2,m.height*.06,q,q,x-R,y-10-R,2*R,2*R);g.restore()}else throw new Error('missing '+id);
  g.strokeStyle='#5a3d14';g.lineWidth=2.5;for(const r of[R,R+10]){g.beginPath();g.arc(x,y-10,r,0,7);g.stroke()}
  const t=EN[id],g0=g;g=l2;g.font=`italic ${t.length>17?25:t.length>13?28:32}px "Liberation Serif"`;const w=g.measureText(t).width+26;g.fillStyle='rgba(248,236,200,.94)';g.strokeStyle='#6b4a1e';g.lineWidth=2.5;g.beginPath();g.roundRect(x-w/2,y+62,w,42,9);g.fill();g.stroke();g.fillStyle='#38230c';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y+84);g=g0});
 // folds, stains, border
 for(let k=1;k<6;k++){const x=MW*k/6,q=g.createLinearGradient(x-70,0,x+70,0),s=k%2;q.addColorStop(0,'rgba(50,30,10,0)');q.addColorStop(.49,s?'rgba(50,30,10,.20)':'rgba(255,246,214,.26)');q.addColorStop(.51,s?'rgba(255,246,214,.26)':'rgba(50,30,10,.20)');q.addColorStop(1,'rgba(50,30,10,0)');g.fillStyle=q;g.fillRect(x-70,0,140,MH)}
 {const y=MH/2,q=g.createLinearGradient(0,y-60,0,y+60);q.addColorStop(0,'rgba(50,30,10,0)');q.addColorStop(.49,'rgba(255,246,214,.22)');q.addColorStop(.51,'rgba(50,30,10,.20)');q.addColorStop(1,'rgba(50,30,10,0)');g.fillStyle=q;g.fillRect(0,y-60,MW,120)}
 g.strokeStyle='#6b4a1e';g.lineWidth=9;g.strokeRect(26,26,MW-52,MH-52);g.lineWidth=3;g.strokeRect(42,42,MW-84,MH-84);
 gr=g.createRadialGradient(MW/2,MH/2,900,MW/2,MH/2,1800);gr.addColorStop(0,'rgba(80,46,14,0)');gr.addColorStop(1,'rgba(80,46,14,.42)');g.fillStyle=gr;g.fillRect(0,0,MW,MH);return{map:c,tags}}
// the red line, drawn up to fraction f, with a glowing head
export function drawRoute(g,f){const n=Math.floor(f*(ROAD.length-1));if(n<1)return;g.lineCap=g.lineJoin='round';
 // passes under the medallions' rims: skip the discs so the pictures stay clear
 g.save();g.beginPath();g.rect(0,0,MW,MH);for(const[x,y]of STOPS){g.moveTo(x+87,y-10);g.arc(x,y-10,87,0,6.2832,true)}g.clip('evenodd');trace(g,0,n+1);g.strokeStyle='#5c1008';g.lineWidth=19;g.stroke();trace(g,0,n+1);g.strokeStyle='#d8321c';g.lineWidth=12;g.stroke();g.restore();
 STOPS.forEach(([x,y],i)=>{const a=n-i*24;if(a<0)return;const k=Math.max(0,1-a/70);g.strokeStyle=k>0?`rgba(255,${200+40*k|0},${120+100*k|0},1)`:'#d8321c';g.lineWidth=7+12*k;g.beginPath();g.arc(x,y-10,87+10*k,0,7);g.stroke()});
 const[x,y]=ROAD[n],q=g.createRadialGradient(x,y,0,x,y,120);q.addColorStop(0,'rgba(255,244,196,.95)');q.addColorStop(.25,'rgba(255,196,92,.55)');q.addColorStop(1,'rgba(255,170,60,0)');g.fillStyle=q;g.fillRect(x-120,y-120,240,240)}
