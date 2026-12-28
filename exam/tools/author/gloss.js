/* недостающие слова глоссария */
const fs=require('fs'),vm=require('vm');const D='exam/';const box={};box.window=box;box.globalThis=box;const m=fs.readFileSync('tests/exam.test.js','utf8').match(/for \(const f of (\[.*?\])\)/)[1];
for(const f of eval(m))try{vm.runInNewContext(fs.readFileSync(D+'js/'+f+'.js','utf8'),box)}catch(e){}
for(const c of box.SESHAT_EXAM.courses)for(const q of c.q)if(q.gl&&!q.l){const l=q.g.flatMap(k=>box.Figures.F[k].l.map(x=>x[0])).join(' ').toLowerCase();for(const[w,d]of q.gl){if(d.length<=30||!d.endsWith('.'))console.log(c.id,q.n,w,'определение');for(const x of w.replace(/[,(].*/,'').toLowerCase().split(/\s+/).filter(y=>y.length>2))if(!l.includes(x.slice(0,Math.max(3,x.length-3))))console.log(c.id,q.n,w,x)}}
