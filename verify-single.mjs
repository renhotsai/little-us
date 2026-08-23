import { chromium } from 'playwright';
const EXE='/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
const b=await chromium.launch({executablePath:EXE,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:3});
const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await p.goto('file://' + process.cwd() + '/little-us.html');
await p.waitForTimeout(3500);
const st = await p.evaluate(()=>{
  const c=document.querySelector('canvas');
  return { hasCanvas: !!c, w: c&&c.width, h: c&&c.height, textures: window.__game ? undefined : 'no-dev-handle' };
});
console.log('state', JSON.stringify(st));
await p.screenshot({path:'shot-single.png'});
console.log('ERRORS', errs.length?errs.slice(0,5):'none');
await b.close();
