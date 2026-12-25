const {chromium}=require('/opt/node-tools/node_modules/playwright');const fs=require('fs');
(async()=>{const [,,k,n]=process.argv;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8123/index.html?w=1920&dog=dog.glb&rate=.8&clip=run');await p.waitForFunction('window.ready',null,{timeout:120000});
for(let i=+k;i<450;i+=+n){const o=`f/${String(i).padStart(4,'0')}.jpg`;if(fs.existsSync(o))continue;const d=await p.evaluate(t=>shot(t,.95),i/30);fs.writeFileSync(o+'.t',Buffer.from(d.split(',')[1],'base64'));fs.renameSync(o+'.t',o)}await b.close()})()
