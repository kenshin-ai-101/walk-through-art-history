// the guide map: an illustrated coast (tex/map.jpg, painted by mkmap.py). The route is drawn over it as Sol's journey is traced
import {STOPS,ROAD} from './mapgeo.js';export {STOPS,ROAD};
export const MW=3000,MH=1760;
const M=(ROAD.length-1)/(STOPS.length-1);
export async function drawMap(){const i=new Image;i.src='tex/map.jpg';await i.decode();const mk=()=>{const c=document.createElement('canvas');c.width=MW;c.height=MH;return c};const map=mk(),tags=mk(),g=map.getContext('2d');g.drawImage(i,0,0);
 STOPS.forEach(([x,y])=>ring(g,x,y,13,'#fff6dc'));return{map,tags}}
const ring=(g,x,y,r,c)=>{g.beginPath();g.arc(x,y,r+4,0,7);g.fillStyle='#3a2a1a';g.fill();g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill();g.beginPath();g.arc(x,y,r*.52,0,7);g.fillStyle='#3a2a1a';g.fill();g.beginPath();g.arc(x,y,r*.34,0,7);g.fillStyle=c;g.fill()};
// the red line, drawn up to fraction f, with a glowing head
export function drawRoute(g,f){const n=Math.floor(f*(ROAD.length-1));if(n<1)return;g.lineCap=g.lineJoin='round';const tr=()=>{g.beginPath();ROAD.slice(0,n+1).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))};
 for(const[c,w]of[['#fbeccb',22],['#8c1f10',14],['#d8361f',9]]){tr();g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 STOPS.forEach(([x,y],i)=>{const a=n-i*M;if(a<0)return;const k=Math.max(0,1-a/60);ring(g,x,y,14+11*k,k>0?'#ffe9a0':'#fff6dc')});
 const[x,y]=ROAD[n],q=g.createRadialGradient(x,y,0,x,y,110);q.addColorStop(0,'rgba(255,250,220,.95)');q.addColorStop(.25,'rgba(255,226,140,.55)');q.addColorStop(1,'rgba(255,210,110,0)');g.fillStyle=q;g.fillRect(x-110,y-110,220,220);g.strokeStyle='rgba(255,250,226,.95)';g.lineWidth=6;g.beginPath();g.arc(x,y,40,0,7);g.stroke()}
