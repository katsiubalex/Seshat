const pw=(()=>{for(const p of ['playwright-core',require('path').join(require('os').homedir(),'node_modules/playwright-core')])try{return require(p)}catch{}})();
const fs=require('fs'),path=require('path'),os=require('os');
(async()=>{let ex=pw.chromium.executablePath();if(!fs.existsSync(ex)){const d=path.join(os.homedir(),'.cache/ms-playwright');ex=fs.readdirSync(d).filter(x=>/^chromium-/.test(x)).flatMap(x=>['chrome-linux64','chrome-linux'].map(y=>path.join(d,x,y,'chrome'))).find(fs.existsSync)}
const b=await pw.chromium.launch({executablePath:ex});const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1.3});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
for(const [c,n] of [['osp','1'],['osp','2'],['evv','1.1']])for(let i=0;i<16;i++){await p.goto(`http://127.0.0.1:8123/exam/?demo=step&c=${c}&q=${n}&step=${i}&theme=${i%2?"light":"dark"}`);await p.waitForTimeout(350);const w=await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight]);console.log(i,w.join('x'));await p.screenshot({path:`/home/user/workspace/shots/e${c}${n}_${i}.png`,fullPage:true})}
console.log('errors',errs);await b.close()})()
