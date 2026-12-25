// frame worker: claims blocks of frames, skips finished ones. node fw.js <id> [first last]
const {chromium}=require('/opt/node-tools/node_modules/playwright');const fs=require('fs');const FPS=30,B=10,OFF=186;
(async()=>{const a=+(process.argv[3]||0);const open=async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log('LOG',m.text().slice(0,300)));
await p.goto('http://127.0.0.1:8123/film.html?w=1920');await p.waitForFunction('window.ready',null,{timeout:90000});return[b,p]};
let [b,p]=await open();const N=Math.round(await p.evaluate(()=>DUR)*FPS),z=+(process.argv[4]||N);let n=0;
for(let s=Math.floor(a/B)*B;s<z;s+=B){try{fs.mkdirSync('sclaim/'+s)}catch{continue}
 for(let i=Math.max(a,s);i<Math.min(z,s+B);i++){const f=`sfilm/${String(i).padStart(5,'0')}.jpg`;if(fs.existsSync(f))continue;const d=await p.evaluate(t=>shot(t,.94),(i-OFF)/FPS);fs.writeFileSync(f+'.t',Buffer.from(d.split(',')[1],'base64'));fs.renameSync(f+'.t',f);n++}
 if(n>600){await b.close();[b,p]=await open();n=0}}
await b.close()})()
