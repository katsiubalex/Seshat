const {homedir}=require('os'),path=require('path'),fs=require('fs');const pw=require(path.join(homedir(),'node_modules/playwright-core'));
(async()=>{let ex=pw.chromium.executablePath();if(!fs.existsSync(ex)){const d=path.join(homedir(),'.cache/ms-playwright');ex=fs.readdirSync(d).filter(x=>/^chromium-/.test(x)).flatMap(x=>['chrome-linux64','chrome-linux'].map(y=>path.join(d,x,y,'chrome'))).find(fs.existsSync)}
const b=await pw.chromium.launch({executablePath:ex});
for(const th of ['light','dark']){const c=await b.newContext({viewport:{width:375,height:1750},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8123/exam/?c=evv&demo=q&q=1.1&theme='+th);await p.waitForSelector('.pin');

await p.waitForTimeout(300);await p.screenshot({path:'/tmp/h-'+th+'.png'});
const n=await p.locator('.pin').count();let bad=0,h=0;for(let i=0;i<n;i++){await p.locator('.pin').nth(i).tap();const t=await p.locator('.tip').innerText().catch(()=>null);const b=await p.locator('.tip').boundingBox();h=Math.max(h,b?b.height:0);if(!t)bad++;await p.keyboard.press('Escape')}console.log(th,n,bad,h);}
await b.close()})()