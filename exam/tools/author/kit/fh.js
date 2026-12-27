const fs=require('fs'),vm=require('vm');const html=fs.readFileSync('tests/exam.test.js','utf8');
const list=eval(html.match(/for \(const f of (\[[^\]]+\])/)[1]);const box={window:{}};for(const f of list)vm.runInNewContext(fs.readFileSync('exam/js/'+f+'.js','utf8'),box);
const h=box.window.Figures.h;console.log(Object.keys(h).join(' '));for(const k of ['crane','hall','lorry','tx','A','at','ob','shelf','desk','exc','rub','lvl','Z','bank','G'])if(h[k])console.log('##',k,String(h[k]).slice(0,k=='crane'?500:260));
