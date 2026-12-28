// node render.cjs <видео папкасы> <шығу папкасы> <бастау с> <аяқтау с> [жұмысшы]
const {chromium}=require('playwright');const [,,V,O,A,B,N=4]=process.argv;const F=30,n=Math.round((B-A)*F);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let i=0;
await Promise.all([...Array(+N)].map(async()=>{const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://localhost:8772/${V}/3d/?s=1.5`);await p.waitForFunction(()=>window.K&&K.ready,{timeout:60000});
for(let k;(k=i++)<n;){await p.evaluate(t=>K.render(t),+A+k/F);await p.screenshot({path:`${O}/${String(k).padStart(4,'0')}.jpg`,type:'jpeg',quality:95})}}));await b.close();console.log('frames',n)})()
