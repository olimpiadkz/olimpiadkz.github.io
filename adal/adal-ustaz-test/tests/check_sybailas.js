const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const w of [375, 1280]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
    await p.goto('file://'+require('path').resolve(__dirname,'../built/sybailas-edep-330.html')+'#konspekt');
    await p.waitForTimeout(400);
    const kpi = await p.textContent('#kpi');
    const h2 = await p.$$eval('#app h2', a => a.map(x=>x.textContent));
    const hs = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    await p.goto('file://'+require('path').resolve(__dirname,'../built/sybailas-edep-330.html')+'#jattygu'); await p.waitForTimeout(300);
    const chips = await p.$$eval('.chip', a=>a.map(x=>x.textContent));
    const opts = await p.$$eval('#app button.opt, #app .opt', a=>a.length);
    await p.keyboard.press('1'); await p.waitForTimeout(200);
    const expl = await p.evaluate(()=>document.querySelector('#app').innerText.slice(0,500));
    await p.goto('file://'+require('path').resolve(__dirname,'../built/sybailas-edep-330.html')+'#synaq'); await p.waitForTimeout(300);
    await p.click('#go'); await p.waitForTimeout(200);
    const meta = await p.textContent('.qmeta');
    for (let i=0;i<30;i++){ await p.keyboard.press(String(1+(i%4))); await p.click('#nx'); await p.waitForTimeout(30); }
    await p.waitForTimeout(300);
    const confirm = await p.$('#app button'); const body = await p.evaluate(()=>document.querySelector('#app').innerText.slice(0,400));
    
    console.log(w, {kpi, h2, hs, chips, opts, meta, errs});
    console.log('EXPL', expl.replace(/\n+/g,' | ').slice(0,300));
    console.log('END', body.replace(/\n+/g,' | ').slice(0,300));
  }
  await b.close();
})();
